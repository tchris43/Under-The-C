# A new visitor's first screen (site/start.js)

Someone who taps the ad starts playing at once: the home page opens on a tiny game, not a menu.
Tests: `tests/e2e/test_start.py`.

1. A device that has never played sees one thing to do: "Letters are hard. Animals are easy." over the staff, with Ellie
   Elephant glowing on her line and "Tap Ellie!". The other games are not on this screen.
2. A tap anywhere on the picture counts as tapping the friend. Its note plays and its letter appears.
3. Then the same line shows a bare note: "Who lives here?" with three friends to pick from, one right.
4. Right: the note plays, "Yes! You just read an E." and a "Keep playing" button. Wrong: that friend's own note plays, its card
   greys out, it appears faintly where it lives, and "Try again!".
5. Three rounds: Ellie (E), Gracie (G), Bella (B). Then a cheer, "You just read 3 notes!" and "Meet the sea friends", which
   opens Meet the Friends.
6. Small links under it: "More games" (shows the games in kit.md 46 to 52, without leaving the page), "Join the waitlist",
   "For parents", "About", and a line saying what is counted.
7. Once the three rounds are done, or any game was ever played on the device, the home page opens on the games. Leaving
   partway keeps it a first game. Adding ?new to the link always shows this screen, to try it.
8. The first tap on a friend counts as "visit-started" (kit.md 28a). "Join the waitlist" counts as in unlock.md. No new counts.
9. Every step fits one screen without scrolling, at every size in kit.md 37 and on a small phone in Safari, and the staff
   stays the same size from step to step.
10. It works with storage blocked, and uses no spoken voice.
