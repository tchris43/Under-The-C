"""Under the C: meet the friends, both hands."""
import pytest

from helpers import clean, fast_timers, skip


def test_opens_on_the_sea_friends_with_their_piano_keys(page, base_url):
    page.goto(base_url + "under-the-sea/")
    assert page.locator("#world .char").count() == 8  # seven sea friends + Charlie Cat
    assert page.locator("#piano .wkey").count() == 8
    clean(page)


def test_tapping_a_friend_shows_its_story(page, base_url):
    page.goto(base_url + "under-the-sea/")
    page.click('#world .char[data-i="3"]')
    assert page.locator("#cardName").inner_text() == "Finn Flounder"
    assert page.locator("#cardLetter").inner_text() == "F"
    assert "between the two dots" in page.locator("#cardStory").inner_text()
    assert page.locator("#hint").get_attribute("class").endswith("gone")


def test_piano_key_selects_its_friend(page, base_url):
    page.goto(base_url + "under-the-sea/")
    page.click('#piano .wkey[data-i="0"]')
    assert page.locator("#cardName").inner_text() == "Coco Clownfish"


def test_sections_show_the_right_friends(page, base_url):
    page.goto(base_url + "under-the-sea/")
    page.click('#sectionSeg button[data-v="right"]')
    assert page.locator("#world .char").count() == 8  # Charlie Cat up to Carl Chameleon
    assert page.locator("#piano .wkey").count() == 8
    page.click('#sectionSeg button[data-v="all"]')
    assert page.locator("#world .char").count() == 15
    assert page.locator("#piano .wkey").count() == 15


def test_land_friends_have_ground_that_only_shows_with_them(page, base_url):
    page.goto(base_url + "under-the-sea/")
    assert page.locator("#world .land").count() == 0  # only Charlie Cat sits above the sea here
    for section in ("right", "all"):
        page.click(f'#sectionSeg button[data-v="{section}"]')
        assert page.locator("#world .land").count() == 1
        # The ground is drawn behind the friends, so tapping a friend still picks it.
        page.click('#world .char[data-i="11"]')
        assert page.locator("#cardName").inner_text() == "Gracie Giraffe"
    clean(page)


def test_laptop_arrow_keys_walk_through_the_friends(page, base_url):
    page.goto(base_url + "under-the-sea/")
    page.keyboard.press("ArrowLeft")  # from middle C down to B
    assert page.locator("#cardName").inner_text() == "Benny Blobfish"


def test_parade_visits_every_friend_and_ends(page, base_url):
    fast_timers(page)
    page.goto(base_url + "under-the-sea/")
    page.click("#paradeBtn")
    skip(page, 8 * 420 + 400)
    assert page.locator("#paradeBtn").is_enabled()
    assert page.locator("#cardName").inner_text() == "Charlie Cat"  # the parade ends at the top, middle C
    clean(page)


# A chosen friend and the glow round it are never cut off by the edge of the scene (Charlie Cat sits at the far right).
SIZES = {"ipad-portrait": (1024, 1366), "ipad-landscape": (1366, 1024), "safari-landscape": (1080, 740), "phone": (390, 844)}


@pytest.mark.parametrize("section", ["sea", "right", "all"])
@pytest.mark.parametrize("size", SIZES)
def test_a_chosen_friends_glow_is_never_cut_off(browser_setup, base_url, size, section):
    if size == "phone" and section == "all":
        pytest.skip("Everyone is hidden on a phone")
    browser, _ = browser_setup
    w, h = SIZES[size]
    context = browser.new_context(viewport={"width": w, "height": h}, has_touch=True)
    page = context.new_page()
    try:
        page.goto(base_url + "under-the-sea/")
        page.click(f'#sectionSeg button[data-v="{section}"]')
        ids = page.locator("#world .char").evaluate_all("els => els.map(e => e.dataset.i)")
        for i in (ids[0], "7", ids[-1]):  # the friends at both ends, and Charlie Cat
            page.click(f'#world .char[data-i="{i}"]')
            page.wait_for_timeout(250)
            ring = page.locator(f'#world .char[data-i="{i}"]').bounding_box()  # the friend, its whiskers and its glow
            scene = page.locator("#scene").bounding_box()
            border = 3  # the scene's own outline
            assert ring["x"] >= scene["x"] + border - 0.5, f"friend {i}: glow cut off on the left"
            assert ring["y"] >= scene["y"] + border - 0.5, f"friend {i}: glow cut off at the top"
            assert ring["x"] + ring["width"] <= scene["x"] + scene["width"] - border + 0.5, f"friend {i}: glow cut off on the right"
            assert ring["y"] + ring["height"] <= scene["y"] + scene["height"] - border + 0.5, f"friend {i}: glow cut off at the bottom"
    finally:
        context.close()


