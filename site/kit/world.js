// @ts-check
/**
 * The friends' world behind the grand staff, shared by every game so they all look like one place (Meet the Friends'
 * scene): sky and land above middle C, where the right-hand friends live, the sea below it for the left-hand friends,
 * sand at the bottom, and (in Meet the Friends) each friend's home (Donna's hole, Felix's log, the big tree, Benny's ripples, Daisy's hoop,
 * Coco's tent). Drawn in the staff's own units (yOf), behind the staff lines.
 *
 * Colours are the tokens in kit.css (--sky-top, --sea-bot, --grass, ...). Markup is built only from numbers and
 * constants, never from user input.
 */

const INK = '#2A2238';
/** Sea surface: just under Charlie Cat's middle-C line. */
export const WATER = 336;
/** The flat ground's top: the rim of Donna's hole, just under the treble staff. */
export const LAND_TOP = 312;

/**
 * Where the land friends stand: the x of each one past the shore. GUESS (Taylor asked for flat ground): the land is
 * one flat grassy shelf at the rim of Donna's hole, from the shore just past Charlie Cat to the right edge.
 * @param {(id: string) => number} X  @param {(id: string) => boolean} has  @param {number} s
 * @returns {{ beach: number, shore: number, xs: number[] }}
 */
function landSpots(X, has, s) {
  if (!has('donna')) return { beach: 0, shore: 0, xs: [] };
  const gap = has('charlie') ? (X('donna') - X('charlie')) / 2 : 40 * s;
  // Charlie Cat sits on a little sand beach where the land meets the sea; the grass starts just before Donna.
  const beach = has('charlie') ? X('charlie') - Math.min(gap * 1.3, 56 * s) : X('donna') - gap;
  return { beach, shore: X('donna') - gap * .6, xs: ['donna', 'ellie', 'felix', 'gracie', 'archie', 'bella', 'carl'].filter(has).map(X) };
}

/**
 * The world's markup.
 * @param {object} o
 * @param {number} o.W  the drawing's width
 * @param {number} o.H  the drawing's bottom (the sand's floor)
 * @param {(id: string) => number | undefined} o.X  where each friend shown sits (undefined: not shown, so no home)
 * @param {number} o.s  how big the friends are drawn; their homes match
 * @param {number} [o.bleed]  sky, sea and sand are painted this far past the drawing, so a stretched scene has no empty strip
 * @param {number} [o.skyY]  moves the sun and clouds up (negative) or down
 * @param {boolean} [o.homes]  draw each friend's home (the tree, Donna's hole, ...). The quiz games leave them out:
 *   there the world is only the look, never a clue to the answer.
 */
