// @ts-check
/**
 * A new visitor's first screen: play starts right on the home page (specs/start.md).
 * Three short rounds: meet a friend on its line, then see a bare note and find who lives there.
 * A device that has played before gets the games instead; "More games" goes there at any time.
 */
import { charSVG } from './kit/characters.js';
import { NOTES, yOf } from './kit/notes.js';
import { Sound } from './kit/sound.js';
import { burst, homeMarkup, noteMarkup, staffMarkup } from './kit/staff.js';
import { countVisit } from './kit/plays.js';
import { $, memory, replay } from './kit/ui.js';

/** @typedef {{ wide: number, mid: number, gap: number }} Spots  the drawing's width, its middle, and the room between things */

/**
 * Draw on the treble staff, in the friends' world. Redrawn to the box's shape, so the staff runs right across it on a
 * phone and on an iPad held either way.
 * @param {SVGSVGElement} svg  @param {(at: Spots) => string} inner  @param {{ tall?: number, least?: number }} [size]
 */
export function drawTreble(svg, inner, { tall = 236, least = 560 } = {}) {
  if (!svg.clientHeight) { svg.innerHTML = ''; return; }
  const wide = Math.max(least, Math.round(tall * svg.clientWidth / svg.clientHeight));
  svg.setAttribute('viewBox', `10 96 ${wide} ${tall}`);
  svg.innerHTML = staffMarkup() + inner({ wide, mid: (wide + 120) / 2, gap: Math.min(190, (wide - 230) / 2.4) });
  // The staff's lines run on past the right edge instead of stopping at a bar line
  svg.querySelector('line[x1="576"]')?.remove();
  svg.querySelectorAll('line[x2="576"]').forEach(l => l.setAttribute('x2', String(wide + 20)));
}

const friend = (/** @type {string} */ id) => /** @type {typeof NOTES[number]} */ (NOTES.find(n => n.id === id));
const friendAt = (/** @type {typeof NOTES[number]} */ n, /** @type {number} */ x, size = 1.3) =>
  `<g class="friend" transform="translate(${x} ${yOf(n.step)}) scale(${size})"><g class="pop">${charSVG(n.id)}</g></g>`;

/** The whole idea in one line: a note, the friend who lives there, and its letter. @param {typeof NOTES[number]} n  @param {Spots} at */
export const idea = (n, { mid, gap }) => `<g id="idea">${noteMarkup(n.step, mid - gap)}${friendAt(n, mid)}
  <g class="letter"><rect x="${mid + gap - 46}" y="${yOf(n.step) - 56}" width="92" height="92" rx="20"/><text x="${mid + gap}" y="${yOf(n.step) + 13}">${n.letter}</text></g></g>`;

const ROUNDS = [
  { id: 'ellie', title: 'Letters are hard. <b>Animals are easy.</b>', won: 'Yes! You just read an E.', cards: ['felix', 'ellie', 'gracie'] },
  { id: 'gracie', title: 'Now meet Gracie Giraffe.', won: 'Yes! That one is a G.', cards: ['gracie', 'bella', 'ellie'] },
  { id: 'bella', title: 'Now meet Bella Butterfly.', won: 'You just read 3 notes!', cards: ['ellie', 'archie', 'bella'] },
];
const HAND = `<path class="hand" d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.9-2.6L4 15.3a1.5 1.5 0 0 1 2.4-1.8L9 16V11"/>`;

/** New here: this first game isn't finished, and nothing was ever played on this device. Adding ?new to the link shows it again. */
export function isNew() {
  if (new URLSearchParams(location.search).has('new')) return true;
  const first = memory.get('first-play', '');
  if (first) return first === 'begun'; // leaving partway keeps it a first game
  return !['who-level', 'flash-mode', 'gamesFinished'].some(k => memory.get(k, '')) && !memory.get('visited', '').split(',').includes('started');
}

