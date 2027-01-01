// @ts-check
/**
 * "For grown-ups" box for things that aren't for sale yet: the price on the steps and skips lock, and the topics in the
 * home page's "Coming soon" card. Opening it counts one anonymous tap per topic per device (kit/plays.js), so we learn
 * what parents want; its button opens the sign-up form on Google Forms and passes nothing to it.
 * Nothing is sold here: no price is charged and nobody types anything on our site.
 */
import { countVisit, countWanted } from './plays.js';

export const FORM = 'https://forms.gle/3yCHtEfHkL5ee5Nr6';

/** @typedef {'steps' | 'intervals' | 'sharps' | 'dynamics' | 'words' | 'composers'} Topic */
/** `made` = it exists already and only the payment is missing, so only then may the box say it is almost ready and name the price. */
export const TOPICS = /** @type {const} */ ({
  steps: { name: 'Steps and skips', made: true },
  intervals: { name: 'Intervals', made: false },
  sharps: { name: 'Sharps and flats', made: false },
  dynamics: { name: 'Loud and soft', made: false },
  words: { name: 'Musical terms', made: false },
  composers: { name: 'Famous composers', made: false },
});
export const PRICE = '$4.99';
export const LOCK = `<svg class="lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9.5" rx="2.5" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;

/** The "Join the waitlist" buttons on the home and parents pages: one anonymous tap per device, as "want-full-version",
 *  and, like every sign-up link, as "visit-signup". */
export function countWaitlist() {
  document.querySelectorAll('[data-waitlist]').forEach(a => a.addEventListener('click', () => { countWanted('full-version'); countVisit('signup'); }));
}

/** @type {HTMLDialogElement | null} */
let box = null;
function build() {
  const d = document.createElement('dialog');
  d.id = 'unlockBox'; d.className = 'unlock-box'; d.setAttribute('aria-labelledby', 'unlockName');
  d.innerHTML = `<p class="chip">For grown-ups</p><h2 id="unlockName"></h2><p class="say" id="unlockSay"></p>
    <div class="row"><a class="btn" href="${FORM}" target="_blank" rel="noopener noreferrer">Join the list</a>
    <button type="button" class="btn soft" id="unlockClose">Not now</button></div>`;
  d.addEventListener('click', e => { if (e.target === d || /** @type {Element} */ (e.target).closest('#unlockClose, a')) d.close(); });
  /** @type {HTMLElement} */ (d.querySelector('a')).addEventListener('click', () => countVisit('signup'));
  document.body.appendChild(d);
  return d;
}

/** Count the tap and show the box. @param {Topic} topic */
export function openUnlock(topic) {
  countWanted(topic);
  box ??= build();
  const t = TOPICS[topic];
  /** @type {HTMLElement} */ (box.querySelector('#unlockName')).textContent = t.name;
  /** @type {HTMLElement} */ (box.querySelector('#unlockSay')).textContent =
    `${t.made ? `Almost ready, for ${PRICE}!` : 'Coming soon!'}\nJoin the list for the founding price.`;
  if (!box.open) box.showModal();
}
