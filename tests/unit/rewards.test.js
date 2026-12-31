// Stars, the friends' shop, this week's progress and tricky friends: all kept on the device (specs/my-stars.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NOTES, HANDS } from '../../site/kit/notes.js';
import { nextNote, weightedPick, seededRandom } from '../../site/kit/logic.js';
import { charSVG } from '../../site/kit/characters.js';
import { THINGS, FIT } from '../../site/kit/wardrobe.js';
import {
  fresh, parse, starsFor, recordRound, recordGame, buy, toggle, weekStart, rollWeek, weightOf, earnedLevelUp,
  FAST_MS, MISS_MAX, LEVEL_UP_RUN,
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

test('things cost stars, and nothing changes without enough of them', () => {
  const r = { ...fresh(MON), stars: 15 };
  const a = buy(r, 'fries');
  assert.ok(a.ok); assert.equal(a.r.stars, 5); assert.deepEqual(a.r.owned, ['fries']);
  assert.equal(buy(a.r, 'fries').ok, false, 'already bought');
  const b = buy(a.r, 'teddy');
  assert.equal(b.ok, false); assert.equal(b.short, 15); assert.equal(b.r, a.r);
  assert.equal(buy(r, 'nothing').ok, false);
});

test('a bought thing fits any friend, one thing per place, and comes off again', () => {
  let r = { ...fresh(MON), owned: ['cap', 'crown', 'fries'] };
  for (const id of ['cap', 'fries']) r = toggle(r, 'charlie', id);
  r = toggle(r, 'coco', 'fries');
  assert.deepEqual(r.looks, { charlie: { head: 'cap', hand: 'fries' }, coco: { hand: 'fries' } });
  r = toggle(r, 'charlie', 'crown');
  assert.deepEqual(r.looks.charlie, { head: 'crown', hand: 'fries' }, 'the crown takes the place of the cap');
  r = toggle(r, 'charlie', 'crown');
  assert.deepEqual(r.looks.charlie, { hand: 'fries' });
  assert.equal(toggle(r, 'charlie', 'teddy'), r, 'not bought');
  assert.equal(toggle(r, 'nobody', 'cap'), r);
});

test('a Christmas save gives its stars back once, and the outfits are only put away', () => {
  const old = JSON.stringify({ stars: 7, owned: ['charlie', 'ellie', 'backdrop'], wear: true });
  const r = parse(old, MON);
  assert.equal(r.stars, 7 + 10 + 10 + 30);
  assert.deepEqual(r.owned, []); assert.deepEqual(r.looks, {});
  assert.deepEqual(r.xmas, ['charlie', 'ellie', 'backdrop']);
  assert.deepEqual(parse(JSON.stringify(r), MON), r, 'reading the new save again adds nothing');
});

test('a broken or tampered save falls back safely', () => {
  assert.deepEqual(parse('not json', MON), fresh(MON));
  const r = parse(JSON.stringify({ stars: -5, owned: ['cap', 'cap', '<b>x</b>'], looks: { charlie: { head: 'cap', hand: 'teddy' }, ellie: { hand: 'cap' }, donna: 5, x: { head: 'cap' } }, miss: { coco: 99, x: 3 }, week: { start: 'nope' } }), MON);
  assert.equal(r.stars, 0);
  assert.deepEqual(r.owned, ['cap']);
  assert.deepEqual(r.looks, { charlie: { head: 'cap' }, ellie: { head: 'cap' } }, 'only owned things, each in its own place');
  assert.deepEqual(r.miss, { coco: MISS_MAX });
  assert.equal(r.week.start, '2026-12-14');
});

test("Gary the Great keeps what a kid's save had for Goldie Goldfish", () => {
  const r = parse(JSON.stringify({ stars: 3, owned: ['cap'], looks: { goldie: { head: 'cap' } }, met: ['goldie'], miss: { goldie: 2 },
    week: { start: '2026-12-14', notes: 1, games: 0, stars: 1, fresh: ['goldie'] } }), MON);
  assert.deepEqual([r.looks, r.met, r.miss], [{ gary: { head: 'cap' } }, ['gary'], { gary: 2 }]);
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

test('every thing in the shop fits every friend, drawn round its everyday self', () => {
  assert.equal(new Set(THINGS.map(t => t.id)).size, THINGS.length);
  for (const n of NOTES) {
    assert.ok(FIT[n.id], `${n.id} has a fit`);
    const plain = charSVG(n.id, {});
    assert.ok(!plain.includes('outfit'));
    for (const t of THINGS) {
      const dressed = charSVG(n.id, { [t.place]: t.id });
      assert.ok(dressed.includes(`data-thing="${t.id}"`), `${n.id} wears ${t.id}`);
      // Coco's own little party hat comes off under another hat
      if (n.id !== 'coco' || t.place !== 'head') assert.ok(dressed.includes(plain), `${n.id} still looks like itself with ${t.id}`);
    }
  }
});
