// @ts-check
/**
 * NOTE MAZE (test page, not linked from home): a garden maze drawn on one big treble staff.
 * Every fork is a note on its own line or space, middle C to G. Standing on a note, the kid reads the glowing notes
 * the paths lead to, picks one and plays it (screen piano or real piano) to walk there. Dead ends hold stars,
 * the house is home.
 */
import { NOTES } from '../kit/notes.js';
import { charSVG } from '../kit/characters.js';
import { Sound } from '../kit/sound.js';
import { burst } from '../kit/staff.js';
import { $, hasKeyboard, replay } from '../kit/ui.js';
import { listen } from '../kit/listen.js';
import { enableOffline } from '../kit/offline.js';

/** The notes in the maze: the right hand's friends, middle C (Charlie) to the C above (Carl). */
const KEYS = [7, 8, 9, 10, 11, 12, 13, 14];
const LETTER_TO_MIDI = { C: 60, D: 62, E: 64, F: 65, G: 67, A: 69, B: 71 };
const INK = '#2A2238';

/* ---------- The maze, drawn on one big treble staff ----------
   Every fork is a note: its column is where it sits along the maze, its step is its line or space (0 = middle C).
   To walk to a fork, play its note. The ways out of any fork always land on different notes. */
const U = 32;                                   // one staff step (line to space); lines are 2U apart
const yAt = (/** @type {number} */ step) => 400 - step * U;
const xAt = (/** @type {number} */ col) => 176 + col * 74;
const N = (/** @type {number} */ col, /** @type {number} */ step) => ({ col, step, x: xAt(col), y: yAt(step), i: 7 + step });
/** One fork per column, so two notes never stand one above the other (that would read as a chord). */
const NODES = [N(0, 0), N(1, 2), N(2, 5), N(3, 3), N(4, 6), N(5, 4), N(6, 1), N(7, 2), N(8, 7), N(9, 5)];
const START = 0, HOME = 9;
const EDGES = [[0, 1], [1, 2], [1, 3], [2, 4], [2, 5], [5, 6], [5, 7], [7, 8], [8, 9]];
/** Stars wait at the dead ends. */
const STARS = [3, 4, 6];
/** A path runs along its fork's line or space, then turns up or down to the next fork, like a maze's corridors. */
const corridor = (/** @type {number} */ a, /** @type {number} */ b) =>
  `M${NODES[a].x} ${NODES[a].y} L${NODES[b].x} ${NODES[a].y} L${NODES[b].x} ${NODES[b].y}`;

/** The ways out of a fork. */
const exits = (/** @type {number} */ n) => EDGES.flatMap(([a, b]) => (a === n ? [b] : b === n ? [a] : []));

const state = {
  at: START, misses: 0, locked: true, found: /** @type {Set<number>} */ (new Set()),
  /** @type {number[]} */ next: [],
  mic: /** @type {null | (() => void)} */ (null),
};
/** @type {number[]} */
let timers = [];
const later = (/** @type {() => void} */ fn, /** @type {number} */ ms) => { timers.push(window.setTimeout(fn, ms)); };
const say = (/** @type {string} */ text) => { $('#ask').textContent = text; };
const stage = $('#stage');

