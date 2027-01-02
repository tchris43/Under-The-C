# Shared kit (site/kit/)

What every game relies on. Tests: `tests/unit/notes.test.js`, `tests/unit/logic.test.js`.

## The Note Friends (notes.js)
1. Fifteen friends, low C (C3) to the C above middle C (C5), ordered low to high.
2. Left hand: Coco Clownfish C, Daisy Dolphin D, Eddie Eel E, Finn Flounder F, Gary the Great (a great white shark) G, Annie Anemone A, Benny Blobfish B, plus Charlie Cat (middle C).
3. Right hand: Charlie Cat C, Donna Dog D, Ellie Elephant E, Felix Fox F, Gracie Giraffe G, Archie Ape A, Bella Butterfly B,
   Carl Chameleon C (the C above middle C).
4. Each friend's name starts with its letter and it lives where the story says (see notes.js `where` and `story`).
5. Stems point up below the middle line of each staff and down on or above it.
6. Notes sit left to right by pitch: low C toward the left, middle C in the middle, and high C (with its friend) inside the staff.
7. A step is next-door neighbours (line to space); a skip jumps over one (line to line, space to space).

## Choosing questions (logic.js)
8. A note never comes up twice in a row.
9. Questions only use the chosen friends.
10. Level 2 pairs are always a step or a skip, about half each.
11. Animal choices are three different friends, always including the right one and, when possible, a next-door neighbour.

## Site-wide promises (tests/e2e/test_site.py)
12. No page shows errors or contacts any other website.
13. Every page carries the content security rules and sends no referrer.
14. Every page fits a phone without sideways scrolling.
15. Buttons are at least 36px tall.
16. The beta home page links to every game, and every game links back home.
    The site is called "Note Friends" wherever a user sees it: the home heading, every page's tab title and the
    home-screen name (the repo, web address and counter keep the name Under the C, and Meet the Friends uses it for its sea view). Under the home heading, the
    line "Learn the notes one at a time". The first game is "Meet the Friends", labelled "1. Start here".
    A quiet "© 2026 Note Friends" sits beside the For parents and About links on the home page and at the foot of the parents page.
    Any page's link, pasted in a message or a post, shows the same preview: `icons/link-preview.png` (drawn from the kit,
    1200 by 630), the name and one line. These are plain tags in the page; nothing is loaded from them on our site.

## Offline app (sw.js, kit/offline.js, manifest.webmanifest)
17. After one visit, every page opens and plays with no internet (tests/e2e/test_offline.py).
18. Every file in site/ is saved for offline play; a missing one fails tests/unit/offline.test.js.
19. The site can be added to an iPad home screen, with its own name and icon; the home page explains how.
20. Each deploy stamps a new version. The app checks for updates when opened or switched back to, downloads
    them in the background, then shows "New games are ready!" with an Update button. It never reloads by itself.
21. The first visit shows no update note.
22. Adding `?seed=<number>` to a game link deals the same notes every time (a shared practice set; also keeps tests exact).

## Public and beta copies (kit/channel.js, sw.js, ui.js) — tests/unit/plays.test.js
23. The beta copy lives at /beta/ and is recognised by that folder.
24. Each copy clears only its own old offline files, never the other's; the public helper leaves /beta/ pages alone.
25. Each copy keeps its own small settings on a device.

## Counting finished games (kit/plays.js) — tests/unit/plays.test.js, test_note_flash.py, test_who_lives_here.py
26. Finishing a whole game in Note Flash or Who Lives Here? adds one to this device's count.
27. Only the public site sends, and only milestones 1 to 10 ("home-play-3", "tab-play-10plus"): no id, cookie or referrer.
28. The beta copy and local testing never send anything.
28a. How far visitors get is counted the same way, each once per device (tests/e2e/test_visits.py): "visit-home" (the home
    page opened), "visit-started" (the first friend, key or answer tapped in any game), "visit-met-friends" (in Meet the
    Friends, every friend on screen met, or Next tapped after meeting at least one) and "visit-signup" (a link to the
    sign-up form tapped). Opening a game without tapping anything is not a start.
