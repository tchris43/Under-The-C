# Note Maze (site/note-maze/) — test page, not linked from home

A real maze to try with Taylor, the teacher and her students, on screen or on a real piano.
Open it at /beta/note-maze/. Tests: `tests/e2e/test_note_maze.py`, `tests/unit/listen.test.js`.

1. A garden maze seen from above: sandy paths between hedges, forks, three dead ends with a star each, and a house
   (home). Charlie Cat starts at the bottom left.
2. Every way out of the fork Charlie stands at has a sign: one note on a little treble staff (middle C on its ledger
   line, D under the staff, E on the bottom line). The notes on one fork's signs are all different, from C, D and E,
   and are dealt again at every fork, so the route can't be learned by heart.
3. Playing a sign's note walks Charlie that way to the next fork and leaves a dotted trail. A dead end gives its star
   (once) and has one sign, back.
4. A note on no sign: a soft sound and the signs wiggle. After two misses each sign shows, faintly beside its note,
   the friend who lives there.
5. Reaching the house ends the game: "Charlie is home!", the stars found, and "Play again".
6. The screen piano is the right hand's five-finger position: middle C to G, finger numbers 1 to 5, letters on the
   keys. Black keys only play their sound. Laptop: type C, D, E, F or G.
7. Real piano: the "Real piano" button asks for the microphone. While listening, the game hears one note at a time
   on this device (kit/listen.js), shows what it hears, and any octave of the right note counts. It does not play the
   note itself (the piano does). Nothing is recorded, saved or sent, and the page says so. If the microphone is refused,
   it says to tap the keys instead.