export function worldMarkup({ W, H, X, s, bleed = 2000, skyY = 0, homes = true }) {
  const BLEED = bleed;
  const has = (/** @type {string} */ id) => X(id) !== undefined;
  const at = (/** @type {string} */ id) => /** @type {number} */ (X(id));
  // The waves and sand ripples start a whole number of ripples left of the drawing, so they run on into the bleed
  // and still line up with x = 0.
  const wx = -Math.ceil(BLEED / 48) * 48, dx = -Math.ceil(BLEED / 120) * 120;
  const waves = Array.from({ length: Math.ceil((W - wx) / 24) + 1 }, (_, i) => `Q${wx + i * 24 + 12} ${WATER - 5 + (i % 2) * 10} ${wx + i * 24 + 24} ${WATER}`).join(' ');

  let h = `<defs>
    <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky-top)"/><stop offset="1" style="stop-color:var(--sky-bot)"/></linearGradient>
    <linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sea-top)"/><stop offset="1" style="stop-color:var(--sea-bot)"/></linearGradient>
  </defs>
  <rect x="${-BLEED}" y="${-BLEED}" width="${W + 2 * BLEED}" height="${BLEED}" fill="var(--sky-top)"/>
  <rect x="${-BLEED}" width="${W + 2 * BLEED}" height="${WATER + 8}" fill="url(#skyG)"/>
  <g class="stars" fill="#FFF7D6">${[[90, 40], [210, 70], [330, 28], [470, 58], [590, 24], [700, 80], [820, 36], [530, 100], [150, 104]].map(([x, y]) => `<circle cx="${x * W / 1000}" cy="${y}" r="1.8"/>`).join('')}</g>
  <circle cx="${W - 70}" cy="${62 + skyY}" r="30" fill="var(--sun)"/>
  <g fill="var(--cloud)" opacity=".9">
    <g transform="translate(${W * 0.3} ${62 + skyY})"><ellipse rx="42" ry="14"/><circle cx="-14" cy="-8" r="14"/><circle cx="10" cy="-12" r="17"/></g>
    <g transform="translate(${W * 0.62} ${44 + skyY}) scale(.8)"><ellipse rx="42" ry="14"/><circle cx="-14" cy="-8" r="14"/><circle cx="10" cy="-12" r="17"/></g>
  </g>
  <path d="M${-BLEED} ${WATER} L${wx} ${WATER} ${waves} L${W + BLEED} ${WATER} L${W + BLEED} ${H} L${-BLEED} ${H}Z" fill="url(#seaG)"/>
  <path d="M${-BLEED} ${WATER} L${wx} ${WATER} ${waves} L${W + BLEED} ${WATER}" fill="none" stroke="var(--foam)" stroke-width="3" opacity=".8"/>
  <g fill="#FFFFFF" opacity=".07">${[0.2, 0.45, 0.72].map(f => `<path d="M${W * f - 20} ${WATER} L${W * f + 30} ${WATER} L${W * f + 90} ${H} L${W * f + 10} ${H}Z"/>`).join('')}</g>
  <g>${[0.14, 0.31, 0.5, 0.69, 0.86, 0.97].map((f, k) => {
    const x = W * f, ht = 60 + (k % 3) * 18;
    return `<path class="weed" style="--dl:${(-k * .7).toFixed(1)}s" d="M${x} ${H - 18} q-10 ${-ht * .25} 0 ${-ht * .5} t0 ${-ht * .5}" fill="none" stroke="var(--weed)" stroke-width="7" stroke-linecap="round"/>`;
  }).join('')}</g>
  <path class="sand" d="M${dx} ${H - 22} ${Array.from({ length: Math.ceil((W - dx) / 60) + 1 }, (_, i) => `Q${dx + i * 60 + 30} ${H - 30 + (i % 2) * 10} ${dx + i * 60 + 60} ${H - 22}`).join(' ')} L${W + BLEED} ${H - 22} L${W + BLEED} ${H + BLEED} L${-BLEED} ${H + BLEED} L${-BLEED} ${H - 22}Z" fill="var(--sand)"/>
  <g>${Array.from({ length: 14 }, (_, k) => {
    const x = (k * 73 + 40) % (W - 40) + 20, r = 3 + (k % 3) * 1.6;
    return `<circle class="bubble" cx="${x}" cy="${H - 30}" r="${r}" style="--t:${(6 + (k % 4)).toFixed(1)}s;--dl:${(-k * .9).toFixed(1)}s"/>`;
  }).join('')}</g>`;

  // Story homes, behind the staff lines
  // The land: a little sand beach under Charlie Cat, then flat grassy ground from just past him, so the land friends have
  // somewhere to live instead of only sky. Donna's hole is dug into it and the big tree stands on it.
  const land = landSpots(at, has, s);
  if (land.xs.length) {
    const x0 = land.shore, top = LAND_TOP;
    const b0 = land.beach;
    h += `<g class="land"><path d="M${b0 - 16} ${WATER + 6} Q${b0 - 6} ${WATER - 15} ${b0 + 28} ${WATER - 15} L${W + BLEED} ${WATER - 15} L${W + BLEED} ${WATER + 6}Z" fill="var(--sand)"/>
    <path d="M${x0 - 14} ${WATER + 6} Q${x0 - 12} ${top} ${x0 + 8} ${top} L${W + BLEED} ${top} L${W + BLEED} ${WATER + 6}Z" fill="var(--grass)"/>
    <path d="M${x0 - 12} ${WATER - 4} Q${x0 - 9} ${top} ${x0 + 8} ${top} L${W + BLEED} ${top}" fill="none" stroke="var(--grass-edge)" stroke-width="5" stroke-linecap="round"/>
    <g fill="var(--flower)">${land.xs.map((x, k) => k % 2 ? '' : `<circle cx="${x + 34 * s}" cy="${top + 12}" r="3.2"/>`).join('')}</g>
    <g stroke="var(--grass-edge)" stroke-width="3" stroke-linecap="round" fill="none">${land.xs.map(x => `<path d="M${x - 30 * s} ${top + 14} l-3 -8 M${x - 30 * s} ${top + 14} l3 -9"/>`).join('')}</g></g>`;
  }
  if (!homes) return h;
  if (has('archie')) {
    // The big tree (same style as Gracie Gorilla's old tree): one trunk, leaves round Archie, Bella and Carl
    const xs = ['archie', 'bella', 'carl'].filter(has).map(at), x0 = Math.min(...xs), x1 = Math.max(...xs), cx = (x0 + x1) / 2;
    h += `<g class="tree"><rect x="${cx - 10}" y="230" width="20" height="${LAND_TOP + 8 - 230}" rx="5" fill="var(--trunk)"/>
    <path d="M${cx} 262 L${x0 + 6} 238" stroke="var(--trunk)" stroke-width="9" stroke-linecap="round"/>
    <g fill="var(--leaf)"><circle cx="${cx}" cy="200" r="58"/><circle cx="${x0}" cy="222" r="40"/><circle cx="${x1}" cy="194" r="40"/>
      <circle cx="${cx - 58}" cy="168" r="36"/><circle cx="${cx + 56}" cy="162" r="34"/><circle cx="${cx}" cy="150" r="34"/></g></g>`;
  }
  if (has('felix')) h += `<g transform="translate(${at('felix')} ${272}) scale(${.55 * s / .9})"><rect x="-38" y="-12" width="76" height="24" rx="12" fill="#A0673A" stroke="${INK}" stroke-width="2.6"/><ellipse cx="34" cy="0" rx="7" ry="12" fill="#D9A06A" stroke="${INK}" stroke-width="2.6"/></g>`;
  if (has('donna')) h += `<g transform="translate(${at('donna')} 314)"><ellipse rx="${40 * s}" ry="8" fill="#5B3A22"/><path d="M${-46 * s} 4 C${-42 * s} -8 ${-30 * s} -9 ${-26 * s} 2Z M${26 * s} 2 C${30 * s} -10 ${44 * s} -8 ${48 * s} 4Z" fill="#9C6B43"/></g>`;
  if (has('benny')) h += `<g fill="none" stroke="var(--foam)" stroke-width="2.4" opacity=".85"><ellipse cx="${at('benny')}" cy="${WATER + 6}" rx="${34 * s}" ry="5"/><ellipse cx="${at('benny')}" cy="${WATER + 8}" rx="${50 * s}" ry="8" opacity=".5"/></g>`;
  if (has('daisy')) {
    const dx = at('daisy') + 24 * s;
    h += `<ellipse cx="${dx}" cy="440" rx="${11 * s}" ry="${34 * s}" fill="none" stroke="#FFC94D" stroke-width="6"/>
    <ellipse cx="${dx}" cy="440" rx="${11 * s}" ry="${34 * s}" fill="none" stroke="#E84B3C" stroke-width="6" stroke-dasharray="9 9"/>`;
  }
  if (has('coco')) {
    // Coco's circus tent fills just his space, between the 3rd and 4th bass lines
    const cx = at('coco'), w = 50 * s, peak = 426, base = 480, seg = 8;
    h += `<g>${Array.from({ length: seg }, (_, k) => `<path d="M${cx} ${peak} L${cx - w + k * 2 * w / seg} ${base} L${cx - w + (k + 1) * 2 * w / seg} ${base}Z" fill="${k % 2 ? '#FFFFFF' : '#E84B3C'}"/>`).join('')}
      <path d="M${cx} ${peak} L${cx - w} ${base} L${cx + w} ${base}Z" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M${cx - 24 * s} ${base} C${cx - 24 * s} 458 ${cx - 12 * s} 446 ${cx} 446 C${cx + 12 * s} 446 ${cx + 24 * s} 458 ${cx + 24 * s} ${base}Z" fill="#3A2550" stroke="${INK}" stroke-width="2.4"/>
      <line x1="${cx}" y1="${peak}" x2="${cx}" y2="${peak - 12}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M${cx} ${peak - 12} L${cx + 13} ${peak - 8} L${cx} ${peak - 4}Z" fill="#FFD65C" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></g>`;
  }
  return h;
}
