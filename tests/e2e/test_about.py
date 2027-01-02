"""The About page (specs/about.md). Site-wide promises run on it through PAGES in helpers.py."""
import pytest

from helpers import clean


def test_says_who_made_it_and_leads_to_the_first_game(page, base_url):
    page.goto(base_url + "about/")
    assert page.locator("h1").inner_text() == "Made by the husband of a piano teacher, for her students."
    assert page.get_by_role("link", name="For parents").get_attribute("href") == "../parents/"
    assert page.get_by_role("link", name="All games").get_attribute("href") == "../?games"
    page.get_by_role("link", name="Meet the Friends").click()
    page.wait_for_url("**/under-the-sea/")
    clean(page)


@pytest.mark.parametrize("path", ["", "parents/"])
def test_small_about_links_open_it(page, base_url, path):
    page.goto(base_url + path)
    page.get_by_role("link", name="About").click()
    page.wait_for_url("**/about/")
    clean(page)


@pytest.mark.parametrize("size", [(1080, 740), (810, 1000), (390, 844), (375, 667)],
                         ids=["ipad-landscape", "ipad-portrait", "phone", "small-phone"])
def test_the_home_link_adds_no_row_and_the_page_fits_one_screen(browser_setup, base_url, size):
    # Counter-example: the long link text wrapping on a phone, which makes the home page taller and moves the games.
    browser, _ = browser_setup
    context = browser.new_context(viewport={"width": size[0], "height": size[1]}, has_touch=True)
    pg = context.new_page()
    try:
        pg.goto(base_url)
        tops = pg.evaluate("[...document.querySelector('.for-parents').children].map(e => Math.round(e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2))")
        assert len(tops) == 3 and max(tops) - min(tops) <= 2, "one row"
        pg.goto(base_url + "about/")
        assert pg.evaluate("document.documentElement.scrollHeight <= innerHeight + 1"), "fits without scrolling"
    finally:
        context.close()
