// Stars, the Christmas pack, this week's progress and tricky friends: all kept on the device (specs/my-stars.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NOTES, HANDS } from '../../site/kit/notes.js';
import { nextNote, weightedPick, seededRandom } from '../../site/kit/logic.js';
import { charSVG, OUTFITS } from '../../site/kit/characters.js';
import {
  fresh, parse, starsFor, recordRound, recordGame, buy, costOf, weekStart, rollWeek, weightOf, earnedLevelUp,
  dressed, FAST_MS, COST, MISS_MAX, LEVEL_UP_RUN,
} from '../../site/kit/rewards.js';

const MON = new Date(2026, 11, 14, 10);   // Monday 14 December 2026
const SUN = new Date(2026, 11, 20, 18);   // the Sunday of that week
const NEXT = new Date(2026, 11, 21, 9);   // the Monday after

test('a right answer on the first try earns a star, a quick one earns two, a missed one none', () => {
  assert.equal(starsFor(true, FAST_MS - 1), 2);
  assert.equal(starsFor(true, FAST_MS), 2);
  assert.equal(starsFor(true, FAST_MS + 1), 1);
  assert.equal(starsFor(false, 100), 0);
});

test('a round adds its stars, notes and first-time friends to this week', () => {
  let r = fresh(MON);
  ({ r } = recordRound(r, { friends: ['charlie'], missed: [], firstTry: true, ms: 800 }, MON));
  ({ r } = recordRound(r, { friends: ['charlie', 'donna'], missed: [], firstTry: true, ms: 5000 }, MON));
  assert.equal(r.stars, 3); assert.equal(r.earned, 3);
  assert.equal(r.week.notes, 3); assert.equal(r.week.stars, 3);
  assert.deepEqual(r.week.fresh, ['charlie', 'donna']);
  assert.deepEqual(r.met, ['charlie', 'donna']);
  r = recordGame(r, MON);
  assert.equal(r.week.games, 1);
});

test('a new week starts fresh and keeps last week to compare; met friends are not new again', () => {
  let r = fresh(MON);
  ({ r } = recordRound(r, { friends: ['ellie'], missed: [], firstTry: true, ms: 100 }, SUN));
  assert.equal(weekStart(SUN), '2026-12-14');
  ({ r } = recordRound(r, { friends: ['ellie'], missed: [], firstTry: true, ms: 100 }, NEXT));
  assert.equal(r.week.start, '2026-12-21');
  assert.equal(r.week.notes, 1);
  assert.deepEqual(r.week.fresh, [], 'Ellie was met last week');
  assert.equal(r.lastWeek?.notes, 1);
  assert.equal(r.stars, 4, 'stars to spend carry over');
  assert.equal(rollWeek(r, NEXT), r, 'nothing changes inside the same week');
});

test('Christmas items cost stars, and nothing changes without enough of them', () => {
  const r = { ...fresh(MON), stars: 35 };
  const a = buy(r, 'charlie');
  assert.ok(a.ok); assert.equal(a.r.stars, 35 - COST.friend); assert.deepEqual(a.r.owned, ['charlie']);
  assert.equal(buy(a.r, 'charlie').ok, false, 'already dressed');
  const b = buy(a.r, 'backdrop');
  assert.equal(b.ok, false); assert.equal(b.short, COST.backdrop - 25); assert.equal(b.r, a.r);
  assert.equal(buy(r, 'nobody').ok, false);
  assert.equal(costOf('backdrop'), COST.backdrop); assert.equal(costOf('ellie'), COST.friend);
});

test('a broken or tampered save falls back safely', () => {
  assert.deepEqual(parse('not json', MON), fresh(MON));
  const r = parse(JSON.stringify({ stars: -5, owned: ['charlie', 'charlie', '<b>x</b>', 'backdrop'], miss: { coco: 99, x: 3 }, wear: false, week: { start: 'nope' } }), MON);
  assert.equal(r.stars, 0);
  assert.deepEqual(r.owned, ['charlie', 'backdrop']);
  assert.deepEqual(r.miss, { coco: MISS_MAX });
  assert.equal(r.wear, false);
  assert.equal(r.week.start, '2026-12-14');
});

test('missed friends come up more often, and less again once named right', () => {
  let r = fresh(MON);
  ({ r } = recordRound(r, { friends: ['coco'], missed: ['coco'], firstTry: false, ms: 9000 }, MON));
  assert.equal(r.miss.coco, 2);
  ({ r } = recordRound(r, { friends: ['coco'], missed: ['coco'], firstTry: false, ms: 9000 }, MON));
  ({ r } = recordRound(r, { friends: ['coco'], missed: ['coco'], firstTry: false, ms: 9000 }, MON));
  assert.equal(r.miss.coco, MISS_MAX, 'capped');
  const counts = Object.fromEntries(HANDS.left.map(i => [i, 0]));
  const rand = seededRandom(5);
  let last = -1;
  for (let k = 0; k < 4000; k++) { last = nextNote(HANDS.left, last, rand, weightOf(r)); counts[last]++; }
  assert.ok(counts[0] > 2.5 * counts[3], `Coco ${counts[0]} vs Finn ${counts[3]}`);
  ({ r } = recordRound(r, { friends: ['coco'], missed: [], firstTry: true, ms: 100 }, MON));
  assert.equal(r.miss.coco, MISS_MAX - 1);
});

test('equal weights deal exactly the same notes as before, so ?seed links stay the same practice set', () => {
  const a = seededRandom(6), b = seededRandom(6);
  let la = -1, lb = -1;
  for (let k = 0; k < 200; k++) {
    la = nextNote(HANDS.both, la, a);
    lb = nextNote(HANDS.both, lb, b, weightOf(fresh(MON)));
    assert.equal(lb, la);
  }
  assert.equal(weightedPick(['x'], () => 0), 'x');
});

test(`a run of ${LEVEL_UP_RUN} quick first-try rounds levels up; a slow or missed one resets the run`, () => {
  const quick = { first: true, ms: 500 }, slow = { first: true, ms: FAST_MS + 500 }, missed = { first: false, ms: 500 };
  assert.equal(earnedLevelUp(Array(LEVEL_UP_RUN).fill(quick)), true);
  assert.equal(earnedLevelUp([...Array(LEVEL_UP_RUN - 1).fill(quick), slow, ...Array(LEVEL_UP_RUN - 1).fill(quick)]), false);
  assert.equal(earnedLevelUp([missed, ...Array(LEVEL_UP_RUN).fill(quick)]), true);
});

test('only unlocked items are worn, and the switch turns them all off', () => {
  const r = { ...fresh(MON), owned: ['charlie', 'backdrop'] };
  assert.deepEqual(dressed(r), { friends: ['charlie'], backdrop: true });
  assert.deepEqual(dressed({ ...r, wear: false }), { friends: [], backdrop: false });
});

test('every friend has its own Christmas outfit, layered on its everyday drawing', () => {
  const looks = new Set();
  for (const n of NOTES) {
    assert.ok(OUTFITS[n.id], `${n.id} has an outfit`);
    const plain = charSVG(n.id, false), dressed = charSVG(n.id, true);
    assert.ok(!plain.includes('outfit'));
    assert.ok(dressed.includes(plain), `${n.id} still looks like itself underneath`);
    assert.ok(dressed.includes('class="outfit"'));
    looks.add(OUTFITS[n.id]().front);
  }
  assert.equal(looks.size, NOTES.length, 'no two friends wear the same thing');
});
