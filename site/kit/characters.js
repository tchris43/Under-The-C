// @ts-check
/**
 * Character drawings for every Note Friend, as SVG markup strings.
 * Each drawing is centred on 0,0 and fits a viewBox of "-44 -44 88 88".
 * All markup here is built from constants in this file, never from user input.
 */
import { dress } from './wardrobe.js';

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
/** @param {boolean} [party]  her own little party hat, left off while she wears another hat */
export function clownfish(party = true) {
  return `<path d="M-20 0 L-36 -14 Q-32 0 -36 14Z" fill="#F2602A" ${O}/>
  <path d="M-8 -16 Q0 -30 12 -14Z" fill="#F2602A" ${O}/>
  <ellipse rx="25" ry="18" fill="#F2602A" ${O}/>
  <path d="M-13 -14.5 Q-7 0 -13 14.5 L-4 17 Q2 0 -4 -17Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M5 -17 Q11 0 5 17 L12 14.6 Q16 0 12 -14.6Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <circle cx="17" cy="-4" r="5.6" fill="#fff" ${O}/><circle cx="18.2" cy="-4" r="3" fill="${INK}"/><circle cx="19.2" cy="-5.1" r="1" fill="#fff"/>
  <path d="M18 7 Q21 9.5 24 5" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
  ${party ? `<path d="M-4 -26 L0 -36 L4 -26Z" fill="#FFD65C" ${O}/><circle cx="0" cy="-37" r="2.6" fill="#E84B3C" ${O}/>` : ''}`;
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

/* --- The Christmas pack: a surprise outfit for every friend ---
 * Put away for now: nothing in the site wears these. The friends' shop (kit/wardrobe.js) sells things for all year.
 * Each friend becomes something different (Benny a snowman, Eddie a wreath, Finn a gingerbread man ...), but every
 * outfit is built the same way, so they all match:
 *   - drawn over (front) or behind (back) the friend's own drawing, never replacing it, so the friend still looks like itself;
 *   - only from the shared Christmas palette XMAS and the shared pieces below (holly, bauble, bow, bulb, ...);
 *   - ink #2A2238 at stroke-width 2.6 for outlines, like the friends; small details at 1.6 to 2;
 *   - inside the friend's -44 -44 88 88 box, and never covering its eyes or smile (when a costume paints over the face,
 *     it draws the face again with the shared eyes(), smile() and cheeks()).
 */
const XMAS = { red: '#E23B3B', green: '#2E9E5B', leaf: '#3E9A3A', gold: '#FFC94D', white: '#FFFFFF', snow: '#EAF6FF', ice: '#BFE3F7', brown: '#8B5A34', coal: '#2A2238' };
const T = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const holly = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})">
  <path d="M0 0 Q-5 -6 -9 -2 Q-5 2 0 0Z M0 0 Q4 -7 9 -3 Q4 1 0 0Z" fill="${XMAS.leaf}" ${T}/>
  <circle cx="-1.5" cy="-1" r="2.1" fill="${XMAS.red}" stroke="${INK}" stroke-width="1.1"/><circle cx="1.6" cy=".8" r="2.1" fill="${XMAS.red}" stroke="${INK}" stroke-width="1.1"/></g>`;
const bauble = (/** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ c, r = 3.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${T}/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .3}" fill="#fff" opacity=".8"/>`;
const bulb = (/** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ c, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-1.8" y="-2.4" width="3.6" height="2.6" fill="${INK}"/><ellipse cy="2.6" rx="2.7" ry="3.8" fill="${c}" ${T}/></g>`;
const bow = (/** @type {number} */ x, /** @type {number} */ y, k = 1, c = XMAS.red) => `<g transform="translate(${x} ${y}) scale(${k})">
  <path d="M0 0 C-6 -9 -15 -6 -12 1 C-10 6 -4 3 0 0Z M0 0 C6 -9 15 -6 12 1 C10 6 4 3 0 0Z" fill="${c}" ${O}/>
  <path d="M-2 2 L-6 11 L-2 9 L0 12 M2 2 L6 11 L2 9 L0 12" fill="${c}" ${T}/><circle r="3" fill="${c}" ${O}/></g>`;
