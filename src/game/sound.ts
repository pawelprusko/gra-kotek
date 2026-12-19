let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

export function unlockAudio() {
  getCtx();
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume = 0.08,
  type: OscillatorType = 'sine',
  destination?: AudioNode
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
  gain.connect(destination ?? ctx.destination);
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

// Gentle pastel music-box / kalimba background loop (8 bars, 112 BPM, C major)
const NOTE_FREQ: Record<string, number> = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
};

// 8-bar charming bouncy melody in eighth-note steps (8 steps per bar = 64 steps)
const MELODY_STEPS: Array<string | null> = [
  // Bar 1 (C)
  'E5', null, 'G5', 'A5', 'G5', null, 'E5', null,
  // Bar 2 (Am)
  'C5', null, 'E5', 'G5', 'E5', null, 'D5', null,
  // Bar 3 (F)
  'F5', null, 'A5', 'G5', 'F5', null, 'C5', null,
  // Bar 4 (G)
  'D5', null, 'E5', 'F5', 'G5', null, null, null,
  // Bar 5 (C)
  'E5', null, 'G5', 'C6', 'B5', null, 'G5', null,
  // Bar 6 (Am)
  'A5', null, 'G5', 'E5', 'C5', null, 'D5', null,
  // Bar 7 (Dm7)
  'F5', null, 'E5', 'D5', 'C5', null, 'D5', null,
  // Bar 8 (G -> resolve)
  'G5', null, 'E5', 'D5', 'C5', null, null, null,
];

// Soft kalimba arpeggio accompaniment (1 note every eighth-note, 64 steps)
const ARP_STEPS: Array<string | null> = [
  // Bar 1 (C)
  'C4', null, 'G4', null, 'E4', null, 'G4', null,
  // Bar 2 (Am)
  'A3', null, 'E4', null, 'C4', null, 'E4', null,
  // Bar 3 (F)
  'F3', null, 'C4', null, 'A3', null, 'C4', null,
  // Bar 4 (G)
  'G3', null, 'D4', null, 'B3', null, 'D4', null,
  // Bar 5 (C)
  'C4', null, 'G4', null, 'E4', null, 'G4', null,
  // Bar 6 (Am)
  'A3', null, 'E4', null, 'C4', null, 'E4', null,
  // Bar 7 (Dm7)
  'D4', null, 'A4', null, 'F4', null, 'A4', null,
  // Bar 8 (G)
  'G3', null, 'D4', null, 'B3', null, 'G4', null,
];

const BASS_PER_BAR: string[] = ['C3', 'A3', 'F3', 'G3', 'C3', 'A3', 'D3', 'G3'];

const EIGHTH_DURATION = 60 / 112 / 2; // ~0.2678s per eighth-note step

let musicIntervalId: number | null = null;
let musicGainNode: GainNode | null = null;
let musicStepIndex = 0;
let nextNoteTime = 0;
let isMusicRunning = false;

function scheduleMusicBoxNote(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  volume: number
) {
  // Fundamental warm sine
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, when);

  gain1.gain.setValueAtTime(0.0001, when);
  gain1.gain.exponentialRampToValueAtTime(volume, when + 0.012);
  gain1.gain.exponentialRampToValueAtTime(0.0001, when + duration);

  osc1.connect(gain1);
  gain1.connect(dest);
  osc1.start(when);
  osc1.stop(when + duration + 0.03);

  // Subtle music-box bell overtone (2x frequency, very quiet)
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * 2, when);

  gain2.gain.setValueAtTime(0.0001, when);
  gain2.gain.exponentialRampToValueAtTime(volume * 0.14, when + 0.008);
  gain2.gain.exponentialRampToValueAtTime(0.0001, when + duration * 0.45);

  osc2.connect(gain2);
  gain2.connect(dest);
  osc2.start(when);
  osc2.stop(when + duration * 0.5 + 0.02);
}

function scheduleSoftPluck(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  volume: number
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, when);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.016);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(when);
  osc.stop(when + duration + 0.03);
}

function schedulerTick() {
  if (!isMusicRunning || !audioCtx || !musicGainNode) return;
  if (audioCtx.state !== 'running') return;

  const lookahead = 0.35;
  while (nextNoteTime < audioCtx.currentTime + lookahead) {
    const step = musicStepIndex % MELODY_STEPS.length;
    const melNote = MELODY_STEPS[step];
    const arpNote = ARP_STEPS[step];

    if (melNote && NOTE_FREQ[melNote]) {
      scheduleMusicBoxNote(audioCtx, musicGainNode, NOTE_FREQ[melNote], nextNoteTime, 0.58, 0.09);
    }
    if (arpNote && NOTE_FREQ[arpNote]) {
      scheduleSoftPluck(audioCtx, musicGainNode, NOTE_FREQ[arpNote], nextNoteTime, 0.48, 0.042);
    }
    if (step % 8 === 0) {
      const bar = Math.floor(step / 8);
      const bassNote = BASS_PER_BAR[bar];
      if (bassNote && NOTE_FREQ[bassNote]) {
        scheduleSoftPluck(audioCtx, musicGainNode, NOTE_FREQ[bassNote], nextNoteTime, 0.95, 0.055);
      }
    }

    nextNoteTime += EIGHTH_DURATION;
    musicStepIndex = (musicStepIndex + 1) % MELODY_STEPS.length;
  }
}

export function startBackgroundMusic() {
  if (isMusicRunning) {
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return;
  }

  const ctx = getCtx();
  if (!ctx) return;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.75, ctx.currentTime + 0.38);
  gain.connect(ctx.destination);

  musicGainNode = gain;
  musicStepIndex = 0;
  nextNoteTime = ctx.currentTime + 0.08;
  isMusicRunning = true;

  musicIntervalId = window.setInterval(schedulerTick, 120);
  schedulerTick();
}

export function stopBackgroundMusic() {
  if (!isMusicRunning && musicIntervalId === null) return;
  isMusicRunning = false;

  if (musicIntervalId !== null) {
    window.clearInterval(musicIntervalId);
    musicIntervalId = null;
  }

  if (musicGainNode && audioCtx) {
    const oldGain = musicGainNode;
    musicGainNode = null;
    try {
      const now = audioCtx.currentTime;
      oldGain.gain.cancelScheduledValues(now);
      oldGain.gain.setValueAtTime(Math.max(0.0001, oldGain.gain.value), now);
      oldGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      window.setTimeout(() => {
        try {
          oldGain.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      }, 280);
    } catch {
      // Ignore audio shutdown issues
    }
  }
}
