# The price test: a lock and a sign-up (kit/unlock.js)

Finds out what parents want, and whether they would pay, before anything is sold. Nothing is charged.
Tests: `tests/e2e/test_unlock.py`.

1. On the public site, steps and skips (Who Lives Here? Level 2) is locked. Its setup screen shows Level 1 and a button
   with a lock: "Unlock steps and skips, $4.99". Everything else is free.
2. Tapping the lock opens a box marked "For grown-ups": "Steps and skips. Almost ready, for $4.99! Join the list for the founding
   price." with "Join the list" (the sign-up form, in a new tab, passing nothing to it) and "Not now".
3. The locked level can't be reached another way: a device that saved Level 2 goes back to Level 1, and quick answers
   don't level up into it.
4. The beta copy keeps steps and skips open for the teacher's students. Adding ?lock to its link shows the lock.
5. On the home page each topic under "Coming next in the full version" opens the same box. Steps and skips comes first and
   says the same as the lock. The others aren't made yet, so the box says "Coming soon!".
6. Each tap counts once per topic per device, as "want-steps", "want-intervals" and so on, from the public site only,
   with no id, cookie or referrer. A tap on "Join the waitlist" (home or "For parents") counts the same way, as
   "want-full-version". Both sign-up links also count once per device as "visit-signup" (kit.md, 28a). The privacy notes say so.
6a. When a quiz game ends, a line for grown-ups sits under the "You did it!" card, away from the kid's buttons: "Grown-ups: want
   more? Be first to get the full version at a founding price." with "Join the list" (the same form, in a new tab). A tap
   counts as "want-list-finish". It goes away when the next game starts.
7. The box fits an iPad and a phone.
