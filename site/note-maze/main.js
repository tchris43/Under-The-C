// @ts-check
/**
 * NOTE MAZE (test page, not linked from home): the first quest of the story map.
 * A path of notes is written across the staff. The kid reads the glowing note and plays it; that note's own friend
 * hops onto it (a friend only ever sits on its own line or space) and a dotted trail marks the step or skip.
 * Three paths make the quest: 1) the friends show the way, 2) on your own, 3) beat your time.
 * Answer on the screen piano (thumb on middle C, fingers 1 to 5) or on a real piano through the microphone.
 */
import { NOTES, yOf, intervalKind } from '../kit/notes.js';
import { charSVG } from '../kit/characters.js';
import { Sound } from '../kit/sound.js';
import { noteMarkup, burst } from '../kit/staff.js';
import { worldMarkup } from '../kit/world.js';
import { nextNote } from '../kit/logic.js';
import { $, hasKeyboard, memory, randomFromLink, replay } from '../kit/ui.js';
import { listen } from '../kit/listen.js';
import { enableOffline } from '../kit/offline.js';

/** Charlie (middle C), Donna (D), Ellie (E): the first three notes under the right hand. */
const POOL = [7, 8, 9];
/** The screen piano: middle C to G, one key per finger of the right hand. */
const KEYS = [7, 8, 9, 10, 11];
/** A phone held upright gets a shorter path, so the notes stay big enough to read. */
const compact = () => innerWidth < 600;
let STEPS = 6, W = 800;
const PATHS = [
  { tag: 'The friends show the way' },
  { tag: 'On your own' },
  { tag: 'Beat your time' },
];
const X0 = 170, DX = 116;
const xAt = (/** @type {number} */ k) => X0 + k * DX;
const LETTER_TO_MIDI = { C: 60, D: 62, E: 64, F: 65, G: 67 };
const rand = randomFromLink();

const state = {
  path: 0, k: 0, misses: 0, locked: true, startedAt: 0,
  /** @type {number[]} */ notes: [],
  /** @type {number[]} */ times: [],
  mic: /** @type {null | (() => void)} */ (null),
};

/** @type {number[]} */
let timers = [];
const later = (/** @type {() => void} */ fn, /** @type {number} */ ms) => { timers.push(window.setTimeout(fn, ms)); };
const say = (/** @type {string} */ text) => { $('#ask').textContent = text; };
const stage = $('#stage');

/* ---------- Drawing ---------- */
const TREBLE = [2, 4, 6, 8, 10];
const LEFT = 24;
function sceneMarkup() {
  const RIGHT = W - 24;
  const world = worldMarkup({ W, H: 430, X: () => undefined, s: .8, bleed: 1200, skyY: 40, homes: false });
  return `<g aria-hidden="true">${world}</g>
    <g stroke="var(--sheet-ink)" stroke-width="2.4" stroke-linecap="round">${TREBLE.map(s => `<line x1="${LEFT}" x2="${RIGHT}" y1="${yOf(s)}" y2="${yOf(s)}"/>`).join('')}
      <line x1="${LEFT}" x2="${LEFT}" y1="120" y2="280" stroke-width="3"/><line x1="${RIGHT}" x2="${RIGHT}" y1="120" y2="280" stroke-width="3"/></g>
    <g fill="none" stroke="var(--sheet-ink)" stroke-linecap="round" stroke-linejoin="round" transform="translate(${LEFT + 10} 0)">
      <path d="M47 262 C28 263 25 236 45 230 C66 224 76 250 57 268 C38 286 14 262 20 232 C25 204 60 186 62 150 C64 118 45 110 42 132 C38 162 50 240 55 300 C57 322 42 332 33 320" stroke-width="6"/>
      <circle cx="36" cy="316" r="7" fill="var(--sheet-ink)" stroke="none"/></g>
    <g id="obstG"></g><g id="trailG"></g><g id="noteG"></g><g id="hintG"></g><g id="friendG"></g><g id="fx"></g>`;
}

/** Little obstacles that block the trail between notes; playing the next note right clears one away.
 *  Each sits where the trail will pass, drawn in colour and never as an oval, so it can't be mistaken for a note. */
