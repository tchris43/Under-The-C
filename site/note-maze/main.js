// @ts-check
/**
 * NOTE MAZE (test page, not linked from home): a real maze, seen from above, in the friends' garden.
 * Charlie Cat stands at a fork. Every way out has a sign with one note on a little staff. The kid reads the signs,
 * picks a way and plays that note (screen piano or real piano); Charlie walks that way to the next fork.
 * Dead ends hide stars, the way home is somewhere, and the notes on the signs are dealt again at every fork, so the
 * route can't be learned by heart: only reading works.
 */
import { NOTES } from '../kit/notes.js';
import { charSVG } from '../kit/characters.js';
import { Sound } from '../kit/sound.js';
import { burst } from '../kit/staff.js';
import { shuffle } from '../kit/logic.js';
import { $, hasKeyboard, randomFromLink, replay } from '../kit/ui.js';
import { listen } from '../kit/listen.js';
import { enableOffline } from '../kit/offline.js';

/** Charlie (middle C), Donna (D), Ellie (E): the notes on the signs. */
const POOL = [7, 8, 9];
/** The screen piano: middle C to G, one key per finger of the right hand. */
const KEYS = [7, 8, 9, 10, 11];
const LETTER_TO_MIDI = { C: 60, D: 62, E: 64, F: 65, G: 67 };
const INK = '#2A2238';
const rand = randomFromLink();

/* ---------- The maze: forks (nodes) joined by paths ---------- */
const P = (/** @type {number} */ c, /** @type {number} */ r) => ({ x: 70 + c * 120, y: 60 + r * 120 });
const NODES = [P(0, 3), P(0, 1), P(2, 3), P(0, 0), P(2, 1), P(4, 3), P(4, 1), P(4, 0), P(5, 0), P(5, 2)];
const START = 0, HOME = 8;
/** [from, to, corner?]: paths run straight, or turn once at the corner. */
const EDGES = /** @type {[number, number, {x:number,y:number}?][]} */ ([
  [0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 4], [4, 6], [6, 7], [7, 8], [6, 9, P(5, 1)],
]);
/** Stars hidden at the end of the dead ends. */
const STARS = [3, 5, 9];

/** The ways out of a fork: [next fork, points walked]. */
function exits(/** @type {number} */ n) {
  /** @type {{ to: number, pts: {x:number,y:number}[] }[]} */
  const out = [];
  for (const [a, b, c] of EDGES) {
    if (a === n) out.push({ to: b, pts: c ? [NODES[a], c, NODES[b]] : [NODES[a], NODES[b]] });
    if (b === n) out.push({ to: a, pts: c ? [NODES[b], c, NODES[a]] : [NODES[b], NODES[a]] });
  }
  return out;
}

const state = {
  at: START, misses: 0, locked: true, found: /** @type {Set<number>} */ (new Set()),
  /** @type {{ to: number, pts: {x:number,y:number}[], note: number }[]} */ signs: [],
  mic: /** @type {null | (() => void)} */ (null),
};
/** @type {number[]} */
let timers = [];
const later = (/** @type {() => void} */ fn, /** @type {number} */ ms) => { timers.push(window.setTimeout(fn, ms)); };
const say = (/** @type {string} */ text) => { $('#ask').textContent = text; };
const stage = $('#stage');

/* ---------- Drawing ---------- */
function mazeMarkup() {
  const path = (/** @type {[number, number, {x:number,y:number}?]} */ [a, b, c]) =>
    `M${NODES[a].x} ${NODES[a].y}${c ? ` L${c.x} ${c.y}` : ''} L${NODES[b].x} ${NODES[b].y}`;
  const all = EDGES.map(path).join(' ');
  // Hedges: little round bushes over the grass; the sandy paths are drawn on top of them
  let bushes = '';
  for (let r = 0; r < 11; r++) for (let c = 0; c < 16; c++) {
    const x = 10 + c * 50 + (r % 2) * 25, y = 12 + r * 50;
    bushes += `<circle cx="${x}" cy="${y}" r="${17 + ((r * 7 + c * 3) % 3) * 2}"/>`;
  }
  const home = NODES[HOME];
  return `<rect x="-200" y="-200" width="1020" height="820" fill="var(--grass)"/>
    <g fill="#8CCB6A" stroke="#5FA347" stroke-width="2">${bushes}</g>
    <path d="${all}" fill="none" stroke="#5FA347" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${all}" fill="none" stroke="var(--sand)" stroke-width="50" stroke-linecap="round" stroke-linejoin="round"/>
    <g id="walkedG"></g>
    <g transform="translate(${home.x} ${home.y})">${houseMarkup()}</g>
    <g id="starG">${STARS.map(n => `<g id="star${n}" transform="translate(${NODES[n].x} ${NODES[n].y})">${starMarkup()}</g>`).join('')}</g>
    <g id="signG"></g><g id="walker"></g><g id="fx"></g>`;
}

