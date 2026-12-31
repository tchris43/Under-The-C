// @ts-check
/**
 * Everything the friends' shop sells, and how it fits each friend. Not tied to any holiday, so it works all year.
 *
 * Each thing is drawn once, around its own 0,0, and FIT says where 0,0 goes on each friend:
 *   head  the middle of the hat's brim, resting on top of the head
 *   face  the eyes, one lens each (a fish seen from the side shows one)
 *   neck  just under the chin
 *   hand  the middle of a toy or treat, held beside the friend
 * A friend wears at most one thing per place. Drawn like the friends: ink outline 2.6, details 1.6, friendly
 * mid-tone colours, inside the friend's -44 -44 88 88 box, never covering its eyes (glasses are see-through).
 * All markup is built from constants in this file.
 *
 * @typedef {'head' | 'face' | 'neck' | 'hand'} Place
 * @typedef {{ id: string, name: string, place: Place, cost: number, back?: boolean, icon: [number, number, number],
 *   art: (fit: Fit) => string }} Thing
 *   back: drawn behind the friend; icon: x, y and scale that centre the art on its shelf
 * @typedef {[number, number, number, number]} Spot  x, y, turn (degrees), scale
 * @typedef {{ head: Spot, neck: Spot, hand: Spot, eyes: [number, number][], lens: number,
 *   scarf?: Spot, scarfOver?: boolean }} Fit  scarf: its own spot where the neck's doesn't suit it; scarfOver: drawn in front
 * @typedef {Partial<Record<Place, string>>} Look  what one friend has on: a thing's id for each place
 */
const INK = '#2A2238';
const O = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
const T = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
const star = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ k, /** @type {string} */ c, line = T) =>
  `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3Z" fill="${c}" ${line}/>`;

/**
 * Glasses: one frame round each eye, a bridge between two, and an arm going back over the ear.
 * @param {Fit} fit  @param {(x: number, y: number, r: number) => string} lens
 */
function glasses({ eyes, lens: r }, lens) {
  const [a, b] = eyes;
  const arms = b
    ? `M${a[0] + r * .8} ${a[1] - 1} Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - 4} ${b[0] - r * .8} ${b[1] - 1} M${a[0] - r} ${a[1] - 1} l-4 -2 M${b[0] + r} ${b[1] - 1} l4 -2`
    : `M${a[0] - r} ${a[1] - 1} L${a[0] - r - 12} ${a[1] - 4}`;
  return `<path d="${arms}" fill="none" ${O}/>${eyes.map(([x, y]) => lens(x, y, r)).join('')}`;
}

