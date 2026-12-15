// Twinlight Atlas — synthesized sound (WebAudio, no files): a glassy chime
// that rises with the combo, a soft thud for a miss, a hint shimmer and a
// small fanfare on completion. Created lazily on first user gesture.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.16) {
  const ac = ensure(); if (!ac || muted) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(0, ac.currentTime + at);
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at); osc.stop(ac.currentTime + at + dur + 0.05);
}

export const sfx = {
  find(combo) { const base = 660 * Math.pow(1.059, Math.min(combo, 12)); tone(base, 0, 0.35); tone(base * 1.5, 0.07, 0.4); tone(base * 2, 0.14, 0.5, "sine", 0.1); },
  miss() { tone(140, 0, 0.22, "triangle", 0.2); tone(98, 0.03, 0.28, "sine", 0.16); },
  hint() { tone(1180, 0, 0.3, "sine", 0.08); tone(1560, 0.09, 0.36, "sine", 0.08); },
  complete() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.55, "triangle", 0.16)); },
  timeout() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.5, "triangle", 0.14)); },
  click() { tone(840, 0, 0.08, "sine", 0.06); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
