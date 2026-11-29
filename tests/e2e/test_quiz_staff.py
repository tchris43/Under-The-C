"""The quiz staff in Who Lives Here? and Note Flash (specs/kit.md, quiz staff): noteheads that fill their line or space
like real sheet music, a friend that takes the note's place when it lands, a hint that never covers the note, and the
friends' world behind the lines: Meet the Friends' own background, without the homes."""
import math

import pytest

from helpers import LETTER_OF, clean

SIZES = {"ipad-portrait": (1024, 1366), "ipad-landscape": (1366, 1024), "phone": (390, 844)}


def open_game(browser_setup, base_url, game, size="ipad-landscape", query="?seed=4"):
    browser, _ = browser_setup
    w, h = SIZES[size]
    context = browser.new_context(viewport={"width": w, "height": h}, has_touch=True)
    page = context.new_page()
    page.problems = []
    page.on("pageerror", lambda e: page.problems.append(f"page error: {e}"))
    page.outside_requests = []
    page.goto(base_url + game + "/" + query)
    page.click("#playBtn")
    page.wait_for_selector('#stage[data-phase="ask"], #stage[data-phase="id"]')
    return context, page


def box(page, sel):
    return page.locator(sel).first.evaluate("e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] }")


def space_px(page):
    """One staff space (line to line, 40 drawing units) in CSS px."""
    return page.evaluate("document.querySelector('#staff').getScreenCTM().a") * 40


@pytest.mark.parametrize("game", ["who-lives-here", "note-flash"])
@pytest.mark.parametrize("size", SIZES)
def test_the_notehead_fills_its_line_or_space(browser_setup, base_url, game, size):
    # Counter-example: the old head (rx 14, ry 10.5) was about 60% of a space.
    context, page = open_game(browser_setup, base_url, game, size)
    try:
        # The head's true height and width on screen: a tilted ellipse, measured exactly (a bounding box would overstate it).
        rx, ry, tilt = page.locator("#noteG .note ellipse").first.evaluate("""e => [e.rx.baseVal.value, e.ry.baseVal.value,
            e.transform.baseVal.getItem(0).angle * Math.PI / 180]""")
        tall = 2 * math.hypot(rx * math.sin(tilt), ry * math.cos(tilt)) / 40
        wide = 2 * math.hypot(rx * math.cos(tilt), ry * math.sin(tilt)) / 40
        assert 0.85 <= tall <= 1.0, f"head is {tall:.0%} of a space tall"
        assert wide >= 1.1, "a notehead is wider than it is tall"
        assert space_px(page) * tall >= 18, "and big enough to see on this screen"
    finally:
        context.close()


@pytest.mark.parametrize("game", ["who-lives-here", "note-flash"])
def test_the_friend_takes_the_notes_place_so_no_stem_dangles(browser_setup, base_url, game):
    # Counter-example: the old faint note (opacity .15 to .18) left its stem poking out above or below the friend.
    context, page = open_game(browser_setup, base_url, game)
    try:
        t = int(page.get_attribute("#stage", "data-target"))
        if game == "note-flash":
            page.keyboard.press(LETTER_OF[t].lower())
        else:
            page.click(f'.choice[data-i="{t}"]')
        page.wait_for_selector("#revealG > *", state="attached")
        opacity = page.evaluate("""(() => { let o = 1; for (let e = document.querySelector('#noteG .note'); e && e.id !== 'staff'; e = e.parentElement)
            o *= Number(e.getAttribute('opacity') ?? 1); return o })()""")
        assert opacity == 0, f"the answered note still shows (opacity {opacity})"
        assert page.problems == []
    finally:
        context.close()


