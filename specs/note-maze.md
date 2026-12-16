# Note Maze (site/note-maze/) — test page, not linked from home

A real maze to try with Taylor, the teacher and her students, on screen or on a real piano.
Open it at /beta/note-maze/. Tests: `tests/e2e/test_note_maze.py`, `tests/unit/listen.test.js`.

1. A garden maze drawn on one big treble staff: sandy corridors between hedges, with the five staff lines and the
   treble clef over everything. Every fork is a whole note on its own line or space, middle C (on its ledger line) up
   to the C above. One fork per column, so two notes never stand one above the other.
2. The friend who lives on the note you stand on stands there (a friend only ever sits on its own line or space).
   The notes you can walk to glow. The ways out of any fork are always different notes.
3. Playing a glowing note walks there and leaves a dotted trail. Three dead ends hold a star each (found once).
4. A note that is no way out: a soft sound and the glowing notes wiggle. After two misses each glowing note shows,
   faintly beside it, the friend who lives there.
5. Reaching the house ends the game: "You made it home!", the stars found, and "Play again".
6. The screen piano is middle C to the C above, letters on the keys. Black keys only play their sound.
   Laptop: type A–G; a letter walks to the glowing note with that letter.
7. Real piano: the "Real piano" button asks for the microphone. While listening, the game hears one note at a time
   on this device (kit/listen.js), shows what it hears, and any octave of the right note counts. It does not play the
   note itself (the piano does). Nothing is recorded, saved or sent, and the page says so. If the microphone is refused,
   it says to tap the keys instead.
