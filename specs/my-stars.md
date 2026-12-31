# The friends' shop and stars (site/my-stars/, kit/rewards.js, kit/wardrobe.js)

Why kids come back: stars for playing, a shop to spend them in, and a "this week" note. The shop has no holiday theme,
so it works all year. Everything is kept on this device only (`memory`, one saved value `rewards`); nothing is sent,
and there are no accounts. Tests: `tests/unit/rewards.test.js`, `tests/e2e/test_my_stars.py`.

## Stars (Who Lives Here? and Note Flash)
1. Each round right on the first try earns a star; answered within 3 seconds, two stars. A round with a miss earns none
   (the sticker still fills). Level 2 rounds ask three questions, so they get three times as long.
2. The game's progress row shows the stars there are to spend, and pops when stars are added.
3. The "You did it!" card says how many stars the game earned and has a "Spend your N stars" button to the shop.

## The shop
4. The shop opens from the star button on the home page (both copies; it shows the stars to spend) and from the
   "You did it!" card. Its header shows the stars there are to spend.
5. Fifteen things sit on three shelves: hats (flower, cap, cowboy hat, wizard hat, crown), things to put on (bow tie,
   scarf, glasses, heart glasses, star medal), and treats and toys (donut, ice cream, French fries, soccer ball, teddy
   bear). They cost 5 to 25 stars; a game earns about 10 to 20.
6. The kid picks any of the fifteen friends, who stands on the rug. Tapping a thing tries it on, which is free, even with
   no stars. A "Buy for N" button then buys it, with a cheer; without enough stars it says how many more to go.
   Tapping the thing again puts it back.
7. A thing is bought once, and then every friend can use it, even several at the same time. Tapping a bought thing puts
   it on or takes it off. A friend has at most one hat, one pair of glasses, one thing round its neck and one thing to
   hold; a new one takes the old one's place.
8. A friend has its things on everywhere it is drawn: the games, the setup screen, stickers, the celebration, Meet the
   Friends and the home page.
9. The friends and every shelf are on screen at once on an iPad either way up and on a phone, and nothing moves when
   something is tried on.

## Drawing the things (kit/wardrobe.js)
10. Each thing is drawn once and placed by the friend's line in `FIT`, over the friend's own drawing (Coco's little party
    hat comes off under another hat), inside its 88 x 88 box, never covering its eyes. A friend sits exactly where it
    sits with nothing on, centred on its own line or space.

## The Christmas pack, put away
11. The Christmas 2026 outfits and snowy world can't be bought or worn. A kid who had some gets every star they cost
    back, once, and the shop says so. What they had stays in the saved value (`xmas`), and the drawings stay in the
    code (`OUTFITS`, world.js), so it can come back another December.

## This week
12. The shop page shows this week (from Monday, by this device's calendar): notes named, games finished, stars earned, and
    the friends met for the first time, plus last week's notes and games once there was a last week. It says plainly
    that this stays on the device.

## Practice that adapts
13. A friend the kid misses comes up more often (up to five times as often), and less again each time it is named right
    first try. A `?seed` link still deals exactly the same practice set.
14. In Who Lives Here?, six quick first-try rounds in a row at Level 1 move the next game up to Level 2 ("Level up! Next
    game is Level 2" on the card), when the chosen friends allow Level 2. The setup screen shows Level 2 and the kid or
    teacher can still choose Level 1. On the public site Level 2 is locked (unlock.md), so nobody levels up there.
15. The beta copy keeps its own stars and things.