# The chosen friend's piano key stays softly lit (class "chosen") until another friend or key is chosen,
# whether the friend or the key was tapped.
# Counter-example: the old 0.22-second flash (the key goes out after 400ms), or two keys left lit after a new choice.
@pytest.mark.parametrize("tap", ["friend", "key"])
def test_the_chosen_friends_key_stays_lit_until_the_next_choice(browser_setup, base_url, tap):
    browser, _ = browser_setup
    context = browser.new_context(viewport={"width": 1024, "height": 1366}, has_touch=True)
    page = context.new_page()
    target = (lambda i: f'#world .char[data-i="{i}"]') if tap == "friend" else (lambda i: f'#piano .wkey[data-i="{i}"]')
    lit = lambda: page.locator("#piano .wkey.chosen").evaluate_all("els => els.map(e => e.dataset.i)")
    try:
        page.goto(base_url + "under-the-sea/")
        page.tap(target(3))  # Finn Flounder's F
        assert lit() == ["3"], "the key lights up, and only that key"
        page.wait_for_timeout(1000)
        assert lit() == ["3"], "and stays lit"
        page.tap(target(5))  # Annie Anemone's A
        assert lit() == ["5"], "until another friend is chosen"
    finally:
        context.close()


# iPad held upright: the scene is tall, so the staff and friends grow into the sky instead of leaving it empty.
# Counter-example: the old layout, which kept the drawing 1000 units wide (sea friends about 79px across, right-hand
# friends about 79px, everyone about 65px). Fitting on one screen is checked in test_no_scroll.py.
# Everyone now has fifteen friends across the width, so they can't grow much (Taylor kept the empty sky, 2026-11-28);
# the floor is only that they stay finger-sized.
@pytest.mark.parametrize("section,least", [("sea", 100), ("right", 100), ("all", 60)])
def test_on_an_upright_ipad_the_friends_grow_into_the_sky(browser_setup, base_url, section, least):
    browser, _ = browser_setup
    context = browser.new_context(viewport={"width": 1024, "height": 1366}, has_touch=True)
    page = context.new_page()
    try:
        page.goto(base_url + "under-the-sea/")
        page.click(f'#sectionSeg button[data-v="{section}"]')
        page.wait_for_timeout(200)
        sizes = page.locator("#world .char .ring").evaluate_all("els => els.map(e => e.getBoundingClientRect().width)")
        assert min(sizes) >= least, f"friends are {min(sizes):.0f}px across (their glow); at least {least}px"
    finally:
        context.close()


# iPad on its side: Taylor kept the bigger sea and right-hand friends here too (2026-11-28).
# Counter-example: the old layout (commit fd77ac8) drew them about 83px across in iPad landscape.
@pytest.mark.parametrize("section", ["sea", "right"])
def test_on_a_sideways_ipad_the_sea_and_right_hand_friends_stay_big(browser_setup, base_url, section):
    browser, _ = browser_setup
    context = browser.new_context(viewport={"width": 1366, "height": 1024}, has_touch=True)
    page = context.new_page()
    try:
        page.goto(base_url + "under-the-sea/")
        page.click(f'#sectionSeg button[data-v="{section}"]')
        page.wait_for_timeout(200)
        sizes = page.locator("#world .char .ring").evaluate_all("els => els.map(e => e.getBoundingClientRect().width)")
        assert min(sizes) >= 100, f"friends are {min(sizes):.0f}px across (their glow); at least 100px"
    finally:
        context.close()


# Every friend sits clearly on its own line or space, at every size: centred on it, and never on top of a neighbour.
# Counter-example: friends drawn too big for the gaps between them (heads overlap), or placed a step off their note.
STEPS = {i: s for i, s in enumerate([-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7])}


