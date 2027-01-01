"""The friends' shop (specs/my-stars.md): stars from playing, trying on and buying things, this week's progress,
tricky friends coming back, and the automatic level up. Everything stays in this device's storage."""
import json

import pytest

from helpers import answer_flash, answer_who, clean, fast_timers, play, skip

KEY = "under-the-c:rewards"


def seed(page, base_url, **record):
    """Give this device a saved record before any page loads (plus the right hand, so Level 2 is possible)."""
    page.goto(base_url + "parents/")
    page.evaluate("([k, v]) => { localStorage.setItem(k, v); localStorage.setItem('under-the-c:friends', 'charlie,donna,ellie,felix,gracie,archie,bella,carl') }",
                  [KEY, json.dumps(record)])


def saved(page):
    return json.loads(page.evaluate(f"localStorage.getItem('{KEY}')") or "{}")


def start_who(page, base_url, query=""):
    page.goto(base_url + "who-lives-here/" + query)
    page.click("#playBtn")
    page.wait_for_selector('#stage[data-phase="id"]')


def test_a_new_device_can_try_things_on_but_not_buy(page, base_url):
    page.goto(base_url + "my-stars/")
    assert page.locator("#balance strong").inner_text() == "0"
    assert page.locator("#items .item").count() == 15
    assert page.locator("#friends button").count() == 15
    assert page.locator(".item.own").count() == 0
    assert page.locator("#weekNotes").inner_text() == "0"
    assert "Play a game" in page.locator("#weekFresh").inner_text()
    page.click('.item[data-item="fries"]')
    assert page.locator('#model [data-thing="fries"]').count() == 1, "Charlie is trying the fries"
    assert "10 more stars" in page.locator("#say").inner_text()
    assert page.locator("#buyBtn").is_disabled()
    page.click('.item[data-item="fries"]')
    assert page.locator("#model .outfit").count() == 0, "tapping again puts them back"
    assert not page.locator("#buyBtn").is_visible()
    assert saved(page).get("owned", []) == []
    clean(page)


def test_the_shop_has_no_holiday_theme(page, base_url):
    seed(page, base_url, stars=5, owned=["charlie", "backdrop"])  # a save from the Christmas shop
    page.goto(base_url + "my-stars/")
    assert "christmas" not in page.locator(".board .shop, .top").all_inner_texts().__str__().lower()
    assert page.locator("#balance strong").inner_text() == "45", "the stars spent on Christmas come back"
    assert "got your stars back" in page.locator("#say").inner_text()
    page.click('.item[data-item="cap"]')
    page.click("#buyBtn")
    page.reload()
    assert page.locator("#balance strong").inner_text() == "35", "and only once"
    start_who(page, base_url)
    assert page.locator("#staff .world .xmas").count() == 0


def test_a_quick_perfect_game_earns_two_stars_a_round(page, base_url):
    fast_timers(page)
    start_who(page, base_url)
    assert page.locator("#starCount").inner_text().strip() == "0"
    answer_who(page)
    skip(page)
    assert page.locator("#starCount").inner_text().strip() == "2"
    play(page, answer_who, 9)
    page.wait_for_selector("#finish:not([hidden])")
    assert "+20 stars" in page.locator("#earned").inner_text()
    assert "Spend your 20 stars" in page.locator("#shopLink").inner_text()
    assert page.get_attribute("#shopLink", "href") == "../my-stars/"
    r = saved(page)
    assert r["stars"] == 20 and r["week"]["notes"] == 10 and r["week"]["games"] == 1
    clean(page)


def test_a_slow_answer_earns_one_star_and_a_miss_none(page, base_url):
    fast_timers(page)
    start_who(page, base_url)
    skip(page, 4000)  # thinking for four seconds
    answer_who(page)
    skip(page)
    assert page.locator("#starCount").inner_text().strip() == "1"
    page.wait_for_selector('#stage[data-phase="id"]')
    target = page.get_attribute("#stage", "data-target")
    page.locator(f'.choice:not([data-i="{target}"])').first.click()
    page.click(f'.choice[data-i="{target}"]')
    skip(page)
    assert page.locator("#starCount").inner_text().strip() == "1"