/* ---------- Drawing ---------- */
function mazeMarkup() {
  const paths = EDGES.map(([a, b]) => corridor(Math.min(a, b), Math.max(a, b))).join(' ');
  let bushes = '';
  for (let r = 0; r < 9; r++) for (let c = 0; c < 19; c++) {
    const x = 20 + c * 50 + (r % 2) * 25, y = 40 + r * 50;
    bushes += `<circle cx="${x}" cy="${y}" r="${16 + ((r * 7 + c * 3) % 3) * 2}"/>`;
  }
  const lines = [2, 4, 6, 8, 10].map(s => `<line x1="30" x2="890" y1="${yAt(s)}" y2="${yAt(s)}"/>`).join('');
  const home = NODES[HOME];
  return `<rect x="-300" y="-300" width="1500" height="1100" fill="var(--grass)"/>
    <g fill="#8CCB6A" stroke="#5FA347" stroke-width="2" opacity=".85">${bushes}</g>
    <path d="${paths}" fill="none" stroke="#5FA347" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${paths}" fill="none" stroke="var(--sand)" stroke-width="37" stroke-linecap="round" stroke-linejoin="round"/>
    <g id="walkedG"></g>
    <g stroke="${INK}" stroke-width="3" stroke-linecap="round">${lines}
      <line x1="30" x2="30" y1="${yAt(10)}" y2="${yAt(2)}" stroke-width="4"/><line x1="890" x2="890" y1="${yAt(10)}" y2="${yAt(2)}" stroke-width="4"/></g>
    <g fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round" transform="translate(40 ${yAt(4) - 240 * 1.6}) scale(1.6)">
      <path d="M47 262 C28 263 25 236 45 230 C66 224 76 250 57 268 C38 286 14 262 20 232 C25 204 60 186 62 150 C64 118 45 110 42 132 C38 162 50 240 55 300 C57 322 42 332 33 320" stroke-width="5"/>
      <circle cx="36" cy="316" r="6" fill="${INK}" stroke="none"/></g>
    <g transform="translate(${home.x + 50} ${home.y - 6})">${houseMarkup()}</g>
    <g id="starG">${STARS.map(n => `<g id="star${n}" transform="translate(${NODES[n].x + 40} ${NODES[n].y - 30})">${starMarkup()}</g>`).join('')}</g>
    <g id="noteG">${NODES.map((n, k) => noteMarkup(n, k)).join('')}</g>
    <g id="walker"></g><g id="fx"></g>`;
}

/** A whole note (no stem, so the maze stays clear) with a ledger line for middle C. */
function noteMarkup(/** @type {ReturnType<typeof N>} */ n, /** @type {number} */ k) {
  const ledger = n.step === 0 ? `<line x1="${n.x - 34}" x2="${n.x + 34}" y1="${n.y}" y2="${n.y}" stroke="${INK}" stroke-width="3"/>` : '';
  return `<g class="mnote" id="m${k}" data-note="${n.i}">${ledger}<ellipse cx="${n.x}" cy="${n.y}" rx="23" ry="16" fill="#FFFDF6" stroke="${INK}" stroke-width="7" transform="rotate(-18 ${n.x} ${n.y})"/></g>`;
}

const houseMarkup = () => `<g transform="scale(.9)"><rect x="-22" y="-8" width="44" height="32" rx="3" fill="#FFE7C2" stroke="${INK}" stroke-width="2.6"/>
  <path d="M-30 -6 L0 -32 L30 -6Z" fill="#E84B3C" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
  <rect x="-7" y="6" width="14" height="18" rx="3" fill="#8B5A34" stroke="${INK}" stroke-width="2.2"/>
  <circle cx="13" cy="4" r="5" fill="#A9DBF5" stroke="${INK}" stroke-width="2"/></g>`;
