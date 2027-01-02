"""A new visitor plays right on the home page (specs/start.md)."""
import pytest

from helpers import clean, fast_timers, names, sent_from, skip

SIZES = {"safari-landscape": (1080, 740), "safari-portrait": (810, 1000), "home-screen-landscape": (1080, 810),
         "home-screen-portrait": (810, 1080), "ipad-pro-portrait": (1024, 1366), "ipad-pro-landscape": (1366, 1024),
         "phone": (390, 844), "phone-in-safari": (390, 664), "small-phone-in-safari": (375, 553)}
FRIENDS = ["ellie", "gracie", "bella"]


def newcomer(browser_setup, size="phone-in-safari"):
    browser, _ = browser_setup
    w, h = SIZES[size]
    context = browser.new_device(viewport={"width": w, "height": h}, has_touch=True)
    page = context.new_page()
    page.problems, page.outside_requests = [], []
    page.on("pageerror", lambda e: page.problems.append(str(e)))
    fast_timers(page)
    return context, page


def meet(page):
    page.click("#startTap")
    skip(page)
    page.wait_for_selector(".pick")


def play_three(page):
    for k, friend in enumerate(FRIENDS):
        meet(page)
        page.click(f'.pick[data-id="{friend}"]')
        if k < 2:
            page.click("#startNext")


@pytest.mark.parametrize("size", SIZES)
def test_every_step_fits_and_the_staff_never_jumps(browser_setup, base_url, size):
    # Counter-example: the ad visitor has to scroll to find what to tap, or the staff shrinks when the cards arrive.
    context, page = newcomer(browser_setup, size)
    boxes = []

    def check():
        assert page.evaluate("document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1")
        boxes.append(page.locator(".scene").bounding_box())
        links = page.locator(".links").bounding_box()
        for sel in [".pick", ".btn.big", ".tell"]:
            for el in page.locator(f"#startPanel {sel}").all():
                box = el.bounding_box()
                assert box["y"] >= boxes[-1]["y"] + boxes[-1]["height"] and box["y"] + box["height"] <= links["y"] + 1, sel
                if sel != ".tell":
                    assert box["height"] >= 44
    try:
        page.goto(base_url)
        for k, friend in enumerate(FRIENDS):
            check()
            meet(page)
            check()
            page.click(f'.pick[data-id="{friend}"]')
            check()
            if k < 2:
                page.click("#startNext")
        for key in ("y", "height"):
            assert max(b[key] for b in boxes) - min(b[key] for b in boxes) <= 1
        clean(page)
    finally:
        context.close()


def test_a_newcomer_sees_one_thing_to_do_then_reads_three_notes(browser_setup, base_url):
    # Counter-example: a menu of three games, so a parent has to choose before anything happens.
    context, page = newcomer(browser_setup)
    try:
        page.goto(base_url)
        title = page.locator("#startTitle")
        assert title.inner_text().split() == "Letters are hard. Animals are easy.".split()
        assert page.locator("h1").inner_text() == "Note Friends"
        assert not page.locator(".games").is_visible() and not page.locator(".soon").is_visible()
        assert "Tap Ellie!" in page.locator("#startPanel").inner_text()
        for k, (friend, step, letter) in enumerate(zip(FRIENDS, ["2", "4", "6"], "EGB")):
            page.click("#startTap")
            assert page.locator("#startStaff .letter text").text_content() == letter
            skip(page)
            assert title.inner_text() == "Who lives here?"
            assert page.locator("#startStaff .note").get_attribute("data-step") == step
            assert page.locator("#startStaff .friend").count() == 0, "the note alone, no answer on the staff"
            cards = page.locator(".pick").evaluate_all("els => els.map(e => e.dataset.id)")
            assert len(set(cards)) == 3 and friend in cards
            page.click(f'.pick[data-id="{friend}"]')
            assert title.inner_text() == ["Yes! You just read an E.", "Yes! That one is a G.", "You just read 3 notes!"][k]
            if k < 2:
                page.click("#startNext")
        page.click("#startPanel a")
        page.wait_for_url("**/under-the-sea/")
        page.goto(base_url)
        assert page.locator(".games").is_visible() and not page.locator("#start").is_visible(), "next time: the games"
    finally:
        context.close()


def test_a_wrong_pick_shows_where_that_friend_lives_and_lets_you_try_again(browser_setup, base_url):
    context, page = newcomer(browser_setup)
    try:
        page.goto(base_url)
        meet(page)
        page.click('.pick[data-id="gracie"]')
        assert page.locator("#startTitle").inner_text() == "That's Gracie. Try again!"
        assert page.locator("#ghost .friend").get_attribute("transform").split()[1].startswith("240)"), "Gracie's own line"
        assert "no" in page.locator('.pick[data-id="gracie"]').get_attribute("class")
        page.click('.pick[data-id="ellie"]')
        assert page.locator("#startNext").is_visible()
    finally:
        context.close()


def test_more_games_leaving_partway_and_the_new_link(browser_setup, base_url):
    context, page = newcomer(browser_setup)
    try:
        page.goto(base_url)
        page.click("#startTap")
        page.reload()
        assert page.locator("#start").is_visible(), "leaving partway keeps it a first game"
        page.click("#moreGames")
        assert page.locator(".games .game").count() == 3 and page.locator(".games .first").is_visible()
        assert page.locator("#lesson .note").count() == 1, "the first tile's picture is drawn when it comes into view"
        page.goto(base_url)
        play_three(page)
        page.goto(base_url)
        assert not page.locator("#start").is_visible()
        page.goto(base_url + "?new")
        assert page.locator("#start").is_visible()
    finally:
        context.close()


@pytest.mark.parametrize("key,value", [("who-level", "1"), ("gamesFinished", "2"), ("visited", "home,started")])
def test_a_device_that_played_before_opens_on_the_games(browser_setup, base_url, key, value):
    # Counter-example: the teacher's students have to meet Ellie again before they can play.
    context, page = newcomer(browser_setup)
    try:
        page.add_init_script(f"localStorage.setItem('under-the-c:{key}', '{value}')")
        page.goto(base_url)
        assert page.locator(".games").is_visible() and not page.locator("#start").is_visible()
    finally:
        context.close()


def counted(browser_setup, root, blocked=False):
    def visit(page, site):
        page.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } })" if blocked else "0")
        page.goto(site + "?new")
        meet_slow(page)
        page.click('.pick[data-id="ellie"]')
        page.click("#startNext")
        meet_slow(page)
    return names(sent_from(browser_setup, root, visit))


def meet_slow(page):
    page.click("#startTap")
    page.wait_for_selector(".pick")


def test_the_first_tap_counts_as_a_start_once(browser_setup):
    # Counter-example: people play on the home page and the counts say nobody started.
    assert counted(browser_setup, "/") == ["visit-home", "visit-started"]
    assert counted(browser_setup, "/beta/") == []


def test_opening_the_page_is_not_a_start(browser_setup):
    assert names(sent_from(browser_setup, "/", lambda page, site: page.goto(site + "?new"))) == ["visit-home"]


def test_it_plays_with_storage_blocked(browser_setup):
    assert counted(browser_setup, "/", blocked=True) == ["visit-home", "visit-started"]