def test_note_flash_earns_stars_too(page, base_url):
    fast_timers(page)
    page.goto(base_url + "note-flash/")
    page.click("#playBtn")
    play(page, answer_flash, 10)
    page.wait_for_selector("#finish:not([hidden])")
    assert "+20 stars" in page.locator("#earned").inner_text()


def test_a_bought_thing_is_worn_in_every_game(page, base_url):
    seed(page, base_url, stars=25)
    page.goto(base_url + "my-stars/")
    page.click('.item[data-item="fries"]')
    assert page.locator("#balance strong").inner_text() == "25", "trying on is free"
    page.click("#buyBtn")
    assert page.locator('.item[data-item="fries"].own.on').count() == 1
    assert page.locator("#balance strong").inner_text() == "15"
    assert "Yours now" in page.locator("#say").inner_text()
    page.goto(base_url + "who-lives-here/")
    assert page.locator('#friends .fr[data-i="7"] [data-thing="fries"]').count() == 1
    assert page.locator('#friends .fr[data-i="8"] .outfit').count() == 0, "Donna has nothing on yet"
    page.goto(base_url)
    assert page.locator("#myStarsN").inner_text() == "15"
    clean(page)


def test_every_friend_can_wear_what_was_bought_and_take_it_off(page, base_url):
    seed(page, base_url, stars=0, owned=["cap", "crown"], looks={"charlie": {"head": "cap"}})
    page.goto(base_url + "my-stars/")
    page.click('#friends [data-friend="donna"]')
    assert page.locator("#modelName").inner_text() == "Donna Dog"
    page.click('.item[data-item="cap"]')
    page.click('.item[data-item="crown"]')
    assert saved(page)["looks"] == {"charlie": {"head": "cap"}, "donna": {"head": "crown"}}, "one hat at a time"
    page.click('.item[data-item="crown"]')
    assert page.locator("#model .outfit").count() == 0
    assert saved(page)["owned"] == ["cap", "crown"], "taking it off keeps it"
    page.click('#friends [data-friend="charlie"]')
    page.click('.item[data-item="wizard"]')
    page.click('.item[data-item="cap"]')
    assert page.locator('#model [data-thing="cap"]').count() == 1, "back from trying a hat to the one Charlie owns"


@pytest.mark.parametrize("size", [(1080, 740), (810, 1000), (1024, 1366), (390, 844)])
def test_the_whole_shop_shows_without_scrolling(browser_setup, base_url, size):
    browser, _ = browser_setup
    context = browser.new_context(viewport={"width": size[0], "height": size[1]}, has_touch=True)
    page = context.new_page()
    page.goto(base_url + "my-stars/")
    before = page.locator(".shop").bounding_box()
    page.click('.item[data-item="crown"]')
    assert page.locator(".shop").bounding_box() == before, "trying something on never moves the shelves"
    assert before["y"] + before["height"] <= size[1], "every shelf is on screen"
    assert page.evaluate("document.documentElement.scrollWidth") <= size[0]
    small = page.locator("#friends button, .item, #buyBtn").evaluate_all(
        "els => els.map(e => e.getBoundingClientRect()).filter(b => b.height < 44 || b.width < 40).length")
    assert small == 0, "everything is big enough to tap"
    context.close()


def test_this_week_shows_notes_games_and_new_friends(page, base_url):
    fast_timers(page)
    start_who(page, base_url)
    play(page, answer_who, 10)
    page.wait_for_selector("#finish:not([hidden])")
    page.goto(base_url + "my-stars/")
    assert page.locator("#weekNotes").inner_text() == "10"
    assert page.locator("#weekGames").inner_text() == "1"
    assert page.locator("#weekStars").inner_text() == "20"
    assert page.locator("#weekFresh svg").count() >= 2
    assert "Nothing is sent" in page.locator(".private").inner_text()
    clean(page)


def test_a_new_week_starts_fresh_and_shows_last_week(page, base_url):
    seed(page, base_url, stars=5, week={"start": "2020-01-06", "notes": 30, "games": 3, "stars": 40, "fresh": ["charlie"]})
    page.goto(base_url + "my-stars/")
    assert page.locator("#weekNotes").inner_text() == "0"
    assert page.locator("#lastWeek").inner_text() == "Last week: 30 notes in 3 games"
    assert page.locator("#balance strong").inner_text() == "5"


