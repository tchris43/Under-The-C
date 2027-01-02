"""The home page feels like an app (specs/kit.md, home page): on an iPad the three game tiles fill the screen, the
friends' world runs along the bottom, and on a phone each tile's friends sit in one row with a snug label."""
import pytest

from helpers import clean

SIZES = {"ipad-portrait": (1024, 1366), "ipad-landscape": (1366, 1024), "safari-portrait": (810, 1000),
         "safari-landscape": (1080, 740), "phone": (390, 844)}


def open_home(browser_setup, url, size):
    browser, _ = browser_setup
    w, h = SIZES[size]
    context = browser.new_context(viewport={"width": w, "height": h}, has_touch=True)
    page = context.new_page()
    page.goto(url)
    return context, page


def rects(page, sel):
    return page.locator(sel).evaluate_all("els => els.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] })")


@pytest.mark.parametrize("size", [s for s in SIZES if s != "phone"])
def test_on_an_ipad_the_game_tiles_fill_the_screen(browser_setup, beta_url, size):
    # Counter-example: the old cards filled the top third of an upright iPad and left the rest empty.
    context, page = open_home(browser_setup, beta_url, size)
    try:
        h = page.evaluate("innerHeight")
        tiles = rects(page, ".games .game:visible")
        covered = max(r[3] for r in tiles) - min(r[1] for r in tiles)
        assert covered >= 0.45 * h, f"the tiles cover {covered / h:.0%} of the screen's height"
        shore = rects(page, ".shore")[0]
        assert shore[3] >= h - 1 and shore[1] < h, "the sea and sand sit along the bottom edge"
        friends = rects(page, ".games .first .art svg")
        assert min(r[2] - r[0] for r in friends) >= 76, "big friends on the first tile"
    finally:
        context.close()


@pytest.mark.parametrize("size", SIZES)
def test_the_first_game_stands_out_with_the_only_play_button(browser_setup, base_url, size):
    # Counter-example: three tiles of the same size, so a parent coming from the ad doesn't know what to tap.
    context, page = open_home(browser_setup, base_url, size)
    try:
        first, *others = [(r[2] - r[0]) * (r[3] - r[1]) for r in rects(page, ".games .game")]
        assert first >= 1.3 * max(others), "the first game is clearly the biggest"
        go = page.locator(".games .go")
        assert go.count() == 1 and go.inner_text() == "Start free"
        box, tile = rects(page, ".games .go")[0], rects(page, ".games .first")[0]
        assert box[3] - box[1] >= 44 and tile[1] < box[1] and box[3] < tile[3], "a full-size button inside its tile"
        for r, inner in zip(rects(page, ".games .game"), page.locator(".games .game").evaluate_all(
                "els => els.map(e => Math.max(...[...e.children].map(c => c.getBoundingClientRect().bottom)))")):
            assert inner <= r[3], "no words spill out of a tile"
        go.click()
        page.wait_for_url("**/under-the-sea/")
    finally:
        context.close()


@pytest.mark.parametrize("size", SIZES)
def test_the_first_tile_says_the_ads_promise_and_shows_it_on_the_staff(browser_setup, base_url, size):
    # Counter-example: a parent taps the ad and lands on a menu of games that never says why this is easier.
    context, page = open_home(browser_setup, base_url, size)
    try:
        assert page.locator(".first .pitch").inner_text().split() == "Letters are hard. Animals are easy.".split()
        assert page.locator(".first .line").inner_text() == "Ellie Elephant lives there. So it’s an E!"
        assert page.locator("#idea .note").get_attribute("data-step") == "2", "the note is E, the bottom treble line"
        assert page.locator("#idea .letter text").text_content() == "E"
        box = rects(page, "#lesson")[0]
        head, friend, letter = (rects(page, f"#idea {s}")[0] for s in [".note .head", "> g:nth-of-type(2)", ".letter"])
        assert head[2] < friend[0] and friend[2] < letter[0], "note, friend, letter, left to right, none covering another"
        assert abs((head[1] + head[3]) / 2 - (friend[1] + friend[3]) / 2) < 0.5 * (friend[3] - friend[1]), "on the same line"
        for r in (head, friend, letter):
            assert r[0] >= box[0] and r[2] <= box[2] and r[1] >= box[1] and r[3] <= box[3] + 1, "nothing is cut off"
        lines = page.locator('#lesson line[stroke-width="2.4"], #lesson g[stroke-width="2.4"] > line:not([stroke-width])')
        assert lines.evaluate_all("els => Math.min(...els.map(e => e.getBoundingClientRect().right))") >= box[2] - 1, "the staff runs to the edge"
    finally:
        context.close()


