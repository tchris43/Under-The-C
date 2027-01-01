"""The price test (specs/unlock.md): a priced lock on steps and skips, and the "Coming soon" topics, open a box for
grown-ups that links to the sign-up form. Taps are counted anonymously, from the public site only."""
import mimetypes
from urllib.parse import parse_qs, urlparse

import pytest

from conftest import SITE
from helpers import answer_who, clean, fast_timers, play

FORM = "https://forms.gle/3yCHtEfHkL5ee5Nr6"
SIZES = {"ipad-portrait": (810, 1080), "ipad-landscape": (1080, 810), "phone": (390, 844)}


def check_box(page, name, say):
    assert page.locator("#unlockBox").is_visible()
    assert page.locator("#unlockName").inner_text() == name
    assert page.locator("#unlockSay").inner_text().split("\n") == [say, "Join the list for the founding price."]
    link = page.locator("#unlockBox a")
    assert link.get_attribute("href") == FORM and link.get_attribute("target") == "_blank"
    assert set(link.get_attribute("rel").split()) >= {"noopener", "noreferrer"}


def test_the_lock_shows_the_price_and_opens_the_box(page, base_url):
    page.goto(base_url + "who-lives-here/")
    assert page.locator('#levelSeg [data-v="2"]').count() == 0
    assert page.locator("#unlockBtn").inner_text().strip() == "Unlock steps and skips, $4.99"
    page.click("#unlockBtn")
    check_box(page, "Steps and skips", "Almost ready, for $4.99!")
    page.click("#unlockClose")
    assert not page.locator("#unlockBox").is_visible()
    page.click("#playBtn")  # the free level still plays
    page.wait_for_selector('#stage[data-level="1"][data-phase="id"]')
    clean(page)


def test_a_device_that_saved_level_2_goes_back_to_level_1(page, base_url):
    # Counter-example: a kid who used Level 2 before the lock gets past it, or meets a Play button that does nothing.
    page.goto(base_url)
    page.evaluate("localStorage.setItem('under-the-c:who-level', '2')")
    page.goto(base_url + "who-lives-here/")
    page.click("#playBtn")
    page.wait_for_selector('#stage[data-level="1"][data-phase="id"]')


def test_quick_answers_never_level_up_past_the_lock(page, base_url):
    fast_timers(page)
    page.goto(base_url + "who-lives-here/")
    page.click("#playBtn")
    play(page, answer_who, 10)
    page.wait_for_selector("#finish:not([hidden])")
    assert not page.locator("#levelUp").is_visible()
    page.click("#againBtn")
    page.wait_for_selector('#stage[data-level="1"][data-phase="id"]')


def test_beta_keeps_steps_and_skips_open_unless_the_link_asks_for_the_lock(page, beta_url):
    page.goto(beta_url + "who-lives-here/")
    assert page.locator('#levelSeg [data-v="2"]').is_visible() and page.locator("#unlockBtn").count() == 0
    page.goto(beta_url + "who-lives-here/?lock")
    assert page.locator("#unlockBtn").is_visible()


@pytest.mark.parametrize("topic,name", [("intervals", "Intervals"), ("sharps", "Sharps and flats"), ("dynamics", "Loud and soft"),
                                        ("words", "Musical terms"), ("composers", "Famous composers")])
def test_each_coming_up_topic_opens_the_box(page, base_url, topic, name):
    # These don't exist yet, so the box must not say "Almost ready!".
    page.goto(base_url)
    page.click(f'.topics [data-topic="{topic}"]')
    check_box(page, name, "Coming soon!")
    clean(page)


def test_steps_and_skips_on_the_home_page_opens_its_priced_box(page, base_url):
    page.goto(base_url)
    page.click('.topics [data-topic="steps"]')
    check_box(page, "Steps and skips", "Almost ready, for $4.99!")
    clean(page)


@pytest.mark.parametrize("size", SIZES)
def test_the_box_fits_the_screen(browser_setup, base_url, size):
    browser, _ = browser_setup
    w, h = SIZES[size]
    context = browser.new_context(viewport={"width": w, "height": h}, has_touch=True)
    page = context.new_page()
    try:
        page.goto(base_url + "who-lives-here/")
        lock = page.locator("#unlockBtn").bounding_box()
        assert lock["x"] >= 0 and lock["x"] + lock["width"] <= w
        page.click("#unlockBtn")
        b = page.locator("#unlockBox").bounding_box()
        assert b["x"] >= 0 and b["y"] >= 0 and b["x"] + b["width"] <= w and b["y"] + b["height"] <= h
    finally:
        context.close()


def counted(browser_setup, root, tap=None):
    """Taps the lock twice and one topic on a copy that believes it is notefriends.app; returns what was sent out.
    `tap` replaces those taps with its own."""
    browser, _ = browser_setup
    context = browser.new_context(service_workers="block")
    sent = []

    def serve(route):
        u = urlparse(route.request.url)
        if u.hostname != "notefriends.app":
            if u.hostname != "forms.gle":  # the sign-up form opens in its own tab
                sent.append((route.request.url, route.request.headers))
            return route.fulfill(status=200, body="")
        path = u.path.removeprefix("/beta")
        file = SITE / (path.lstrip("/") + ("index.html" if path.endswith("/") else ""))
        return route.fulfill(body=file.read_bytes(), content_type=mimetypes.guess_type(file.name)[0] or "text/plain")

    context.route("**/*", serve)
    page = context.new_page()
    try:
        if tap:
            tap(page, f"https://notefriends.app{root}")
            page.wait_for_timeout(100)
            return sent
        for _ in range(2):  # the same device again: still one count
            page.goto(f"https://notefriends.app{root}who-lives-here/?lock")
            page.click("#unlockBtn")
        page.goto(f"https://notefriends.app{root}")
        page.click('.topics [data-topic="intervals"]')
        page.wait_for_timeout(100)
        return sent
    finally:
        context.close()


def test_public_taps_are_counted_once_per_topic_with_nothing_about_the_device(browser_setup):
    sent = counted(browser_setup, "/")
    assert [urlparse(u).hostname for u, _ in sent] == ["under-the-c.goatcounter.com"] * 2
    assert [parse_qs(urlparse(u).query) for u, _ in sent] == [{"p": ["/want-steps"], "e": ["true"]}, {"p": ["/want-intervals"], "e": ["true"]}]
    assert all("referer" not in h and "cookie" not in h for _, h in sent)


def tap_waitlist(page, site):
    for path in ["", "parents/"]:  # both buttons on one device: still one count
        page.goto(site + path)
        with page.context.expect_page():
            page.get_by_role("link", name="Join the waitlist").click()


def test_the_waitlist_button_counts_as_want_full_version(browser_setup):
    # Counter-example: parents tap "Join the waitlist" and the counts say nobody did.
    sent = counted(browser_setup, "/", tap_waitlist)
    assert [parse_qs(urlparse(u).query) for u, _ in sent] == [{"p": ["/want-full-version"], "e": ["true"]}]
    assert all("referer" not in h and "cookie" not in h for _, h in sent)


def test_beta_taps_are_never_sent(browser_setup):
    assert counted(browser_setup, "/beta/", tap_waitlist) == []
    assert counted(browser_setup, "/beta/") == []
