"""Who Lives Here?: Level 1 (name the friend) and Level 2 (two friends, then step or skip), after the shared setup screen."""
from helpers import LEFT, RIGHT, answer_who, clean, fast_timers, play, skip


def start(page, base_url, query=""):
    """Open the game and press Play on the setup screen with this device's last choices."""
    page.goto(base_url + "who-lives-here/" + query)
    page.click("#playBtn")
    page.wait_for_selector('#stage[data-phase="id"]')


def test_level_1_left_hand_plays_ten_rounds_of_left_hand_notes(page, base_url):
    # One of the few tests that plays a whole game at real speed, waiting out every pause (about 25 seconds).
    start(page, base_url)
    seen = [answer_who(page) for _ in range(10)]
    page.wait_for_selector("#finish:not([hidden])", timeout=5000)
    assert set(seen) <= LEFT
    assert all(a != b for a, b in zip(seen, seen[1:])), "no note twice in a row"
    assert page.locator(".slot.filled").count() == 10
    assert page.locator(".slot .star").count() == 10
    assert "Every round right" in page.locator("#finishMsg").inner_text()
    assert page.evaluate("localStorage.getItem('under-the-c:gamesFinished')") == "1"
    clean(page)  # local testing never sends a count


def test_three_different_friends_to_choose_from(page, base_url):
    start(page, base_url)
    ids = page.locator(".choice").evaluate_all("els => els.map(e => e.dataset.i)")
    assert len(ids) == 3 and len(set(ids)) == 3
    assert page.get_attribute("#stage", "data-target") in ids


def test_a_wrong_pick_is_gentle_and_costs_the_star(page, base_url):
    start(page, base_url)
    target = page.get_attribute("#stage", "data-target")
    wrong = page.locator(f'.choice:not([data-i="{target}"])').first
    wrong.click()
    assert "Try again" in page.locator("#ask").inner_text()
    assert "no" in wrong.get_attribute("class")
    page.click(f'.choice[data-i="{target}"]')
    page.wait_for_selector(".slot.filled")
    assert page.locator(".slot .star").count() == 0


def test_the_next_circle_never_covers_a_stickers_star_on_a_phone(page, base_url):
    # Counter-example: circles sit close together on a phone, and the next one hid the star's right side.
    fast_timers(page)
    page.set_viewport_size({"width": 390, "height": 664})
    start(page, base_url)
    answer_who(page)
    page.wait_for_selector('.slot.now[data-r="1"]')
    gap = page.evaluate("""() => {
      const star = document.querySelector('.slot[data-r="0"] .star').getBoundingClientRect();
      const next = document.querySelector('.slot[data-r="1"]').getBoundingClientRect();
      return next.left - star.right }""")
    on_top = [int(page.locator(f'.slot[data-r="{r}"]').evaluate("el => getComputedStyle(el).zIndex.replace('auto', '0')")) for r in (0, 1)]
    assert gap >= 3 or on_top[0] > on_top[1], "the star is clear of the next circle and its ring, or drawn over them"


def test_right_hand_only_asks_right_hand_notes(page, base_url):
    fast_timers(page)
    page.goto(base_url + "who-lives-here/")
    page.click('#handSeg button[data-v="right"]')
    page.click("#playBtn")
    seen = play(page, answer_who, rounds=4)
    assert set(seen) <= RIGHT


def test_level_2_names_both_friends_then_step_or_skip(page, beta_url):
    fast_timers(page)
    page.goto(beta_url + "who-lives-here/")
    page.click('#levelSeg button[data-v="2"]')
    page.click("#playBtn")
    play(page, answer_who, rounds=2)
    page.wait_for_selector('#stage[data-phase="interval"]')
    assert page.locator(".choice.int").count() == 2
    answer = page.get_attribute("#stage", "data-answer")
    assert answer in ("step", "skip")
    page.click(f'.choice[data-int="{answer}"]')
    assert page.locator("#ask").inner_text().lower().startswith(f"a {answer}")
    skip(page)
    page.wait_for_selector(".slot.filled.pair")
    clean(page)


def test_low_c_has_its_stem_up(page, base_url):
    # Seeds make the deal repeatable, so this finds the same low-C game every run.
    for seed in range(1, 200):
        start(page, base_url, f"?seed={seed}")
        if page.get_attribute("#stage", "data-target") == "0":
            assert page.get_attribute("#note0", "data-stem") == "up"
            return
    raise AssertionError("no seed from 1 to 199 starts on low C")


def test_a_seed_deals_the_same_game_every_time(page, base_url):
    firsts = []
    for _ in range(2):
        start(page, base_url, "?seed=21")
        firsts.append(page.get_attribute("#stage", "data-target"))
    assert firsts[0] == firsts[1]


def test_setup_comes_first_and_the_friends_are_shared_with_note_flash(page, base_url):
    fast_timers(page)
    page.goto(base_url + "note-flash/")
    page.click('#handSeg button[data-v="right"]')
    for i in (11, 12, 13, 14):  # Note Flash: Charlie, Donna, Ellie, Felix
        page.click(f'.fr[data-i="{i}"]')
    page.click("#playBtn")
    page.goto(base_url + "who-lives-here/")
    assert page.locator("#setup").is_visible() and page.locator("#game").is_hidden()
    on = page.locator('.fr[aria-pressed="true"]').evaluate_all("els => els.map(e => Number(e.dataset.i))")
    assert on == [7, 8, 9, 10]
    page.click("#playBtn")
    seen = set(play(page, answer_who, rounds=6))
    assert seen <= {7, 8, 9, 10}
    clean(page)


def test_settings_icon_reopens_setup(page, base_url):
    start(page, base_url)
    page.click("#settingsBtn")
    assert page.locator("#setup").is_visible()
    assert page.locator("#levelSeg").is_visible()
    page.keyboard.press("1")  # keys on the setup screen never answer
    assert page.locator("#setup").is_visible()
