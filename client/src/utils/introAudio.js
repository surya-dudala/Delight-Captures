/**
 * Synthesized Web Audio API studio camera sound effects.
 * Zero external audio files required; only plays after explicit user opt-in.
 */

let audioCtx = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  return audioCtx;
}

export async function unlockIntroAudio() {
  const ctx = getContext();
  if (!ctx) return false;
  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (ctx.state === 'running') {
      // Short silent tick ensures iOS/Safari WebKit unlocks the audio graph cleanly
      const buf = ctx.createBuffer(1, 1, ctx.sampleRate);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function createNoiseBuffer(ctx, durationSec) {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/**
 * Subtle mechanical micro-ticks as the focus ring rotates.
 */
export function playFocusTickSound() {
  const ctx = getContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;

  for (let i = 0; i < 4; i += 1) {
    const start = now + i * 0.14;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1100 + i * 110, start);
    osc.frequency.exponentialRampToValueAtTime(380, start + 0.035);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.14, start + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.045);
  }
}

/**
 * Delicate 35mm film advance sprocket ticks while unrolling.
 */
export function playFilmUnrollSound() {
  const ctx = getContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;

  for (let i = 0; i < 7; i += 1) {
    const start = now + i * 0.095;
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 0.04);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, start);
    filter.Q.setValueAtTime(3.2, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.16, start + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.035);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(start);
    noise.stop(start + 0.04);
  }
}

/**
 * Realistic crisp DSLR mirror slap + mechanical shutter click.
 */
export function playShutterClickSound() {
  const ctx = getContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;

  // 1. Low mechanical mirror thump
  const thumpOsc = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  thumpOsc.type = 'sine';
  thumpOsc.frequency.setValueAtTime(210, now);
  thumpOsc.frequency.exponentialRampToValueAtTime(55, now + 0.07);
  thumpGain.gain.setValueAtTime(0.24, now);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
  thumpOsc.connect(thumpGain);
  thumpGain.connect(ctx.destination);
  thumpOsc.start(now);
  thumpOsc.stop(now + 0.085);

  // 2. First curtain crisp snap
  const snap1 = ctx.createBufferSource();
  snap1.buffer = createNoiseBuffer(ctx, 0.055);
  const hp1 = ctx.createBiquadFilter();
  hp1.type = 'bandpass';
  hp1.frequency.setValueAtTime(3600, now);
  hp1.Q.setValueAtTime(1.2, now);
  const gain1 = ctx.createGain();
  gain1.gain.setValueAtTime(0.26, now);
  gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
  snap1.connect(hp1);
  hp1.connect(gain1);
  gain1.connect(ctx.destination);
  snap1.start(now);
  snap1.stop(now + 0.055);

  // 3. Second curtain return click (~65ms later)
  const t2 = now + 0.065;
  const snap2 = ctx.createBufferSource();
  snap2.buffer = createNoiseBuffer(ctx, 0.05);
  const hp2 = ctx.createBiquadFilter();
  hp2.type = 'highpass';
  hp2.frequency.setValueAtTime(2200, t2);
  const gain2 = ctx.createGain();
  gain2.gain.setValueAtTime(0.18, t2);
  gain2.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.045);
  snap2.connect(hp2);
  hp2.connect(gain2);
  gain2.connect(ctx.destination);
  snap2.start(t2);
  snap2.stop(t2 + 0.05);
}