/** @type {readonly Thing[]} In shelf order: hats, then glasses and neckwear, then treats and toys. */
export const THINGS = Object.freeze(/** @type {Thing[]} */ ([
  { id: 'flower', name: 'Flower', place: 'head', cost: 5, icon: [-18, 2, 1.7], art: () => `<g transform="translate(11 -1)">
    ${[0, 72, 144, 216, 288].map(a => `<circle transform="rotate(${a})" cy="-6" r="4.6" fill="#FF8FB2" ${T}/>`).join('')}<circle r="4" fill="#FFD65C" ${T}/></g>` },
  { id: 'cap', name: 'Cap', place: 'head', cost: 10, icon: [-8, 15, 1.2], art: () => `
    <path d="M-17 2 C-18 -20 16 -21 17 2Z" fill="#E8574A" ${O}/><path d="M-5 -14 Q-9 -6 -8 1 M7 -14 Q10 -6 9 1" fill="none" ${T}/>
    <path d="M4 2 C10 -4 24 -3 27 3 C20 6 10 6 4 2Z" fill="#FFC94D" ${O}/><circle cy="-15.5" r="2.4" fill="#FFC94D" ${T}/>` },
  { id: 'cowboy', name: 'Cowboy hat', place: 'head', cost: 10, icon: [0, 13, 1.1], art: () => `
    <path d="M-12 0 C-13 -12 -11 -20 -6 -20 C-3 -20 -2 -17 0 -17 C2 -17 3 -20 6 -20 C11 -20 13 -12 12 0Z" fill="#C98A4B" ${O}/>
    <path d="M-12.2 -5 Q0 -1 12.2 -5 L12 0 L-12 0Z" fill="#7A4A28" ${T}/>
    <path d="M-25 -5 C-20 0 -12 -2 0 -2 C12 -2 20 0 25 -5 C24 5 12 6 0 6 C-12 6 -24 5 -25 -5Z" fill="#C98A4B" ${O}/>` },
  { id: 'wizard', name: 'Wizard hat', place: 'head', cost: 15, icon: [0, 15, 1.25], art: () => `
    <path d="M-13 1 L-1 -22 Q4 -27 9 -22 Q5 -21 6 -16 L13 1Z" fill="#6C5BD0" ${O}/>
    ${star(1, -6, .42, '#FFD65C')}${star(-5, -1, .22, '#FFD65C')}<ellipse cy="2" rx="21" ry="4.6" fill="#8476E0" ${O}/>` },
  { id: 'crown', name: 'Crown', place: 'head', cost: 25, icon: [0, 12, 1.6], art: () => `
    <path d="M-15 2 L-17 -14 L-8 -6 L0 -18 L8 -6 L17 -14 L15 2 Q0 6 -15 2Z" fill="#FFC94D" ${O}/>
    <circle cx="-8" cy="-.5" r="2.3" fill="#E8574A" ${T}/><circle cy=".6" r="2.6" fill="#4CB3D9" ${T}/><circle cx="8" cy="-.5" r="2.3" fill="#E8574A" ${T}/>` },

  { id: 'bowtie', name: 'Bow tie', place: 'neck', cost: 5, icon: [0, 0, 1.9], art: () => `
    <path d="M0 0 L-13 -7.5 Q-15 0 -13 7.5Z M0 0 L13 -7.5 Q15 0 13 7.5Z" fill="#3F8FD8" ${O}/>
    ${[[-10, -2.4], [-8, 2.4], [10, -2.4], [8, 2.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff"/>`).join('')}<rect x="-3.6" y="-4" width="7.2" height="8" rx="2.6" fill="#3F8FD8" ${O}/>` },
  { id: 'scarf', name: 'Scarf', place: 'neck', cost: 10, back: true, icon: [0, -6, 1.25], art: () => `
    <path d="M5 2 L4 17 Q8 19 12 17 L13 1Z" fill="#FFC94D" ${O}/><path d="M4.6 12.6 H12.4" stroke="#2F9E94" stroke-width="3"/>
    <path d="M-21 -9 Q0 3 21 -9 L21 2 Q0 14 -21 2Z" fill="#FFC94D"/>
    <path d="M-12 -4.6 V6.4 M-4 -3 V8 M4 -3 V8 M12 -4.6 V6.4" stroke="#2F9E94" stroke-width="3.6"/><path d="M-21 -9 Q0 3 21 -9 L21 2 Q0 14 -21 2Z" fill="none" ${O}/>` },
  { id: 'glasses', name: 'Glasses', place: 'face', cost: 10, icon: [0, 0, 1.4], art: fit => glasses(fit, (x, y, r) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#BFE8FA" fill-opacity=".3" stroke="${INK}" stroke-width="4.6"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#2F9E94" stroke-width="2"/>`) },
  { id: 'hearts', name: 'Heart glasses', place: 'face', cost: 15, icon: [0, 0, 1.3], art: fit => glasses(fit, (x, y, r) =>
    `<path transform="translate(${x} ${y + r * .1}) scale(${r / 7})" d="M0 9.5 C-14 1 -10 -9 -4.5 -8.5 C-2 -8.3 -.6 -7 0 -5.4 C.6 -7 2 -8.3 4.5 -8.5 C10 -9 14 1 0 9.5Z" fill="#FFD3E1" fill-opacity=".3" stroke="${INK}" stroke-width="4.6" stroke-linejoin="round"/><path transform="translate(${x} ${y + r * .1}) scale(${r / 7})" d="M0 9.5 C-14 1 -10 -9 -4.5 -8.5 C-2 -8.3 -.6 -7 0 -5.4 C.6 -7 2 -8.3 4.5 -8.5 C10 -9 14 1 0 9.5Z" fill="none" stroke="#FF6F9C" stroke-width="2"/>`) },
  { id: 'medal', name: 'Star medal', place: 'neck', cost: 20, icon: [0, -6, 1.6], art: () => `
    <path d="M-12 -6 L-3 8 L4 5 L-5 -7Z M12 -6 L3 8 L-4 5 L5 -7Z" fill="#6C5BD0" ${T}/><circle cy="11" r="8.6" fill="#FFC94D" ${O}/>${star(0, 11, .48, '#FFF4C9')}` },

  { id: 'donut', name: 'Donut', place: 'hand', cost: 5, icon: [0, 0, 1.9], art: () => `
    <circle r="12.5" fill="#D99A55" ${O}/><path d="M0 -10.6 C8 -11 12 -4 10.4 1 C9.6 5 6 5 4.6 8 C2 11 -2 7 -5 8.6 C-9 9.6 -9 4 -10.4 1 C-12 -5 -7 -10.6 0 -10.6Z" fill="#FF8FB2"/>
    <path d="M-6 -6 l2 2 M3 -8 l2.4 1 M7 -1 l-1 2.4 M-8 1 l2.6 .4 M-3 6 l2 -1.4" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle r="3.8" fill="#FFF7E3" ${T}/>` },
  { id: 'icecream', name: 'Ice cream', place: 'hand', cost: 5, icon: [0, 0, 1.6], art: () => `
    <path d="M-8 -1 L0 16 L8 -1Z" fill="#E3A65B" ${O}/><path d="M-4.6 3 L3 9.6 M4.6 3 L-3 9.6" ${T} fill="none"/>
    <circle cx="-5" cy="-4" r="6.4" fill="#FF9DBB" ${O}/><circle cx="5" cy="-4" r="6.4" fill="#A5E3CF" ${O}/><circle cy="-10" r="6.4" fill="#FFF1C9" ${O}/>` },
  { id: 'fries', name: 'French fries', place: 'hand', cost: 10, icon: [0, 0, 1.6], art: () => `
    ${[[-8, -11, -9], [8, -10, 9], [-4, -15, -4], [4.4, -14, 5], [0, -12, 0]].map(([x, y, a]) => `<rect transform="translate(${x} ${y}) rotate(${a})" x="-2.4" width="4.8" height="17" rx="1" fill="#FFD65C" ${T}/>`).join('')}
    <path d="M-12 -3 Q0 4 12 -3 L9 15 L-9 15Z" fill="#E8574A" ${O}/><path d="M-3.4 8 Q0 11.4 3.4 8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="-3.4" cy="5" r="1.1" fill="#fff"/><circle cx="3.4" cy="5" r="1.1" fill="#fff"/>` },
  { id: 'ball', name: 'Soccer ball', place: 'hand', cost: 10, icon: [0, 0, 1.9], art: () => `
    <circle r="12.5" fill="#fff" ${O}/><path d="M0 -5 L4.8 -1.5 L3 4 L-3 4 L-4.8 -1.5Z" fill="${INK}"/>
    <path d="M0 -5 V-11 M4.8 -1.5 L11 -3.6 M3 4 L6.8 9.6 M-3 4 L-6.8 9.6 M-4.8 -1.5 L-11 -3.6" ${T}/>
    <path d="M-4 -12 L0 -9.6 L4 -12Z M9.6 -7 L9.4 -2.6 L12.4 0Z M-9.6 -7 L-9.4 -2.6 L-12.4 0Z M4.6 9.4 L9 6.6 L8 10Z M-4.6 9.4 L-9 6.6 L-8 10Z" fill="${INK}"/>` },
  { id: 'teddy', name: 'Teddy bear', place: 'hand', cost: 20, icon: [0, 0, 1.55], art: () => `
    <ellipse cx="-6.5" cy="14" rx="4.2" ry="3" fill="#C68B55" ${T}/><ellipse cx="6.5" cy="14" rx="4.2" ry="3" fill="#C68B55" ${T}/>
    <ellipse cx="-9" cy="5.5" rx="3" ry="4.4" transform="rotate(28 -9 5.5)" fill="#C68B55" ${T}/><ellipse cx="9" cy="5.5" rx="3" ry="4.4" transform="rotate(-28 9 5.5)" fill="#C68B55" ${T}/>
    <ellipse cy="8" rx="8" ry="7.6" fill="#C68B55" ${O}/><ellipse cy="9" rx="4.4" ry="4.6" fill="#F0CFA4"/>
    <circle cx="-7.6" cy="-13" r="3.8" fill="#C68B55" ${T}/><circle cx="7.6" cy="-13" r="3.8" fill="#C68B55" ${T}/><circle cy="-6" r="9.6" fill="#C68B55" ${O}/>
    <ellipse cy="-3" rx="4.6" ry="3.6" fill="#F0CFA4"/><ellipse cy="-4.4" rx="1.8" ry="1.3" fill="${INK}"/><path d="M-2 -1.8 Q0 0 2 -1.8" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
    <circle cx="-4" cy="-8" r="1.3" fill="${INK}"/><circle cx="4" cy="-8" r="1.3" fill="${INK}"/>` },
]));

