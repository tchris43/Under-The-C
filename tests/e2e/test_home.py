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
        friends = rects(page, ".games .game:visible .art svg")
        assert min(r[2] - r[0] for r in friends) >= 76, "big friends on each tile"
    finally:
        context.close()


def test_on_a_phone_each_tiles_friends_sit_in_one_row_with_a_snug_label(browser_setup, beta_url):
    # Counter-example: the old phone cards wrapped two friends on top and one below, and the label stretched across.
    context, page = open_home(browser_setup, beta_url, "phone")
    try:
        for k in range(3):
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


# ---------- The public site: a landing with two steps (specs/kit.md, home page 49-52) ----------
FORM = "https://forms.gle/3yCHtEfHkL5ee5Nr6"


@pytest.mark.parametrize("size", SIZES)
def test_public_home_shows_two_steps_with_who_lives_here_biggest_and_play_on_the_first_screen(browser_setup, base_url, size):
    # Counter-example: a teacher from a Facebook post lands on three games and doesn't know which one the video showed,
    # or on Who Lives Here? alone, with no way for a child to meet the friends first.
    context, page = open_home(browser_setup, base_url, size)
    try:
        h = page.evaluate("innerHeight")
        tiles = page.locator(".games .game:visible")
        assert tiles.locator(".name").all_inner_texts() == ["Meet the Friends", "Who Lives Here?"]
        step1, step2 = tiles.nth(0), tiles.nth(1)
        assert step1.get_attribute("href") == "under-the-sea/" and step2.get_attribute("href") == "who-lives-here/"
        assert step1.locator(".chip").inner_text().lower() == "step 1 · start here"
        assert step2.locator(".chip").inner_text().lower() == "step 2 · free to play"
        assert "a friend more easily than a letter" in step2.locator(".line:visible").inner_text()
        area = lambda t: (lambda b: b["width"] * b["height"])(t.bounding_box())
        assert area(step2) > area(step1), "Who Lives Here? is the bigger tile"
        play = step2.locator(".play-now")
        assert play.is_visible() and play.bounding_box()["y"] + play.bounding_box()["height"] <= h, "Play is on the first screen"
        assert page.locator(".privacy").is_visible()
        assert page.evaluate("document.documentElement.scrollHeight") <= h + 1, "the landing fits without scrolling"
    finally:
        context.close()


def test_public_home_teases_more_games_and_links_out_to_the_sign_up_form(page, base_url):
    # Counter-example: an embedded form or a script from Google on our page, or our address sent along to it.
    page.goto(base_url)
    soon = page.locator(".soon")
    assert soon.is_visible()
    assert "more games coming" in soon.locator(".chip").inner_text().lower()
    assert "Story Mode" in soon.inner_text()
    link = soon.get_by_role("link", name="Get the early link")
    assert link.get_attribute("href") == FORM
    assert link.get_attribute("target") == "_blank"
    assert set(link.get_attribute("rel").split()) >= {"noopener", "noreferrer"}
    assert page.locator("iframe, form, input").count() == 0
    clean(page)


def test_public_home_still_has_the_parents_link_and_copyright(page, base_url):
    page.goto(base_url)
    assert page.get_by_role("link", name="For parents").is_visible()
    assert page.locator(".copyright").is_visible()
    assert page.locator(".hero p").inner_text() == "Learn the notes one at a time"


def test_beta_home_shows_every_game_and_no_teaser(page, beta_url):
    # Counter-example: the teacher's beta losing the other games because the public landing hides them.
    page.goto(beta_url)
    assert page.locator(".games .game:visible .name").all_inner_texts() == ["Meet the Friends", "Who Lives Here?", "Note Flash"]
    assert not page.locator(".soon").is_visible()
    assert page.locator(".play-now:visible").count() == 0
    assert page.locator('.games .game:visible[href="who-lives-here/"] .chip').inner_text().lower() == "levels 1 and 2"


def test_games_kept_off_the_public_home_still_open_by_their_links(page, base_url):
    # Bookmarks and home-screen links from before the landing keep working.
    page.goto(base_url + "note-flash/")
    assert page.locator("h1").inner_text() == "Note Flash"
    clean(page)
