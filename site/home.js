// @ts-check
import { charSVG } from './kit/characters.js';
import { enableOffline, isInstalled } from './kit/offline.js';
import { countWaitlist, openUnlock } from './kit/unlock.js';
import { countVisit } from './kit/plays.js';
import { NOTES, yOf } from './kit/notes.js';
import { noteMarkup, staffMarkup } from './kit/staff.js';
import { load } from './kit/rewards.js'; // importing it also dresses the friends in what this kid bought

document.querySelectorAll('svg[data-char]').forEach(svg => {
  svg.innerHTML = charSVG(/** @type {SVGElement} */ (svg).dataset.char || '');
});

// The whole idea in one picture, on the games' own staff: a note, the friend who lives on its line, and its letter.
// Redrawn to the box's shape, so the staff runs right across it on a phone and on an iPad held either way.
const lesson = document.getElementById('lesson');
const ellie = NOTES.find(n => n.id === 'ellie');
const TOP = 96, TALL = 236; // the treble staff, with a little air above it
function drawLesson() {
  if (!lesson || !ellie || !lesson.clientHeight) return;
  const wide = Math.max(560, Math.round(TALL * lesson.clientWidth / lesson.clientHeight));
  const y = yOf(ellie.step), gap = Math.min(190, (wide - 230) / 2.4), mid = (wide + 120) / 2;
  lesson.setAttribute('viewBox', `10 ${TOP} ${wide} ${TALL}`);
  lesson.innerHTML = `${staffMarkup()}<g id="idea">${noteMarkup(ellie.step, mid - gap)}
    <g transform="translate(${mid} ${y}) scale(1.3)">${charSVG(ellie.id)}</g>
    <g class="letter"><rect x="${mid + gap - 46}" y="${y - 56}" width="92" height="92" rx="20"/><text x="${mid + gap}" y="${y + 13}">${ellie.letter}</text></g></g>`;
  // The staff's lines run on past the right edge instead of stopping at a bar line
  const end = lesson.querySelector('line[x1="576"]');
  if (end) end.remove();
  lesson.querySelectorAll('line[x2="576"]').forEach(l => l.setAttribute('x2', String(wide + 20)));
}
if (lesson) new ResizeObserver(drawLesson).observe(lesson);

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
