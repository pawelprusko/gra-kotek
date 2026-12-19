let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    try {
      audioCtx = new AudioContextClass();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume = 0.08,
  type: OscillatorType = 'sine'
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTapSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.08, 0.055, 'triangle');
}

export function playSelectSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 587.33, 0, 0.09, 0.06, 'sine');
  playTone(ctx, 783.99, 0.055, 0.12, 0.05, 'sine');
}

export function playMissSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 392, 0, 0.11, 0.055, 'sine');
  playTone(ctx, 329.63, 0.085, 0.16, 0.045, 'sine');
}

export function playScoreSound(enabled: boolean, multiplier: number) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  if (multiplier >= 4) {
    playTone(ctx, 523.25, 0, 0.14, 0.075, 'sine');
    playTone(ctx, 659.25, 0.07, 0.14, 0.075, 'sine');
    playTone(ctx, 783.99, 0.14, 0.16, 0.075, 'sine');
    playTone(ctx, 1046.5, 0.22, 0.34, 0.085, 'sine');
  } else if (multiplier === 3) {
    playTone(ctx, 523.25, 0, 0.13, 0.07, 'sine');
    playTone(ctx, 659.25, 0.07, 0.14, 0.07, 'sine');
    playTone(ctx, 783.99, 0.14, 0.28, 0.08, 'sine');
  } else {
    playTone(ctx, 523.25, 0, 0.12, 0.065, 'sine');
    playTone(ctx, 659.25, 0.08, 0.22, 0.075, 'sine');
  }
}

export function playVictorySound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.16, 0.07, 'sine');
  playTone(ctx, 659.25, 0.1, 0.16, 0.07, 'sine');
  playTone(ctx, 783.99, 0.2, 0.18, 0.075, 'sine');
  playTone(ctx, 1046.5, 0.32, 0.45, 0.085, 'triangle');
}
