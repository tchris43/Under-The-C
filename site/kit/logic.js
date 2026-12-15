// @ts-check
/**
 * Pure game logic shared by the games: what to ask next and which answers to offer.
 * No DOM here, so every function is unit tested (tests/unit/logic.test.js).
 * `rand` is injectable so tests can make the choices repeatable.
 */
import { NOTES, intervalKind } from './notes.js';

/** @typedef {() => number} Rand */

/**
 * Repeatable "random" numbers (mulberry32). The same seed always deals the same notes, so a teacher can
 * give everyone the same practice set with ?seed=12 in the link, and the tests can be exact.
 * @param {number} seed
 * @returns {Rand}
 */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * @template T
 * @param {readonly T[]} items
 * @param {Rand} [rand]
 * @returns {T}
 */
export function pick(items, rand = Math.random) {
  if (items.length === 0) throw new Error('pick() needs at least one item');
  return items[Math.min(items.length - 1, Math.floor(rand() * items.length))];
}

/**
 * @template T
 * @param {T[]} items  shuffled in place and returned
 * @param {Rand} [rand]
 */
export function shuffle(items, rand = Math.random) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/**
 * The next note to ask about: any note in the pool except the one just asked, so no note repeats twice in a row.
 * With `weight`, a note comes up in proportion to its weight (friends the kid often misses come back more).
 * All weights equal deals exactly the same notes as no weights, so a ?seed link stays the same practice set.
 * @param {readonly number[]} pool  note indexes
 * @param {number} last  index asked last time, or -1
 * @param {Rand} [rand]
 * @param {(i: number) => number} [weight]
 */
export function nextNote(pool, last, rand = Math.random, weight) {
  const options = pool.length > 1 ? pool.filter(i => i !== last) : pool;
  if (!weight) return pick(options, rand);
  return weightedPick(options, weight, rand);
}

/**
 * One item, each in proportion to its weight (weights below 1 count as 1).
 * @template T
 * @param {readonly T[]} items  @param {(item: T) => number} weight  @param {Rand} [rand]
 * @returns {T}
 */
export function weightedPick(items, weight, rand = Math.random) {
  if (items.length === 0) throw new Error('weightedPick() needs at least one item');
  const ws = items.map(x => Math.max(1, weight(x)));
  let left = rand() * ws.reduce((a, b) => a + b, 0);
  for (let k = 0; k < items.length; k++) {
    left -= ws[k];
    if (left < 0) return items[k];
  }
  return items[items.length - 1];
}

/**
 * Two notes that are a step or a skip apart, both inside the pool. About half steps, half skips.
 * @param {readonly number[]} pool
 * @param {string} lastKey  the previous pair as "a,b", so the same pair doesn't come twice in a row
 * @param {Rand} [rand]
 * @returns {[number, number]}
 */
export function nextPair(pool, lastKey, rand = Math.random) {
  const want = rand() < 0.5 ? 'step' : 'skip';
  /** @type {[number, number][]} */
  const all = [];
  for (const a of pool) for (const b of pool) if (a !== b && intervalKind(a, b)) all.push([a, b]);
  const wanted = all.filter(([a, b]) => intervalKind(a, b) === want);
  const choices = wanted.length ? wanted : all;
  const fresh = choices.filter(p => p.join() !== lastKey);
  return pick(fresh.length ? fresh : choices, rand);
}

/**
 * Animal answer cards for a note: the right friend, a next-door neighbour when there is one
 * (the tricky distractor), then others from the pool, then from outside it. All different.
 * @param {number} target
 * @param {readonly number[]} pool
 * @param {number} count
 * @param {Rand} [rand]
 */
export function animalChoices(target, pool, count, rand = Math.random) {
  const others = NOTES.map((_, i) => i).filter(i => i !== target);
  const near = others.filter(i => Math.abs(i - target) === 1 && pool.includes(i));
  /** @type {number[]} */
  const opts = [target];
  if (near.length) opts.push(pick(near, rand));
  const rest = others.filter(i => !opts.includes(i));
  const inPool = shuffle(rest.filter(i => pool.includes(i)), rand);
  const outPool = shuffle(rest.filter(i => !pool.includes(i)), rand);
  for (const i of [...inPool, ...outPool]) {
    if (opts.length >= count) break;
    opts.push(i);
  }
  return shuffle(opts, rand);
}
