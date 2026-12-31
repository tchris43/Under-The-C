// @ts-check
/**
 * THE FRIENDS' SHOP: pick a friend, try things on it, and buy them with stars.
 * Stars come from playing (kit/rewards.js); the things and how they fit are in kit/wardrobe.js.
 * A thing is bought once and then any friend can wear it. Everything stays on this device.
 * Markup comes only from constants, numbers and the friends table.
 */
import { NOTES, MIDDLE_C } from '../kit/notes.js';
import { charSVG } from '../kit/characters.js';
import { THINGS, thing, thingSVG } from '../kit/wardrobe.js';
import { Sound } from '../kit/sound.js';
import { $, replay } from '../kit/ui.js';
import { load, save, buy, toggle, withThing } from '../kit/rewards.js';
import { enableOffline } from '../kit/offline.js';

const STAR = `<svg class="star" viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3Z" fill="#FFD65C" stroke="#2A2238" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const stars = (/** @type {number} */ n) => `${n} ${n === 1 ? 'star' : 'stars'}`;

let r = load();
/** The friend in front of the mirror, and the thing it is trying on (not bought yet), if any. */
let friend = NOTES[MIDDLE_C];
let trying = '';

const lookOf = (/** @type {string} */ id) => r.looks[id] || {};
const say = (/** @type {string} */ t) => { $('#say').textContent = t; };

/* Built once, so a tapped button keeps the keyboard's focus; draw() only updates them. */
$('#friends').innerHTML = NOTES.map(n =>
  `<button type="button" data-friend="${n.id}" style="--c:${n.color}" aria-label="${n.name}"><svg viewBox="-44 -44 88 88" aria-hidden="true"></svg></button>`).join('');
$('#items').innerHTML = THINGS.map(t =>
  `<button type="button" class="item" data-item="${t.id}"><svg class="pic" viewBox="-30 -30 60 60" aria-hidden="true">${thingSVG(t.id)}</svg><span class="tag"></span></button>`).join('');

function draw() {
  const look = trying ? withThing(lookOf(friend.id), trying) : lookOf(friend.id);
  $('#balance').innerHTML = `${STAR}<strong>${r.stars}</strong> <span>stars to spend</span>`;
  $('#model').innerHTML = `<ellipse cy="50" rx="46" ry="11" fill="#6C5BD0" stroke="#2A2238" stroke-width="2.6"/><ellipse cy="49" rx="33" ry="6.6" fill="#8F82E6"/><g class="hop">${charSVG(friend.id, look)}</g>`;
  $('#model').setAttribute('aria-label', friend.name);
  $('#modelName').textContent = friend.name;

  for (const b of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('#friends button'))) {
    const id = b.dataset.friend || '';
    b.setAttribute('aria-pressed', String(id === friend.id));
    $('svg', b).innerHTML = charSVG(id, lookOf(id));
  }
  for (const b of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('#items .item'))) {
    const t = thing(b.dataset.item || '');
    if (!t) continue;
    const own = r.owned.includes(t.id), on = look[t.place] === t.id;
    b.classList.toggle('own', own);
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', `${t.name}, ${own ? 'yours' : stars(t.cost)}`);
    $('.tag', b).innerHTML = own ? (on ? 'Wearing' : 'Yours') : `${STAR}${t.cost}`;
    if (own && on && t.place === 'hand') $('.tag', b).textContent = 'Holding';
  }

  const t = thing(trying), btn = /** @type {HTMLButtonElement} */ ($('#buyBtn'));
  btn.hidden = !t;
  if (t) {
    const short = t.cost - r.stars;
    btn.disabled = short > 0;
    btn.innerHTML = short > 0 ? `${STAR}<span>${short} more to go</span>` : `<span>Buy for</span>${STAR}<span>${t.cost}</span>`;
  }

  $('#weekNotes').textContent = String(r.week.notes);
  $('#weekGames').textContent = String(r.week.games);
  $('#weekStars').textContent = String(r.week.stars);
  $('#weekFresh').innerHTML = r.week.fresh.length
    ? NOTES.filter(n => r.week.fresh.includes(n.id)).map(n => `<svg viewBox="-44 -44 88 88" role="img" aria-label="${n.name}">${charSVG(n.id)}</svg>`).join('')
    : '<p class="none">Play a game to meet a friend!</p>';
  $('#lastWeek').textContent = r.lastWeek ? `Last week: ${r.lastWeek.notes} notes in ${r.lastWeek.games} games` : '';
}

const hop = () => replay($('#model .hop'), 'go');

$('#friends').addEventListener('click', e => {
  const b = /** @type {HTMLElement | null} */ (/** @type {Element} */ (e.target).closest('button'));
  const n = NOTES.find(x => x.id === b?.dataset.friend);
  if (!n) return;
  friend = n;
  trying = '';
  draw();
  hop();
  Sound.play(n.midi);
  say('Tap something to try it on!');
});

$('#items').addEventListener('click', e => {
  const b = /** @type {HTMLElement | null} */ (/** @type {Element} */ (e.target).closest('.item'));
  const t = thing(b?.dataset.item || '');
  if (!t) return;
  if (r.owned.includes(t.id)) {
    const wasOn = !trying && lookOf(friend.id)[t.place] === t.id;
    // Tapping back from something being tried on keeps the owned thing on, rather than taking it off
    if (wasOn || lookOf(friend.id)[t.place] !== t.id) r = toggle(r, friend.id, t.id);
    save(r);
    trying = '';
    say(wasOn ? 'All put away!' : 'Looking good!');
  } else {
    trying = trying === t.id ? '' : t.id;
    const short = t.cost - r.stars;
    say(!trying ? 'Tap something to try it on!' : short > 0 ? `${t.name}! Play a game to earn ${short} more ${short === 1 ? 'star' : 'stars'}.` : `${t.name}! Do you like it?`);
  }
  draw();
  hop();
  if (lookOf(friend.id)[t.place] === t.id || trying) Sound.play(friend.midi);
});

$('#buyBtn').addEventListener('click', () => {
  const t = thing(trying), res = buy(r, trying);
  if (!t || !res.ok) return;
  r = toggle(res.r, friend.id, t.id);
  save(r);
  trying = '';
  draw();
  replay($('#model'), 'got');
  Sound.cheer();
  say(`Yours now! Every friend can use it.`);
  $(`.item[data-item="${t.id}"]`).focus({ preventScroll: true }); // the buy button is gone, so focus moves to the thing
});

say(r.xmas.length && !r.owned.length ? 'The Christmas outfits are put away. You got your stars back!' : 'Tap something to try it on!');
draw();
enableOffline();