29. The home page says plainly what is counted. Taps on locked and coming-up topics: see unlock.md.

## Shared setup screen (settings.js rules, setup.js screen)
Rules tests: `tests/unit/settings.test.js`. Screen tests: `tests/e2e/test_setup_screen.py` and each quiz game's browser tests. Under the Sea keeps its own view buttons.
30. A quiz game opens on the setup screen with this device's last choices; Play starts it; the settings icon brings it back.
30a. The very first time, a quiz game skips the setup screen and starts right away, so a new kid or parent has nothing to
    choose (`tests/e2e/test_first_game.py`). It uses an easy set, the five sea friends from low C up to G (just met in Meet the Friends), or the friends
    already chosen in another game. Its first question is a one-line hint in a yellow bubble: "Tap who lives here!" or
    "Tap the letter of this note!". The settings icon is there from the start. Leaving early keeps it a first game;
    finishing it, or pressing Play on the setup screen with a change, makes the setup screen come first from then on.
31. Friends: hand shortcuts (Left, Right, Both) or tap friends one by one, low to high. A shortcut lights up only for an exact hand.
    On a phone the Both shortcut is hidden, since fifteen piano keys would be too narrow for small fingers.
    On an iPad (either way up) the fifteen friends sit in two rows: the left hand's eight (low C to middle C), then the
    right hand's seven above middle C.
32. At least 2 friends. Level 2 needs two friends a step or skip apart; the screen says why when Play is off.
33. The chosen friends are shared by every game; answer mode, letters on keys and level are saved per game.
34. Broken saved choices fall back to the defaults. A device with no saved friends keeps its old hand choice.
    Choices, clothes and progress saved for Goldie Goldfish, who had this G before, now belong to Gary the Great.
35. The settings icon never throws away a game in progress: "Back to game", or Play with nothing changed, returns to it.
    Only a real change starts a new game. A friend still flying lands on its own note first, never on the next game.
36. On a phone the settings icon stays in the header row, and the Level choices stay one row of two buttons.

## One screen, no scrolling (kit.css one-screen layout; tests/e2e/test_no_scroll.py)
37. During play a kid never scrolls, on an iPad in Safari or from the home screen, held either way: the whole page
    fits and every answer button is on screen. The staff takes the height that's left and scales to fit; answer
    buttons stay at least 44px tall. The setup screen is for the teacher and may scroll.
    Sizes (visible area, CSS px): Safari landscape 1080x740, Safari portrait 810x1000, home-screen landscape
    1080x810, home-screen portrait 810x1080, the big iPad both ways 1024x1366 and 1366x1024, and a phone 390x844.
    Turning the iPad mid-round keeps the round and still fits.
    The home page also fits at every one of those sizes: all three games and the note about what is counted.
    Under the Sea shows every friend and every piano key fully on screen, in each of its views; when its scene
    has spare room, the sky, sea and sand fill it (never an empty strip).
    Shared layout: `body[data-screen="play"]` in kit.css; the part that should take the leftover height is `.stage`
    (quiz games) or has class `grow`.
38. In a game, the "New games are ready!" note sits in the header row, so it never covers an answer.

## The "You did it!" celebration (kit.css finish panel) — tests/e2e/test_celebration.py
39. At the end of a quiz game the celebration covers the finished game completely: no question, Hear button or staff shows through.
40. The title pops in, then the friends from the game hop in one after another, left to right.
41. The friends sit in tidy rows, all on screen: 5 + 5, or one row of 10 when the card is very wide (Safari on its side).
    The title and friends grow with the card, so on an iPad they fill it, still with no scrolling.
    On a short phone the card grows over the room of the hidden answers, so nothing in it is cut off.
42. With "reduce motion" on, nothing moves: the celebration is simply there, settled.

