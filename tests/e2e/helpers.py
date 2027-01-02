"""Small helpers shared by the browser tests."""
import mimetypes
from urllib.parse import parse_qs, urlparse

from conftest import SITE

LETTER_OF = "CDEFGABCDEFGABC"  # note index -> letter, matching site/kit/notes.js
LEFT = set(range(0, 8))
RIGHT = set(range(7, 15))
PAGES = ["", "under-the-sea/", "who-lives-here/", "note-flash/", "parents/", "about/", "my-stars/"]


def clean(page):
    """No errors in the browser console and no requests to any other website."""
    assert page.problems == [], page.problems
    assert page.outside_requests == [], page.outside_requests


# ---------- Playing a quiz game ----------
# Most tests skip the games' pauses (the "Yes!" pause between rounds, a friend's flight) instead of waiting them
# out: fast_timers() hands the page's timers to Playwright's test clock, and skip() moves that clock forward.
# Nothing in the site changes. A few tests still play a whole game at real speed (test_who_lives_here.py and
# test_note_flash.py, "plays ten rounds" and "a full game ends with a celebration"), so the real pauses stay covered.
PAUSE = 3500  # longer than any pause between rounds (Who Lives Here Level 2 waits 3.2 s)


def fast_timers(page):
    """Call before page.goto: from now on the page's timers only run when skip() moves the clock."""
    page.clock.install()


def skip(page, ms=PAUSE):
    """Run the page's timers forward by ms (after fast_timers)."""
    page.clock.run_for(ms)


def answer_who(page):
    """Who Lives Here?: wait for the question, then tap the friend who lives on the note. Returns the note."""
    page.wait_for_selector('#stage[data-phase="id"]')
    target = page.get_attribute("#stage", "data-target")
    page.click(f'.choice[data-i="{target}"]')
    return int(target)


def answer_flash(page):
    """Note Flash: wait for the question, then type the note's letter. Returns the note."""
    page.wait_for_selector('#stage[data-phase="ask"]')
    target = int(page.get_attribute("#stage", "data-target"))
    page.keyboard.press(LETTER_OF[target].lower())
    return target


def play(page, answer, rounds=10):
    """Answer this many rounds right, skipping the pause after each one (after fast_timers). Returns the notes."""
    seen = []
    for _ in range(rounds):
        seen.append(answer(page))
        skip(page)
    return seen


# ---------- What the public site counts ----------
def sent_from(browser_setup, root, visit):
    """Runs visit(page, site) on a copy that believes it is notefriends.app (root "/") or its beta ("/beta/").
    Returns what it tried to send to other sites, as (url, headers); nothing really leaves."""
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
        visit(page, f"https://notefriends.app{root}")
        page.wait_for_timeout(100)
        return sent
    finally:
        context.close()


def names(sent):
    """The count names, after checking each one went to GoatCounter with nothing else attached."""
    out = []
    for url, _ in sent:
        u = urlparse(url)
        query = parse_qs(u.query)
        assert u.hostname == "under-the-c.goatcounter.com" and set(query) == {"p", "e"} and query["e"] == ["true"], url
        out.append(query["p"][0].removeprefix("/"))
    return out