@pytest.mark.parametrize("size", SIZES)
def test_the_hint_friend_sits_beside_the_note_not_on_it(browser_setup, base_url, size):
    # Counter-example: the old hint sat right on the note, so Charlie got a black blob face and a stem through his head.
    context, page = open_game(browser_setup, base_url, "note-flash", size)
    try:
        for _ in range(3):  # a few different notes, near the left and right ends of the staff too
            t = int(page.get_attribute("#stage", "data-target"))
            wrong = [l for l in "CDEFGAB" if l != LETTER_OF[t]][:2]
            for letter in wrong:
                page.click(f'.lk[data-l="{letter}"]')
            assert float(page.get_attribute("#ghostG", "opacity")) > 0
            note = page.locator("#noteG .note").first.evaluate("e => { const r = e.getBBox(); return [r.x, r.y, r.x + r.width, r.y + r.height] }")
            hint = page.locator("#ghostG > g").first.evaluate("""e => { const r = e.getBBox(), m = e.transform.baseVal.consolidate().matrix;
                return [m.e + r.x * m.a, m.f + r.y * m.d, m.e + (r.x + r.width) * m.a, m.f + (r.y + r.height) * m.d] }""")
            head_y = page.locator("#noteG .note ellipse").first.evaluate("e => Number(e.getAttribute('cy'))")
            overlap_x = min(note[2], hint[2]) - max(note[0], hint[0])
            assert overlap_x <= 6, f"the hint covers the note ({overlap_x:.0f} units)"
            assert abs((hint[1] + hint[3]) / 2 - head_y) < 12, "the hint sits on the note's own line or space"
            assert hint[0] >= 24 - 30 and hint[2] <= 576 + 30, "the hint stays on the staff"
            page.keyboard.press(LETTER_OF[t].lower())
            page.wait_for_selector('#stage[data-phase="ask"]', timeout=4000)
    finally:
        context.close()


@pytest.mark.parametrize("game", ["who-lives-here", "note-flash"])
@pytest.mark.parametrize("size", SIZES)
def test_the_staff_sits_in_the_friends_world(browser_setup, base_url, game, size):
    # Counter-example: the old staff was plain black lines in an empty cream box.
    context, page = open_game(browser_setup, base_url, game, size)
    try:
        assert page.locator("#staff .world").count() == 1
        ctm = page.evaluate("(() => { const m = document.querySelector('#staff').getScreenCTM(); return [m.d, m.f] })()")
        y = lambda units: ctm[1] + units * ctm[0]
        sheet = box(page, "#stage .sheet")
        cx = (sheet[0] + sheet[2]) / 2
        # The world's own shape under a point (skipping the staff lines and the faint light rays drawn over it)
        colour = lambda py: page.evaluate("""([x, y]) => { const e = document.elementsFromPoint(x, y)
            .find(e => e.closest('.world') && e.tagName !== 'g' && !e.closest('[opacity]')); return e ? e.getAttribute('fill') : 'none' }""", [cx + 140, py])
        sky, sea, sand = colour(y(260)), colour(y(380)), colour(y(546))
        assert "skyG" in sky, f"sky above middle C (got {sky})"
        assert "seaG" in sea, f"the sea below it (got {sea})"
        assert sand not in ("none", sky, sea), "a strip of sand under the bass staff"
        # The water's edge lies between Charlie's middle-C line (320) and the top bass line (360), away from both.
        edge = page.evaluate("""() => { const p = [...document.querySelectorAll('#staff .world path')].find(e => e.getAttribute('fill') === 'url(#seaG)');
            const b = p.getBBox(); return b.y }""")
        assert 328 <= edge <= 340, f"water's edge at {edge}"
        # The land, as in Under the Sea: a sand beach under Charlie Cat (middle C, x 345), then flat grass from just past him.
        land = page.evaluate("""() => [...document.querySelectorAll('#staff .world .land path[fill]')].map(p => {
            const b = p.getBBox(); return [p.getAttribute('fill'), b.x, b.y] })""")
        beach = [l for l in land if "sand" in l[0]]
        grass = [l for l in land if "grass" in l[0]]
        assert beach and beach[0][1] < 345 < grass[0][1] < 372, f"beach under Charlie, grass from before Donna: {land}"
        assert grass[0][2] == pytest.approx(312, abs=1), "the grass is flat at the rim of Donna's hole"
        # The strip above the staff (question and Hear button) is sky too, not the old cream card.
        top = page.evaluate("getComputedStyle(document.querySelector('#stage .sheet')).backgroundColor")
        assert top != "rgb(255, 253, 246)", "the question strip is sky, not cream"
        assert page.problems == []
    finally:
        context.close()