## The quiz staff (kit/staff.js) — tests/e2e/test_quiz_staff.py
42. Noteheads fill their line or space like real sheet music (85 to 100% of a space tall, wider than tall).
43. When a friend lands on a note, it takes the note's place: no faint note or stem shows around it.
44. A hint friend sits beside the note on the same line or space, never on top of it.
45. The staff sits in the friends' world, Meet the Friends' own background (kit/world.js) in the same colours, so the
    three games look alike: sky above middle C, the sea below it (its edge between middle C and the top bass line),
    sand under the bass staff, seaweed and bubbles, and the same land: a little sand beach under Charlie Cat, then
    flat grass from just past him. No homes and no tree: the background is the look, never a clue to the answer.
    Each note has a thin pale outline so its ink stays clear over the world.
    Held upright (iPad or phone), the staff fills its card as it does on an iPad on its side: the answers take the spare
    room and grow into bigger targets. Note Flash's letter keys stop at about a fifth of the screen (two rows of
    letters on a phone), so a little sky with a sun and clouds may stay above the staff.

## Home page (index.html, home.css) — tests/e2e/test_home.py
A device that has never played opens on the first game in start.md instead; "More games" there shows the page below.
46. Meet the Friends is one big tile with a yellow "Start free" button, so a new parent or kid knows where to tap. The
    other two games are smaller: side by side under it when held upright, stacked beside it when on its side. Together
    the tiles fill an iPad or laptop screen. The sea, a sand beach and the land's grass run along the bottom edge.
46a. That first tile makes the ad's promise before anything else: "Letters are hard. Animals are easy.", then the idea in one
    picture on the games' own staff (the note E on its line, Ellie Elephant on the same line, and the letter E), with
    "Ellie Elephant lives there. So it's an E!" under it. The staff's lines run across the whole picture at every size.
47. On a phone each of the two smaller tiles' three friends sit in one row, and its label is a snug pill, not a bar across the card.
48. The very bottom of the page is left free for a small link.

## One home page, and what is coming soon (index.html, home.css) — tests/e2e/test_home.py
49. The public site and the beta copy (/beta/) show the same home page, the three free games in order: "1. Start here"
    Meet the Friends, "2. Play" Who Lives Here? and "3. Play" Note Flash.
50. Under them, a "Coming next in the full version" row: steps and skips (made, but locked on the public site), then the same
    list as the ad (intervals, sharps and flats, loud and soft, musical terms, famous composers), each a small drawing with
    its words and no box around it, a button that opens the box in unlock.md. A "Join the waitlist" button at the top of the page, above the
    games and quieter than "Start free", so it is seen without scrolling even on a small phone, opens the sign-up form on Google Forms in a new tab and passes nothing to it (no referrer). Nothing from Google is on our page.
51. Everything is on the first screen with no scrolling, at every size in 37.
52. The iPad offline tip shows on an iPad or laptop, not on a phone.

## Stars, outfits and this week (kit/rewards.js) — specs/my-stars.md
53. Stars, what was bought in the friends' shop, this week's progress and tricky friends are kept on the device only, in
    one saved value. Importing kit/rewards.js dresses the friends (`wear` in characters.js) in what the kid chose, so
    every page draws them the same way.

## Sound wakes up on the first tap (kit/sound.js) — tests/e2e/test_sound.py
54. iPad Safari keeps sound off until a tap. The first tap or key press anywhere (usually Play) switches it on, with
    the silent blip iPad Safari needs, so it is ready before the first note.
55. A note asked for while sound is still switching on waits and plays as soon as it is on, instead of being lost.
    So the first right answer in Who Lives Here? and Note Flash is always heard. A note that waited over 1.5 s is dropped.
56. When iPad pauses sound (screen recording starts, a call comes in), the next tap switches it back on.
56a. Notes are heard even when the iPad is on silent, the way a video is (Safari 16.4 and later). The volume buttons
    still turn it down. On older iPads sound follows the silent switch.
