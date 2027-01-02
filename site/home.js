// @ts-check
import { charSVG } from './kit/characters.js';
import { enableOffline, isInstalled } from './kit/offline.js';
import { countWaitlist, openUnlock } from './kit/unlock.js';
import { countVisit } from './kit/plays.js';
import { memory } from './kit/ui.js';
import { load } from './kit/rewards.js'; // importing it also dresses the friends in what this kid bought

/**
 * True on a device where nothing was ever tapped in a game. Every "Games" link adds ?games, so a visitor who asks for the
 * games always gets them; adding ?new to the link shows what a new visitor sees.
 */
function goesToFirstGame() {
  const link = new URLSearchParams(location.search);
  if (link.has('games')) return false;
  if (link.has('new')) return true;
  return !['who-level', 'flash-mode', 'gamesFinished'].some(k => memory.get(k, '')) && !memory.get('visited', '').split(',').includes('started');
}

document.querySelectorAll('svg[data-char]').forEach(svg => {
  svg.innerHTML = charSVG(/** @type {SVGElement} */ (svg).dataset.char || '');
});

// Show how to add the games to the home screen, unless they were opened from there already.
const install = document.getElementById('install');
if (install) install.hidden = isInstalled();
// The way to the friends' shop shows how many stars there are to spend
const stars = load().stars;
const n = document.getElementById('myStarsN');
if (n) n.textContent = String(stars);
enableOffline();

countVisit('home');
// A new visitor goes straight on to Meet the Friends, the first game, with nothing to choose. Everyone else gets the games.
if (goesToFirstGame()) location.replace('under-the-sea/');
else document.body.removeAttribute('data-wait');
countWaitlist();

// Each "Coming next" topic opens the box for grown-ups
document.querySelectorAll('.topics button').forEach(b => b.addEventListener('click', () => {
  openUnlock(/** @type {import('./kit/unlock.js').Topic} */ (/** @type {HTMLElement} */ (b).dataset.topic));
}));
