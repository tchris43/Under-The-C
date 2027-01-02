"""A new visitor opens straight on Meet the Friends and is led on to the game (specs/kit.md 51a, under-the-sea.md 1b, 1c)."""
import pytest

from helpers import answer_who, names, sent_from

SIZES = {"ipad-side": (1080, 740), "ipad-upright": (810, 1000), "big-ipad": (1366, 1024), "phone": (390, 844),
         "phone-in-safari": (390, 664), "small-phone-in-safari": (375, 553)}


@pytest.fixture
def newcomer(browser_setup, request):
    """A page on a device that has never opened the site."""
    browser, _ = browser_setup
    w, h = SIZES[getattr(request, "param", "phone-in-safari")]
    context = browser.new_device(viewport={"width": w, "height": h}, has_touch=True)
    yield context.new_page()
    context.close()


def open_as_new(page, url):
    page.goto(url)
    page.wait_for_url("**/under-the-sea/")


def games_shown(page):
    page.wait_for_selector("body:not([data-wait]) .games .first")
    return page.locator(".games .game:visible").count() == 3


def test_a_new_visitor_lands_on_the_first_game_and_can_still_get_to_the_games(newcomer, base_url):
    # Counter-example: the Games button goes home, home sends them back here, and they can never see the other games.
    page = newcomer
    open_as_new(page, base_url)
    page.click("a.btn.home")
    page.wait_for_url("**/?games")
    assert games_shown(page)
    open_as_new(page, base_url)  # nothing tapped yet: still new
    page.click('#piano .wkey[data-i="2"]')
    page.goto(base_url)
    assert games_shown(page), "after the first tap the home page is the home page"
    open_as_new(page, base_url + "?new")


@pytest.mark.parametrize("path", ["under-the-sea/", "who-lives-here/", "note-flash/", "my-stars/", "about/"])
def test_every_games_link_shows_the_games_even_on_a_new_device(newcomer, base_url, path):
    page = newcomer
    page.goto(base_url + path)
    page.locator('a[href="../?games"]').first.click()
    assert games_shown(page)


@pytest.mark.parametrize("key,value", [("who-level", "1"), ("flash-mode", "pad"), ("gamesFinished", "2"), ("visited", "home,started")])
def test_a_device_that_has_played_opens_on_the_games(newcomer, base_url, key, value):
    # Counter-example: the teacher's students lose their home page.
    page = newcomer
    page.add_init_script(f"localStorage.setItem('under-the-c:{key}', '{value}')")
    page.goto(base_url)
    assert games_shown(page)


@pytest.mark.parametrize("newcomer", SIZES, indirect=True)
def test_play_is_there_from_the_start_and_hops_after_three_friends(newcomer, base_url):
    # Counter-example: a visitor taps friends for a while and never finds the game, or has to scroll to the button.
    page = newcomer
    open_as_new(page, base_url)
    find = page.locator("#playBtn")

    def fits():
        assert page.evaluate("document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1")
        box = find.bounding_box()
        assert box["y"] + box["height"] <= page.viewport_size["height"], "Play is on the screen"

    def hopping():
        return find.evaluate("e => getComputedStyle(e).animationName") == "readyhop"
    fits()
    for i in (0, 3, 3):
        page.click(f'#piano .wkey[data-i="{i}"]')
        assert not hopping(), "the same friend twice is still two friends"
    before = page.locator(".wkey").first.bounding_box()
    page.click('#piano .wkey[data-i="3"]')
    for i in (1, 2, 4, 5, 6, 7, 3):
        page.click(f'#piano .wkey[data-i="{i}"]')
        fits()
    assert hopping()
    page.emulate_media(reduced_motion="reduce")  # holds Play still to measure it
    assert page.locator(".wkey").first.bounding_box() == before, "nothing moved to make room"
    box, card = find.bounding_box(), page.locator("#card").bounding_box()
    apart = box["y"] >= card["y"] + card["height"] or box["x"] >= card["x"] + card["width"]
    assert apart, "Play is a button of its own: inside the card it looked like choosing that friend"
    assert box["height"] >= 56 and box["width"] >= 250, "the biggest button here"
    words = page.locator("#playBtn .words").bounding_box()
    assert words["x"] + words["width"] <= box["x"] + box["width"] - 6 and words["y"] >= box["y"] and words["y"] + words["height"] <= box["y"] + box["height"]
    assert page.locator("#playBtn b").inner_text() == "Play the game"
    assert page.locator("#rewardText").inner_text() == "Find a friend to earn your first star"
    assert page.evaluate("card.scrollHeight <= card.clientHeight + 1"), "the whole story shows"
    assert page.get_by_role("button", name="Again").bounding_box()["width"] >= 44
    find.click()
    page.wait_for_url("**/who-lives-here/")
    page.wait_for_selector(".choice")  # a first game starts right away


def test_the_star_it_promises_is_the_star_a_kid_gets(newcomer, base_url):
    # Counter-example: it says "your first star" and finding a friend gives none, or a kid with stars is told it's the first.
    page = newcomer
    open_as_new(page, base_url)
    for i in range(3):
        page.click(f'#piano .wkey[data-i="{i}"]')
    page.click("#playBtn")
    page.wait_for_selector(".choice")
    answer_who(page)
    page.wait_for_function("+document.querySelector('#starCount span').textContent >= 1")
    page.goto(base_url + "under-the-sea/")
    for i in range(3):
        page.click(f'#piano .wkey[data-i="{i}"]')
    assert page.locator("#rewardText").inner_text() == "Find friends to earn more stars"


def fresh_visit(taps, tap_find=False):
    def visit(page, site):
        page.goto(site + "?new")
        page.wait_for_url("**/under-the-sea/")
        for i in range(taps):
            page.click(f'#piano .wkey[data-i="{i}"]')
        if tap_find:
            page.click("#playBtn")
            page.wait_for_url("**/who-lives-here/")
    return visit


def test_the_visit_is_counted_before_it_goes_on(browser_setup):
    # Counter-example: the page moves on so fast that the visit is lost and the ad looks like it brings nobody.
    assert names(sent_from(browser_setup, "/", fresh_visit(0))) == ["visit-home"]
    assert names(sent_from(browser_setup, "/", fresh_visit(3, tap_find=True))) == ["visit-home", "visit-started", "visit-met-friends"]
    assert sent_from(browser_setup, "/beta/", fresh_visit(3, tap_find=True)) == []


def test_blocked_storage_never_traps_a_visitor(newcomer, base_url):
    page = newcomer
    page.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } })")
    open_as_new(page, base_url)
    page.click("a.btn.home")
    assert games_shown(page)


def test_the_home_page_shows_even_if_its_script_never_runs(newcomer, base_url):
    page = newcomer
    page.route("**/home.js", lambda r: r.abort())
    page.goto(base_url)
    page.wait_for_timeout(2300)
    assert page.evaluate("getComputedStyle(document.body).opacity") == "1"
