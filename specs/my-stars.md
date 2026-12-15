# My Stars and the Christmas pack (site/my-stars/, kit/rewards.js)

Why kids come back: stars for playing, a very festive Christmas pack to spend them on, and a "this week" screen.
Everything is kept on this device only (`memory`, one saved value `rewards`); nothing is sent, and there are no
accounts. Tests: `tests/unit/rewards.test.js`, `tests/e2e/test_my_stars.py`.

## Stars (Who Lives Here? and Note Flash)
1. Each round right on the first try earns a star; answered within 3 seconds, two stars. A round with a miss earns none
   (the sticker still fills). Level 2 rounds ask three questions, so they get three times as long.
2. The game's progress row shows the stars there are to spend, and pops when stars are added.
3. The "You did it!" card says how many stars the game earned and has a "Spend your N stars" button to My Stars.

## The Christmas shop (My Stars page)
4. My Stars opens from the star button on the beta home page (showing the stars to spend; the public home keeps its
   landing until beta goes to main) and from the "You did it!" card. Its header shows the stars there are to spend.
5. Every one of the fifteen friends has a Christmas outfit (10 stars each), and there is a snowy Christmas backdrop
   (30 stars). A wrapped item shows its price; tapping it with enough stars unlocks it with a cheer, without enough it
   shakes and says how many more stars are needed. Tapping an unlocked friend plays its note and makes it hop.
6. An unlocked friend wears its outfit everywhere it is drawn: the games, the setup screen, stickers, the celebration,
   Meet the Friends and the home page.
7. The backdrop dresses the friends' world behind every staff: a string of twinkling lights across the sky, falling snow,
   a snowy blanket on the land and presents on the sand; in Meet the Friends the big tree gets baubles and a star.
   Like the rest of the quiz world it is never a clue: nothing in it marks a line or space.
8. "Outfits on / Off" switches the whole pack off (say, after Christmas) without losing what was bought.

## The outfit template (kit/characters.js)
9. Every outfit is the same two pieces, drawn once: a Santa hat with a holly sprig in front of the friend, and a green
   scarf with red stripes behind it (it peeks out under the chin and never covers the face). The sea friends have no
   chin, so their scarf wraps round the body just behind the head. A friend's `FIT` line only places the pieces; a new
   friend needs a `FIT` line and nothing else. Every piece stays inside the friend's 88 x 88 box.
   (Now one surprise outfit per friend, `OUTFITS`, from one shared palette and set of pieces.) A dressed friend sits
   exactly where it sits undressed, centred on its own line or space.

## This week
10. My Stars shows this week (from Monday, by this device's calendar): notes named, games finished, stars earned, and
    the friends met for the first time, plus last week's notes and games once there was a last week. It says plainly
    that this stays on the device.

## Practice that adapts
11. A friend the kid misses comes up more often (up to five times as often), and less again each time it is named right
    first try. A `?seed` link still deals exactly the same practice set.
12. In Who Lives Here?, six quick first-try rounds in a row at Level 1 move the next game up to Level 2 ("Level up! Next
    game is Level 2" on the card), when the chosen friends allow Level 2. The setup screen shows Level 2 and the kid or
    teacher can still choose Level 1.
13. The beta copy keeps its own stars and outfits.
