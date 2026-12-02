// sound.js — tiny WebAudio beeps, no files, no network. Sound is garnish:
// every call is guarded, so a browser without audio never breaks the game.

let ctx = null;

function audio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function beep(freq, ms, when = 0, type = 'sine', gain = 0.05) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + ms / 1000);
    osc.connect(g).connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + ms / 1000);
  } catch {
    // Silence is fine; the game never depends on sound.
  }
}

export const sound = {
  place() {
    beep(520, 60, 0, 'triangle', 0.04);
  },
  remove() {
    beep(300, 60, 0, 'triangle', 0.03);
  },
  wrong() {
    beep(180, 140, 0, 'sawtooth', 0.03);
    beep(140, 160, 0.09, 'sawtooth', 0.03);
  },
  partial() {
    beep(440, 90, 0, 'sine', 0.04);
  },
  solved() {
    beep(523, 110, 0, 'sine', 0.05);
    beep(659, 110, 0.1, 'sine', 0.05);
    beep(784, 180, 0.2, 'sine', 0.05);
  },
  timeout() {
    beep(220, 220, 0, 'sine', 0.04);
  },
  click() {
    beep(660, 40, 0, 'triangle', 0.03);
  },
};