def first_note(browser_setup, base_url, miss):
    """The first note of a left-hand game on a device with these tricky friends saved. The page's dice are fixed at
    0.3 for the test only, so the only difference between two runs is the saved record."""
    browser, options = browser_setup
    context = browser.new_context(**options)
    page = context.new_page()
    page.add_init_script("Math.random = () => 0.3")
    seed(page, base_url, miss=miss)
    page.evaluate("localStorage.setItem('under-the-c:friends', 'coco,daisy,eddie,finn,gary,annie,benny,charlie')")
    start_who(page, base_url)
    note = int(page.get_attribute("#stage", "data-target"))
    context.close()
    return note


def test_a_missed_friend_comes_back_more_often(browser_setup, base_url):
    # Same dice: a plain pick of eight lands on Eddie, but Coco, missed often (counting five times), takes the pick.
    # How much more often over many games is unit tested in tests/unit/rewards.test.js.
    assert first_note(browser_setup, base_url, {}) == 2
    assert first_note(browser_setup, base_url, {"coco": 4}) == 0


def test_missing_a_friend_makes_it_tricky_and_naming_it_right_eases_it(page, base_url):
    fast_timers(page)
    page.goto(base_url + "parents/")
    page.evaluate("localStorage.setItem('under-the-c:friends', 'coco,daisy,eddie,finn,gary,annie,benny,charlie')")
    start_who(page, base_url)
    target = page.get_attribute("#stage", "data-target")
    page.locator(f'.choice:not([data-i="{target}"])').first.click()
    page.click(f'.choice[data-i="{target}"]')
    skip(page)
    name = ["coco", "daisy", "eddie", "finn", "gary", "annie", "benny", "charlie"][int(target)]
    assert saved(page)["miss"] == {name: 2}


def test_a_seed_link_ignores_tricky_friends(page, base_url):
    fast_timers(page)
    start_who(page, base_url, "?seed=6")
    plain = [answer_who(page) for _ in range(1)] + play(page, answer_who, 4)
    seed(page, base_url, miss={"coco": 4, "eddie": 4})
    page.evaluate("localStorage.setItem('under-the-c:friends', 'coco,daisy,eddie,finn,gary,annie,benny,charlie')")
    start_who(page, base_url, "?seed=6")
    again = [answer_who(page) for _ in range(1)] + play(page, answer_who, 4)
    assert again == plain


def test_quick_answers_move_up_to_level_2_and_the_kid_can_still_choose(page, beta_url):
    fast_timers(page)
    start_who(page, beta_url)
    play(page, answer_who, 10)
    page.wait_for_selector("#finish:not([hidden])")
    assert page.locator("#levelUp").is_visible()
    page.click("#againBtn")
    page.wait_for_selector('#stage[data-level="2"][data-phase="id"]')
    page.click("#settingsBtn")
    assert page.get_attribute('#levelSeg [data-v="2"]', "aria-checked") == "true"
    page.click('#levelSeg [data-v="1"]')
    page.click("#playBtn")
    page.wait_for_selector('#stage[data-level="1"][data-phase="id"]')


def test_slow_answers_stay_on_level_1(page, base_url):
    seed(page, base_url)
    fast_timers(page)
    start_who(page, base_url)
    for _ in range(10):
        skip(page, 4000)
        answer_who(page)
        skip(page)
    page.wait_for_selector("#finish:not([hidden])")
    assert not page.locator("#levelUp").is_visible()


def test_the_beta_copy_keeps_its_own_stars(page, base_url, beta_url):
    seed(page, base_url, stars=50)
    page.goto(beta_url + "my-stars/")
    assert page.locator("#balance strong").inner_text() == "0"


def test_on_a_phone_the_finish_card_still_fits_the_stars_and_buttons(phone, base_url):
    fast_timers(phone)
    start_who(phone, base_url)
    play(phone, answer_who, 10)
    phone.wait_for_selector("#finish:not([hidden])")
    card = phone.locator("#finish").bounding_box()
    for sel in ["#earned .got", "#shopLink", "#againBtn", "#changeBtn", "#finishMsg"]:
        box = phone.locator(sel).bounding_box()
        assert box["y"] >= card["y"] - 1 and box["y"] + box["height"] <= card["y"] + card["height"] + 1, f"{sel} is inside the card"