const houseMarkup = () => `<g transform="translate(0 -4)"><rect x="-22" y="-8" width="44" height="32" rx="3" fill="#FFE7C2" stroke="${INK}" stroke-width="2.6"/>
  <path d="M-30 -6 L0 -32 L30 -6Z" fill="#E84B3C" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
  <rect x="-7" y="6" width="14" height="18" rx="3" fill="#8B5A34" stroke="${INK}" stroke-width="2.2"/>
  <circle cx="13" cy="4" r="5" fill="#A9DBF5" stroke="${INK}" stroke-width="2"/></g>`;
const starMarkup = () => `<path class="treat" d="M0 -16 L4.7 -5 L16 -5 L7 2.4 L10.4 14 L0 7 L-10.4 14 L-7 2.4 L-16 -5 L-4.7 -5Z" fill="#FFD65C" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;

/**
 * A sign: one note on a little treble staff (five lines, middle C on its ledger line), like the big staff in the games.
 * @param {number} i  note index  @param {boolean} hint  show the friend who lives there, faintly, beside the note
 */
function signMarkup(i, hint) {
  const n = NOTES[i], gap = 9, bottom = 10;               // bottom staff line (E) at y=10, lines 9 apart
  const y = bottom - (n.step - 2) * gap / 2;              // E (step 2) sits on the bottom line
  const lines = [0, 1, 2, 3, 4].map(k => `<line x1="-30" x2="30" y1="${bottom - k * gap}" y2="${bottom - k * gap}"/>`).join('');
  const ledger = n.step === 0 ? `<line x1="-12" x2="12" y1="${y}" y2="${y}" stroke-width="2.2"/>` : '';
  return `<rect x="-38" y="-38" width="76" height="66" rx="12" fill="#FFFDF6" stroke="${INK}" stroke-width="2.6"/>
    <g stroke="${INK}" stroke-width="1.6" stroke-linecap="round">${lines}${ledger}
      <line x1="6.6" y1="${y - 2}" x2="6.6" y2="${y - 30}" stroke-width="2.2"/></g>
    <ellipse cx="0" cy="${y}" rx="7.6" ry="5.4" fill="${INK}" transform="rotate(-22 0 ${y})"/>
    ${hint ? `<g transform="translate(22 ${y}) scale(.22)" opacity=".55">${charSVG(n.id)}</g>` : ''}`;
}

/** Signs a little way along each way out of the fork Charlie stands at. */
function drawSigns() {
  const hint = state.misses >= 2;
  $('#signG').innerHTML = state.signs.map((s, k) => {
    const a = s.pts[0], b = s.pts[1], len = Math.hypot(b.x - a.x, b.y - a.y);
    const d = 68, x = a.x + (b.x - a.x) / len * d, y = a.y + (b.y - a.y) / len * d;
    return `<g transform="translate(${x} ${y})"><g class="sign" id="sign${k}" data-note="${s.note}" data-to="${s.to}">${signMarkup(s.note, hint)}</g></g>`;
  }).join('');
}

function placeWalker(/** @type {{x:number,y:number}} */ p) {
  $('#walker').setAttribute('transform', `translate(${p.x} ${p.y})`);
}

/* ---------- Playing ---------- */
function arrive(/** @type {number} */ n) {
  state.at = n; state.misses = 0;
  if (STARS.includes(n) && !state.found.has(n)) {
    state.found.add(n);
    document.getElementById(`star${n}`)?.remove();
    burst(document.getElementById('fx'), NODES[n].x, NODES[n].y, '#FFD65C');
    Sound.cheer();
    drawTreats();
  }
  if (n === HOME) { finish(); return; }
  const outs = exits(n), notes = shuffle(POOL, rand);
  state.signs = outs.map((o, k) => ({ ...o, note: notes[k] }));
  drawSigns();
  say(outs.length === 1 ? (STARS.includes(n) ? 'A star! Now play the note to go back.' : 'Dead end! Play the note to go back.') : 'Which way? Play the note on a sign.');
  stage.dataset.phase = 'ask';
  stage.dataset.at = String(n);
  state.locked = false;
}

/** @param {number} midi  the key played, on screen or on the real piano */
function play(midi) {
  if (state.locked) return;
  // On a real piano any octave counts for now: the iPad mic can mistake an octave, and kids often pick another C.
  const same = (/** @type {number} */ i) => (state.mic ? midi % 12 === NOTES[i].midi % 12 : midi === NOTES[i].midi);
  const k = state.signs.findIndex(s => same(s.note));
  if (k < 0) { miss(midi); return; }
  const s = state.signs[k];
  if (!state.mic) Sound.play(NOTES[s.note].midi);   // a real piano makes its own sound
  lightKey(NOTES[s.note].midi, 'ok');
  replay($(`#sign${k}`), 'chosen');
  walk(s);
}

/** Charlie walks the path, corner by corner, leaving footprints. */
function walk(/** @type {{ to: number, pts: {x:number,y:number}[] }} */ s) {
  state.locked = true;
  stage.dataset.phase = 'walk';
  later(() => {
    $('#signG').innerHTML = '';
    $('#walkedG').insertAdjacentHTML('beforeend', `<path class="walked" d="M${s.pts.map(p => `${p.x} ${p.y}`).join(' L')}"/>`);
    s.pts.slice(1).forEach((p, k) => later(() => placeWalker(p), k * 420));
    later(() => arrive(s.to), (s.pts.length - 1) * 420 + 80);
  }, 250);
}