def test_on_a_phone_each_tiles_friends_sit_in_one_row_with_a_snug_label(browser_setup, beta_url):
    # Counter-example: the old phone cards wrapped two friends on top and one below, and the label stretched across.
    context, page = open_home(browser_setup, beta_url, "phone")
    try:
        for k in (1, 2):
            tile = page.locator(".games .game:visible").nth(k)
            art = tile.locator(".art svg").evaluate_all("els => els.map(e => { const r = e.getBoundingClientRect(); return [r.top, r.bottom, r.width] })")
            tops = [a[0] for a in art]
            assert max(tops) - min(tops) < min(a[1] - a[0] for a in art) / 2, f"tile {k}: friends wrap onto two rows"
            assert min(a[2] for a in art) >= 40, "friends are at least 40px"
            chip = tile.locator(".chip").evaluate("e => e.getBoundingClientRect().width")
            words = tile.locator(".name").evaluate("e => e.getBoundingClientRect().width")
            assert chip < 0.8 * words, f"tile {k}: the label pill stretches ({chip:.0f}px)"
    finally:
        context.close()


# ---------- One home page for the public site and the beta copy (specs/kit.md, home page 49-52) ----------
FORM = "https://forms.gle/3yCHtEfHkL5ee5Nr6"


@pytest.mark.parametrize("copy", ["", "beta/"])
@pytest.mark.parametrize("size", SIZES)
def test_both_copies_show_every_game_and_whats_coming_up_on_one_screen(browser_setup, base_url, size, copy):
    # Counter-example: a parent who saw Note Flash and steps and skips in the ad can't find them on the public home.
    context, page = open_home(browser_setup, base_url + copy, size)
    try:
        tiles = page.locator(".games .game:visible")
        assert tiles.locator(".name").all_inner_texts() == ["Meet the Friends", "Who Lives Here?", "Note Flash"]
        assert [t.lower() for t in tiles.locator(".chip").all_inner_texts()] == ["1. start here", "2. play", "3. play"]
        assert [tiles.nth(k).get_attribute("href") for k in range(3)] == ["under-the-sea/", "who-lives-here/", "note-flash/"]
        assert page.locator('.topics [data-topic="steps"]').is_visible(), "steps and skips is with the full version"
        assert page.locator(".soon").is_visible() and page.locator(".privacy").is_visible()
        assert page.locator(".install").is_visible() == (size != "phone")
        assert page.evaluate("document.documentElement.scrollHeight") <= page.evaluate("innerHeight") + 1, "fits without scrolling"
    finally:
        context.close()


def test_home_lists_whats_coming_up_and_links_out_to_the_sign_up_form(page, base_url):
    # Counter-example: an embedded form or a script from Google on our page, or our address sent along to it.
    page.goto(base_url)
    soon = page.locator(".soon")
    assert soon.locator("h2").inner_text().lower() == "coming next in the full version"
    for topic in ["Steps and skips", "Intervals", "Sharps and flats", "Loud and soft", "Musical terms", "Famous composers"]:
        button = soon.get_by_role("button", name=topic)
        assert button.is_visible() and button.locator("svg").count() == 1
    link = page.locator(".hero").get_by_role("link", name="Join the waitlist")
    assert page.get_by_role("link", name="Join the waitlist").count() == 1
    assert link.get_attribute("href") == FORM
    assert link.get_attribute("target") == "_blank"
    assert set(link.get_attribute("rel").split()) >= {"noopener", "noreferrer"}
    assert page.locator("iframe, form, input").count() == 0
    clean(page)


@pytest.mark.parametrize("size", [(1080, 740), (810, 1000), (390, 664), (375, 553)],
                         ids=["ipad-landscape", "ipad-portrait", "phone-in-safari", "small-phone-in-safari"])
def test_the_waitlist_button_and_start_free_are_both_seen_without_scrolling(browser_setup, base_url, size):
    # Counter-example: the button down in "Coming next", under the fold on a phone once Safari's bars take their share.
    browser, _ = browser_setup
    context = browser.new_context(viewport={"width": size[0], "height": size[1]}, has_touch=True)
    page = context.new_page()
    try:
        page.goto(base_url)
        join = page.get_by_role("link", name="Join the waitlist").bounding_box()
        assert join["height"] >= 36
        assert join["y"] + join["height"] <= page.locator("nav.games").bounding_box()["y"] + 1, "above the games"
        start = page.locator(".first .go").bounding_box()
        assert start["y"] + start["height"] <= size[1]
    finally:
        context.close()


def test_home_has_the_parents_link_and_copyright(page, base_url):
    page.goto(base_url)
    assert page.get_by_role("link", name="For parents").is_visible()
    assert page.locator(".copyright").is_visible()
    assert page.locator(".hero p").inner_text() == "Learn the notes one at a time"