def test_the_beta_home_has_its_own_star_button(page, beta_url):
    page.goto(beta_url + "parents/")
    page.evaluate("localStorage.setItem('under-the-c-beta:rewards', JSON.stringify({ stars: 15 }))")
    page.goto(beta_url)
    assert page.locator("#myStarsN").inner_text() == "15"
    assert page.get_attribute("#myStars", "href") == "my-stars/"


def test_every_thing_stays_inside_every_friends_box(page, base_url):
    page.goto(base_url + "my-stars/")
    outside = page.evaluate("""async () => {
        const { charSVG } = await import('../kit/characters.js');
        const { THINGS } = await import('../kit/wardrobe.js');
        const { NOTES } = await import('../kit/notes.js');
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '-44 -44 88 88'); svg.style.width = '88px'; svg.style.height = '88px';
        document.body.appendChild(svg);
        const bad = [];
        for (const n of NOTES) for (const t of THINGS) {
            svg.innerHTML = charSVG(n.id, { [t.place]: t.id });
            const s = svg.getBoundingClientRect(), b = svg.querySelector('.outfit').getBoundingClientRect();
            // Boxes in a turned group come out a little big, so allow two pixels
            if (b.left < s.left - 2 || b.top < s.top - 2 || b.right > s.right + 2 || b.bottom > s.bottom + 2)
                bad.push([n.id, t.id, b.left - s.left, b.top - s.top, s.right - b.right, s.bottom - b.bottom].join(' '));
        }
        svg.remove();
        return bad;
    }""")
    assert outside == [], outside


def test_dressed_friends_still_sit_on_their_own_line_or_space(page, base_url):
    # Every friend dressed: in Meet the Friends (Everyone) each friend's own face is still centred on its note's line
    # or space, exactly where it sits undressed; the outfit is only drawn around it.
    ids = ["coco", "daisy", "eddie", "finn", "gary", "annie", "benny", "charlie", "donna", "ellie", "felix", "gracie", "archie", "bella", "carl"]
    steps = list(range(-7, 8))
    spots = {}
    outfit = {"head": "crown", "face": "glasses", "neck": "scarf", "hand": "teddy"}
    for looks in ({}, {i: outfit for i in ids}):
        seed(page, base_url, owned=list(outfit.values()), looks=looks)
        page.goto(base_url + "under-the-sea/")
        page.click('[data-v="all"]')
        dressed = page.locator("#world .char").evaluate_all("els => els.filter(e => e.querySelector('.outfit')).length")
        assert dressed == len(looks)
        spots[bool(looks)] = page.locator("#world .char").evaluate_all("""els => els.map(e => {
            const m = /translate\\(([-\\d.]+)[ ,]+([-\\d.]+)\\)/.exec(e.getAttribute('transform'));
            return [Number(e.dataset.i), Number(m[1]), Number(m[2])];
        })""")
    assert spots[True] == spots[False], "dressing a friend never moves it"
    for i, _, y in spots[True]:
        assert y == 320 - steps[i] * 20, f"{ids[i]} sits on its own line or space"


@pytest.mark.parametrize("game,answer", [("who-lives-here/", answer_who), ("note-flash/", answer_flash)])
def test_the_circles_never_cover_the_star_count_on_a_phone(page, base_url, game, answer):
    # Counter-example: in Safari the circles grew after the first answer and the last ones hid the star by the count.
    fast_timers(page)
    page.set_viewport_size({"width": 390, "height": 664})
    seed(page, base_url, stars=98, earned=98)
    page.goto(base_url + game)
    page.click("#playBtn")
    for done in range(3):
        last, count = page.locator(".slot").last.bounding_box(), page.locator("#starCount").bounding_box()
        assert last["x"] + last["width"] <= count["x"], f"after {done} answers"
        answer(page)
        page.wait_for_selector(f'.slot.now[data-r="{done + 1}"]')
