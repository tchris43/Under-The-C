"""Note Maze test page (specs/note-maze.md)."""
from helpers import clean, fast_timers, skip

MIDI = {7: 60, 8: 62, 9: 64}


def at_fork(page):
    page.wait_for_selector('#stage[data-phase="ask"]')
    return int(page.get_attribute("#stage", "data-at"))


def sign_notes(page):
    return [int(n) for n in page.eval_on_selector_all(".sign", "els => els.map(e => e.dataset.note)")]


def test_every_way_out_has_a_sign_with_a_different_note_from_c_d_e(page, base_url):
    page.goto(base_url + "note-maze/?seed=5")
    at_fork(page)
    notes = sign_notes(page)
    assert len(notes) == 2                       # the start has two ways out
    assert len(set(notes)) == len(notes)
    assert set(notes) <= {7, 8, 9}
    clean(page)


def test_playing_a_signs_note_walks_charlie_to_the_next_fork(page, base_url):
    fast_timers(page)
    page.goto(base_url + "note-maze/?seed=5")
    start = at_fork(page)
    page.click(f'.pk[data-midi="{MIDI[sign_notes(page)[0]]}"]')
    skip(page, 2000)
    assert at_fork(page) != start
    assert page.locator(".walked").count() == 1
    clean(page)


def test_a_note_on_no_sign_wiggles_and_two_misses_bring_the_friends_to_help(page, base_url):
    page.goto(base_url + "note-maze/?seed=5")
    at_fork(page)
    page.click('.pk[data-midi="67"]')            # G is never on a sign
    assert "Look again" in page.inner_text("#ask")
    page.click('.pk[data-midi="67"]')
    assert "friends came to help" in page.inner_text("#ask")


def test_reaching_home_shows_the_finish_card_and_play_again(page, base_url):
    fast_timers(page)
    page.goto(base_url + "note-maze/?seed=5")
    for nxt in [1, 3, 1, 4, 6, 7, 8]:              # up, a dead end with a star, back, then the way home
        at_fork(page)
        note = int(page.get_attribute(f'.sign[data-to="{nxt}"]', "data-note"))
        page.click(f'.pk[data-midi="{MIDI[note]}"]')
        skip(page, 2000)
    page.wait_for_selector("#finish:not([hidden])")
    assert "1 of 3 stars" in page.inner_text("#finishMsg")
    page.click("#againBtn")
    assert at_fork(page) == 0
    clean(page)


def test_laptop_letters_play_the_keys(page, base_url):
    fast_timers(page)
    page.goto(base_url + "note-maze/?seed=5")
    at_fork(page)
    page.keyboard.press("cde"[sign_notes(page)[0] - 7])
    skip(page, 2000)
    assert page.locator(".walked").count() == 1


def test_real_piano_button_and_privacy_line(page, base_url):
    page.goto(base_url + "note-maze/")
    assert page.locator("#micBtn").is_visible()
    assert "Nothing is recorded or sent" in page.locator("#micNote").text_content()


def test_test_page_is_not_on_the_home_page(page, beta_url):
    page.goto(beta_url)
    assert page.locator('a[href="note-maze/"]').count() == 0