/** @param {() => void} onLeave  called when the games take over the page */
export function start(onLeave) {
  const svg = /** @type {SVGSVGElement} */ (/** @type {unknown} */ ($('#startStaff')));
  const title = $('#startTitle'), panel = $('#startPanel'), tap = $('#startTap'), root = $('#start');
  let k = 0;
  /** @type {'meet' | 'met' | 'ask' | 'won'} */ let phase = 'meet';
  const n = () => friend(ROUNDS[k].id);
  const first = () => n().name.split(' ')[0];
  const big = 1.5;

  /** The friend's own line, lit up right across the staff. @param {Spots} at */
  const line = at => homeMarkup(n(), at.mid).replace(/width="\d+"/, `width="${at.wide}"`);

  function draw() {
    drawTreble(svg, at => {
      if (phase === 'ask') return `${noteMarkup(n().step, at.mid)}<g id="ghost"></g>`;
      if (phase === 'won') return line(at) + idea(n(), at);
      const y = yOf(n().step);
      return `${line(at)}
        ${phase === 'meet' ? `<circle class="glow" cx="${at.mid}" cy="${y}" r="62"/>` : ''}${friendAt(n(), at.mid, big)}
        ${phase === 'meet' ? `<g transform="translate(${at.mid + 20} ${y + 2}) scale(2.5)">${HAND}</g>`
          : `<g class="letter pop"><rect x="${at.mid + at.gap - 46}" y="${y - 56}" width="92" height="92" rx="20"/><text x="${at.mid + at.gap}" y="${y + 13}">${n().letter}</text></g>`}`;
    }, { tall: 262, least: 520 });
  }
  /** @param {typeof phase} next */
  function go(next) {
    phase = next;
    root.dataset.phase = phase; root.dataset.round = String(k + 1);
    tap.hidden = phase !== 'meet';
    if (k || phase !== 'meet') $('#startCount').textContent = `${k + 1} of ${ROUNDS.length}`; // until then it says it's free
    draw();
  }
  function meet() {
    go('meet');
    title.innerHTML = ROUNDS[k].title;
    tap.setAttribute('aria-label', `Tap ${n().name}`);
    panel.innerHTML = `<p class="tell">${n().name} lives on this line. <b>Tap ${first()}!</b></p>`;
  }
  function ask() {
    go('ask');
    title.textContent = 'Who lives here?';
    panel.innerHTML = `<div class="picks">${ROUNDS[k].cards.map(id => `<button type="button" class="pick" data-id="${id}" style="--c:${friend(id).color}">
      <svg viewBox="-44 -44 88 88" aria-hidden="true">${charSVG(id)}</svg><span>${friend(id).name}</span></button>`).join('')}</div>`;
  }
  function won() {
    const last = k === ROUNDS.length - 1;
    go('won');
    title.textContent = ROUNDS[k].won;
    if (last) { Sound.cheer(); memory.set('first-play', 'done'); } else Sound.play(n().midi);
    const mid = Number(svg.querySelector('.friend')?.getAttribute('transform')?.match(/[\d.]+/)?.[0]);
    if (mid) burst(svg.querySelector('#fx'), mid, yOf(n().step), n().color);
    panel.innerHTML = last ? '<a class="btn big" href="under-the-sea/">Meet the sea friends</a>' : '<button type="button" class="btn big" id="startNext">Keep playing</button>';
  }

  tap.addEventListener('click', () => {
    if (phase !== 'meet') return;
    countVisit('started'); // the first tap on a friend is the start, as in every game
    if (memory.get('first-play', '') !== 'done') memory.set('first-play', 'begun');
    Sound.play(n().midi);
    go('met');
    panel.innerHTML = `<p class="tell">${first()} is <b>${n().letter}</b>!</p>`;
    setTimeout(() => { if (phase === 'met') ask(); }, 1500);
  });
  panel.addEventListener('click', e => {
    const el = /** @type {Element} */ (e.target);
    if (el.closest('#startNext')) { k++; meet(); return; }
    const card = /** @type {HTMLElement | null} */ (el.closest('.pick'));
    if (!card || phase !== 'ask') return;
    const picked = friend(card.dataset.id || '');
    if (picked.id === n().id) { won(); return; }
    // A gentle miss, as in Who Lives Here?: that friend's own note, and where it really lives
    Sound.play(picked.midi, 0, .7);
    card.classList.add('no'); replay(card, 'shake');
    title.textContent = `That's ${picked.name.split(' ')[0]}. Try again!`;
    const note = Number(svg.querySelector('.note .head')?.getAttribute('cx'));
    $('#ghost').innerHTML = friendAt(picked, note - 92, .95);
  });
  $('#moreGames').addEventListener('click', () => { watch.disconnect(); svg.innerHTML = ''; phase = 'meet'; onLeave(); });
  const watch = new ResizeObserver(draw);
  meet();
  watch.observe(svg);
}
