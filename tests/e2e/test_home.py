"""The home page feels like an app (specs/kit.md, home page): on an iPad the three game tiles fill the screen, the
friends' world runs along the bottom, and on a phone each tile's friends sit in one row with a snug label."""
import pytest

SIZES = {"ipad-portrait": (1024, 1366), "ipad-landscape": (1366, 1024), "safari-portrait": (810, 1000),
         "safari-landscape": (1080, 740), "phone": (390, 844)}


def open_home(browser_setup, base_url, size):
    browser, _ = browser_setup
    w, h = SIZES[size]
    context = browser.new_context(viewport={"width": w, "height": h}, has_touch=True)
    page = context.new_page()
    page.goto(base_url)
    return context, page


def rects(page, sel):
    return page.locator(sel).evaluate_all("els => els.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] })")


@pytest.mark.parametrize("size", [s for s in SIZES if s != "phone"])
def test_on_an_ipad_the_game_tiles_fill_the_screen(browser_setup, base_url, size):
    # Counter-example: the old cards filled the top third of an upright iPad and left the rest empty.
    context, page = open_home(browser_setup, base_url, size)
    try:
        h = page.evaluate("innerHeight")
        tiles = rects(page, ".games .game")
        covered = max(r[3] for r in tiles) - min(r[1] for r in tiles)
        assert covered >= 0.55 * h, f"the tiles cover {covered / h:.0%} of the screen's height"
        shore = rects(page, ".shore")[0]
        assert shore[3] >= h - 1 and shore[1] < h, "the sea and sand sit along the bottom edge"
        friends = rects(page, ".games .game .art svg")
        assert min(r[2] - r[0] for r in friends) >= 76, "big friends on each tile"
    finally:
        context.close()


def test_on_a_phone_each_tiles_friends_sit_in_one_row_with_a_snug_label(browser_setup, base_url):
    # Counter-example: the old phone cards wrapped two friends on top and one below, and the label stretched across.
    context, page = open_home(browser_setup, base_url, "phone")
    try:
        for k in range(3):
            tile = page.locator(".games .game").nth(k)
            art = tile.locator(".art svg").evaluate_all("els => els.map(e => { const r = e.getBoundingClientRect(); return [r.top, r.bottom, r.width] })")
            tops = [a[0] for a in art]
            assert max(tops) - min(tops) < min(a[1] - a[0] for a in art) / 2, f"tile {k}: friends wrap onto two rows"
            assert min(a[2] for a in art) >= 40, "friends are at least 40px"
            chip = tile.locator(".chip").evaluate("e => e.getBoundingClientRect().width")
            words = tile.locator(".name").evaluate("e => e.getBoundingClientRect().width")
            assert chip < 0.8 * words, f"tile {k}: the label pill stretches ({chip:.0f}px)"
    finally:
        context.close()
