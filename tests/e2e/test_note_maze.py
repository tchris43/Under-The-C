"""Note Maze test page (specs/note-maze.md)."""
from helpers import clean, fast_timers, skip

MIDI = {7: 60, 8: 62, 9: 64}


def target(page):
    page.wait_for_selector('#stage[data-phase="ask"]')
    return int(page.get_attribute("#stage", "data-target"))


def play_right(page):
    t = target(page)
    page.click(f'.pk[data-midi="{MIDI[t]}"]')
    return t


def test_a_path_is_notes_from_c_d_e_and_each_right_note_brings_its_friend(page, base_url):
    page.goto(base_url + "note-maze/?seed=4")
    assert page.locator("#noteG .note").count() == 6
    played = [play_right(page) for _ in range(3)]
    assert set(played) <= {7, 8, 9}
    assert all(a != b for a, b in zip(played, played[1:]))
    assert page.locator("#friendG > g").count() == 3
    assert page.locator(".trail").count() == 2
    words = page.locator(".trail-word").all_text_contents()
    assert set(words) <= {"step", "skip"}
    assert page.locator(".obst.cleared").count() == 2
    clean(page)


def test_first_path_shows_the_way_and_a_wrong_key_wiggles(page, base_url):
    page.goto(base_url + "note-maze/?seed=4")
    target(page)
    assert page.locator("#hintG > g").count() == 1   # path 1: the friend shows the way
    page.click('.pk[data-midi="67"]')                 # G is never in this quest
    assert "Almost" in page.inner_text("#ask")
    page.click('.pk[data-midi="67"]')
    assert "home" in page.inner_text("#ask")


def test_three_paths_then_a_finish_card_and_play_again(page, base_url):
    fast_timers(page)
    page.goto(base_url + "note-maze/?seed=9")
    for path in (1, 2, 3):
        assert page.get_attribute("#stage", "data-path") == str(path)
        if path == 2:
            assert page.locator("#hintG > g").count() == 0   # on your own
        for _ in range(6):
            play_right(page)
        skip(page, 2000)
    page.wait_for_selector("#finish:not([hidden])")
    assert "seconds" in page.inner_text("#finishMsg")
    assert page.locator("#finishRow svg").count() == 3
    page.click("#againBtn")
    assert page.get_attribute("#stage", "data-path") == "1"
    clean(page)


def test_laptop_letters_play_the_keys(page, base_url):
    page.goto(base_url + "note-maze/?seed=4")
    t = target(page)
    page.keyboard.press("cde"[t - 7])
    page.wait_for_function("document.querySelectorAll('#friendG > g').length === 1")


def test_real_piano_button_and_privacy_line(page, base_url):
    page.goto(base_url + "note-maze/")
    assert page.locator("#micBtn").is_visible()
    assert "Nothing is recorded or sent" in page.locator("#micNote").text_content()


def test_test_page_is_not_on_the_home_page(page, beta_url):
    page.goto(beta_url)
    assert page.locator('a[href="note-maze/"]').count() == 0
