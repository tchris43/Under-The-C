// @ts-check
/**
 * Counting finished games, and how far visitors get, privately.
 *
 * Each device counts its own finished games (a game = all ten rounds). On the public site only, when a
 * device finishes its 1st, 2nd ... 10th game, one anonymous milestone such as "home-play-4" is sent to
 * GoatCounter. Nothing identifies the device or the child: no id, no cookie, no name, no referrer. The
 * dashboard then reads like "home-play-1: 48, home-play-4: 19" = 48 devices tried it, 19 came back.
 *
 * "home" = opened from the home screen as an app (Safari keeps its storage, so these counts are reliable);
 * "tab" = a Safari tab (Safari may clear storage after about a week away, so returns there undercount).
 */
import { memory } from './ui.js';
import { CHANNEL } from './channel.js';
import { isInstalled } from './offline.js';

/** GoatCounter site code (the "code" in code.goatcounter.com). Empty = counting is off. */
export const COUNTER_CODE = 'under-the-c';
/** Only the public site sends anything: the beta copy, local testing and copies elsewhere never do. */
export const PUBLIC_HOST = 'notefriends.app';
/** Milestones stop here; the last one is "10plus". */
export const CAP = 10;

/** @param {number} n  finished games on this device  @param {boolean} installed  @returns {string} */
export function playEvent(n, installed) {
  return `${installed ? 'home' : 'tab'}-play-${n >= CAP ? `${CAP}plus` : n}`;
}

/** @param {{ code: string, host: string, channel: string, n: number }} at  @returns {boolean} */
export const shouldSend = ({ code, host, channel, n }) =>
  code !== '' && host === PUBLIC_HOST && channel === 'stable' && n >= 1 && n <= CAP;

/** @param {string} event  Send one anonymous event name; nothing else goes with it. */
function send(event) {
  const path = encodeURIComponent(`/${event}`);
  fetch(`https://${COUNTER_CODE}.goatcounter.com/count?p=${path}&e=true`, {
    mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', keepalive: true,
  }).catch(() => { /* offline or blocked: this one just isn't counted */ });
}

/**
 * Call when someone taps a locked or coming-up topic, or "Join the waitlist" (kit/unlock.js). Counted once per topic
 * per device, as "want-steps", "want-intervals" ... "want-full-version", from the public site only. @param {string} topic
 */
export function countWanted(topic) {
  const seen = memory.get('wanted', '').split(',').filter(Boolean);
  if (seen.includes(topic)) return;
  memory.set('wanted', [...seen, topic].join(','));
  if (shouldSend({ code: COUNTER_CODE, host: location.hostname, channel: CHANNEL, n: 1 })) send(`want-${topic}`);
}

/** How far a visitor got: opened the home page, tapped something in any game, met the friends, tapped a sign-up link. */
/** @typedef {'home' | 'started' | 'met-friends' | 'signup'} Visit */
/** Already counted on this page, so a device that blocks storage doesn't send one for every tap. @type {Set<Visit>} */
const visited = new Set();
/**
 * Call when a visitor reaches a step. Counted once per step per device, as "visit-home", "visit-started",
 * "visit-met-friends" or "visit-signup", from the public site only. The steps are never linked to each other. @param {Visit} step
 */
export function countVisit(step) {
  if (visited.has(step)) return;
  visited.add(step);
  const seen = memory.get('visited', '').split(',').filter(Boolean);
  if (seen.includes(step)) return;
  memory.set('visited', [...seen, step].join(','));
  if (shouldSend({ code: COUNTER_CODE, host: location.hostname, channel: CHANNEL, n: 1 })) send(`visit-${step}`);
}

/** Call when a kid finishes a whole game. Returns this device's finished-game count. */
export function countFinishedGame() {
  const n = (Number(memory.get('gamesFinished', '0')) || 0) + 1;
  memory.set('gamesFinished', String(n));
  if (typeof location === 'undefined' || !shouldSend({ code: COUNTER_CODE, host: location.hostname, channel: CHANNEL, n })) return n;
  send(playEvent(n, isInstalled()));
  return n;
}
