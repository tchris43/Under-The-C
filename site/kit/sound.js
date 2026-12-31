// @ts-check
/**
 * Piano sound made with the Web Audio API: no audio files to download.
 * iPad Safari only allows sound after a tap, starts audio "suspended", and pauses it ("interrupted") when screen
 * recording starts or a call comes in. So: the first tap or key press anywhere wakes audio up (with a silent blip,
 * which iOS needs), and a note asked for while audio is still waking up waits for it instead of being lost.
 */
export const Sound = (() => {
  /** @type {AudioContext | null} */
  let ctx = null;
  /** @type {GainNode | null} */
  let master = null;
  /** Notes asked for while audio is waking up, with when they were asked for. @type {{ fn: (a: AudioContext) => void, at: number }[]} */
  let waiting = [];
  const STALE_MS = 1500; // a note that waited longer than this is dropped, so a late wake-up never plays a pile of old notes
  /** Tell iPad Safari this is "playback" (like a video), so notes are heard with the iPad on silent.
   *  Only Safari 16.4 and later has this; everywhere else nothing changes. The volume buttons always work. */
  function playOnSilent() {
    const session = /** @type {any} */ (navigator).audioSession;
    if (!session) return;
    try { session.type = 'playback'; } catch { /* not allowed here: sound just follows the silent switch */ }
  }
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
      if (!AC) return null;
      playOnSilent();
      ctx = /** @type {AudioContext} */ (new AC({ latencyHint: 'interactive' }));
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4;
      master = ctx.createGain(); master.gain.value = 0.5;
      master.connect(comp); comp.connect(ctx.destination);
      ctx.addEventListener('statechange', flush);
    }
    if (ctx.state !== 'running') {
      // A silent one-sample sound, started inside the tap, is what really switches audio on in iOS Safari.
      const blip = ctx.createBufferSource();
      blip.buffer = ctx.createBuffer(1, 1, 22050);
      blip.connect(ctx.destination); blip.start(0);
      const p = ctx.resume();
      if (p && typeof p.then === 'function') p.then(flush, () => {});
    }
    return ctx;
  }
  function flush() {
    if (!ctx || ctx.state !== 'running') return;
    const a = ctx, now = Date.now(), due = waiting.filter(w => now - w.at <= STALE_MS);
    waiting = [];
    due.forEach(w => w.fn(a));
  }
  /** Run fn with running audio: now if it is running, else as soon as it wakes up. */
  function withAudio(/** @type {(a: AudioContext) => void} */ fn) {
    const a = ensure(); if (!a) return;
    if (a.state === 'running') fn(a);
    else waiting.push({ fn, at: Date.now() });
  }
  /** Called on the first taps and key presses, so audio is awake before the first note is needed. */
  function unlock() { ensure(); }
  if (typeof document !== 'undefined') {
    ['pointerdown', 'touchend', 'click', 'keydown'].forEach(type => document.addEventListener(type, unlock, { capture: true, passive: true }));
  }
  function play(midi, when = 0, vel = 1) { withAudio(a => note(a, midi, when, vel)); }
  /** @param {AudioContext} a  @param {number} midi  @param {number} when  @param {number} vel */
  function note(a, midi, when, vel) {
    if (!master) return;
    const t = a.currentTime + when + 0.004;
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    const out = a.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.9 * vel, t + 0.006);
    out.gain.exponentialRampToValueAtTime(0.25 * vel, t + 0.4);
    out.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.5;
    lp.frequency.setValueAtTime(Math.min(9000, f * 14), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(700, f * 3), t + 1.2);
    out.connect(lp); lp.connect(master);
    [[1, 1], [2, .5], [3, .28], [4, .16], [5, .1], [6, .06], [8, .03]].forEach(([n, amp]) => {
      const o = a.createOscillator(); o.type = n === 1 ? 'triangle' : 'sine';
      o.frequency.value = f * n * (1 + 0.0005 * n * n);
      const g = a.createGain();
      g.gain.setValueAtTime(amp, t);
      g.gain.exponentialRampToValueAtTime(amp * 0.001 + 1e-5, t + 2.4 / (1 + n * 0.45));
      o.connect(g); g.connect(out); o.start(t); o.stop(t + 2.7);
    });
  }
  function cheer() { [60, 64, 67, 72].forEach((m, i) => play(m, i * 0.09, .8)); }
  /** A soft, low "boop" for a wrong answer. Never a harsh error sound. */
  function buzz() { withAudio(boop); }
  /** @param {AudioContext} a */
  function boop(a) {
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = 'sine'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(150, t + .18);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .25);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .3);
  }
  return { play, cheer, buzz, ensure };
})();