/** @param {number} midi */
function miss(midi) {
  state.misses++;
  if (!state.mic) Sound.buzz();
  lightKey(midi, 'no');
  document.querySelectorAll('.sign').forEach(el => replay(el, 'wiggle'));
  if (state.misses === 2) { drawSigns(); say('The friends came to help. Whose note is on each sign?'); }
  else if (state.misses < 2) say('No sign has that note. Look again!');
}

function drawTreats() {
  $('#treats').innerHTML = STARS.map(n => `<svg viewBox="-18 -18 36 36" class="${state.found.has(n) ? 'got' : ''}" aria-hidden="true">${starMarkup()}</svg>`).join('')
    + `<span>${state.found.size} of ${STARS.length} stars</span>`;
}

function finish() {
  state.locked = true;
  Sound.cheer();
  stage.dataset.phase = 'finished';
  later(() => {
    $('#finishRow').innerHTML = POOL.map((i, k) => `<svg viewBox="-44 -44 88 88" style="--k:${k}" aria-hidden="true">${charSVG(NOTES[i].id)}</svg>`).join('');
    $('#finishMsg').textContent = `You found ${state.found.size} of ${STARS.length} stars. Now find C, D and E on a real piano!`;
    $('#finish').hidden = false;
  }, 700);
}

function newGame() {
  timers.forEach(clearTimeout); timers = [];
  state.found = new Set();
  $('#finish').hidden = true;
  $('#staff').innerHTML = mazeMarkup();
  $('#walker').innerHTML = `<g class="charlie" transform="scale(.62)">${charSVG('charlie')}</g>`;
  placeWalker(NODES[START]);
  drawTreats();
  arrive(START);
}

/* ---------- Screen piano ---------- */
const piano = $('#piano');
piano.innerHTML = KEYS.map((i, f) => {
  const n = NOTES[i];
  return `<button type="button" class="pk${n.step === 0 ? ' midc' : ''}" data-midi="${n.midi}" style="--c:${n.color}" aria-label="${n.letter} key, finger ${f + 1}"><span class="fing">${f + 1}</span><span class="nl">${n.letter}</span></button>`;
}).join('') + [[61, 1], [63, 2], [66, 4]].map(([m, k]) => `<button type="button" class="bk" tabindex="-1" data-midi="${m}" style="left:calc(10px + ${k} * (100% - 20px) / ${KEYS.length})" aria-label="Black key"></button>`).join('');

/** @param {number} midi @param {'ok' | 'no'} how */
function lightKey(midi, how) {
  const key = piano.querySelector(`[data-midi="${midi}"]`);
  if (!key) return;
  replay(key, how);
  later(() => key.classList.remove(how), 450);
}

piano.addEventListener('pointerdown', e => {
  const key = /** @type {HTMLElement | null} */ (/** @type {HTMLElement} */ (e.target).closest('[data-midi]'));
  if (!key) return;
  e.preventDefault();
  const midi = Number(key.dataset.midi);
  if (key.classList.contains('bk') || state.locked) { Sound.play(midi); return; }   // black keys: just their sound
  play(midi);
});

document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const midi = LETTER_TO_MIDI[/** @type {keyof typeof LETTER_TO_MIDI} */ (e.key.toUpperCase())];
  if (!midi) return;
  document.body.classList.add('kb');
  if (state.locked) Sound.play(midi); else play(midi);
});

/* ---------- Real piano (microphone) ---------- */
const LETTERS12 = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
$('#micBtn').addEventListener('click', async () => {
  if (state.mic) { stopMic(); return; }
  $('#micLabel').textContent = 'Starting…';
  try {
    state.mic = await listen({
      onNote: midi => play(midi),
      onHear: midi => { $('#heard').textContent = midi >= 0 ? `I hear ${LETTERS12[midi % 12]}` : 'Listening…'; },
    });
    $('#micBtn').setAttribute('aria-pressed', 'true');
    $('#micLabel').textContent = 'Listening';
    $('#heard').hidden = false; $('#micNote').hidden = false;
    $('#heard').textContent = 'Listening…';
    say('Pick a sign and play its note on your piano!');
  } catch {
    state.mic = null;
    $('#micLabel').textContent = 'Real piano';
    say('The microphone is off. Tap the keys instead.');
  }
});
function stopMic() {
  state.mic?.(); state.mic = null;
  $('#micBtn').setAttribute('aria-pressed', 'false');
  $('#micLabel').textContent = 'Real piano';
  $('#heard').hidden = true; $('#micNote').hidden = true;
}
if (!navigator.mediaDevices?.getUserMedia) $('#micBtn').hidden = true;

$('#againBtn').addEventListener('click', newGame);
if (hasKeyboard()) document.body.classList.add('kb');
newGame();
enableOffline();
