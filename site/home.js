// @ts-check
import { charSVG } from './kit/characters.js';
import { enableOffline, isInstalled } from './kit/offline.js';
import { load } from './kit/rewards.js'; // importing it also dresses the friends in this kid's Christmas pack

document.querySelectorAll('svg[data-char]').forEach(svg => {
  svg.innerHTML = charSVG(/** @type {SVGElement} */ (svg).dataset.char || '');
});

// Show how to add the games to the home screen, unless they were opened from there already.
const install = document.getElementById('install');
if (install) install.hidden = isInstalled();
// The way to the Christmas shop shows how many stars there are to spend
const stars = load().stars;
const n = document.getElementById('myStarsN');
if (n && stars > 0) n.textContent = `${stars} stars`;
enableOffline();
