// audio.js — all sound is synthesised with WebAudio: no audio files.
// A kick thump, a referee whistle, a crowd cheer and a soft UI click.

export function createAudio() {
  const audio = {
    ctx: null,
    muted: false,
    enabled: false,
  };
  return audio;
}

function ensureCtx(audio) {
  if (audio.ctx) return audio.ctx;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audio.ctx = new Ctx();
    audio.enabled = true;
  } catch {
    audio.enabled = false;
  }
  return audio.ctx;
}

// Unlock the audio context on the first user gesture; browsers block sound
// before one.
export function unlockAudio(audio) {
  const ctx = ensureCtx(audio);
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  return audio.muted;
}

export function playKick(audio) {
  const ctx = ensureCtx(audio);
  if (!ctx || audio.muted || !audio.enabled) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(140, t);
  osc.frequency.exponentialRampToValueAtTime(48, t + 0.12);
  gain.gain.setValueAtTime(0.5, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.15);
}

export function playWhistle(audio, long = false) {
  const ctx = ensureCtx(audio);
  if (!ctx || audio.muted || !audio.enabled) return;
  const t = ctx.currentTime;
  const bursts = long ? [0, 0.28, 0.56] : [0];
  for (const offset of bursts) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(2350, t + offset);
    osc.frequency.setValueAtTime(2450, t + offset + 0.1);
    gain.gain.setValueAtTime(0.0001, t + offset);
    gain.gain.exponentialRampToValueAtTime(0.12, t + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.22);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t + offset);
    osc.stop(t + offset + 0.25);
  }
}

// A cheer is shaped noise: many short random bursts through a bandpass.
export function playCheer(audio) {
  const ctx = ensureCtx(audio);
  if (!ctx || audio.muted || !audio.enabled) return;
  const t = ctx.currentTime;
  const dur = 1.6;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const env = Math.min(1, i / (ctx.sampleRate * 0.15)) * (1 - i / data.length);
    data[i] = (Math.random() * 2 - 1) * env * 0.5;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 900;
  filter.Q.value = 0.6;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.55, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t);
}

export function playClick(audio) {
  const ctx = ensureCtx(audio);
  if (!ctx || audio.muted || !audio.enabled) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = 660;
  gain.gain.setValueAtTime(0.18, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.08);
}