/** @type {ReadonlyMap<string, Thing>} */
const BY_ID = new Map(THINGS.map(t => [t.id, t]));
/** @param {string} id */
export const thing = id => BY_ID.get(id);

/** Two eyes either side of the middle. @param {number} x  @param {number} y  @returns {[number, number][]} */
const pair = (x, y) => [[-x, y], [x, y]];
const HAND = /** @type {Spot} */ ([29, 26, 0, 1]);
/** Where things go on each friend. A new friend needs a line here. @type {Record<string, Fit>} */
export const FIT = {
  coco:    { head: [7, -16, 10, .8],   neck: [12, 16, -14, .75], hand: HAND, eyes: [[17.5, -4]], lens: 7.4 },
  daisy:   { head: [19, -15, 22, .62], neck: [17, 9, -22, .65],  hand: [28, 26, 0, .95], eyes: [[17, -8]], lens: 6 },
  eddie:   { head: [25, -17, 4, .68],  neck: [18, 6, 10, .6],    hand: HAND, eyes: [[21, -11], [31, -11]], lens: 4.8 },
  finn:    { head: [13, -16, 14, .7],  neck: [13, 18, -10, .75], hand: [29, 27, 0, .95], eyes: [[11, -10], [21.4, -6]], lens: 5.6 },
  gary:    { head: [0, -17, 0, .9],    neck: [0, 24, 0, .95],    hand: HAND, eyes: pair(8, -6), lens: 6.8 },
  annie:   { head: [0, -23, 0, .78],   neck: [0, 24, 0, .85],    hand: HAND, eyes: pair(7, 7), lens: 6, scarf: [0, 22, 0, .9], scarfOver: true },
  benny:   { head: [0, -23, 0, .78],   neck: [0, 30, 0, .7],     hand: HAND, eyes: pair(12, -9), lens: 8, scarf: [0, 24, 0, 1.08] },
  charlie: { head: [0, -17, 0, .8],    neck: [0, 20, 0, 1],      hand: HAND, eyes: pair(8, -4), lens: 6.8 },
  donna:   { head: [0, -17, 0, .96],   neck: [0, 23, 0, 1],      hand: HAND, eyes: pair(8, -6), lens: 6.8 },
  ellie:   { head: [0, -19, 0, .9],    neck: [-14, 18, 12, .8],  hand: [30, 26, 0, 1], eyes: pair(8, -7), lens: 6.8 },
  felix:   { head: [0, -17, 0, .8],    neck: [0, 24, 0, .95],    hand: HAND, eyes: pair(8, -5), lens: 6.8 },
  gracie:  { head: [0, -16, 0, .95],   neck: [0, 23, 0, 1],      hand: HAND, eyes: pair(8, -5), lens: 6.8 },
  archie:  { head: [0, -18, 0, .94],   neck: [0, 23, 0, 1],      hand: HAND, eyes: pair(7, -5), lens: 6.2 },
  bella:   { head: [0, -16, 0, .9],    neck: [0, 19, 0, .95],    hand: HAND, eyes: pair(7, -4), lens: 6.2 },
  carl:    { head: [0, -16, 0, .95],   neck: [0, 20, 0, 1],      hand: [-29, 26, 0, 1], eyes: pair(9.4, -6), lens: 7.4 },
};

