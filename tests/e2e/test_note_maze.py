"""Note Maze test page (specs/note-maze.md)."""
from helpers import clean, fast_timers, skip

MIDI = {7: 60, 8: 62, 9: 64, 10: 65, 11: 67, 12: 69, 13: 71, 14: 72}


def at_fork(page):
    page.wait_for_selector('#stage[data-phase="ask"]')
    return int(page.get_attribute("#stage", "data-at"))


def sign_notes(page):
    return [int(n) for n in page.eval_on_selector_all(".mnote.sign", "els => els.map(e => e.dataset.note)")]


def go(page, to):
    note = int(page.get_attribute(f'.mnote.sign[data-to="{to}"]', "data-note"))
    page.click(f'.pk[data-midi="{MIDI[note]}"]')


def test_the_glowing_notes_are_the_ways_out_and_all_different(page, base_url):
    fast_timers(page)
    page.goto(base_url + "note-maze/")
    assert at_fork(page) == 0
    assert len(sign_notes(page)) == 1             # the start has one way on
    go(page, 1)
    skip(page, 1000)
    assert at_fork(page) == 1
    notes = sign_notes(page)
    assert len(notes) == 3 and len(set(notes)) == 3
    assert set(notes) <= set(range(7, 15))
    clean(page)


def test_every_fork_sits_on_its_own_column_so_no_two_notes_look_like_a_chord(page, base_url):
    page.goto(base_url + "note-maze/")
    xs = page.eval_on_selector_all(".mnote ellipse", "els => els.map(e => e.getAttribute('cx'))")
    assert len(xs) == len(set(xs))


def test_playing_a_glowing_note_walks_there_and_its_friend_stands_on_it(page, base_url):
    fast_timers(page)
    page.goto(base_url + "note-maze/")
    at_fork(page)
    go(page, 1)
    skip(page, 1000)
    assert at_fork(page) == 1
    assert page.locator(".walked").count() == 1
    assert page.locator("#m1.here").count() == 1
    clean(page)


def test_a_note_that_is_no_way_out_wiggles_and_two_misses_bring_the_friends_to_help(page, base_url):
    page.goto(base_url + "note-maze/")
    at_fork(page)
    page.click('.pk[data-midi="67"]')            # G is not a way out of the start
    assert "Look again" in page.inner_text("#ask")
    page.click('.pk[data-midi="67"]')
    assert "friends came to help" in page.inner_text("#ask")
    assert page.locator(".hint").count() == 1


def test_reaching_home_shows_the_finish_card_and_play_again(page, base_url):
    fast_timers(page)
    page.goto(base_url + "note-maze/")
    for nxt in [1, 3, 1, 2, 5, 7, 8, 9]:          # a dead end with a star, back, then the way home
        at_fork(page)
        go(page, nxt)
        skip(page, 1000)
    skip(page, 1000)
    page.wait_for_selector("#finish:not([hidden])")
    assert "1 of 3 stars" in page.inner_text("#finishMsg")
    page.click("#againBtn")
    assert at_fork(page) == 0
    clean(page)


def test_laptop_letters_walk_to_the_glowing_note_with_that_letter(page, base_url):
    fast_timers(page)
    page.goto(base_url + "note-maze/")
    at_fork(page)
    page.keyboard.press("e")
    skip(page, 1000)
    assert at_fork(page) == 1


def test_real_piano_button_and_privacy_line(page, base_url):
    page.goto(base_url + "note-maze/")
    assert page.locator("#micBtn").is_visible()
    assert "Nothing is recorded or sent" in page.locator("#micNote").text_content()


def test_test_page_is_not_on_the_home_page(page, beta_url):
    page.goto(beta_url)
    assert page.locator('a[href="note-maze/"]').count() == 0