@pytest.mark.parametrize("game,spare", [("who-lives-here", 0.08), ("note-flash", 0.2)])
@pytest.mark.parametrize("size", ["ipad-portrait", "phone"])
def test_held_upright_the_staff_fills_its_card(browser_setup, base_url, game, spare, size):
    # Taylor (2026-11-28): make the upright views look like the iPad on its side, where the staff fills the card.
    # Counter-example: before, an upright iPad showed about a quarter of the card as empty sky above the staff.
    # The answers take the room instead. Note Flash's letter keys stop at 190px tall (a fifth of the screen on a big iPad), so a little sky may stay.
    context, page = open_game(browser_setup, base_url, game, size)
    try:
        sheet = box(page, "#stage .sheet")
        a, d = page.evaluate("(() => { const m = document.querySelector('#staff').getScreenCTM(); return [m.a, m.d] })()")
        width, height = sheet[2] - sheet[0] - 6, sheet[3] - sheet[1] - 6
        assert 600 * a >= 0.97 * width, "the staff spans the card's width"
        empty = (height - 54 - 470 * d) / height
        assert empty <= spare, f"{empty:.0%} of the card is spare sky"
        buttons = page.locator(".choice, .lk").evaluate_all("els => els.map(e => e.getBoundingClientRect().height)")
        assert min(buttons) >= 66, "and the answers are big targets"
    finally:
        context.close()


@pytest.mark.parametrize("game", ["who-lives-here", "note-flash"])
def test_the_world_is_meet_the_friends_scene(browser_setup, base_url, game):
    # Taylor (2026-11-29): Who Lives Here? and Note Flash should have the same background as Meet the Friends.
    # Counter-example: PR #19's quiz world was a paler copy with no seaweed or bubbles.
    context, page = open_game(browser_setup, base_url, game)
    try:
        fills = page.evaluate("""() => { const f = sel => { const e = document.querySelector(sel); return e ? getComputedStyle(e).fill : null };
            return { sea: getComputedStyle(document.querySelector('#seaG stop:last-child')).stopColor,
                     grass: f('#staff .world .land path[fill="var(--grass)"]'), sand: f('#staff .world .sand') } }""")
        meet = context.new_page()
        meet.goto(base_url + "under-the-sea/")
        meet.click('#sectionSeg button[data-v="all"]')
        want = meet.evaluate("""() => { const f = sel => getComputedStyle(document.querySelector(sel)).fill;
            return { sea: getComputedStyle(document.querySelector('#seaG stop:last-child')).stopColor,
                     grass: f('#world .land path[fill="var(--grass)"]'), sand: f('#world .sand') } }""")
        assert fills == want, "the same sea, grass and sand colours as Meet the Friends"
        world = page.locator("#staff .world")
        assert world.locator(".weed").count() >= 4 and world.locator(".bubble").count() >= 4, "seaweed and bubbles"
        # Taylor (2026-11-29): just the background, no homes: they would be a crutch for the answer.
        assert world.locator(".tree").count() == 0, "no tree"
        assert world.locator('path[fill="#E84B3C"], ellipse[fill="#5B3A22"], rect[fill="#A0673A"]').count() == 0, "no tent, hole or log"
        # Every note keeps a pale outline, so the ink stays clear over the deep sea, the tree and the homes.
        assert page.locator("#noteG .note .halo").count() >= 1
        assert page.problems == []
    finally:
        context.close()
