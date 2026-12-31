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

/** The scene the world is dressed for: '' (every day) or 'christmas' (the Christmas pack's backdrop). */
let scene = '';
/** Dress the world for a season (nothing calls this while the Christmas pack is put away). @param {'' | 'christmas'} name */
export function setScene(name) { scene = name; }

const BULBS = ['#E23B3B', '#FFD65C', '#3E9A3A', '#4C8FE0', '#FF8FB2'];
/**
 * The Christmas backdrop, drawn over the sky, land and sand but behind the staff and every friend:
 * a string of lights across the top of the sky, falling snow above the sea, a snowy blanket on the land and
 * presents on the sand. Like the rest of the quiz world it is only the look: nothing in it marks a line or space.
 * @param {number} W  @param {number} H  @param {number} landX  where the land starts (0: no land shown)
 * @param {number} bleed  how far past the drawing the scene is painted
 */
function christmasMarkup(W, H, landX, bleed) {
  const sag = 16, span = 120, top = 88;
  const x0 = -Math.ceil(Math.min(bleed, 1200) / span) * span, n = Math.ceil((W + Math.min(bleed, 1200) - x0) / span);
  const wire = Array.from({ length: n }, (_, i) => `Q${x0 + i * span + span / 2} ${top + sag * 2} ${x0 + (i + 1) * span} ${top}`).join(' ');
  const bulbs = Array.from({ length: n * 4 }, (_, k) => {
    const t = (k % 4 + .5) / 4, x = x0 + Math.floor(k / 4) * span + t * span, y = top + sag * 2 * 2 * t * (1 - t);
    return `<g transform="translate(${x.toFixed(1)} ${(y + 3).toFixed(1)})"><rect x="-2.6" y="-3" width="5.2" height="4" rx="1" fill="${INK}"/><ellipse cy="5.5" rx="4.4" ry="6.4" fill="${BULBS[k % BULBS.length]}" stroke="${INK}" stroke-width="1.6" class="bulb" style="--dl:${(-(k % 5) * .4).toFixed(1)}s"/></g>`;
  }).join('');
  const flakes = Array.from({ length: 22 }, (_, k) => {
    const x = ((k * 97 + 31) % 1000) / 1000 * W, y = 20 + (k * 53) % (WATER - 40), r = 2 + (k % 3);
    return `<circle class="flake" cx="${x.toFixed(1)}" cy="${y}" r="${r}" style="--t:${(7 + (k % 5)).toFixed(1)}s;--dl:${(-k * .8).toFixed(1)}s"/>`;
  }).join('');
  const R = W + Math.min(bleed, 1200);
  // A snowy blanket on the land: a soft wavy top, and a wavy hem where the grass shows through below it
  const bumps = Math.ceil((R - landX) / 40), E = landX + 16 + bumps * 40;
  const topEdge = Array.from({ length: bumps }, (_, i) => `Q${landX + 36 + i * 40} ${LAND_TOP - 9 + (i % 2) * 3} ${landX + 56 + i * 40} ${LAND_TOP - 6}`).join(' ');
  const hem = Array.from({ length: bumps }, (_, i) => `Q${E - 20 - i * 40} ${LAND_TOP + (i % 2 ? 11 : 7)} ${E - 40 - i * 40} ${LAND_TOP + 4}`).join(' ');
  const snow = landX ? `<path d="M${landX - 4} ${LAND_TOP + 3} Q${landX} ${LAND_TOP - 7} ${landX + 16} ${LAND_TOP - 6} ${topEdge} L${E} ${LAND_TOP + 4} ${hem} L${landX - 4} ${LAND_TOP + 3}Z" fill="#FFFFFF" stroke="#CFE6F2" stroke-width="2"/>` : '';
  const gift = (/** @type {number} */ x, /** @type {string} */ box, /** @type {string} */ ribbon, /** @type {number} */ w) =>
    `<g transform="translate(${(x * W).toFixed(1)} ${H - 24})"><rect x="${-w / 2}" y="-13" width="${w}" height="13" rx="2" fill="${box}" stroke="${INK}" stroke-width="2"/>
      <path d="M0 -13 V0 M${-w / 2} -7 H${w / 2}" stroke="${ribbon}" stroke-width="3"/>
      <path d="M0 -13 C-7 -21 -10 -13 0 -13 C10 -13 7 -21 0 -13Z" fill="${ribbon}" stroke="${INK}" stroke-width="1.6"/></g>`;
  return `<g class="xmas">${snow}
    <g class="snowfall" fill="#FFFFFF">${flakes}</g>
    <path d="M${x0} ${top} ${wire}" fill="none" stroke="${INK}" stroke-width="2" opacity=".7"/>${bulbs}
    ${gift(.06, '#E23B3B', '#FFD65C', 22)}${gift(.21, '#3E9A3A', '#FFFFFF', 18)}${gift(.79, '#4C8FE0', '#E23B3B', 20)}${gift(.94, '#FFD65C', '#3E9A3A', 22)}</g>`;
}

/** The big tree's Christmas trim: baubles round the edge of its leaves and a star on top, clear of the friends in it.
 * @param {number} cx  @param {number} x0  @param {number} x1 */
function treeTrim(cx, x0, x1) {
  const spots = [[cx - 88, 176], [cx - 40, 132], [cx + 40, 128], [cx + 84, 172], [x0 - 34, 236], [x1 + 34, 206], [cx - 20, 252], [cx + 36, 246]];
  return `<g class="trim">${spots.map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="6" fill="${BULBS[k % BULBS.length]}" stroke="${INK}" stroke-width="1.8"/>`).join('')}
    <path transform="translate(${cx} 112)" d="M0 -14 L4 -4.5 L14 -4.5 L6 2 L9 12 L0 6 L-9 12 L-6 2 L-14 -4.5 L-4 -4.5Z" fill="#FFD65C" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/></g>`;
}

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
 * @param {'' | 'christmas'} [o.season]  dress the world for this season instead of the kid's own choice (the shop's preview)
 * @param {boolean} [o.homes]  draw each friend's home (the tree, Donna's hole, ...). The quiz games leave them out:
 *   there the world is only the look, never a clue to the answer.
 */
export function worldMarkup({ W, H, X, s, bleed = 2000, skyY = 0, homes = true, season = scene }) {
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
  if (season === 'christmas') h += christmasMarkup(W, H, land.xs.length ? land.shore : 0, BLEED);
  if (!homes) return h;
  if (has('archie')) {
    // The big tree (same style as Gracie Gorilla's old tree): one trunk, leaves round Archie, Bella and Carl
    const xs = ['archie', 'bella', 'carl'].filter(has).map(at), x0 = Math.min(...xs), x1 = Math.max(...xs), cx = (x0 + x1) / 2;
    h += `<g class="tree"><rect x="${cx - 10}" y="230" width="20" height="${LAND_TOP + 8 - 230}" rx="5" fill="var(--trunk)"/>
    <path d="M${cx} 262 L${x0 + 6} 238" stroke="var(--trunk)" stroke-width="9" stroke-linecap="round"/>
    <g fill="var(--leaf)"><circle cx="${cx}" cy="200" r="58"/><circle cx="${x0}" cy="222" r="40"/><circle cx="${x1}" cy="194" r="40"/>
      <circle cx="${cx - 58}" cy="168" r="36"/><circle cx="${cx + 56}" cy="162" r="34"/><circle cx="${cx}" cy="150" r="34"/></g>
    ${season === 'christmas' ? treeTrim(cx, x0, x1) : ''}</g>`;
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
