"""My Stars and the Christmas pack (specs/my-stars.md): stars from playing, the Christmas shop, this week's progress,
tricky friends coming back, and the automatic level up. Everything stays in this device's storage."""
import json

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


def test_a_new_device_has_no_stars_and_every_outfit_is_wrapped(page, base_url):
    page.goto(base_url + "my-stars/")
    assert page.locator("#balance strong").inner_text() == "0"
    assert page.locator("#items .item").count() == 15
    assert page.locator(".item.own").count() == 0
    assert page.locator("#weekNotes").inner_text() == "0"
    assert "Play a game" in page.locator("#weekFresh").inner_text()
    page.click('.item[data-item="charlie"]')
    assert "10 more stars" in page.locator("#say").inner_text()
    assert page.locator(".item.own").count() == 0, "nothing is bought without enough stars"
    clean(page)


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


def test_stars_buy_an_outfit_that_the_friend_then_wears_in_every_game(page, base_url, beta_url):
    seed(page, base_url, stars=25)
    page.goto(base_url + "my-stars/")
    page.click('.item[data-item="charlie"]')
    assert page.locator('.item[data-item="charlie"].own').count() == 1
    assert page.locator('.item[data-item="charlie"] .outfit').count() >= 1, "Charlie is dressed"
    assert page.locator("#balance strong").inner_text() == "15"
    assert "Merry Christmas, Charlie Cat" in page.locator("#say").inner_text()
    page.goto(base_url + "who-lives-here/")
    assert page.locator('#friends .fr[data-i="7"] .outfit').count() >= 1
    assert page.locator('#friends .fr[data-i="8"] .outfit').count() == 0, "Donna is not dressed yet"
    page.goto(base_url)
    assert not page.locator("#myStars").is_visible(), "the public home keeps its landing until beta goes to main"
    clean(page)


def test_the_backdrop_dresses_the_world_and_the_switch_takes_it_all_off(page, base_url):
    seed(page, base_url, stars=40, owned=["ellie"])
    page.goto(base_url + "my-stars/")
    page.click('.item[data-item="backdrop"]')
    assert page.locator('.item[data-item="backdrop"].own').count() == 1
    assert page.locator("#balance strong").inner_text() == "10"
    start_who(page, base_url)
    assert page.locator("#staff .world .xmas").count() == 1
    assert page.locator("#staff .world .xmas .flake").count() > 10
    page.goto(base_url + "under-the-sea/")
    page.click('[data-v="right"]')
    assert page.locator("#world .tree .trim").count() == 1, "the big tree is trimmed"
    page.goto(base_url + "my-stars/")
    page.click('#wearSeg [data-v="off"]')
    start_who(page, base_url)
    assert page.locator("#staff .world .xmas").count() == 0
    assert page.locator(".outfit").count() == 0
    assert saved(page)["owned"] == ["ellie", "backdrop"], "turning it off keeps what was bought"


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
    page.evaluate("localStorage.setItem('under-the-c:friends', 'coco,daisy,eddie,finn,goldie,annie,benny,charlie')")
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
    page.evaluate("localStorage.setItem('under-the-c:friends', 'coco,daisy,eddie,finn,goldie,annie,benny,charlie')")
    start_who(page, base_url)
    target = page.get_attribute("#stage", "data-target")
    page.locator(f'.choice:not([data-i="{target}"])').first.click()
    page.click(f'.choice[data-i="{target}"]')
    skip(page)
    name = ["coco", "daisy", "eddie", "finn", "goldie", "annie", "benny", "charlie"][int(target)]
    assert saved(page)["miss"] == {name: 2}


def test_a_seed_link_ignores_tricky_friends(page, base_url):
    fast_timers(page)
    start_who(page, base_url, "?seed=6")
    plain = [answer_who(page) for _ in range(1)] + play(page, answer_who, 4)
    seed(page, base_url, miss={"coco": 4, "eddie": 4})
    page.evaluate("localStorage.setItem('under-the-c:friends', 'coco,daisy,eddie,finn,goldie,annie,benny,charlie')")
    start_who(page, base_url, "?seed=6")
    again = [answer_who(page) for _ in range(1)] + play(page, answer_who, 4)
    assert again == plain


def test_quick_answers_move_up_to_level_2_and_the_kid_can_still_choose(page, base_url):
    seed(page, base_url)
    fast_timers(page)
    start_who(page, base_url)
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


def test_the_beta_home_has_a_star_button_with_the_stars_to_spend(page, beta_url):
    page.goto(beta_url + "parents/")
    page.evaluate("localStorage.setItem('under-the-c-beta:rewards', JSON.stringify({ stars: 15 }))")
    page.goto(beta_url)
    assert page.locator("#myStarsN").inner_text() == "15"
    assert page.get_attribute("#myStars", "href") == "my-stars/"


def test_every_outfit_stays_inside_its_friends_box(page, base_url):
    page.goto(base_url + "my-stars/")
    boxes = page.evaluate("""async () => {
        const { charSVG } = await import('../kit/characters.js');
        const { NOTES } = await import('../kit/notes.js');
        return NOTES.map(n => {
            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            svg.setAttribute('viewBox', '-44 -44 88 88'); svg.style.width = '88px'; svg.style.height = '88px';
            // A friend's own drawing may already reach the edge (Goldie's tail); the outfit must not reach further
            svg.innerHTML = '<g>' + charSVG(n.id, true) + '</g><g>' + charSVG(n.id, false) + '</g>';
            document.body.appendChild(svg);
            const [d, p] = [...svg.children].map(g => g.getBBox()); svg.remove();
            return [n.id, d.x - Math.min(0, p.x + 44), d.y - Math.min(0, p.y + 44),
                    d.x + d.width - Math.max(0, p.x + p.width - 44), d.y + d.height - Math.max(0, p.y + p.height - 44)];
        });
    }""")
    outside = [f"{name} {x0:.0f},{y0:.0f} to {x1:.0f},{y1:.0f}" for name, x0, y0, x1, y1 in boxes if min(x0, y0) < -44 or max(x1, y1) > 44]
    assert outside == [], outside


def test_dressed_friends_still_sit_on_their_own_line_or_space(page, base_url):
    # Every friend dressed: in Meet the Friends (Everyone) each friend's own face is still centred on its note's line
    # or space, exactly where it sits undressed; the outfit is only drawn around it.
    ids = ["coco", "daisy", "eddie", "finn", "goldie", "annie", "benny", "charlie", "donna", "ellie", "felix", "gracie", "archie", "bella", "carl"]
    steps = list(range(-7, 8))
    spots = {}
    for owned in ([], ids):
        seed(page, base_url, owned=owned)
        page.goto(base_url + "under-the-sea/")
        page.click('[data-v="all"]')
        dressed = page.locator("#world .char").evaluate_all("els => els.filter(e => e.querySelector('.outfit')).length")
        assert dressed == len(owned)
        spots[bool(owned)] = page.locator("#world .char").evaluate_all("""els => els.map(e => {
            const m = /translate\\(([-\\d.]+)[ ,]+([-\\d.]+)\\)/.exec(e.getAttribute('transform'));
            return [Number(e.dataset.i), Number(m[1]), Number(m[2])];
        })""")
    assert spots[True] == spots[False], "dressing a friend never moves it"
    for i, _, y in spots[True]:
        assert y == 320 - steps[i] * 20, f"{ids[i]} sits on its own line or space"
