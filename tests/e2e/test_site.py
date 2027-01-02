"""Site-wide promises: every page loads cleanly, stays on our own site, and fits a phone."""
import pytest

from helpers import PAGES, clean


@pytest.mark.parametrize("path", PAGES + ["beta/"])
def test_page_loads_without_errors_or_outside_requests(page, base_url, path):
    page.goto(base_url + path)
    page.wait_for_load_state("networkidle")
    clean(page)


@pytest.mark.parametrize("path", PAGES)
def test_page_locks_down_what_it_can_load(page, base_url, path):
    page.goto(base_url + path)
    csp = page.get_attribute('meta[http-equiv="Content-Security-Policy"]', "content")
    assert "default-src 'self'" in csp
    assert "script-src 'self'" in csp
    assert "object-src 'none'" in csp
    assert page.get_attribute('meta[name="referrer"]', "content") == "no-referrer"


@pytest.mark.parametrize("path", PAGES)
def test_a_shared_link_shows_our_picture_and_one_line(page, base_url, path):
    # Counter-example: a relative picture address, which messaging apps ignore, or a picture that isn't on the site.
    page.goto(base_url + path)
    tag = lambda name: page.get_attribute(f'meta[property="og:{name}"]', "content")
    assert tag("title") == "Note Friends: piano note games for kids"
    assert "An animal friend lives on every line and space." in tag("description")
    assert tag("image") == "https://notefriends.app/icons/link-preview.png"
    assert page.get_attribute('meta[name="twitter:card"]', "content") == "summary_large_image"
    size = page.evaluate("async u => { const i = new Image(); i.src = u; await i.decode(); return [i.naturalWidth, i.naturalHeight] }",
                         base_url + "icons/link-preview.png")
    assert size == [int(tag("image:width")), int(tag("image:height"))] == [1200, 630]


@pytest.mark.parametrize("path", PAGES)
def test_page_is_called_note_friends(page, base_url, path):
    # Counter-example: a tab or home-screen title still saying the old name, "Under the C".
    page.goto(base_url + path)
    assert page.title() == "Note Friends" or page.title().endswith(" · Note Friends")
    words = page.locator("body").inner_text() + page.title()
    for meta in page.locator('meta[name="apple-mobile-web-app-title"]').all():
        words += meta.get_attribute("content")
        assert meta.get_attribute("content") == "Note Friends"
    if path != "under-the-sea/":  # there, and only there, it is the sea view's name: a play on middle C (Taylor 2026-12-31)
        assert "Under the C" not in words
    assert "Under the C" not in page.title() + page.locator("h1").first.inner_text()


def test_home_page_names_the_site_and_the_first_game(page, base_url, beta_url):
    page.goto(beta_url)
    assert page.locator("h1").inner_text() == "Note Friends"
    assert page.locator(".hero p").inner_text() == "Learn the notes one at a time"
    first = page.locator("a.game:visible").first
    assert first.locator(".name").inner_text() == "Meet the Friends"
    assert first.locator(".chip").inner_text().lower() == "1. start here"
    manifest = page.evaluate("fetch('manifest.webmanifest').then(r => r.json())")
    assert manifest["name"] == manifest["short_name"] == "Note Friends"


@pytest.mark.parametrize("path", ["", "parents/"])
def test_home_and_parents_pages_carry_a_quiet_copyright(page, base_url, path):
    page.goto(base_url + path)
    assert page.locator(".copyright").text_content() == "© 2026 Note Friends"


@pytest.mark.parametrize("path", PAGES)
def test_page_fits_a_phone_without_sideways_scrolling(phone, base_url, path):
    phone.goto(base_url + path)
    phone.wait_for_timeout(300)
    assert phone.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")


@pytest.mark.parametrize("path", PAGES[1:])
def test_buttons_are_big_enough_for_small_fingers(page, base_url, path):
    page.goto(base_url + path)
    page.wait_for_timeout(300)
    small = page.evaluate("""() => [...document.querySelectorAll('button, a.btn, a.game')]
        .filter(el => el.offsetParent !== null && !el.classList.contains('bkey') && !el.classList.contains('bk'))
        .map(el => ({ text: (el.getAttribute('aria-label') || el.textContent).trim(), h: el.getBoundingClientRect().height }))
        .filter(b => b.h < 36)""")
    assert small == [], small


def test_home_page_says_what_is_counted(page, base_url):
    page.goto(base_url)
    assert "anonymously" in page.locator(".privacy").inner_text()


def test_beta_home_page_links_to_every_game(page, beta_url):
    page.goto(beta_url)
    names = page.locator("a.game:visible .name").all_inner_texts()
    assert names == ["Meet the Friends", "Who Lives Here?", "Note Flash"]
    for href, title in [("under-the-sea/", "Meet the Friends"), ("who-lives-here/", "Who Lives Here?"), ("note-flash/", "Note Flash")]:
        page.goto(beta_url)
        page.click(f'a.game[href="{href}"]')
        assert page.locator("h1").inner_text() == title
        page.click("a.btn.home")
        assert page.locator("h1").inner_text() == "Note Friends"
    clean(page)
