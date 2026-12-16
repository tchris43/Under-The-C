// Hearing a real piano (site/kit/listen.js): the right key from a piano-like sound, counted once per press.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pitchOf, midiOf, noteGate } from '../../site/kit/listen.js';

const RATE = 48000;
/** A piano-ish tone: a fundamental plus overtones, the second one louder than the first (the octave trap). */
function tone(midi, { overtones = [1, 1.3, 0.6, 0.4, 0.2], len = 2048, gain = 0.3 } = {}) {
  const f = 440 * 2 ** ((midi - 69) / 12), buf = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    buf[i] = gain * overtones.reduce((s, a, k) => s + a * Math.sin(2 * Math.PI * f * (k + 1) * i / RATE + k), 0) / overtones.length;
  }
  return buf;
}

test('hears the right key from low C to the C above middle C, overtones and all', () => {
  for (let midi = 48; midi <= 72; midi++) {
    const { hz } = pitchOf(tone(midi), RATE);
    assert.equal(midiOf(hz), midi, `key ${midi}`);
  }
});

test('a pure tone is heard within a few cents', () => {
  const { hz } = pitchOf(tone(69, { overtones: [1] }), RATE);
  assert.ok(Math.abs(1200 * Math.log2(hz / 440)) < 5, String(hz));
});

test('silence and noise are not notes', () => {
  assert.equal(pitchOf(new Float32Array(2048), RATE).hz, 0);
  assert.equal(pitchOf(tone(60, { gain: 0.001 }), RATE).hz, 0);
  let seed = 7;
  const noise = Float32Array.from({ length: 2048 }, () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 0.4);
  const r = pitchOf(noise, RATE);
  assert.ok(r.hz === 0 || r.clarity < 0.8, 'noise must not read as a clear note');
});

test('a ringing note counts once; the same key counts again after the sound stops', () => {
  const gate = noteGate(3);
  const heard = [60, 60, 60, 60, 60, 60, -1, 60, 60, 60, 62, 62, 62, 62].map(gate).filter(m => m >= 0);
  assert.deepEqual(heard, [60, 60, 62]);
});

test('a flicker shorter than the hold does not count', () => {
  const gate = noteGate(3);
  assert.deepEqual([60, 64, 60, 60, 60].map(gate).filter(m => m >= 0), [60]);
});
