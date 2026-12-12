// Tiny WebAudio synth: no audio files, everything is oscillators and filtered noise.
let ctx = null;
let muted = false;
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.08, freq = 900, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination); src.start(t);
}
export const sfx = {
  click: () => tone(620, 0.06, 'triangle', 0.05),
  draw: () => noise(0.12, 0.05, 1800),
  play: () => { tone(440, 0.12, 'triangle', 0.08, 220); noise(0.1, 0.04, 1200); },
  hit: () => { noise(0.16, 0.14, 500); tone(150, 0.16, 'square', 0.07, -70); },
  bigHit: () => { noise(0.3, 0.2, 320); tone(90, 0.32, 'square', 0.12, -40); },
  block: () => tone(300, 0.14, 'triangle', 0.1, -60),
  poison: () => tone(880, 0.2, 'sine', 0.06, -520),
  heal: () => { tone(523, 0.18, 'sine', 0.07); tone(784, 0.24, 'sine', 0.07, 0, 0.1); },
  gold: () => { tone(1180, 0.09, 'square', 0.04); tone(1560, 0.14, 'square', 0.04, 0, 0.07); },
  power: () => { tone(262, 0.3, 'sawtooth', 0.05, 260); tone(523, 0.3, 'triangle', 0.07, 0, 0.08); },
  die: () => tone(400, 0.45, 'sawtooth', 0.07, -320),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.09, 0, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.09, 0, i * 0.16)),
  turn: () => tone(520, 0.1, 'triangle', 0.05, 120),
};
