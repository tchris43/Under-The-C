// @ts-check
/**
 * Character drawings for every Note Friend, as SVG markup strings.
 * Each drawing is centred on 0,0 and fits a viewBox of "-44 -44 88 88".
 * All markup here is built from constants in this file, never from user input.
 */
const INK = '#2A2238';
const O = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"`;
const eyes = (x1, x2, y, r = 3.4) => [x1, x2].map(x =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * .35}" cy="${y - r * .35}" r="${r * .33}" fill="#fff"/>`).join('');
const cheeks = (x, y) => `<ellipse cx="${-x}" cy="${y}" rx="4.5" ry="3" fill="#FF7F9E" opacity=".45"/><ellipse cx="${x}" cy="${y}" rx="4.5" ry="3" fill="#FF7F9E" opacity=".45"/>`;
const smile = (x, y, w = 5) => `<path d="M${x - w} ${y} Q${x} ${y + w * .9} ${x + w} ${y}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;

function gorilla(body, face, bow) {
  return `<circle cx="-25" cy="-2" r="8" fill="${body}" ${O}/><circle cx="25" cy="-2" r="8" fill="${body}" ${O}/>
  <circle cx="-25" cy="-2" r="3.6" fill="${face}"/><circle cx="25" cy="-2" r="3.6" fill="${face}"/>
  <circle r="26" fill="${body}" ${O}/>
  <path d="M-16 -6 C-16 -19 -2 -17 0 -9 C2 -17 16 -19 16 -6 C22 4 16 21 0 21 C-16 21 -22 4 -16 -6Z" fill="${face}"/>
  ${eyes(-7, 7, -5)}
  <ellipse cx="-3.4" cy="6" rx="1.8" ry="1.4" fill="${INK}"/><ellipse cx="3.4" cy="6" rx="1.8" ry="1.4" fill="${INK}"/>
  ${smile(0, 12, 6)}${cheeks(12, 9)}
  ${bow ? `<g transform="translate(13 -23) rotate(18)"><path d="M0 0 L-11 -7 L-11 7Z M0 0 L11 -7 L11 7Z" fill="#FFD2E1" ${O}/><circle r="3.6" fill="#FF8FB2" ${O}/></g>` : ''}`;
}
function fish(body, fin, stripes, fancy) {
  const tail = fancy
    ? `<path d="M-20 0 C-30 -22 -44 -22 -41 -6 C-46 -2 -46 2 -41 6 C-44 22 -30 22 -20 0Z" fill="${fin}" ${O}/>`
    : `<path d="M-20 0 L-37 -15 Q-31 0 -37 15Z" fill="${fin}" ${O}/>`;
  return `${tail}
  <path d="M-8 -16 Q2 -31 15 -14Z" fill="${fin}" ${O}/>
  <ellipse rx="25" ry="18" fill="${body}" ${O}/>
  ${stripes ? `<path d="M-7 -16 Q-12 0 -7 16 M-15 -12 Q-19 0 -15 12" fill="none" stroke="${fin}" stroke-width="4" stroke-linecap="round"/>` : `<path d="M-2 4 Q4 12 12 6" fill="none" stroke="${fin}" stroke-width="3" stroke-linecap="round"/>`}
  <circle cx="11" cy="-4" r="6.4" fill="#fff" ${O}/><circle cx="12.5" cy="-4" r="3.4" fill="${INK}"/><circle cx="13.6" cy="-5.2" r="1.1" fill="#fff"/>
  <path d="M15 7 Q19 10 22 5" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
  <ellipse cx="6" cy="7" rx="3.6" ry="2.4" fill="#FF7F9E" opacity=".5"/>`;
}
function elephant() {
  const b = '#A3ACB9';
  return `<circle cx="-22" cy="-3" r="16" fill="${b}" ${O}/><circle cx="22" cy="-3" r="16" fill="${b}" ${O}/>
  <circle cx="-23" cy="-3" r="9" fill="#F4B8C6"/><circle cx="23" cy="-3" r="9" fill="#F4B8C6"/>
  <circle cy="-3" r="20" fill="${b}" ${O}/>
  <path d="M-4 7 C-4 20 -3 28 5 30 C11 31 13 25 8 23" fill="none" stroke="${INK}" stroke-width="14.4" stroke-linecap="round"/>
  <path d="M-4 7 C-4 20 -3 28 5 30 C11 31 13 25 8 23" fill="none" stroke="${b}" stroke-width="9" stroke-linecap="round"/>
  <path d="M-4 2 L-4 10" stroke="${b}" stroke-width="9"/>
  ${eyes(-8, 8, -7)}${cheeks(12, 4)}`;
}
function dog() {
  return `<ellipse cx="-20" cy="3" rx="8.5" ry="15" fill="#8E5530" ${O} transform="rotate(16 -20 3)"/>
  <ellipse cx="20" cy="3" rx="8.5" ry="15" fill="#8E5530" ${O} transform="rotate(-16 20 3)"/>
  <circle r="21" fill="#C8834A" ${O}/>
  <ellipse cx="0" cy="8" rx="11.5" ry="8.5" fill="#F2D2AE"/>
  <ellipse cx="0" cy="3.6" rx="4.4" ry="3.2" fill="${INK}"/>
  <path d="M0 6.5 L0 10 M-4.5 10.5 Q0 14.5 4.5 10.5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
  ${eyes(-8, 8, -6)}${cheeks(13, 5)}`;
}
export function cat() {
  return `<path d="M-19 -9 L-15 -31 L-2 -19Z" fill="#4C8FE0" ${O}/><path d="M19 -9 L15 -31 L2 -19Z" fill="#4C8FE0" ${O}/>
  <path d="M-14 -13 L-13 -24 L-7 -18Z M14 -13 L13 -24 L7 -18Z" fill="#FFB5C8"/>
  <circle r="21" fill="#4C8FE0" ${O}/>
  <path d="M-9 5 L-42 1 M-9 8 L-42 9 M9 5 L42 1 M9 8 L42 9" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
  <path d="M-3.4 2.5 L3.4 2.5 L0 6.4Z" fill="#FF8FAB" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M-4.5 9 Q-2.2 11.5 0 8.6 Q2.2 11.5 4.5 9" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
  ${eyes(-8, 8, -4)}`;
}
/* --- Sea friends --- */
function blobfish() {
  return `<path d="M-27 4 L-38 -2 L-33 12Z M27 4 L38 -2 L33 12Z" fill="#E77F99" ${O}/>
  <path d="M-28 4 C-30 -18 -15 -28 0 -28 C15 -28 30 -18 28 4 C26 22 13 26 0 26 C-13 26 -26 22 -28 4Z" fill="#F49AB0" ${O}/>
  <path d="M-12 -22 Q-6 -26 0 -25" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".6"/>
  ${eyes(-12, 12, -9, 3.2)}
  <path d="M-8 -3 C-10 10 -6 16 0 16 C6 16 10 10 8 -3 C4 -7 -4 -7 -8 -3Z" fill="#F8B9C8" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M-6 21 Q0 24.5 6 21" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
  ${cheeks(18, 4)}`;
}
function anemone() {
  const xs = [-17, -11, -5.5, 0, 5.5, 11, 17];
  const tent = xs.map((x, k) => `M${x} -4 Q${x + (k % 2 ? 7 : -7)} -16 ${x + (x * .35)} -30`).join(' ');
  return `<ellipse cx="0" cy="25" rx="27" ry="7" fill="#7C8B99" ${O}/>
  <path d="${tent}" fill="none" stroke="${INK}" stroke-width="9.6" stroke-linecap="round"/>
  <path d="${tent}" fill="none" stroke="#C9A3F2" stroke-width="5.2" stroke-linecap="round"/>
  <path d="M-20 -4 Q-23 18 -16 25 L16 25 Q23 18 20 -4Z" fill="#9B6BE0" ${O}/>
  <ellipse cx="0" cy="-4" rx="20.5" ry="5.5" fill="#B48AE8" ${O}/>
  ${eyes(-7, 7, 7, 3.2)}${smile(0, 14, 5)}${cheeks(12, 12)}`;
}
function goldfish() {
  return `${fish('#F5A31A', '#E8701A', false, true)}
  <circle cx="30" cy="-20" r="3.4" fill="none" stroke="#7FD3EF" stroke-width="2"/><circle cx="36" cy="-30" r="2.4" fill="none" stroke="#7FD3EF" stroke-width="2"/>`;
}
function flounder() {
  return `<path d="M-30 0 L-42 -11 L-39 0 L-42 11Z" fill="#B7894A" ${O}/>
  <ellipse rx="33" ry="19" fill="#B7894A" ${O}/>
  <ellipse rx="27" ry="14" fill="#D2A863" stroke="${INK}" stroke-width="1.6"/>
  <circle cx="-14" cy="-4" r="3" fill="#A6763A"/><circle cx="-6" cy="6" r="2.4" fill="#A6763A"/><circle cx="-18" cy="7" r="2" fill="#A6763A"/><circle cx="2" cy="-7" r="2.2" fill="#A6763A"/>
  <circle cx="11" cy="-10" r="5.6" fill="#fff" ${O}/><circle cx="12" cy="-10" r="2.9" fill="${INK}"/>
  <circle cx="21" cy="-6" r="5" fill="#fff" ${O}/><circle cx="22" cy="-6" r="2.6" fill="${INK}"/>
  <path d="M18 6 Q23 9 27 4" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
  <ellipse cx="12" cy="5" rx="3.6" ry="2.4" fill="#FF7F9E" opacity=".5"/>`;
}
function eel() {
  const body = 'M-40 16 C-30 -4 -20 30 -6 12 C4 -2 10 -10 22 -6';
  return `<path d="${body}" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/>
  <path d="${body}" fill="none" stroke="#5DAA5A" stroke-width="11.5" stroke-linecap="round"/>
  <path d="M-36 12 C-28 0 -20 22 -8 8" fill="none" stroke="#9AD38F" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="24" cy="-7" rx="15" ry="12" fill="#5DAA5A" ${O}/>
  <path d="M10 -16 Q16 -24 24 -19" fill="#3E8C40" ${O}/>
  ${eyes(21, 31, -11, 2.8)}
  <path d="M20 -1 Q28 4 37 -2" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
  <ellipse cx="17" cy="-3" rx="3" ry="2" fill="#FF7F9E" opacity=".5"/>`;
}
function dolphin() {
  return `<path d="M-30 8 L-43 -4 L-39 10 L-44 22Z" fill="#4A9CAE" ${O}/>
  <path d="M-4 -16 L2 -33 L12 -15Z" fill="#4A9CAE" ${O}/>
  <path d="M-33 9 C-24 -15 6 -24 25 -11 C30 -7 37 -5 41 -1 C36 2 31 2 26 4 C14 17 -14 21 -33 9Z" fill="#5FB8C9" ${O}/>
  <path d="M-22 12 C-8 18 12 14 24 4 C14 10 -6 14 -22 12Z" fill="#CDEFF4"/>
  <path d="M-2 9 L-9 21 L8 13Z" fill="#4A9CAE" ${O}/>
  <circle cx="17" cy="-8" r="3.4" fill="${INK}"/><circle cx="18.2" cy="-9.2" r="1.1" fill="#fff"/>
  <path d="M28 2 Q33 5 38 1" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
  <ellipse cx="22" cy="0" rx="3.4" ry="2.2" fill="#FF7F9E" opacity=".5"/>`;
}
export function clownfish() {
  return `<path d="M-20 0 L-36 -14 Q-32 0 -36 14Z" fill="#F2602A" ${O}/>
  <path d="M-8 -16 Q0 -30 12 -14Z" fill="#F2602A" ${O}/>
  <ellipse rx="25" ry="18" fill="#F2602A" ${O}/>
  <path d="M-13 -14.5 Q-7 0 -13 14.5 L-4 17 Q2 0 -4 -17Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M5 -17 Q11 0 5 17 L12 14.6 Q16 0 12 -14.6Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <circle cx="17" cy="-4" r="5.6" fill="#fff" ${O}/><circle cx="18.2" cy="-4" r="3" fill="${INK}"/><circle cx="19.2" cy="-5.1" r="1" fill="#fff"/>
  <path d="M18 7 Q21 9.5 24 5" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
  <path d="M-4 -26 L0 -36 L4 -26Z" fill="#FFD65C" ${O}/><circle cx="0" cy="-37" r="2.6" fill="#E84B3C" ${O}/>`;
}

function fox() {
  const c = '#E8813A';
  return `<path d="M-19 -9 L-16 -32 L-2 -19Z" fill="${c}" ${O}/><path d="M19 -9 L16 -32 L2 -19Z" fill="${c}" ${O}/>
  <path d="M-16.5 -27 L-16 -32 L-12.5 -28.5Z M16.5 -27 L16 -32 L12.5 -28.5Z" fill="${INK}"/>
  <path d="M-14 -14 L-13.5 -23 L-8 -18Z M14 -14 L13.5 -23 L8 -18Z" fill="#FFD9BF"/>
  <path d="M-19 2 L-27 7 L-18 10Z M19 2 L27 7 L18 10Z" fill="${c}" ${O}/>
  <circle r="21" fill="${c}" ${O}/>
  <path d="M-16 2 C-10 1 -4 4 0 8 C4 4 10 1 16 2 C14 13 8 20 0 21 C-8 20 -14 13 -16 2Z" fill="#FFF4E6"/>
  <ellipse cx="0" cy="7" rx="3.8" ry="2.8" fill="${INK}"/>
  <path d="M0 9.5 L0 12 M-4 12.5 Q0 16 4 12.5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
  ${eyes(-8, 8, -5)}${cheeks(13, 5)}`;
}
function giraffe() {
  const y = '#F2BE4C', p = '#C98A3A';
  return `<path d="M-8 -16 L-10 -30 M8 -16 L10 -30" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
  <circle cx="-10" cy="-31" r="4.2" fill="${p}" ${O}/><circle cx="10" cy="-31" r="4.2" fill="${p}" ${O}/>
  <ellipse cx="-22" cy="-9" rx="9" ry="4.6" fill="${y}" ${O} transform="rotate(-24 -22 -9)"/><ellipse cx="22" cy="-9" rx="9" ry="4.6" fill="${y}" ${O} transform="rotate(24 22 -9)"/>
  <circle r="21" fill="${y}" ${O}/>
  <circle cx="-13" cy="-9" r="3.6" fill="${p}"/><circle cx="14" cy="-11" r="2.8" fill="${p}"/><circle cx="-5" cy="-16" r="2.4" fill="${p}"/>
  <ellipse cx="0" cy="9" rx="12" ry="8.5" fill="#F8DDA0"/>
  <ellipse cx="-3.6" cy="6.5" rx="1.7" ry="1.3" fill="${INK}"/><ellipse cx="3.6" cy="6.5" rx="1.7" ry="1.3" fill="${INK}"/>
  ${smile(0, 11, 4.5)}${eyes(-8, 8, -5)}${cheeks(14, 4)}`;
}
function ape() {           // same build as the original gorilla, in monkey browns
  const body = '#8B5A3C', face = '#E6BC93';
  return `<circle cx="-25" cy="-2" r="8" fill="${body}" ${O}/><circle cx="25" cy="-2" r="8" fill="${body}" ${O}/>
  <circle cx="-25" cy="-2" r="3.6" fill="${face}"/><circle cx="25" cy="-2" r="3.6" fill="${face}"/>
  <circle r="23" fill="${body}" ${O}/>
  <path d="M-16 -6 C-16 -19 -2 -17 0 -9 C2 -17 16 -19 16 -6 C22 4 16 20 0 20 C-16 20 -22 4 -16 -6Z" fill="${face}"/>
  <path d="M-3 -23 C-1 -28 4 -28 5 -24" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
  ${eyes(-7, 7, -5)}
  <ellipse cx="-3.4" cy="6" rx="1.8" ry="1.4" fill="${INK}"/><ellipse cx="3.4" cy="6" rx="1.8" ry="1.4" fill="${INK}"/>
  ${smile(0, 11, 5.5)}${cheeks(12, 9)}`;
}
function butterfly() {
  const w1 = '#F49AB0', w2 = '#FFC94D', head = '#B48BE0';
  const wing = s => `<ellipse cx="${s * 25}" cy="-11" rx="13" ry="15" fill="${w1}" ${O} transform="rotate(${s * 28} ${s * 25} -11)"/>
    <ellipse cx="${s * 22}" cy="13" rx="9.5" ry="10" fill="${w2}" ${O} transform="rotate(${s * -24} ${s * 22} 13)"/>
    <circle cx="${s * 28}" cy="-14" r="3.6" fill="#fff" opacity=".9"/><circle cx="${s * 24}" cy="14" r="2.6" fill="#fff" opacity=".9"/>`;
  return `${wing(-1)}${wing(1)}
  <path d="M-6 -19 C-9 -27 -12 -31 -15 -32 M6 -19 C9 -27 12 -31 15 -32" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="-15.5" cy="-32.5" r="3.4" fill="${INK}"/><circle cx="15.5" cy="-32.5" r="3.4" fill="${INK}"/>
  <circle r="20" fill="${head}" ${O}/>
  ${eyes(-7, 7, -4)}${smile(0, 7, 5)}${cheeks(12, 5)}`;
}
function chameleon() {
  const g = '#6DBE4B', d = '#3E9A3A';
  return `<path d="M14 14 C30 22 38 8 32 2 C27 -3 21 3 26 7" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
  <path d="M14 14 C30 22 38 8 32 2 C27 -3 21 3 26 7" fill="none" stroke="${g}" stroke-width="5" stroke-linecap="round"/>
  <path d="M-10 -16 L-5 -30 L0 -20 L5 -30 L10 -16Z" fill="${d}" ${O}/>
  <circle r="21" fill="${g}" ${O}/>
  <path d="M-12 12 Q0 17 12 12" fill="none" stroke="${d}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
  <circle cx="-10" cy="-6" r="8" fill="${g}" ${O}/><circle cx="10" cy="-6" r="8" fill="${g}" ${O}/>
  ${eyes(-9, 9, -6, 3.6)}${smile(0, 6, 6)}${cheeks(14, 6)}`;
}

/* --- The Christmas pack: one outfit template for every friend ---
 * Every friend wears the same two pieces, drawn once here: a Santa hat with a holly sprig (in front of the friend)
 * and a green scarf with red stripes (behind the friend, so it peeks out under the chin and never covers the face).
 * FIT says where each piece sits on that friend, in the friend's own -44 -44 88 88 box: [x, y, turn, size].
 * A new friend gets a FIT line and nothing else, so every outfit matches.
 */
function santaHat() {
  return `<path d="M-15 0 C-14 -12 -5 -21 7 -22 C13 -22.5 18 -19 20 -13 C15 -15 12 -14 10.5 -11 C12 -7 14 -3 15 0Z" fill="#E23B3B" ${O}/>
  <circle cx="20" cy="-13" r="4.6" fill="#FFFFFF" ${O}/>
  <rect x="-18" y="-4.5" width="36" height="9" rx="4.5" fill="#FFFFFF" ${O}/>
  <path d="M-12 -1 Q-17 -6 -20 -2 Q-16 2 -12 -1Z M-12 -1 Q-8 -7 -4 -3 Q-8 1 -12 -1Z" fill="#3E9A3A" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  <circle cx="-13.5" cy="-1.5" r="2.2" fill="#E23B3B" stroke="${INK}" stroke-width="1.2"/><circle cx="-10.5" cy="1" r="2.2" fill="#E23B3B" stroke="${INK}" stroke-width="1.2"/>`;
}
function scarf() {
  const band = 'M-20 -6 Q0 4 20 -6 L20 3 Q0 13 -20 3Z';
  return `<path d="M5 2 L4 19 Q8 21 12 19 L13 1Z" fill="#2E9E5B" ${O}/>
  <path d="M4.3 13 L12.4 13" stroke="#E23B3B" stroke-width="3"/>
  <path d="${band}" fill="#2E9E5B"/>
  <path d="M-10 -1.4 L-10 7.6 M0 0 L0 9 M10 -1.4 L10 7.6" stroke="#E23B3B" stroke-width="3.2"/>
  <path d="${band}" fill="none" ${O}/>`;
}
/** @typedef {[number, number, number, number]} Place  x, y, turn (degrees), size */
/** front: the sea friends have no chin, so their scarf wraps round the body just behind the head instead. */
/** @type {Record<string, { hat: Place, scarf: Place, front?: boolean }>} */
export const FIT = {
  coco:    { hat: [3, -20, -6, .78],  scarf: [-3, 1, 84, .82], front: true },
  daisy:   { hat: [16, -14, 18, .68], scarf: [3, -1, 80, .72], front: true },
  eddie:   { hat: [25, -16, 10, .66], scarf: [11, -4, 72, .55], front: true },
  finn:    { hat: [16, -16, 12, .7],  scarf: [-3, 0, 88, .86], front: true },
  goldie:  { hat: [10, -17, 14, .76], scarf: [-3, 1, 84, .82], front: true },
  annie:   { hat: [3, -21, 10, .76],  scarf: [0, 22, 0, 1.05] },
  benny:   { hat: [0, -21, -6, .8],  scarf: [0, 22, 0, 1.1] },
  charlie: { hat: [0, -16, -6, .94],  scarf: [0, 18, 0, 1] },
  donna:   { hat: [0, -16, -6, .94],  scarf: [0, 18, 0, 1] },
  ellie:   { hat: [0, -19, -6, .94],  scarf: [0, 15, 0, 1] },
  felix:   { hat: [0, -16, -6, .94],  scarf: [0, 18, 0, 1] },
  gracie:  { hat: [-2, -17, -8, .9],  scarf: [0, 18, 0, 1] },
  archie:  { hat: [0, -19, -6, .96],  scarf: [0, 20, 0, 1.08] },
  bella:   { hat: [0, -15, -6, .9],   scarf: [0, 17, 0, .95] },
  carl:    { hat: [0, -16, -6, .94],  scarf: [0, 18, 0, 1] },
};
const place = (/** @type {Place} */ [x, y, r, k], /** @type {string} */ art) => `<g class="outfit" transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${art}</g>`;

/** Friends wearing their Christmas outfit right now (set from the kid's wardrobe by kit/rewards.js). */
let wearing = new Set();
/** Dress these friends (ids) in their Christmas outfits everywhere they are drawn. @param {Iterable<string>} ids */
export function wear(ids) { wearing = new Set(ids); }

/**
 * A friend's drawing. In the Christmas pack the outfit is layered on: the scarf behind, the hat in front.
 * @param {string} id  @param {boolean} [dressed]  defaults to whether the kid has dressed this friend
 */
export function charSVG(id, dressed = wearing.has(id)) {
  const art = baseSVG(id);
  const fit = FIT[id];
  if (!art || !dressed || !fit) return art;
  const sc = place(fit.scarf, scarf());
  return `${fit.front ? '' : sc}${art}${fit.front ? sc : ''}${place(fit.hat, santaHat())}`;
}

/** @param {string} id */
function baseSVG(id) {
  switch (id) {
    case 'gracie':  return giraffe();
    case 'felix':   return fox();
    case 'archie':  return ape();
    case 'bella':   return butterfly();
    case 'carl':    return chameleon();
    case 'ellie':   return elephant();
    case 'donna':   return dog();
    case 'charlie': return cat();
    case 'benny':   return blobfish();
    case 'annie':   return anemone();
    case 'goldie':  return goldfish();
    case 'finn':    return flounder();
    case 'eddie':   return eel();
    case 'daisy':   return dolphin();
    case 'coco':    return clownfish();
  }
  return '';
}