const INK = '#2A2238';
const OBSTACLES = [
  `<path d="M-17 9 Q-20 -5 -7 -12 Q7 -17 15 -5 Q21 6 13 10Z" fill="#A99E90" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-3 -9 L1 -2 L-2 4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`,
  `<g fill="#4F9A47" stroke="${INK}" stroke-width="2.4"><circle cx="-8" cy="2" r="9"/><circle cx="8" cy="2" r="9"/><circle cx="0" cy="-7" r="9"/></g><g fill="#E84B3C"><circle cx="-6" cy="-6" r="2.4"/><circle cx="6" cy="0" r="2.4"/><circle cx="-2" cy="5" r="2.4"/></g>`,
  `<rect x="-19" y="-7" width="38" height="14" rx="7" fill="#A0673A" stroke="${INK}" stroke-width="2.6"/><ellipse cx="15" cy="0" rx="4" ry="7" fill="#D9A06A" stroke="${INK}" stroke-width="2.2"/>`,
];
const obstacleY = (/** @type {number} */ k) => Math.min(yOf(NOTES[state.notes[k - 1]].step), yOf(NOTES[state.notes[k]].step)) - 62;

function drawPath() {
  $('#obstG').innerHTML = state.notes.slice(1).map((_, j) => {
    const k = j + 1;
    return `<g transform="translate(${(xAt(k - 1) + xAt(k)) / 2} ${obstacleY(k)})"><g class="obst" id="o${k}">${OBSTACLES[k % OBSTACLES.length]}</g></g>`;
  }).join('');
  $('#noteG').innerHTML = state.notes.map((i, k) => noteMarkup(NOTES[i].step, xAt(k), `n${k}`)).join('');
  $('#trailG').innerHTML = ''; $('#friendG').innerHTML = ''; $('#hintG').innerHTML = '';
  $('#paths').innerHTML = PATHS.map((p, k) => `<span class="path-dot${k < state.path ? ' done' : k === state.path ? ' now' : ''}">${k + 1}</span>`).join('');
}

/** A faint friend between this note and the next, on the note's own line or space: a hint that never covers the note. */
function showHint() {
  const n = NOTES[state.notes[state.k]];
  const x = state.k < STEPS - 1 ? xAt(state.k) + DX / 2 : xAt(state.k) - DX / 2;   // the last note's hint goes on its left
  $('#hintG').innerHTML = `<g transform="translate(${x} ${yOf(n.step)}) scale(.55)" opacity=".5">${charSVG(n.id)}</g>`;
}

function markCurrent() {
  document.querySelectorAll('#noteG .note').forEach((el, k) => {
    el.classList.toggle('now', k === state.k);
    el.classList.toggle('later', k > state.k);
  });
  const n = NOTES[state.notes[state.k]], x = xAt(state.k), y = yOf(n.step);
  const old = document.getElementById('ring'); if (old) old.remove();
  $('#noteG').insertAdjacentHTML('afterbegin', `<circle id="ring" class="cur-ring" cx="${x}" cy="${y}" r="36"/>`);
  $('#hintG').innerHTML = '';
  if (state.path === 0) showHint();
  stage.dataset.target = String(state.notes[state.k]);
  stage.dataset.phase = 'ask';
}

/* ---------- The quest ---------- */
function newQuest() {
  timers.forEach(clearTimeout); timers = [];
  state.path = 0; state.times = [];
  $('#finish').hidden = true;
  STEPS = compact() ? 4 : 6; W = compact() ? 590 : 800;
  stage.dataset.compact = compact() ? 'yes' : '';
  $('#staff').setAttribute('viewBox', `0 90 ${W} 340`);
  $('#staff').innerHTML = sceneMarkup();
  startPath();
}

function startPath() {
  state.k = 0; state.misses = 0;
  let last = -1;
  state.notes = Array.from({ length: STEPS }, () => (last = nextNote(POOL, last, rand)));
  $('#tagline').textContent = `Path ${state.path + 1} of 3 · ${PATHS[state.path].tag}`;
  stage.dataset.path = String(state.path + 1);
  drawPath();
  markCurrent();
  say(state.path === 2 ? 'Go! Play each note as fast as you can.' : 'Play the glowing note!');
  state.locked = false;
  state.startedAt = performance.now();
}

