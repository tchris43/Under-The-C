# Under the C

Piano note-reading games for kids about 4 to 10, played mostly on iPads in Safari, also on laptops.
A piano teacher uses them with her students. The Note Friends story (animals that live on each line and
space) comes from her; the specs in `specs/` say what each game does in plain words.

## Hard rules (kid safety)
- Static site only, served by GitHub Pages from `site/`. No server code, accounts, cookies, ads,
  third-party scripts, CDNs or web fonts. No network requests at runtime, with one exception:
  `site/kit/plays.js` sends anonymous finished-game milestones (`home-play-4`), how far a visitor
  got, once per device (`visit-home`, `visit-started`, `visit-met-friends`, `visit-signup`), and one tap per locked or
  coming-up topic (`want-steps`) and on "Join the waitlist" (`want-full-version`)
  or the finish card's "Join the list" (`want-list-finish`), with no id and no referrer, to
  `under-the-c.goatcounter.com`, from the public site only. Never add identifiers or other data to it.
- No runtime dependencies. Don't add npm packages to the site. Test tools live in `requirements-dev.txt`.
- Every page keeps the Content-Security-Policy and referrer meta tags exactly as they are (the only outside
  host allowed is the GoatCounter one above, in `connect-src`).
- Two channels share one website on a device: the public site at `https://notefriends.app/` (branch `main`)
  and the teacher's beta at `/beta/` (branch `beta`). Offline caches and `memory` keys are labelled per
  channel (`site/kit/channel.js`, `site/sw.js`); never clear or read the other channel's.
- Only `localStorage` for small per-device conveniences, through `memory` in `site/kit/ui.js`.
- Never build HTML from text a person typed. Markup comes only from constants and numbers in the code.
- No spoken voice. Sounds are piano notes, a soft miss sound and a cheer.

## Architecture
- `site/kit/` is shared by every game: `notes.js` (the one table of friends, notes, staff steps, hands, music
  rules), `characters.js` (drawings), `world.js` (the friends' world behind every staff), `sound.js`, `staff.js` (grand staff markup), `logic.js` (pure question
  logic), `rewards.js` (stars, what was bought, this week; device only), `wardrobe.js` (what the friends' shop sells and how it fits), `ui.js` (DOM helpers), `kit.css` (tokens and shared components).
- One folder per game under `site/`, each with `index.html`, `main.js`, `style.css`. A game imports from the
  kit; the kit never imports a game. A new game never edits another game.
- Plain ES modules with `// @ts-check` and JSDoc types, loaded directly by the browser. No build step.
- Links are relative, so the site works at notefriends.app, at the old github.io address and on localhost.
- Games fit one screen with no scrolling at the sizes in `specs/kit.md`; new games use the shared layout.

## Music rules (tested in tests/unit/notes.test.js)
- Stems up below the middle line of each staff, down on or above it.
- Notes sit left to right by pitch: low C toward the left, middle C in the middle.
- Step = next-door neighbours (E to F). Skip = jump over one (E to G).
- Left hand = low C to middle C. Right hand = middle C to the C above. Middle C belongs to both.

## Drawing a new Note Friend (site/kit/characters.js)
- A round head (radius about 21) centred on 0,0 in the -44 -44 88 88 box, with lots of empty space around it.
- Facing forward, using the shared `eyes()`, `smile()` and `cheeks()` helpers at the same sizes as the originals.
- One signature feature only. No long tails, arms, necks or bodies stretching the box.
- Friendly mid-tone colours that sit with the existing set; ink outline `#2A2238` at stroke-width 2.6.
- On the staff a friend is centred on its own line or space, the same size as the others. Its home (hole, log, tree)
  is drawn behind the staff in the Under the Sea scene style and never makes it unclear which line or space the
  friend owns.
- Give a new friend a line in `FIT` (wardrobe.js) so everything in the friends' shop fits it.
- New friends, scenes, promo art and prototypes always come from `site/kit` and the Under the Sea scene, never a
  separate drawing style. Check a new friend next to Charlie, Donna and Ellie.

## Definition of done
- Every behavior in `specs/<game>.md` has a test, and it passes.
- `npm run check` passes: syntax, unit tests, browser tests.
- Look at the page at iPad and phone sizes before calling it done.
- Never push to main. Work on a branch and open a pull request into `beta` (the teacher tries it first),
  then `beta` into `main` for everyone. CI runs Chrome and iPad Safari engines; only green branches deploy.

## Commands
- `npm run serve` then open http://localhost:4173
- `npm run check:fast` (seconds) and `npm run check` (about a minute). Both run through `bash`, so they
  work on Windows, Mac and Linux.
- Run the checks before every commit, never after. Never pipe check output through `tail`, `head` or `grep`
  in a way that hides the exit code; a failure must stop the commit.
- Promo or polish screenshots go in `shots/` at the repo root. It is git-ignored, so nothing there ships.
- Browser tests need `pip install -r requirements-dev.txt` and `python3 -m playwright install chromium webkit`.
