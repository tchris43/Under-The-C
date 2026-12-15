// @ts-check
/** Small DOM helpers shared by the games. */
import { charSVG } from './characters.js';
import { seededRandom } from './logic.js';
import { CHANNEL } from './channel.js';

/**
 * querySelector that fails loudly, so a missing element is caught by the tests instead of breaking silently.
 * @param {string} sel  @param {ParentNode} [root]
 * @returns {HTMLElement}
 */
export function $(sel, root = document) {
  const el = root.querySelector(sel);
  if (!el) throw new Error(`Missing element: ${sel}`);
  return /** @type {HTMLElement} */ (el);
}

/**
 * Wire a segmented control (buttons with role="radio" and a data-v value).
 * @param {HTMLElement} group  @param {(value: string) => void} onPick  @param {string} [initial]
 */
export function radioGroup(group, onPick, initial) {
  const buttons = /** @type {HTMLButtonElement[]} */ ([...group.querySelectorAll('button[data-v]')]);
  const set = (/** @type {string} */ v) => buttons.forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === v)));
  if (initial) set(initial);
  buttons.forEach(b => b.addEventListener('click', () => { set(b.dataset.v || ''); onPick(b.dataset.v || ''); }));
  return set;
}

/** Per-device memory for small conveniences (last hand chosen). Silently does nothing when storage is blocked.
 *  The beta copy keeps its own labels, so it never mixes with the public site's. */
const PREFIX = CHANNEL === 'beta' ? 'under-the-c-beta' : 'under-the-c';
export const memory = {
  /** @param {string} key  @param {string} fallback */
  get(key, fallback) { try { return localStorage.getItem(`${PREFIX}:${key}`) ?? fallback; } catch { return fallback; } },
  /** @param {string} key  @param {string} value */
  set(key, value) { try { localStorage.setItem(`${PREFIX}:${key}`, value); } catch { /* storage blocked: fine */ } },
};

/** Random numbers for dealing notes: repeatable when the link has ?seed=<number>, otherwise truly random. */
export function randomFromLink() {
  const seed = Number(new URLSearchParams(location.search).get('seed'));
  return Number.isInteger(seed) && seed > 0 ? seededRandom(seed) : Math.random;
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True on devices with a real mouse and keyboard, where key hints help. */
export const hasKeyboard = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

const STAR = `<svg class="star" viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3Z" fill="#FFD65C" stroke="#2A2238" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

/** The star tally in a game's progress row, and the stars line on the "You did it!" card. */
export const starTally = {
  /** @param {number} n  @param {boolean} [pop] */
  show(n, pop = false) {
    const el = document.getElementById('starCount');
    if (!el) return;
    el.innerHTML = `${STAR}<span>${Math.max(0, Math.floor(n))}</span>`;
    el.setAttribute('aria-label', `${Math.floor(n)} stars`);
    if (pop) replay(el, 'pop');
  },
  /**
   * The finish card: stars earned this game, the stars there are to spend, and the way to the Christmas shop.
   * @param {number} gained  @param {number} balance
   */
  finish(gained, balance) {
    const el = document.getElementById('earned');
    if (!el) return;
    el.innerHTML = `<span class="got">${STAR}+${Math.floor(gained)} stars</span>
      <a class="btn shop" id="shopLink" href="../my-stars/">${TREE}<span>Spend<span class="your"> your</span> ${Math.floor(balance)} stars</span></a>`;
  },
};
const TREE = `<svg viewBox="-12 -13 24 26" aria-hidden="true"><path d="M0 -11 L7 -2 L4 -2 L9 5 L-9 5 L-4 -2 L-7 -2Z" fill="#3E9A3A" stroke="#2A2238" stroke-width="1.6" stroke-linejoin="round"/><rect x="-2" y="5" width="4" height="5" fill="#8B5A34"/><circle cx="0" cy="-11" r="2.4" fill="#FFD65C"/></svg>`;

/** Sticker row: one empty circle per round. */
export const stickers = {
  /** @param {HTMLElement} el  @param {number} rounds */
  build(el, rounds) {
    el.innerHTML = Array.from({ length: rounds }, (_, i) => `<div class="slot" data-r="${i}"></div>`).join('');
  },
  /** @param {HTMLElement} el  @param {number} round */
  markCurrent(el, round) {
    el.querySelectorAll('.slot').forEach(s => s.classList.toggle('now', Number(/** @type {HTMLElement} */ (s).dataset.r) === round));
  },
  /**
   * @param {HTMLElement} el  @param {number} round
   * @param {{ id: string, color: string }[]} friends  one friend, or two for a step/skip round
   * @param {boolean} firstTry  earns a gold star
   */
  fill(el, round, friends, firstTry) {
    const slot = /** @type {HTMLElement | null} */ (el.querySelector(`.slot[data-r="${round}"]`));
    if (!slot) return;
    slot.style.setProperty('--c', friends[0].color);
    slot.classList.toggle('pair', friends.length > 1);
    slot.innerHTML = friends.map(f => `<svg viewBox="-44 -44 88 88" aria-hidden="true">${charSVG(f.id)}</svg>`).join('') + (firstTry ? STAR : '');
    slot.classList.add('filled');
    slot.classList.remove('now');
  },
};

/** Restart a CSS animation class on an element. @param {Element} el  @param {string} cls */
export function replay(el, cls) {
  el.classList.remove(cls);
  void /** @type {HTMLElement} */ (el).offsetWidth;
  el.classList.add(cls);
}
