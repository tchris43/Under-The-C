// @ts-check
import { charSVG } from './kit/characters.js';
import { enableOffline, isInstalled } from './kit/offline.js';
import { countWaitlist, openUnlock } from './kit/unlock.js';
import { countVisit } from './kit/plays.js';
import { NOTES } from './kit/notes.js';
import { drawTreble, idea, isNew, start } from './start.js';
import { load } from './kit/rewards.js'; // importing it also dresses the friends in what this kid bought

document.querySelectorAll('svg[data-char]').forEach(svg => {
  svg.innerHTML = charSVG(/** @type {SVGElement} */ (svg).dataset.char || '');
});

// The first tile's picture: a note, the friend who lives on its line, and its letter
const lesson = /** @type {SVGSVGElement | null} */ (/** @type {unknown} */ (document.getElementById('lesson')));
const ellie = NOTES.find(n => n.id === 'ellie');
if (lesson && ellie) new ResizeObserver(() => drawTreble(lesson, at => idea(ellie, at))).observe(lesson);

// Someone new plays right here; a device that has played gets the games (and "More games" goes there any time)
const showGames = () => { document.body.dataset.view = 'games'; scrollTo(0, 0); };
if (isNew()) start(showGames);
else showGames();

// Show how to add the games to the home screen, unless they were opened from there already.
const install = document.getElementById('install');
if (install) install.hidden = isInstalled();
// The way to the friends' shop shows how many stars there are to spend
const stars = load().stars;
const n = document.getElementById('myStarsN');
if (n) n.textContent = String(stars);
enableOffline();

countVisit('home');
countWaitlist();

// Each "Coming next" topic opens the box for grown-ups
document.querySelectorAll('.topics button').forEach(b => b.addEventListener('click', () => {
  openUnlock(/** @type {import('./kit/unlock.js').Topic} */ (/** @type {HTMLElement} */ (b).dataset.topic));
}));
