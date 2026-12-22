// Tiny synthesized sound effects with WebAudio — no audio files, nothing
// loaded. The context is created on the first user gesture (browser rule),
// so screenshot mode stays silent.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.12, gain = 0.12, delay = 0, slideTo = null } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise({ dur = 0.08, gain = 0.08, delay = 0, freq = 1800 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(880, { type: 'triangle', dur: 0.05, gain: 0.05 }); },
  pickup() { tone(660, { type: 'triangle', dur: 0.09, gain: 0.1 }); tone(990, { type: 'triangle', dur: 0.14, gain: 0.1, delay: 0.07 }); },
  digit() { tone(1175, { type: 'square', dur: 0.05, gain: 0.035 }); },
  dialTurn() { noise({ dur: 0.05, gain: 0.06, freq: 2400 }); tone(320, { type: 'triangle', dur: 0.05, gain: 0.04 }); },
  wrong() { tone(160, { type: 'sawtooth', dur: 0.22, gain: 0.07, slideTo: 110 }); },
  unlock() {
    noise({ dur: 0.07, gain: 0.12, freq: 900 });
    tone(196, { type: 'triangle', dur: 0.18, gain: 0.14 });
    tone(784, { type: 'triangle', dur: 0.22, gain: 0.1, delay: 0.1 });
    tone(1047, { type: 'triangle', dur: 0.3, gain: 0.1, delay: 0.2 });
  },
  creak() { tone(90, { type: 'sawtooth', dur: 0.9, gain: 0.05, slideTo: 55 }); noise({ dur: 0.7, gain: 0.03, freq: 500 }); },
  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.34, gain: 0.12, delay: i * 0.13 }));
    tone(1319, { type: 'triangle', dur: 0.6, gain: 0.12, delay: 0.55 });
  },
};
