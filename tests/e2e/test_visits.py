"""How far visitors get (specs/kit.md, 28a): four anonymous counts, each once per device, from the public site only."""
import pytest

from helpers import names, sent_from

SEA, WHO, FLASH = "under-the-sea/", "who-lives-here/", "note-flash/"


def meet(page, *friends):
    for i in friends:
        page.click(f'#piano .wkey[data-i="{i}"]')


def whole_visit(page, site):
    for _ in range(2):  # the same device again: still one count each
        page.goto(site)
        page.goto(site + SEA)
        meet(page, *range(8))
        page.goto(site)
        page.click('.topics [data-topic="intervals"]')
        with page.context.expect_page():
            page.click("#unlockBox a")


def test_a_whole_visit_counts_each_step_once_with_nothing_about_the_device(browser_setup):
    sent = sent_from(browser_setup, "/", whole_visit)
    assert names(sent) == ["visit-home", "visit-started", "visit-met-friends", "want-intervals", "visit-signup"]
    assert all("referer" not in h and "cookie" not in h for _, h in sent)


def test_beta_visits_are_never_sent(browser_setup):
    assert sent_from(browser_setup, "/beta/", whole_visit) == []


def test_stopping_partway_through_the_friends_is_a_start_but_not_a_finish(browser_setup):
    def visit(page, site):
        page.goto(site + SEA)
        meet(page, *range(7))
    assert names(sent_from(browser_setup, "/", visit)) == ["visit-started"]


@pytest.mark.parametrize("friends,counts", [([2], ["visit-started", "visit-met-friends"]), ([], [])])
def test_next_finishes_the_friends_only_after_meeting_one(browser_setup, friends, counts):
    def visit(page, site):
        page.goto(site + SEA)
        meet(page, *friends)
        page.click("#playBtn")
        page.wait_for_url("**/who-lives-here/")
    assert names(sent_from(browser_setup, "/", visit)) == counts


@pytest.mark.parametrize("game,answer", [(WHO, ".choice"), (FLASH, ".lk")])
@pytest.mark.parametrize("taps,counts", [(0, []), (1, ["visit-started"])])
def test_a_quiz_game_starts_at_the_first_answer_not_when_it_opens(browser_setup, game, answer, taps, counts):
    def visit(page, site):
        page.goto(site + game)
        page.click("#playBtn")
        page.wait_for_selector(answer)
        if taps:
            page.locator(answer).first.click()
    assert names(sent_from(browser_setup, "/", visit)) == counts


def test_blocked_storage_sends_one_start_not_one_per_tap(browser_setup):
    # Counter-example: a browser that blocks storage forgets what was counted, so every tap sends another.
    def visit(page, site):
        page.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } })")
        page.goto(site + SEA)
        meet(page, 1, 2, 3)
    assert names(sent_from(browser_setup, "/", visit)) == ["visit-started"]
