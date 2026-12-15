// @ts-check
/**
 * Stars, the Christmas pack, this week's progress and the friends a kid finds tricky, all kept on this device only
 * (one small saved value, `rewards`, through `memory` in kit/ui.js). Nothing here is ever sent anywhere.
 *
 * The rules are pure functions of a plain record, so they are unit tested (tests/unit/rewards.test.js).
 * Importing this file also dresses the friends and the world in whatever the kid has unlocked, so every page that
 * imports it draws them the same way.
 *
 * @typedef {{
 *   stars: number,            // stars to spend
 *   earned: number,           // every star ever earned
 *   owned: string[],          // unlocked Christmas items: friend ids, and 'backdrop'
 *   wear: boolean,            // the Christmas pack is switched on (the kid can turn it off after Christmas)
 *   met: string[],            // every friend this kid has named right, ever
 *   miss: Record<string, number>,  // how tricky each friend is right now: 0 (fine) to MISS_MAX
 *   week: Week,
 *   lastWeek: Week | null,
 * }} Rewards
 * @typedef {{ start: string, notes: number, games: number, stars: number, fresh: string[] }} Week
 *   start: the Monday the week began (YYYY-MM-DD, this device's own calendar); fresh: friends met for the first time
 * @typedef {{ get(key: string, fallback: string): string, set(key: string, value: string): void }} Store
 */
import { NOTES } from './notes.js';
import { wear } from './characters.js';
import { setScene } from './world.js';
import { memory } from './ui.js';

/** An answer this quick (on the first try) earns a second star. Measured from when the question is asked. */
export const FAST_MS = 3000;
/** Who Lives Here? moves up to Level 2 after this many fast first-try rounds in a row. */
export const LEVEL_UP_RUN = 6;
/** What each Christmas item costs. A game of ten rounds earns 10 to 20 stars, so about one outfit a game. */
export const COST = Object.freeze({ friend: 10, backdrop: 30 });
/** A friend missed often comes up more: its chance is 1 + its miss score (so at most 1 + MISS_MAX times as often). */
export const MISS_MAX = 4;

const KEY = 'rewards';

/** The Monday a date's week began, as YYYY-MM-DD in this device's own calendar. @param {Date} d */
export function weekStart(d) {
  const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  const p = (/** @type {number} */ n) => String(n).padStart(2, '0');
  return `${day.getFullYear()}-${p(day.getMonth() + 1)}-${p(day.getDate())}`;
}

/** @param {Date} now  @returns {Week} */
const newWeek = now => ({ start: weekStart(now), notes: 0, games: 0, stars: 0, fresh: [] });

/** A brand new kid's record. @param {Date} [now]  @returns {Rewards} */
export function fresh(now = new Date()) {
  return { stars: 0, earned: 0, owned: [], wear: true, met: [], miss: {}, week: newWeek(now), lastWeek: null };
}

const IDS = new Set(NOTES.map(n => n.id));
const ITEMS = new Set([...IDS, 'backdrop']);
const count = (/** @type {unknown} */ v) => (Number.isInteger(v) && /** @type {number} */ (v) >= 0 ? /** @type {number} */ (v) : 0);
const ids = (/** @type {unknown} */ v, /** @type {Set<string>} */ ok) => (Array.isArray(v) ? [...new Set(v.filter(x => ok.has(x)))] : []);
/** @param {any} w  @returns {Week | null} */
const readWeek = w => (w && typeof w.start === 'string' && /^\d{4}-\d\d-\d\d$/.test(w.start)
  ? { start: w.start, notes: count(w.notes), games: count(w.games), stars: count(w.stars), fresh: ids(w.fresh, IDS) } : null);

/**
 * Read a saved record. Anything missing or broken falls back to a fresh value, so a bad save never breaks a game.
 * @param {string} text  @param {Date} [now]  @returns {Rewards}
 */
export function parse(text, now = new Date()) {
  let raw;
  try { raw = JSON.parse(text); } catch { raw = null; }
  if (!raw || typeof raw !== 'object') return fresh(now);
  /** @type {Record<string, number>} */
  const miss = {};
  if (raw.miss && typeof raw.miss === 'object') for (const id of IDS) if (count(raw.miss[id])) miss[id] = Math.min(MISS_MAX, count(raw.miss[id]));
  const r = {
    stars: count(raw.stars), earned: count(raw.earned), owned: ids(raw.owned, ITEMS), wear: raw.wear !== false,
    met: ids(raw.met, IDS), miss, week: readWeek(raw.week) || newWeek(now), lastWeek: readWeek(raw.lastWeek),
  };
  return rollWeek(r, now);
}