/** @param {number} midi  the key played, on screen or on the real piano */
function play(midi) {
  if (state.locked) return;
  const i = state.notes[state.k], n = NOTES[i];
  // On a real piano any octave counts for now: the iPad mic can mistake an octave, and kids often pick another C.
  const right = state.mic ? midi % 12 === n.midi % 12 : midi === n.midi;
  if (right) step(n); else miss(midi);
}

/** @param {typeof NOTES[number]} n */
function step(n) {
  const k = state.k, x = xAt(k), y = yOf(n.step);
  if (!state.mic) Sound.play(n.midi);   // a real piano makes its own sound
  document.getElementById('ring')?.remove();
  $(`#n${k}`).classList.add('gone');
  $('#hintG').innerHTML = '';
  $('#friendG').insertAdjacentHTML('beforeend', `<g transform="translate(${x} ${y}) scale(.9)"><g class="pop">${charSVG(n.id)}</g></g>`);
  burst(document.getElementById('fx'), x, y, n.color);
  if (k > 0) { $(`#o${k}`).classList.add('cleared'); trail(state.notes[k - 1], state.notes[k], k); }
  lightKey(n.midi, 'ok');
  state.k++; state.misses = 0;
  if (state.k < STEPS) { markCurrent(); return; }
  endPath();
}

/** The dotted trail from the last note to this one, labelled step or skip, so kids see the shape. */
function trail(/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ k) {
  const x1 = xAt(k - 1), x2 = xAt(k), y1 = yOf(NOTES[a].step), y2 = yOf(NOTES[b].step);
  const top = Math.min(y1, y2) - 62, kind = intervalKind(a, b);
  const word = kind === 'step' ? 'step' : kind === 'skip' ? 'skip' : '';
  $('#trailG').insertAdjacentHTML('beforeend', `<path class="arc trail" d="M${x1 + 26} ${y1 - 30} Q${(x1 + x2) / 2} ${top} ${x2 - 26} ${y2 - 30}"/>
    ${word ? `<text class="trail-word" x="${(x1 + x2) / 2}" y="${top + 14}">${word}</text>` : ''}`);
}

/** @param {number} midi */
function miss(midi) {
  state.misses++;
  if (!state.mic) Sound.buzz();
  lightKey(midi, 'no');
  const note = document.getElementById(`n${state.k}`);
  if (note) replay(note, 'wiggle');
  const n = NOTES[state.notes[state.k]];
  if (state.misses >= 2) { showHint(); say(`That's ${n.name}'s home. Find the ${n.letter}!`); }
  else say('Almost! Look again.');
}

function endPath() {
  state.locked = true;
  const secs = (performance.now() - state.startedAt) / 1000;
  state.times.push(secs);
  stage.dataset.phase = 'done';
  if (state.path < 2) {
    say(state.path === 0 ? 'Path 1 done! Now on your own.' : 'Path 2 done! Now beat your time.');
    later(() => { state.path++; startPath(); }, 1600);
    return;
  }
  Sound.cheer();
  later(finish, 900);
}

function finish() {
  const t = state.times[2], best = Number(memory.get('maze-best', '0')) || 0;
  const newBest = !best || t < best;
  if (newBest) memory.set('maze-best', t.toFixed(1));
  $('#finishRow').innerHTML = POOL.map((i, k) => `<svg viewBox="-44 -44 88 88" style="--k:${k}" aria-hidden="true">${charSVG(NOTES[i].id)}</svg>`).join('');
  $('#finishMsg').textContent = `Last path: ${t.toFixed(1)} seconds${newBest ? ', your best yet!' : ` (best ${best.toFixed(1)})`} Now find C, D and E on a real piano.`;
  $('#finish').hidden = false;
  stage.dataset.phase = 'finished';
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
  if (key.classList.contains('bk')) { Sound.play(midi); return; }   // not in this quest: just its sound
  if (state.locked) Sound.play(midi); else play(midi);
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
    say('Play the glowing note on your piano!');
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

$('#againBtn').addEventListener('click', newQuest);
if (hasKeyboard()) document.body.classList.add('kb');
newQuest();
enableOffline();

