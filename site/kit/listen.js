// @ts-check
/**
 * Hearing a real piano through the iPad's microphone, one note at a time.
 * Everything happens on this device: the sound is looked at a few dozen times a second and thrown away.
 * Nothing is recorded, saved or sent anywhere.
 *
 * pitchOf() is pure (tested in tests/unit/listen.test.js). listen() wires it to the microphone.
 */

/**
 * The pitch of one short slice of sound, by the McLeod method (a tidied autocorrelation): find how far apart the
 * wave repeats itself. It copes with piano overtones and low notes, where a plain frequency chart picks the wrong octave.
 * @param {Float32Array} buf  samples, about 40 ms
 * @param {number} rate  samples per second
 * @param {{ min?: number, max?: number, quiet?: number }} [o]  lowest and highest frequency to look for, and the
 *   loudness under which the slice counts as silence
 * @returns {{ hz: number, clarity: number, level: number }}  hz 0 when no clear note
 */
export function pitchOf(buf, rate, { min = 60, max = 1200, quiet = 0.01 } = {}) {
  const n = buf.length;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += buf[i] * buf[i];
  const level = Math.sqrt(sum / n);
  if (level < quiet) return { hz: 0, clarity: 0, level };
  const lo = Math.max(2, Math.floor(rate / max)), hi = Math.min(n >> 1, Math.ceil(rate / min));
  const nsdf = new Float32Array(hi + 2);
  for (let t = lo - 1; t <= hi + 1; t++) {
    let acf = 0, m = 0;
    for (let i = 0; i < n - t; i++) { acf += buf[i] * buf[i + t]; m += buf[i] * buf[i] + buf[i + t] * buf[i + t]; }
    nsdf[t] = m > 0 ? (2 * acf) / m : 0;
  }
  // Peaks between zero crossings; the first one close to the best is the note (later ones are lower octaves).
  /** @type {number[]} */ const peaks = [];
  let t = lo;
  while (t <= hi && nsdf[t] > 0) t++;            // skip the slope down from lag 0
  while (t <= hi) {
    while (t <= hi && nsdf[t] <= 0) t++;
    let best = -1;
    while (t <= hi && nsdf[t] > 0) { if (best < 0 || nsdf[t] > nsdf[best]) best = t; t++; }
    if (best > 0) peaks.push(best);
  }
  if (!peaks.length) return { hz: 0, clarity: 0, level };
  const top = Math.max(...peaks.map(p => nsdf[p]));
  const p = /** @type {number} */ (peaks.find(q => nsdf[q] >= 0.9 * top));
  // Parabola through the peak and its neighbours, for a finer answer than whole samples
  const a = nsdf[p - 1], b = nsdf[p], c = nsdf[p + 1], d = a - 2 * b + c;
  const shift = d ? (a - c) / (2 * d) : 0;
  return { hz: rate / (p + shift), clarity: b, level };
}

/** The nearest piano key (MIDI number) to a frequency. Middle C is 60. @param {number} hz */
export const midiOf = hz => Math.round(69 + 12 * Math.log2(hz / 440));

/**
 * Turns a stream of pitch readings into played notes: a note counts once it holds steady for a few readings,
 * and the same key counts again only after the sound has stopped or another key was heard. A piano note rings on
 * for seconds, so without this one press would count many times.
 * @param {number} [hold]  readings in a row before a note counts
 */
export function noteGate(hold = 3) {
  let cand = -1, run = 0, last = -1;
  /** @param {number} midi  -1 for silence or no clear note  @returns {number} a new note, or -1 */
  return midi => {
    if (midi < 0) { run = 0; cand = -1; last = -1; return -1; }
    if (midi === cand) run++; else { cand = midi; run = 1; }
    if (run === hold && midi !== last) { last = midi; return midi; }
    return -1;
  };
}

/**
 * Start listening. Asks for the microphone (the browser shows its own prompt) with the phone's voice clean-up
 * turned off, since it treats a held note as noise. Calls onNote for each new note and onHear for every reading.
 * @param {{ onNote: (midi: number) => void, onHear?: (midi: number, level: number) => void }} o
 * @returns {Promise<() => void>} call it to stop listening and turn the microphone off
 */
export async function listen({ onNote, onHear }) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const AC = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
  const ctx = new AC();
  if (ctx.state === 'suspended') await ctx.resume();
  const src = ctx.createMediaStreamSource(stream);
  const an = ctx.createAnalyser();
  an.fftSize = 2048;
  src.connect(an);
  const buf = new Float32Array(an.fftSize);
  const gate = noteGate();
  let on = true;
  const tick = () => {
    if (!on) return;
    an.getFloatTimeDomainData(buf);
    const r = pitchOf(buf, ctx.sampleRate);
    const midi = r.hz && r.clarity > 0.8 ? midiOf(r.hz) : -1;
    onHear?.(midi, r.level);
    const played = gate(midi);
    if (played >= 0) onNote(played);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return () => { on = false; stream.getTracks().forEach(t => t.stop()); ctx.close(); };
}