/** A new week starts fresh; the week before is kept so the kid can compare. @param {Rewards} r  @param {Date} now */
export function rollWeek(r, now) {
  const start = weekStart(now);
  if (r.week.start === start) return r;
  return { ...r, lastWeek: r.week.start < start ? r.week : r.lastWeek, week: newWeek(now) };
}

/** Stars for one round: one for right on the first try, a second for a quick one. @param {boolean} firstTry  @param {number} ms */
export const starsFor = (firstTry, ms) => (firstTry ? (ms <= FAST_MS ? 2 : 1) : 0);

/**
 * A round is over: count its notes, add its stars, note friends met for the first time, and make missed friends
 * come up more (and friends named right come up less again).
 * @param {Rewards} r
 * @param {{ friends: string[], missed: string[], firstTry: boolean, ms: number }} round
 *   friends: the friends named in the round; missed: the ones the kid got wrong at least once
 * @param {Date} [now]
 * @returns {{ r: Rewards, stars: number }}
 */
export function recordRound(r, { friends, missed, firstTry, ms }, now = new Date()) {
  const next = rollWeek(r, now);
  const stars = starsFor(firstTry, ms);
  const brandNew = friends.filter(id => !next.met.includes(id));
  const miss = { ...next.miss };
  for (const id of friends) {
    const v = missed.includes(id) ? Math.min(MISS_MAX, (miss[id] || 0) + 2) : Math.max(0, (miss[id] || 0) - 1);
    if (v) miss[id] = v; else delete miss[id];
  }
  return {
    stars,
    r: {
      ...next, stars: next.stars + stars, earned: next.earned + stars, miss,
      met: [...next.met, ...brandNew.filter((id, k) => brandNew.indexOf(id) === k)],
      week: { ...next.week, notes: next.week.notes + friends.length, stars: next.week.stars + stars,
        fresh: [...next.week.fresh, ...brandNew.filter(id => !next.week.fresh.includes(id))] },
    },
  };
}

/** A whole game was finished. @param {Rewards} r  @param {Date} [now]  @returns {Rewards} */
export function recordGame(r, now = new Date()) {
  const next = rollWeek(r, now);
  return { ...next, week: { ...next.week, games: next.week.games + 1 } };
}

/** What an item costs: 'backdrop' or a friend's id. @param {string} item */
export const costOf = item => (item === 'backdrop' ? COST.backdrop : COST.friend);

/**
 * Spend stars on a Christmas item. Nothing changes when it is already owned or there aren't enough stars.
 * @param {Rewards} r  @param {string} item
 * @returns {{ r: Rewards, ok: boolean, short: number }}  short: how many more stars are needed
 */
export function buy(r, item) {
  if (!ITEMS.has(item) || r.owned.includes(item)) return { r, ok: false, short: 0 };
  const cost = costOf(item);
  if (r.stars < cost) return { r, ok: false, short: cost - r.stars };
  return { r: { ...r, stars: r.stars - cost, owned: [...r.owned, item], wear: true }, ok: true, short: 0 };
}

/** How likely each note is to come up: 1, plus the friend's miss score. @param {Rewards} r */
export const weightOf = r => (/** @type {number} */ i) => 1 + (r.miss[NOTES[i].id] || 0);

/**
 * True when a game had a run of LEVEL_UP_RUN fast first-try rounds in a row.
 * @param {{ first: boolean, ms: number }[]} rounds
 */
export function earnedLevelUp(rounds) {
  let run = 0;
  for (const x of rounds) {
    run = x.first && x.ms <= FAST_MS ? run + 1 : 0;
    if (run >= LEVEL_UP_RUN) return true;
  }
  return false;
}

/** The friends dressed right now, and whether the Christmas backdrop is up. @param {Rewards} r */
export function dressed(r) {
  return { friends: r.wear ? r.owned.filter(id => IDS.has(id)) : [], backdrop: r.wear && r.owned.includes('backdrop') };
}

/* ---------- This device's saved record ---------- */

/** @param {Store} [store]  @returns {Rewards} */
export const load = (store = memory) => parse(store.get(KEY, ''));
/** Save and redress the friends. @param {Rewards} r  @param {Store} [store] */
export function save(r, store = memory) {
  store.set(KEY, JSON.stringify(r));
  apply(r);
}
/** Dress the friends and the world in what this kid has unlocked. @param {Rewards} r */
export function apply(r) {
  const d = dressed(r);
  wear(d.friends);
  setScene(d.backdrop ? 'christmas' : '');
}

apply(load());
