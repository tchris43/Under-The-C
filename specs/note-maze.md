# Note Maze (site/note-maze/) — test page, not linked from home

The first quest of the story map, to try with Taylor, the teacher and her students on a real piano.
Open it at /beta/note-maze/. Tests: `tests/e2e/test_note_maze.py`, `tests/unit/listen.test.js`.

1. A quest is three paths. Each path is a row of notes written across the treble staff (six notes; four on a phone
   held upright), using only middle C, D and E (Charlie, Donna, Ellie). A note never comes twice in a row.
2. The glowing note is the one to play. Playing it right: that note's own friend hops onto it (a friend only ever
   sits on its own line or space), the note sounds, and a dotted trail from the last note is labelled "step" or "skip".
3. A small obstacle (a rock, a bush, a log) sits in each gap between notes and pops out of the way when the next
   note is played right. Obstacles are coloured, never note-shaped, and are not a clue.
4. Path 1, "The friends show the way": a faint friend sits beside the glowing note, on its own line or space.
   Path 2, "On your own": no hint until two misses. Path 3, "Beat your time": the same, timed.
5. Wrong key: a soft sound and the note wiggles. After two misses the faint friend appears beside the note.
6. The finish card shows the three friends, the last path's time and the best time on this device, and
   "Play again".
7. The screen piano is the right hand's five-finger position: middle C to G, finger numbers 1 to 5, letters on the keys.
   Black keys only play their sound. Laptop: type C, D, E, F or G.
8. Real piano: the "Real piano" button asks for the microphone. While listening, the game hears one note at a time
   on this device (kit/listen.js), shows what it hears, and any octave of the right note counts. It does not play the
   note itself (the piano does). Nothing is recorded, saved or sent, and the page says so. If the microphone is refused,
   it says to tap the keys instead.