@pytest.mark.parametrize("section", ["sea", "right", "all"])
@pytest.mark.parametrize("size", SIZES)
def test_every_friend_sits_clearly_on_its_own_line_or_space(browser_setup, base_url, size, section):
    if size == "phone" and section == "all":
        pytest.skip("Everyone is hidden on a phone")
    browser, _ = browser_setup
    w, h = SIZES[size]
    context = browser.new_context(viewport={"width": w, "height": h}, has_touch=True)
    page = context.new_page()
    try:
        page.goto(base_url + "under-the-sea/")
        page.click(f'#sectionSeg button[data-v="{section}"]')
        page.wait_for_timeout(200)
        # Screen y of two staff lines: treble line 1 (step 2, y 280) and bass line 1 (step -10, y 520).
        line_y = page.evaluate("""() => Object.fromEntries([...document.querySelectorAll('#world line')]
            .filter(l => l.getAttribute('y1') === l.getAttribute('y2'))
            .map(l => [l.getAttribute('y1'), l.getBoundingClientRect().top + l.getBoundingClientRect().height / 2]))""")
        y280, y520 = line_y["280"], line_y["520"]
        per_step = (y520 - y280) / 12  # screen px between a line and the next space
        friends = page.locator("#world .char").evaluate_all("""els => els.map(e => {
            const r = e.querySelector('.ring').getBoundingClientRect();
            return [Number(e.dataset.i), r.left + r.width / 2, r.top + r.height / 2, r.width] })""")
        for i, x, y, ring in friends:
            want = y280 + (2 - STEPS[i]) * per_step
            assert abs(y - want) <= per_step * 0.25, f"friend {i} is {abs(y - want):.1f}px off its line or space"
        head = 42 / 80  # a friend's round head (radius about 21) against its glow (radius 40)
        for (i, x0, _, ring), (j, x1, _, _) in zip(friends, friends[1:]):
            assert x1 - x0 >= ring * head, f"friends {i} and {j} overlap: {x1 - x0:.0f}px apart, heads {ring * head:.0f}px"
    finally:
        context.close()


# 4. On a phone, Everyone (all fifteen friends and keys) is hidden: the keys and friends would be too small for small
#    fingers. A phone that had Everyone saved opens on Under the Sea instead. (Taylor 2026-11-28)
def test_a_phone_has_no_everyone_button(phone, base_url):
    # Counter-example: without the phone rule the Everyone button shows at 390px wide.
    phone.goto(base_url + "under-the-sea/")
    assert phone.locator('#sectionSeg button[data-v="all"]').is_hidden()
    assert phone.locator('#sectionSeg button[data-v="right"]').is_visible()
    assert phone.locator('#sectionSeg button[data-v="sea"]').is_visible()


def test_a_phone_with_everyone_saved_opens_on_the_sea_friends(phone, base_url):
    # Counter-example: without the fallback the phone opens on all fifteen friends with no button lit.
    phone.goto(base_url + "under-the-sea/")
    phone.click('#sectionSeg button[data-v="right"]')
    key = phone.evaluate("Object.keys(localStorage).find(k => k.endsWith('sea-section'))")
    phone.evaluate(f"localStorage.setItem({key!r}, 'all')")
    phone.reload()
    assert phone.locator("#world .char").count() == 8
    assert phone.locator('#sectionSeg button[data-v="sea"]').get_attribute("aria-checked") == "true"


def test_turning_to_a_phone_width_leaves_everyone(browser_setup, base_url):
    # Counter-example: without the change listener the narrow window keeps showing all fifteen friends.
    browser, _ = browser_setup
    context = browser.new_context(viewport={"width": 844, "height": 390}, has_touch=True)
    page = context.new_page()
    try:
        page.goto(base_url + "under-the-sea/")
        page.click('#sectionSeg button[data-v="all"]')
        assert page.locator("#world .char").count() == 15
        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(200)
        assert page.locator("#world .char").count() == 8
        assert page.locator('#sectionSeg button[data-v="sea"]').get_attribute("aria-checked") == "true"
    finally:
        context.close()


# The introduction leads on to the game (specs/under-the-sea.md 1, 1a).
@pytest.mark.parametrize("size", [(1080, 740), (810, 1000), (390, 844)], ids=["ipad-side", "ipad-upright", "phone"])
def test_it_says_under_the_c_and_leads_on_to_the_game(browser_setup, base_url, size):
    # Counter-example: a new kid taps friends for a while and never finds out there is a game after this.
    browser, _ = browser_setup
    context = browser.new_context(viewport={"width": size[0], "height": size[1]}, has_touch=True)
    page = context.new_page()
    try:
        page.goto(base_url + "under-the-sea/")
        assert page.locator("#tagline").inner_text() == "Meet each friend. Then play the game!"
        assert page.locator('#sectionSeg button[data-v="sea"]').text_content() == "Under the C (left hand)"
        assert "below middle C" in page.locator("#seaTag").text_content()
        assert "under the C!" in page.locator("#cardStory").inner_text()
        box = page.locator("#playBtn").bounding_box()
        assert box["height"] >= 44 and box["x"] + box["width"] <= size[0], "a full-size button on screen"
        for other in ("h1", "#paradeBtn", "#sectionSeg"):
            o = page.locator(other).bounding_box()
            apart = (o["x"] + o["width"] <= box["x"] or box["x"] + box["width"] <= o["x"]
                     or o["y"] + o["height"] <= box["y"] or box["y"] + box["height"] <= o["y"])
            assert apart, f"Play covers {other}"
        page.click("#playBtn")
        page.wait_for_url("**/who-lives-here/")
    finally:
        context.close()
