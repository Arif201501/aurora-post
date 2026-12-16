// audio.js — procedural WebAudio sounds for Aurora Post. No audio files:
// every chime, thud and fanfare is a few oscillators, started only after the
// player's first interaction, and silenced by the mute toggle.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const start = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

// A find rings higher as the streak grows, like stamps landing in a row.
export function playFind(streak) {
  const base = 660 * Math.pow(1.059, Math.min(streak, 8));
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.14);
}

export function playWrong() {
  tone(150, 0, 0.22, 'triangle', 0.2);
  tone(110, 0.05, 0.26, 'triangle', 0.16);
}

export function playHint() {
  tone(990, 0, 0.18, 'sine', 0.1);
  tone(1320, 0.09, 0.24, 'sine', 0.1);
  tone(1760, 0.18, 0.3, 'sine', 0.08);
}

export function playLens(on) {
  tone(on ? 520 : 380, 0, 0.16, 'sine', 0.07);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.17));
  tone(1319, 0.56, 0.6, 'sine', 0.14);
}

export function playFail() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.17, 0.4, 'triangle', 0.15));
}

export function playClick() {
  tone(740, 0, 0.07, 'sine', 0.06);
}