const starMarkup = () => `<path class="treat" d="M0 -14 L4.1 -4.4 L14 -4.4 L6.1 2.1 L9.1 12.2 L0 6.1 L-9.1 12.2 L-6.1 2.1 L-14 -4.4 L-4.1 -4.4Z" fill="#FFD65C" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;

/** Where you are: the friend who lives on this note stands on it (a friend only ever sits on its own line or space). */
function placeWalker(/** @type {number} */ k) {
  const n = NODES[k];
  document.querySelectorAll('.mnote').forEach(el => el.classList.toggle('here', el.id === `m${k}`));
  $('#walker').innerHTML = `<g transform="translate(${n.x} ${n.y})"><circle r="34" class="here-ring"/><g class="pop" transform="scale(.7)">${charSVG(NOTES[n.i].id)}</g></g>`;
}

/** The notes you can walk to next glow; the rest of the maze waits. */
function markNext() {
  document.querySelectorAll('.mnote').forEach(el => {
    const k = Number(el.id.slice(1));
    el.classList.toggle('sign', state.next.includes(k));
    el.toggleAttribute('data-to', state.next.includes(k));
    if (state.next.includes(k)) el.setAttribute('data-to', String(k));
  });
}

function showHints() {
  $('#walker').insertAdjacentHTML('beforeend', state.next.map(k => {
    const n = NODES[k];
    return `<g class="hint" transform="translate(${n.x + 46} ${n.y}) scale(.4)" opacity=".55">${charSVG(NOTES[n.i].id)}</g>`;
  }).join(''));
}

/* ---------- Playing ---------- */
function arrive(/** @type {number} */ k) {
  state.at = k; state.misses = 0;
  placeWalker(k);
  if (STARS.includes(k) && !state.found.has(k)) {
    state.found.add(k);
    document.getElementById(`star${k}`)?.remove();
    burst(document.getElementById('fx'), NODES[k].x + 40, NODES[k].y - 30, '#FFD65C');
    Sound.cheer();
    drawTreats();
  }
  if (k === HOME) { finish(); return; }
  state.next = exits(k);
  markNext();
  say(state.next.length === 1 ? (STARS.includes(k) ? 'A star! Play the glowing note to go back.' : 'Dead end! Play the glowing note to go back.')
    : 'Which way? Play one of the glowing notes.');
  stage.dataset.phase = 'ask';
  stage.dataset.at = String(k);
  state.locked = false;
}

/** @param {number} midi  the key played, on screen or on the real piano */
function play(midi) {
  if (state.locked) return;
  // On a real piano any octave counts for now: the iPad mic can mistake an octave, and kids often pick another C.
  const same = (/** @type {number} */ i) => (state.mic ? midi % 12 === NOTES[i].midi % 12 : midi === NOTES[i].midi);
  const to = state.next.find(k => same(NODES[k].i));
  if (to === undefined) { miss(midi); return; }
  if (!state.mic) Sound.play(NOTES[NODES[to].i].midi);   // a real piano makes its own sound
  lightKey(NOTES[NODES[to].i].midi, 'ok');
  walk(state.at, to);
}

function walk(/** @type {number} */ from, /** @type {number} */ to) {
  state.locked = true;
  state.next = []; markNext();
  stage.dataset.phase = 'walk';
  $('#walkedG').insertAdjacentHTML('beforeend', `<path class="walked" d="${corridor(Math.min(from, to), Math.max(from, to))}"/>`);
  later(() => arrive(to), 450);
}

/** @param {number} midi */
function miss(midi) {
  state.misses++;
  if (!state.mic) Sound.buzz();
  lightKey(midi, 'no');
  document.querySelectorAll('.mnote.sign').forEach(el => replay(el, 'wiggle'));
  if (state.misses === 2) { showHints(); say('The friends came to help. Who lives on each glowing note?'); }
  else if (state.misses < 2) say('That note isn\'t a way out. Look again!');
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
    $('#finishRow').innerHTML = KEYS.slice(0, 5).map((i, k) => `<svg viewBox="-44 -44 88 88" style="--k:${k}" aria-hidden="true">${charSVG(NOTES[i].id)}</svg>`).join('');
    $('#finishMsg').textContent = `You found ${state.found.size} of ${STARS.length} stars. Now find these notes on a real piano!`;
    $('#finish').hidden = false;
  }, 700);
}

function newGame() {
  timers.forEach(clearTimeout); timers = [];
  state.found = new Set();
  $('#finish').hidden = true;
  $('#staff').innerHTML = mazeMarkup();
  drawTreats();
  arrive(START);
}

/* ---------- Screen piano ---------- */
const piano = $('#piano');
piano.innerHTML = KEYS.map(i => {
  const n = NOTES[i];
  return `<button type="button" class="pk${n.step === 0 ? ' midc' : ''}" data-midi="${n.midi}" style="--c:${n.color}" aria-label="${n.letter} key${n.step === 0 ? ', middle C' : ''}"><span class="nl">${n.letter}</span></button>`;
}).join('') + [[61, 1], [63, 2], [66, 4], [68, 5], [70, 6]].map(([m, k]) => `<button type="button" class="bk" tabindex="-1" data-midi="${m}" style="left:calc(10px + ${k} * (100% - 20px) / ${KEYS.length})" aria-label="Black key"></button>`).join('');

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
  // Typing can't pick an octave, so a letter goes to the glowing note with that letter (high C or middle C)
  const to = state.next.find(k => NOTES[NODES[k].i].letter === e.key.toUpperCase());
  const m = to === undefined ? midi : NOTES[NODES[to].i].midi;
  if (state.locked) Sound.play(m); else play(m);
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