const flake = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r) => `<g transform="translate(${x} ${y})" stroke="${XMAS.white}" stroke-width="1.8" stroke-linecap="round">${[0, 60, 120].map(a =>
  `<path transform="rotate(${a})" d="M0 ${-r} V${r} M-${r * .3} ${-r * .7} L0 ${-r * .45} L${r * .3} ${-r * .7} M-${r * .3} ${r * .7} L0 ${r * .45} L${r * .3} ${r * .7}"/>`).join('')}</g>`;
function santaHat() {
  return `<path d="M-15 0 C-14 -12 -5 -21 7 -22 C13 -22.5 18 -19 20 -13 C15 -15 12 -14 10.5 -11 C12 -7 14 -3 15 0Z" fill="${XMAS.red}" ${O}/>
  <circle cx="20" cy="-13" r="4.6" fill="${XMAS.white}" ${O}/>
  <rect x="-18" y="-4.5" width="36" height="9" rx="4.5" fill="${XMAS.white}" ${O}/>${holly(-12, -1, -10)}`;
}
function scarf() {
  const band = 'M-20 -6 Q0 4 20 -6 L20 3 Q0 13 -20 3Z';
  return `<path d="M5 2 L4 19 Q8 21 12 19 L13 1Z" fill="${XMAS.green}" ${O}/><path d="M4.3 13 L12.4 13" stroke="${XMAS.red}" stroke-width="3"/>
  <path d="${band}" fill="${XMAS.green}"/><path d="M-10 -1.4 L-10 7.6 M0 0 L0 9 M10 -1.4 L10 7.6" stroke="${XMAS.red}" stroke-width="3.2"/><path d="${band}" fill="none" ${O}/>`;
}
const at = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, /** @type {number} */ k, /** @type {string} */ art) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${art}</g>`;

/** @type {Record<string, () => { back?: string, front: string }>} */
export const OUTFITS = {
  // Coco Clownfish: a glittering ornament, with its gold cap and a big bow on top
  coco: () => ({ front: `${[[-14, -6], [-2, 8], [9, -11], [-17, 7], [2, -4]].map(([x, y]) => `<path d="M${x} ${y - 3} L${x + 1} ${y - 1} L${x + 3} ${y} L${x + 1} ${y + 1} L${x} ${y + 3} L${x - 1} ${y + 1} L${x - 3} ${y} L${x - 1} ${y - 1}Z" fill="${XMAS.white}" opacity=".9"/>`).join('')}
    <rect x="-7" y="-23" width="14" height="8" rx="2" fill="${XMAS.gold}" ${O}/><path d="M-3 -23 V-15 M1 -23 V-15 M5 -23 V-15" stroke="${INK}" stroke-width="1.2" opacity=".5"/>${bow(0, -30, 1)}` }),
  // Daisy Dolphin: wrapped up like a present, with a ribbon round her middle and a bow on her fin
  daisy: () => ({ front: `<path d="M-4 -18 C-1 -5 -1 8 -6 19" fill="none" stroke="${INK}" stroke-width="7.6" stroke-linecap="round"/><path d="M-4 -18 C-1 -5 -1 8 -6 19" fill="none" stroke="${XMAS.red}" stroke-width="4.6" stroke-linecap="round"/>${bow(4, -27, .85)}` }),
  // Eddie Eel: a wreath, holly all along him and a red bow at his tail
  eddie: () => ({ front: `${[[-32, 9, -30], [-25, 8, 40], [-17, 15, -10], [-8, 9, 30], [3, 2, -20], [11, -4, 15]].map(([x, y, r]) => holly(x, y, r)).join('')}${bow(-31, 13, .6)}` }),
  // Finn Flounder: a gingerbread man, white icing round his edge and gumdrop buttons
  finn: () => ({ front: `<path d="${Array.from({ length: 24 }, (_, k) => { const a = k / 24 * Math.PI * 2, rr = k % 2 ? 1 : .9; return `${k ? 'L' : 'M'}${(Math.cos(a) * 30.5 * rr).toFixed(1)} ${(Math.sin(a) * 17 * rr).toFixed(1)}`; }).join(' ')}Z" fill="none" stroke="${XMAS.white}" stroke-width="2.4" stroke-linejoin="round"/>
    ${bauble(-19, -1, XMAS.red, 3)}${bauble(-9, 3, XMAS.green, 3)}${bauble(1, 6, XMAS.red, 3)}` }),
  // Goldie Goldfish: jingle bells on a red ribbon
  goldie: () => ({ front: `<path d="M-4 -17 C-1 -5 -1 7 -4 17" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M-4 -17 C-1 -5 -1 7 -4 17" fill="none" stroke="${XMAS.red}" stroke-width="4" stroke-linecap="round"/>
    ${[[-3, 21], [4, 23]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="${XMAS.gold}" ${T}/><path d="M${x - 3.6} ${y} H${x + 3.6}" stroke="${INK}" stroke-width="1.2"/><circle cx="${x}" cy="${y + 1.8}" r="1" fill="${INK}"/>`).join('')}` }),
  // Annie Anemone: a Christmas tree, green arms with baubles and a star on top, in her pot
  annie: () => {
    const xs = [-17, -11, -5.5, 0, 5.5, 11, 17];
    const tent = xs.map((x, k) => `M${x} -4 Q${x + (k % 2 ? 7 : -7)} -16 ${x + (x * .35)} -30`).join(' ');
    const cs = [XMAS.red, XMAS.gold, XMAS.white, XMAS.red, XMAS.gold, XMAS.white, XMAS.red];
    return { front: `<path d="${tent}" fill="none" stroke="${XMAS.leaf}" stroke-width="5.2" stroke-linecap="round"/>
      ${xs.map((x, k) => (k === 3 ? '' : bauble(x + x * .35, -30, cs[k], 3))).join('')}
      <path transform="translate(0 -34)" d="M0 -8 L2.4 -2.6 L8 -2.6 L3.6 1 L5.2 6.8 L0 3.4 L-5.2 6.8 L-3.6 1 L-8 -2.6 L-2.4 -2.6Z" fill="${XMAS.gold}" ${T}/>
      <path d="M-20 -1 Q0 8 20 -1" fill="none" stroke="${XMAS.gold}" stroke-width="2.4" stroke-dasharray="1 4" stroke-linecap="round"/>` };
  },
  // Benny Blobfish: a snowman, still Benny: snowy white, a top hat, a carrot nose, coal smile and twig arms
  benny: () => ({ front: `<path d="M-27 4 L-41 -6 M-35 -2 L-38 -10 M27 4 L41 -6 M35 -2 L38 -10" stroke="${XMAS.brown}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-28 4 C-30 -18 -15 -28 0 -28 C15 -28 30 -18 28 4 C26 22 13 26 0 26 C-13 26 -26 22 -28 4Z" fill="${XMAS.snow}" ${O}/>
    ${eyes(-12, 12, -9, 3.2)}
    <path d="M-6 -1 L13 5 L-5 7Z" fill="#F28C28" ${T}/>
    ${[-8, -4, 0, 4, 8].map((x, k) => `<circle cx="${x}" cy="${17 + Math.abs(k - 2) * -1.2}" r="1.6" fill="${XMAS.coal}"/>`).join('')}
    ${cheeks(18, 4)}
    <rect x="-17" y="-29" width="34" height="5" rx="2.5" fill="${XMAS.coal}" ${O}/><rect x="-11" y="-42" width="22" height="14" rx="2" fill="${XMAS.coal}" ${O}/>
    <rect x="-11" y="-33" width="22" height="4" fill="${XMAS.red}"/>` }),
  // Charlie Cat: cosy fluffy earmuffs and a striped scarf
  charlie: () => ({ back: at(0, 18, 0, 1, scarf()), front: `<path d="M-21 -2 C-22 -26 22 -26 21 -2" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linecap="round"/><path d="M-21 -2 C-22 -26 22 -26 21 -2" fill="none" stroke="${XMAS.red}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="-21" cy="0" r="7.5" fill="${XMAS.white}" ${O}/><circle cx="21" cy="0" r="7.5" fill="${XMAS.white}" ${O}/>` }),
  // Donna Dog: a reindeer, with antlers and a shiny red nose
  donna: () => ({ front: `<g fill="none" stroke="${INK}" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-9 -18 C-12 -26 -14 -32 -20 -38 M-14 -29 L-24 -30 M-17 -34 L-14 -42"/><path d="M9 -18 C12 -26 14 -32 20 -38 M14 -29 L24 -30 M17 -34 L14 -42"/></g>
    <g fill="none" stroke="#B07A4A" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-9 -18 C-12 -26 -14 -32 -20 -38 M-14 -29 L-24 -30 M-17 -34 L-14 -42"/><path d="M9 -18 C12 -26 14 -32 20 -38 M14 -29 L24 -30 M17 -34 L14 -42"/></g>
    <circle cx="0" cy="3.6" r="5.4" fill="${XMAS.red}" ${T}/><circle cx="-1.6" cy="2" r="1.5" fill="#fff" opacity=".85"/>` }),
  // Ellie Elephant: Christmas lights strung over her head and down her trunk
  ellie: () => ({ front: `<path d="M-34 -6 Q-17 -27 0 -24 Q17 -27 34 -6 M-4 6 C-2 17 -1 26 6 29 C10 30 11 26 8 24" fill="none" stroke="${INK}" stroke-width="1.6"/>
    ${[[-27, -14, 40], [-15, -22, 20], [-5, -24, 0], [6, -24, 0], [16, -22, -20], [27, -14, -40], [-3, 13, 0], [0, 23, -20], [8, 27, -60]].map(([x, y, r], k) => bulb(x, y, [XMAS.red, XMAS.gold, XMAS.green, '#4C8FE0'][k % 4], r)).join('')}` }),
  // Felix Fox: Santa's own hat, holly and all
  felix: () => ({ front: at(0, -16, -6, .94, santaHat()) }),
  // Gracie Giraffe: one of Santa's elves, a curly green hat with a bell and a pointy collar
  gracie: () => ({
    back: `<path d="M-19 14 L-14 25 L-8 17 L-2 27 L3 17 L9 26 L13 16 L19 23 L19 12 Q0 22 -19 12Z" fill="${XMAS.red}" ${O}/>`,
    front: `<path d="M-17 -12 C-14 -26 0 -30 10 -30 C18 -30 26 -36 30 -30 C24 -30 22 -24 16 -18 C14 -15 15 -13 17 -12Z" fill="${XMAS.green}" ${O}/>
      <circle cx="31" cy="-30" r="3.6" fill="${XMAS.gold}" ${T}/>
      <rect x="-19" y="-16" width="38" height="7" rx="3.5" fill="${XMAS.red}" ${O}/>`,
  }),
  // Archie Ape: a warm striped knitted hat with a bobble
  archie: () => ({ front: `<path d="M-20 -10 C-20 -30 20 -30 20 -10Z" fill="${XMAS.red}" ${O}/>
    <path d="M-17 -18 Q0 -23 17 -18 M-12 -25 Q0 -29 12 -25" fill="none" stroke="${XMAS.white}" stroke-width="3"/>
    <rect x="-22" y="-14" width="44" height="8" rx="4" fill="${XMAS.white}" ${O}/><path d="M-16 -14 V-6 M-10 -14 V-6 M-4 -14 V-6 M2 -14 V-6 M8 -14 V-6 M14 -14 V-6" stroke="#D0D6DE" stroke-width="1.4"/>
    <circle cx="0" cy="-32" r="5.5" fill="${XMAS.white}" ${O}/>` }),
  // Bella Butterfly: a snowflake, icy wings with snowflakes on them
  bella: () => {
    const wing = (/** @type {number} */ sgn) => `<ellipse cx="${sgn * 25}" cy="-11" rx="13" ry="15" fill="${XMAS.ice}" ${O} transform="rotate(${sgn * 28} ${sgn * 25} -11)"/>
      <ellipse cx="${sgn * 22}" cy="13" rx="9.5" ry="10" fill="${XMAS.snow}" ${O} transform="rotate(${sgn * -24} ${sgn * 22} 13)"/>
      ${flake(sgn * 26, -12, 7)}${flake(sgn * 23, 13, 4.5)}`;
    // The icy wings go over her own, so her head (and face) is drawn again on top, just as it is
    return { front: `${wing(-1)}${wing(1)}<circle r="20" fill="#B48BE0" ${O}/>${eyes(-7, 7, -4)}${smile(0, 7, 5)}${cheeks(12, 5)}
      <circle cx="-15.5" cy="-32.5" r="3.4" fill="${XMAS.ice}" ${T}/><circle cx="15.5" cy="-32.5" r="3.4" fill="${XMAS.ice}" ${T}/>` };
  },
  // Carl Chameleon: a peppermint, red swirls round his head and a candy-cane tail
  carl: () => {
    const wedge = (/** @type {number} */ a) => { const r = 21, p = (/** @type {number} */ t) => `${(Math.cos(t) * r).toFixed(2)} ${(Math.sin(t) * r).toFixed(2)}`; return `M0 0 L${p(a)} A${r} ${r} 0 0 1 ${p(a + Math.PI / 6)}Z`; };
    return { front: `<path d="M14 14 C30 22 38 8 32 2 C27 -3 21 3 26 7" fill="none" stroke="${XMAS.white}" stroke-width="5" stroke-linecap="round"/>
      <path d="M14 14 C30 22 38 8 32 2 C27 -3 21 3 26 7" fill="none" stroke="${XMAS.red}" stroke-width="5" stroke-dasharray="4 4"/>
      <path d="${[0, 1, 2, 3, 4, 5].map(k => wedge(k * Math.PI / 3)).join(' ')}" fill="${XMAS.red}" opacity=".85"/>
      <circle r="21" fill="none" ${O}/><circle r="6" fill="${XMAS.white}"/>
      <circle cx="-10" cy="-6" r="8" fill="#6DBE4B" ${O}/><circle cx="10" cy="-6" r="8" fill="#6DBE4B" ${O}/>
      ${eyes(-9, 9, -6, 3.6)}${smile(0, 6, 6)}${cheeks(14, 6)}` };
  },
};

/** @typedef {import('./wardrobe.js').Look} Look */
/** What each friend has on right now, by friend id (set from what the kid chose in the shop by kit/rewards.js).
 *  @type {Record<string, Look>} */
let wearing = {};
/** Dress the friends everywhere they are drawn. @param {Record<string, Look>} looks */
export function wear(looks) { wearing = looks; }

/**
 * A friend's drawing with what it has on: some pieces go behind it, most in front.
 * @param {string} id  @param {Look} [look]  defaults to what the kid dressed this friend in
 */
export function charSVG(id, look = wearing[id] || {}) {
  const art = id === 'coco' ? clownfish(!look.head) : baseSVG(id);
  if (!art) return art;
  const { back, front } = dress(id, look);
  return back + art + front;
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
  }
  return '';
}
