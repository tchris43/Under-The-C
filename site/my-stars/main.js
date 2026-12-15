// @ts-check
/**
 * MY STARS: the kid's stars, this week's progress, and the Christmas shop.
 * Stars come from playing (kit/rewards.js); here they buy a Christmas outfit for a friend or the Christmas backdrop.
 * Everything stays on this device. Markup comes only from constants, numbers and the friends table.
 */
import { NOTES, spatialX } from '../kit/notes.js';
import { charSVG } from '../kit/characters.js';
import { worldMarkup } from '../kit/world.js';
import { Sound } from '../kit/sound.js';
import { $, radioGroup, replay } from '../kit/ui.js';
import { load, save, buy, costOf } from '../kit/rewards.js';
import { enableOffline } from '../kit/offline.js';

const STAR = `<svg class="star" viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3Z" fill="#FFD65C" stroke="#2A2238" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const LOCK = `<svg class="gift" viewBox="-12 -12 24 24" aria-hidden="true"><rect x="-9" y="-4" width="18" height="13" rx="2" fill="#E23B3B" stroke="#2A2238" stroke-width="1.6"/><rect x="-10" y="-8" width="20" height="5" rx="1.5" fill="#E23B3B" stroke="#2A2238" stroke-width="1.6"/><path d="M0 -8 V9" stroke="#FFD65C" stroke-width="3"/><path d="M0 -8 C-6 -15 -9 -8 0 -8 C9 -8 6 -15 0 -8Z" fill="#FFD65C" stroke="#2A2238" stroke-width="1.4"/></svg>`;

/** The backdrop's picture: the quiz world dressed for Christmas, with three dressed friends standing in the snow. */
const PLACES = Object.fromEntries(NOTES.map(n => [n.id, spatialX(n.step)]));
const preview = `<svg class="scene" viewBox="0 80 600 470" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  ${worldMarkup({ W: 600, H: 556, X: id => PLACES[id], s: .8, bleed: 300, skyY: -30, homes: false, season: 'christmas' })}
  ${[['donna', 390], ['ellie', 470], ['gracie', 550]].map(([id, x]) => `<g transform="translate(${x} 290)">${charSVG(String(id), true)}</g>`).join('')}
</svg>`;

let r = load();

function draw() {
  $('#balance').innerHTML = `${STAR}<strong>${r.stars}</strong> <span>stars to spend</span>`;
  $('#weekNotes').textContent = String(r.week.notes);
  $('#weekGames').textContent = String(r.week.games);
  $('#weekStars').textContent = String(r.week.stars);
  $('#weekFresh').innerHTML = r.week.fresh.length
    ? r.week.fresh.map(id => NOTES.find(n => n.id === id)).map(n => n ? `<svg viewBox="-44 -44 88 88" role="img" aria-label="${n.name}">${charSVG(n.id)}</svg>` : '').join('')
    : '<p class="none">Play a game to meet a friend!</p>';
  $('#lastWeek').textContent = r.lastWeek ? `Last week: ${r.lastWeek.notes} notes in ${r.lastWeek.games} games` : '';
  $('#items').innerHTML = NOTES.map(n => {
    const own = r.owned.includes(n.id);
    return `<button type="button" class="item${own ? ' own' : ''}" data-item="${n.id}" style="--c:${n.color}" aria-label="${n.name}${own ? ', dressed' : `, ${costOf(n.id)} stars`}">
      <svg class="pic" viewBox="-44 -44 88 88" aria-hidden="true"><g class="hop">${charSVG(n.id, own)}</g></svg>
      <span class="tag">${own ? 'Dressed!' : `${LOCK}${STAR}${costOf(n.id)}`}</span></button>`;
  }).join('');
  $('#backdrop').innerHTML = (() => {
    const own = r.owned.includes('backdrop');
    return `<button type="button" class="item backdrop${own ? ' own' : ''}" data-item="backdrop" aria-label="Christmas backdrop${own ? ', unlocked' : `, ${costOf('backdrop')} stars`}">
      ${preview}<span class="tag">${own ? 'Snowy world!' : `${LOCK}Snowy world ${STAR}${costOf('backdrop')}`}</span></button>`;
  })();
  markWear(r.wear ? 'on' : 'off');
}

const say = (/** @type {string} */ t) => { $('#say').textContent = t; };

/** @param {Event} e */
function onTap(e) {
  const b = /** @type {HTMLElement | null} */ (/** @type {Element} */ (e.target).closest('.item'));
  if (!b) return;
  pickItem(b);
}
$('#items').addEventListener('click', onTap);
$('#backdrop').addEventListener('click', onTap);

/** @param {HTMLElement} b */
function pickItem(b) {
  const item = b.dataset.item || '';
  const friend = NOTES.find(n => n.id === item);
  if (r.owned.includes(item)) {
    if (friend) Sound.play(friend.midi);
    const hop = b.querySelector('.hop');
    if (hop) replay(hop, 'go');
    say(friend ? `${friend.name} loves the Christmas outfit!` : 'Your games are snowy now!');
    return;
  }
  const res = buy(r, item);
  if (!res.ok) {
    replay(b, 'no');
    Sound.buzz();
    say(`You need ${res.short} more ${res.short === 1 ? 'star' : 'stars'}. Play a game to earn them!`);
    return;
  }
  r = res.r;
  save(r);
  draw();
  const now = document.querySelector(`.item[data-item="${item}"]`);
  if (now) replay(now, 'got');
  if (friend) Sound.play(friend.midi);
  Sound.cheer();
  say(friend ? `Merry Christmas, ${friend.name}!` : 'Let it snow! Your games are dressed for Christmas.');
}

const markWear = radioGroup($('#wearSeg'), v => {
  r = { ...load(), wear: v === 'on' };
  save(r);
  draw();
  say(r.wear ? 'Outfits on!' : 'Outfits off. Turn them back on any time.');
});

draw();
enableOffline();
