// @ts-check
/**
 * The grand staff used by the quiz games, drawn in a 600 x 470 frame (viewBox "0 80 600 470").
 * Markup is built only from numbers and constants in the kit, never from user input.
 */
import { yOf, stemUp, spatialX } from './notes.js';

const LEFT = 24, RIGHT = 576;
const LINES = [2, 4, 6, 8, 10, -2, -4, -6, -8, -10];

/** Sea surface: just under Charlie Cat's middle-C line, as in Under the Sea. */
const WATER = 336;
/** The land's flat top, as in Under the Sea: the rim of Donna's hole, just under the treble staff. */
const LAND_TOP = 312;
/** Top of the sand: just under the bottom bass line. */
const SAND = 532;
/** Sky, sea and sand are painted this far past the drawing, so a staff scaled into a taller or wider box has no empty strip. */
const BLEED = 1200;

/**
 * The friends' world behind the staff, in the Under the Sea style but pale, so the notes stay easy to read:
 * sky and land above middle C (the land friends), the sea below it (the sea friends), and a strip of sand at the bottom.
 * The water's edge is a soft colour change, never a line that could be mistaken for a staff or ledger line.
 * The sun and clouds sit above the drawing (y < 80): they only show when the staff is scaled into a taller box
 * (an iPad held upright), where the games put the spare room above the staff (preserveAspectRatio xMidYMax).
 */
