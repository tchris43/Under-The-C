"""A device's very first quiz game starts right away (specs/kit.md 30a): no setup, an easy set, a one-line hint."""
import pytest

from helpers import answer_flash, answer_who, fast_timers, play, skip

EASY = {0, 1, 2, 3, 4}  # low C up to G: sea friends, as in Meet the Friends
GAMES = {"who-lives-here/": (answer_who, "Tap who lives here!", "Who lives here?"),
         "note-flash/": (answer_flash, "Tap the letter of this note!", "What note is this?")}


@pytest.fixture(params=[(1080, 740), (810, 1000), (390, 844)], ids=["ipad-side", "ipad-upright", "phone"])
def new_kid(browser_setup, request):
    """A page on a device that has never opened the site."""
    browser, _ = browser_setup
    w, h = request.param
    context = browser.new_device(viewport={"width": w, "height": h}, has_touch=True)
    page = context.new_page()
    fast_timers(page)
    yield page
    context.close()


@pytest.mark.parametrize("path", GAMES)
def test_the_first_game_starts_right_away_with_easy_notes_and_a_hint(new_kid, base_url, path):
    # Counter-example: a parent coming from the ad meets hands, levels and fifteen friends to choose from.
    answer, hint, question = GAMES[path]
    page = new_kid
    page.goto(base_url + path)
    page.wait_for_selector("#game:not([hidden])")
    assert page.locator("#setup").is_hidden()
    assert page.locator("#settingsBtn").is_visible(), "the settings icon is there from the start"
    assert page.locator("#ask").inner_text() == hint
    ask, hear = page.locator("#ask").bounding_box(), page.locator("#hearBtn").bounding_box()
    assert ask["x"] + ask["width"] <= hear["x"], "the hint never runs under Hear it"
    assert page.evaluate("document.documentElement.scrollHeight <= innerHeight + 1"), "fits without scrolling"
    seen = play(page, answer, 1)
    assert page.locator("#ask").inner_text() == question, "the hint is for the first question only"
    seen += play(page, answer, 9)
    assert set(seen) <= EASY
    page.wait_for_selector("#finish:not([hidden])")
    page.reload()
    assert page.locator("#setup").is_visible(), "after a finished game the setup screen comes first"


def test_leaving_early_keeps_it_a_first_game(new_kid, base_url):
    # Counter-example: a kid taps Games by accident, comes back, and lands on the setup screen.
    page = new_kid
    page.goto(base_url + "who-lives-here/")
    answer_who(page)
    page.reload()
    assert page.locator("#setup").is_hidden() and page.locator("#ask").inner_text() == "Tap who lives here!"


def test_the_settings_icon_still_changes_the_first_game(new_kid, base_url):
    page = new_kid
    page.goto(base_url + "who-lives-here/")
    answer_who(page)
    skip(page)
    page.click("#settingsBtn")
    assert page.locator('#friends .fr[aria-pressed="true"]').count() == 5, "the easy five are shown as chosen"
    page.click("#backBtn")
    assert page.locator(".slot.filled").count() == 1, "nothing changed: the same game goes on"
    page.click("#settingsBtn")
    page.click('#handSeg button[data-v="left"]')
    page.click("#playBtn")
    assert page.locator("#count").inner_text() == "1 / 10"
    assert page.locator("#ask").inner_text() == "Who lives here?"
    page.goto(base_url + "note-flash/")  # first time here, with the friends chosen in the other game
    page.wait_for_selector('#stage[data-phase="ask"]')
    assert page.locator("#setup").is_hidden()
    page.click("#settingsBtn")
    assert page.locator('#handSeg button[data-v="left"]').get_attribute("aria-checked") == "true"