/** Glasses on the shelf sit on a pretend face. @type {Fit} */
const SHELF = { head: [0, 0, 0, 1], neck: [0, 0, 0, 1], hand: [0, 0, 0, 1], eyes: pair(9, 0), lens: 7.4 };
/** One thing on its own, for the shop's shelves, in a -30 -30 60 60 box. @param {string} id */
export function thingSVG(id) {
  const t = thing(id);
  return t ? `<g transform="scale(${t.icon[2]}) translate(${t.icon[0] / 1.7} ${t.icon[1] / 1.7})">${t.art(SHELF)}</g>` : '';
}

/** Back to front, so glasses go over a hat's brim and a toy is in front of everything. @type {readonly Place[]} */
const LAYERS = Object.freeze(['neck', 'head', 'face', 'hand']);
/**
 * The pieces to draw behind and in front of a friend for what it has on.
 * @param {string} friend  @param {Look} look  @returns {{ back: string, front: string }}
 */
export function dress(friend, look) {
  const fit = FIT[friend];
  let back = '', front = '';
  if (!fit) return { back, front };
  for (const place of LAYERS) {
    const t = thing(look[place] || '');
    if (!t || t.place !== place) continue;
    const [x, y, turn, k] = place === 'face' ? [0, 0, 0, 1] : (t.id === 'scarf' && fit.scarf) || fit[place];
    const piece = `<g class="outfit" data-thing="${t.id}" transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${t.art(fit)}</g>`;
    if (t.back && !fit.scarfOver) back += piece; else front += piece;
  }
  return { back, front };
}
