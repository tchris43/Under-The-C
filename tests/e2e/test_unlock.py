"""The price test (specs/unlock.md): a priced lock on steps and skips, and the "Coming soon" topics, open a box for
grown-ups that links to the sign-up form. Taps are counted anonymously, from the public site only."""
import pytest

from helpers import answer_flash, answer_who, clean, fast_timers, names, play, sent_from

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


def tap_locks(page, site):
    for _ in range(2):  # the same device again: still one count
        page.goto(site + "who-lives-here/?lock")
        page.click("#unlockBtn")
    page.goto(site)
    page.click('.topics [data-topic="intervals"]')


def test_public_taps_are_counted_once_per_topic_with_nothing_about_the_device(browser_setup):
    sent = sent_from(browser_setup, "/", tap_locks)
    assert names(sent) == ["want-steps", "visit-home", "want-intervals"]
    assert all("referer" not in h and "cookie" not in h for _, h in sent)


def tap_waitlist(page, site):
    for path in ["", "parents/"]:  # both buttons on one device: still one count
        page.goto(site + path)
        with page.context.expect_page():
            page.get_by_role("link", name="Join the waitlist").click()


def test_the_waitlist_button_counts_as_want_full_version(browser_setup):
    # Counter-example: parents tap "Join the waitlist" and the counts say nobody did.
    sent = sent_from(browser_setup, "/", tap_waitlist)
    assert names(sent) == ["visit-home", "want-full-version", "visit-signup"]
    assert all("referer" not in h and "cookie" not in h for _, h in sent)


def test_beta_taps_are_never_sent(browser_setup):
    assert sent_from(browser_setup, "/beta/", tap_waitlist) == []
    assert sent_from(browser_setup, "/beta/", tap_locks) == []


QUIZZES = {"who-lives-here/": answer_who, "note-flash/": answer_flash}


def finish(page, site, game):
    fast_timers(page)
    page.goto(site + game)
    page.click("#playBtn")
    assert not page.locator(".invite").is_visible()
    play(page, QUIZZES[game])
    page.wait_for_selector("#finish:not([hidden])")


@pytest.mark.parametrize("game", QUIZZES)
@pytest.mark.parametrize("size", [*SIZES.values(), (1080, 740), (390, 664)])
def test_a_finished_game_invites_grown_ups_below_the_card(browser_setup, base_url, size, game):
    browser, _ = browser_setup
    context = browser.new_context(viewport={"width": size[0], "height": size[1]}, has_touch=True)
    page = context.new_page()
    try:
        finish(page, base_url, game)
        assert page.locator(".invite p").inner_text() == "Grown-ups: want more? Be first to get the full version at a founding price."
        link = page.get_by_role("link", name="Join the list")
        assert link.get_attribute("href") == FORM and link.get_attribute("target") == "_blank"
        assert set(link.get_attribute("rel").split()) >= {"noopener", "noreferrer"}
        b, card = page.locator(".invite").bounding_box(), page.locator("#stage").bounding_box()
        assert b["x"] >= 0 and b["x"] + b["width"] <= size[0] and b["y"] + b["height"] <= size[1], "all on screen"
        assert b["y"] >= card["y"] + card["height"] - 1, "below the card, away from the kid's buttons"
        assert page.evaluate("document.documentElement.scrollHeight <= innerHeight + 1"), "the page scrolls"
        page.click("#againBtn")
        assert not page.locator(".invite").is_visible(), "gone when the next game starts"
    finally:
        context.close()


@pytest.mark.parametrize("game", QUIZZES)
def test_the_finish_invitation_has_its_own_count(browser_setup, game):
    def visit(page, site):
        finish(page, site, game)
        for _ in range(2):  # the same device again: still one count
            with page.context.expect_page():
                page.get_by_role("link", name="Join the list").click()
    assert names(sent_from(browser_setup, "/", visit)) == ["visit-started", "tab-play-1", "want-list-finish", "visit-signup"]
    assert sent_from(browser_setup, "/beta/", visit) == []