function worldMarkup() {
  const W = 600, x0 = -BLEED, x1 = W + BLEED;
  const waves = Array.from({ length: Math.ceil((x1 - x0) / 30) }, (_, i) => `Q${x0 + i * 30 + 15} ${WATER - 4 + (i % 2) * 8} ${x0 + i * 30 + 30} ${WATER}`).join(' ');
  const dunes = Array.from({ length: Math.ceil((x1 - x0) / 75) }, (_, i) => `Q${x0 + i * 75 + 37.5} ${SAND - 6 + (i % 2) * 8} ${x0 + i * 75 + 75} ${SAND}`).join(' ');
  const pebbles = [[60, 542, 5], [118, 546, 3.5], [262, 543, 4], [420, 547, 3.5], [505, 541, 5], [560, 546, 3]];
  return `<g class="world" aria-hidden="true">
    <defs>
      <linearGradient id="qSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--q-sky-top)"/><stop offset="1" style="stop-color:var(--q-sky-bot)"/></linearGradient>
      <linearGradient id="qSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--q-sea-top)"/><stop offset="1" style="stop-color:var(--q-sea-bot)"/></linearGradient>
    </defs>
    <rect x="${x0}" y="${-BLEED}" width="${x1 - x0}" height="${BLEED + 80}" fill="var(--q-sky-top)"/>
    <g class="sky-extra">
      <circle cx="${W - 52}" cy="18" r="26" fill="var(--q-sun)"/>
      ${[[140, 30, 1], [360, 4, .8]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})" fill="var(--q-cloud)"><ellipse rx="42" ry="14"/><circle cx="-14" cy="-8" r="14"/><circle cx="10" cy="-12" r="17"/></g>`).join('')}
    </g>
    <rect x="${x0}" y="80" width="${x1 - x0}" height="${WATER - 72}" fill="url(#qSky)"/>
    <path d="M${x0} ${WATER} ${waves} L${x1} ${SAND + 4} L${x0} ${SAND + 4}Z" fill="url(#qSea)"/>
    <path d="M${x0} ${WATER} ${waves}" fill="none" stroke="var(--q-foam)" stroke-width="3" opacity=".9"/>
    <g fill="var(--q-foam)" opacity=".18">${[0.22, 0.5, 0.78].map(f => `<path d="M${W * f - 14} ${WATER + 4} L${W * f + 22} ${WATER + 4} L${W * f + 60} ${SAND} L${W * f + 6} ${SAND}Z"/>`).join('')}</g>
    ${landMarkup(x1)}
    <path d="M${x0} ${SAND} ${dunes} L${x1} ${SAND} L${x1} ${550 + BLEED} L${x0} ${550 + BLEED}Z" fill="var(--q-sand)"/>
    <g fill="var(--q-pebble)">${pebbles.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.4}" ry="${r}"/>`).join('')}</g>
  </g>`;
}

/**
 * The land, the same shapes as Under the Sea's (PR #20): a little sand beach under Charlie Cat, then flat grassy
 * ground from just past him, where the land friends live. Pale here, like the rest of the quiz world.
 * @param {number} x1  how far right to paint (past the drawing)
 */
function landMarkup(x1) {
  const charlie = spatialX(0), donna = spatialX(1);
  const beach = charlie - 56, shore = donna - 0.6 * (donna - charlie) / 2, top = LAND_TOP;
  const friends = [2, 4, 6].map(spatialX); // tufts and flowers by every other land friend, so they never crowd
  return `<g class="land">
    <path d="M${beach - 16} ${WATER + 6} Q${beach - 6} ${WATER - 15} ${beach + 28} ${WATER - 15} L${x1} ${WATER - 15} L${x1} ${WATER + 6}Z" fill="var(--q-sand)"/>
    <path d="M${shore - 14} ${WATER + 6} Q${shore - 12} ${top} ${shore + 8} ${top} L${x1} ${top} L${x1} ${WATER + 6}Z" fill="var(--q-grass)"/>
    <path d="M${shore - 12} ${WATER - 4} Q${shore - 9} ${top} ${shore + 8} ${top} L${x1} ${top}" fill="none" stroke="var(--q-grass-edge)" stroke-width="4" stroke-linecap="round"/>
    <g fill="var(--q-flower)">${friends.map(x => `<circle cx="${x + 14}" cy="${top + 13}" r="2.6"/>`).join('')}</g>
    <g stroke="var(--q-grass-edge)" stroke-width="2.6" stroke-linecap="round" fill="none">${friends.map(x => `<path d="M${x - 12} ${top + 16} l-3 -7 M${x - 12} ${top + 16} l3 -8"/>`).join('')}</g>
  </g>`;
}

/** The staff, over the friends' world, with empty layers the games draw into: #homes, #arcG, #noteG, #ghostG, #revealG, #fx. */
export function staffMarkup() {
  return `${worldMarkup()}
    <g id="homes"></g>
    <g stroke="var(--sheet-ink)" stroke-width="2.4" stroke-linecap="round">${LINES.map(s => `<line x1="${LEFT}" x2="${RIGHT}" y1="${yOf(s)}" y2="${yOf(s)}"/>`).join('')}
      <line x1="${LEFT}" x2="${LEFT}" y1="120" y2="520" stroke-width="3"/><line x1="${RIGHT}" x2="${RIGHT}" y1="120" y2="520" stroke-width="3"/></g>
    <g fill="none" stroke="var(--sheet-ink)" stroke-linecap="round" stroke-linejoin="round" transform="translate(${LEFT + 10} 0)">
      <path d="M47 262 C28 263 25 236 45 230 C66 224 76 250 57 268 C38 286 14 262 20 232 C25 204 60 186 62 150 C64 118 45 110 42 132 C38 162 50 240 55 300 C57 322 42 332 33 320" stroke-width="6"/>
      <circle cx="36" cy="316" r="7" fill="var(--sheet-ink)" stroke="none"/>
      <path d="M30 400 C26 368 76 358 78 398 C80 440 52 470 22 488" stroke-width="7"/>
      <circle cx="31" cy="400" r="8" fill="var(--sheet-ink)" stroke="none"/>
      <circle cx="94" cy="380" r="5" fill="var(--sheet-ink)" stroke="none"/><circle cx="94" cy="420" r="5" fill="var(--sheet-ink)" stroke="none"/>
    </g>
    <g id="arcG"></g>
    <g id="noteG" class="note-g"></g>
    <g id="ghostG" class="ghost" opacity="0"></g>
    <g id="revealG"></g>
    <g id="fx"></g>`;
}

/** Notehead size: a real notehead fills one staff space (40 units here), tilted like engraved music. */
const HEAD_RX = 23.5, HEAD_RY = 17, TILT = -22;
/** Where the stem meets the head: on its right edge going up, its left edge going down. */
const STEM_DX = 21.5;
/** Stem length: close to three staff spaces. Printed music uses three and a half, but Daisy's stem (bass middle line,
 *  stem down) would then run off the bottom of the drawing. */
const STEM_LEN = 108;

/**
 * A quarter note on the staff, with the right stem direction and a ledger line for middle C.
 * The head fills its line's or space's height, like real sheet music.
 * @param {number} step  @param {number} x  @param {string} [id]
 */
export function noteMarkup(step, x, id = '') {
  const y = yOf(step);
  const stem = stemUp(step)
    ? `<line class="stem" x1="${x + STEM_DX}" y1="${y - 4}" x2="${x + STEM_DX}" y2="${y - STEM_LEN}"/>`
    : `<line class="stem" x1="${x - STEM_DX}" y1="${y + 4}" x2="${x - STEM_DX}" y2="${y + STEM_LEN}"/>`;
  const ledger = step === 0 ? `<line x1="${x - 36}" x2="${x + 36}" y1="${y}" y2="${y}" stroke-width="2.6"/>` : '';
  return `<g class="note"${id ? ` id="${id}"` : ''} data-step="${step}" data-stem="${stemUp(step) ? 'up' : 'down'}"><g stroke="var(--sheet-ink)" stroke-width="3.6" stroke-linecap="round">${ledger}${stem}</g>
    <ellipse class="head" cx="${x}" cy="${y}" rx="${HEAD_RX}" ry="${HEAD_RY}" fill="var(--sheet-ink)" transform="rotate(${TILT} ${x} ${y})"/></g>`;
}

/**
 * Where a hint friend sits: on the same line or space as the note, just beside it, so the note itself stays clear.
 * It goes to the right of the note unless that would run past the end of the staff.
 * @param {number} x  the note's x
 */
export function besideX(x) {
  return x + 86 <= RIGHT - 40 ? x + 86 : x - 86;
}

/**
 * A coloured band showing the line or space a friend lives on.
 * @param {{ step: number, color: string }} note  @param {number} x
 */
export function homeMarkup(note, x) {
  const y = yOf(note.step), isLine = note.step % 2 === 0, h = isLine ? 10 : 34;
  const x0 = note.step === 0 ? x - 40 : 120, w = note.step === 0 ? 80 : 456;
  return `<rect x="${x0}" y="${y - h / 2}" width="${w}" height="${h}" rx="6" fill="${note.color}" opacity="${isLine ? .75 : .4}"/>`;
}

/**
 * A little burst of sparkles, removed after it plays.
 * @param {Element | null} layer  @param {number} x  @param {number} y  @param {string} color
 */
export function burst(layer, x, y, color) {
  if (!layer || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('transform', `translate(${x} ${y})`);
  const cols = [color, '#FFD65C', '#FFFFFF'];
  g.innerHTML = Array.from({ length: 10 }, (_, k) => {
    const a = (k / 10) * Math.PI * 2 + Math.random() * .4, d = 50 + Math.random() * 22;
    return `<path class="spark" style="--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d).toFixed(1)}px" d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2Z" fill="${cols[k % 3]}" stroke="#2A2238" stroke-width="1"/>`;
  }).join('');
  layer.appendChild(g);
  setTimeout(() => g.remove(), 800);
}
