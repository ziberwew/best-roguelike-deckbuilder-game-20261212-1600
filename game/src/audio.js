// audio.js — tiny WebAudio synth: card snap, hit thud, coin, victory arpeggio. No audio files.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  card() { tone(660, 0.08, 'triangle', 0.06, 220); },
  hit() { tone(140, 0.16, 'square', 0.07, -70); },
  block() { tone(320, 0.1, 'sine', 0.06); },
  hurt() { tone(110, 0.22, 'sawtooth', 0.06, -40); },
  coin() { tone(990, 0.09, 'triangle', 0.05); setTimeout(() => tone(1320, 0.12, 'triangle', 0.05), 70); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.07), i * 110)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'sine', 0.07), i * 160)); },
  turn() { tone(440, 0.07, 'sine', 0.04); },
};
