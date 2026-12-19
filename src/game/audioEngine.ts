import type { AudioMood } from './types';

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
  D6: 1174.66,
  E6: 1318.51,
};

const MENU_MELODY: Array<string | null> = [
  'E5', null, null, 'G5', 'A5', null, 'G5', null,
  'E5', null, 'C5', null, 'D5', null, null, null,
  'F5', null, null, 'A5', 'G5', null, 'F5', null,
  'E5', null, 'D5', null, 'C5', null, null, null,
  'E5', null, null, 'G5', 'C6', null, 'B5', null,
  'A5', null, 'G5', null, 'E5', null, null, null,
  'F5', null, 'E5', null, 'D5', null, 'G5', null,
  'E5', null, null, null, 'C5', null, null, null,
];

const GAME_MELODY: Array<string | null> = [
  'E5', null, 'G5', 'A5', 'G5', null, 'E5', null,
  'C5', null, 'E5', 'G5', 'E5', null, 'D5', null,
  'F5', null, 'A5', 'G5', 'F5', null, 'C5', null,
  'D5', null, 'E5', 'F5', 'G5', null, null, null,
  'E5', null, 'G5', 'C6', 'B5', null, 'G5', null,
  'A5', null, 'G5', 'E5', 'C5', null, 'D5', null,
  'F5', null, 'E5', 'D5', 'C5', null, 'D5', null,
  'G5', null, 'E5', 'D5', 'C5', null, null, null,
];

const SUMMARY_MELODY: Array<string | null> = [
  'C5', null, 'E5', null, 'G5', null, 'C6', null,
  'B5', null, 'G5', null, 'A5', null, null, null,
  'F5', null, 'A5', null, 'C6', null, 'A5', null,
  'G5', null, 'E5', null, 'D5', null, null, null,
  'E5', null, 'G5', 'A5', 'G5', null, 'C6', null,
  'A5', null, 'F5', null, 'G5', null, null, null,
  'F5', null, 'A5', null, 'G5', null, 'E5', null,
  'C6', null, null, null, 'C5', null, null, null,
];

const ARP_STEPS: Array<string | null> = [
  'C4', null, 'G4', null, 'E4', null, 'G4', null,
  'A3', null, 'E4', null, 'C4', null, 'E4', null,
  'F3', null, 'C4', null, 'A3', null, 'C4', null,
  'G3', null, 'D4', null, 'B3', null, 'D4', null,
  'C4', null, 'G4', null, 'E4', null, 'G4', null,
  'A3', null, 'E4', null, 'C4', null, 'E4', null,
  'D4', null, 'A4', null, 'F4', null, 'A4', null,
  'G3', null, 'D4', null, 'B3', null, 'G4', null,
];

const BASS_PER_BAR = ['C3', 'A3', 'F3', 'G3', 'C3', 'A3', 'D3', 'G3'];

let ctx: AudioContext | null = null;
let musicMasterGain: GainNode | null = null;
let musicDuckGain: GainNode | null = null;
let sfxEnabled = true;
let musicEnabled = true;
let currentMood: AudioMood = 'menu';
let isMicDucking = false;
let duckTimeoutId: number | null = null;

let schedulerId: number | null = null;
let stepIndex = 0;
let nextNoteTime = 0;
let isMusicRunning = false;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    try {
      ctx = new AudioContextClass();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function ensureMusicGraph(ac: AudioContext): { master: GainNode; duck: GainNode } {
  if (!musicMasterGain || !musicDuckGain) {
    const master = ac.createGain();
    const duck = ac.createGain();
    master.gain.setValueAtTime(musicEnabled ? 0.85 : 0.0001, ac.currentTime);
    duck.gain.setValueAtTime(1.0, ac.currentTime);
    master.connect(duck);
    duck.connect(ac.destination);
    musicMasterGain = master;
    musicDuckGain = duck;
  }
  return { master: musicMasterGain, duck: musicDuckGain };
}

export function setAudioPreferences(nextMusic: boolean, nextSfx: boolean) {
  musicEnabled = nextMusic;
  sfxEnabled = nextSfx;
  if (ctx && musicMasterGain) {
    const now = ctx.currentTime;
    musicMasterGain.gain.cancelScheduledValues(now);
    musicMasterGain.gain.setValueAtTime(Math.max(0.0001, musicMasterGain.gain.value), now);
    musicMasterGain.gain.exponentialRampToValueAtTime(
      musicEnabled ? 0.85 : 0.0001,
      now + 0.25
    );
  }
}

export function setMusicMood(mood: AudioMood) {
  currentMood = mood;
}

export function setMicDucking(active: boolean) {
  isMicDucking = active;
  if (!ctx || !musicDuckGain) return;
  const now = ctx.currentTime;
  musicDuckGain.gain.cancelScheduledValues(now);
  musicDuckGain.gain.setValueAtTime(Math.max(0.0001, musicDuckGain.gain.value), now);
  musicDuckGain.gain.exponentialRampToValueAtTime(active ? 0.0001 : 1.0, now + 0.16);
}

function duckTemporarily(durationMs: number, targetLevel = 0.2) {
  if (isMicDucking || !ctx || !musicDuckGain) return;
  const now = ctx.currentTime;
  musicDuckGain.gain.cancelScheduledValues(now);
  musicDuckGain.gain.setValueAtTime(Math.max(0.0001, musicDuckGain.gain.value), now);
  musicDuckGain.gain.exponentialRampToValueAtTime(targetLevel, now + 0.08);
  if (duckTimeoutId !== null) window.clearTimeout(duckTimeoutId);
  duckTimeoutId = window.setTimeout(() => {
    if (isMicDucking || !ctx || !musicDuckGain) return;
    const t = ctx.currentTime;
    musicDuckGain.gain.cancelScheduledValues(t);
    musicDuckGain.gain.setValueAtTime(Math.max(0.0001, musicDuckGain.gain.value), t);
    musicDuckGain.gain.exponentialRampToValueAtTime(1.0, t + 0.45);
  }, durationMs);
}

function scheduleMusicBoxNote(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  volume: number
) {
  const osc1 = ac.createOscillator();
  const gain1 = ac.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, when);
  gain1.gain.setValueAtTime(0.0001, when);
  gain1.gain.exponentialRampToValueAtTime(volume, when + 0.014);
  gain1.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  osc1.connect(gain1);
  gain1.connect(dest);
  osc1.start(when);
  osc1.stop(when + duration + 0.03);

  const osc2 = ac.createOscillator();
  const gain2 = ac.createGain();
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * 2, when);
  gain2.gain.setValueAtTime(0.0001, when);
  gain2.gain.exponentialRampToValueAtTime(volume * 0.14, when + 0.008);
  gain2.gain.exponentialRampToValueAtTime(0.0001, when + duration * 0.42);
  osc2.connect(gain2);
  gain2.connect(dest);
  osc2.start(when);
  osc2.stop(when + duration * 0.46 + 0.02);
}

function scheduleSoftPluck(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  volume: number
) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, when);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(when);
  osc.stop(when + duration + 0.03);
}

function tickScheduler() {
  if (!isMusicRunning || !ctx || !musicMasterGain) return;
  if (ctx.state !== 'running') return;

  const lookahead = 0.35;
  while (nextNoteTime < ctx.currentTime + lookahead) {
    const mood = currentMood;
    const step = stepIndex % 64;
    const melodyArr =
      mood === 'menu' ? MENU_MELODY : mood === 'summary' ? SUMMARY_MELODY : GAME_MELODY;
    const bpm = mood === 'menu' ? 98 : mood === 'summary' ? 116 : 112;
    const eighth = 60 / bpm / 2;

    const melNote = melodyArr[step];
    const arpNote = ARP_STEPS[step];
    const melVol = mood === 'menu' ? 0.062 : mood === 'summary' ? 0.088 : 0.078;
    const arpVol = mood === 'menu' ? 0.028 : 0.038;

    if (melNote && NOTE_FREQ[melNote]) {
      scheduleMusicBoxNote(ctx, musicMasterGain, NOTE_FREQ[melNote], nextNoteTime, 0.58, melVol);
    }
    if (arpNote && NOTE_FREQ[arpNote]) {
      scheduleSoftPluck(ctx, musicMasterGain, NOTE_FREQ[arpNote], nextNoteTime, 0.48, arpVol);
    }
    if (step % 8 === 0) {
      const bassNote = BASS_PER_BAR[Math.floor(step / 8)];
      if (bassNote && NOTE_FREQ[bassNote]) {
        scheduleSoftPluck(
          ctx,
          musicMasterGain,
          NOTE_FREQ[bassNote],
          nextNoteTime,
          0.95,
          mood === 'menu' ? 0.036 : 0.05
        );
      }
    }

    nextNoteTime += eighth;
    stepIndex = (stepIndex + 1) % 64;
  }
}

export function startMusicEngine() {
  const ac = getCtx();
  if (!ac) return;
  ensureMusicGraph(ac);
  if (isMusicRunning) return;
  isMusicRunning = true;
  nextNoteTime = ac.currentTime + 0.06;
  if (schedulerId === null) {
    schedulerId = window.setInterval(tickScheduler, 120);
  }
  tickScheduler();
}

export function pauseMusicEngine() {
  isMusicRunning = false;
  if (schedulerId !== null) {
    window.clearInterval(schedulerId);
    schedulerId = null;
  }
}

export function unlockAudio() {
  const ac = getCtx();
  if (!ac) return;
  ensureMusicGraph(ac);
  if (!isMusicRunning) {
    startMusicEngine();
  }
}

// Helper for soft SFX tones
function tone(
  freq: number,
  offset: number,
  duration: number,
  volume = 0.075,
  type: OscillatorType = 'sine',
  endFreq?: number
) {
  if (!sfxEnabled || isMicDucking) return;
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime + offset;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + duration + 0.025);
}

export function playClick() {
  tone(540, 0, 0.075, 0.055, 'triangle', 480);
}

export function playCatSelect() {
  // Cute cheerful kitten-bell chirp
  tone(640, 0, 0.09, 0.055, 'sine', 820);
  tone(880, 0.06, 0.14, 0.05, 'sine', 960);
}

export function playMicDone() {
  tone(587.33, 0, 0.11, 0.065, 'sine');
  tone(880, 0.08, 0.22, 0.07, 'sine');
}

export function playTurnNext() {
  // Soft paw-pat + gentle chime
  tone(320, 0, 0.06, 0.04, 'triangle', 190);
  tone(659.25, 0.045, 0.12, 0.042, 'sine');
}

export function playPair() {
  tone(523.25, 0, 0.14, 0.07, 'sine');
  tone(659.25, 0.09, 0.24, 0.08, 'sine');
}

export function playTriple() {
  tone(523.25, 0, 0.13, 0.07, 'sine');
  tone(659.25, 0.075, 0.14, 0.075, 'sine');
  tone(783.99, 0.15, 0.28, 0.085, 'sine');
}

export function playJackpot() {
  if (sfxEnabled) duckTemporarily(950, 0.16);
  tone(523.25, 0, 0.14, 0.085, 'triangle');
  tone(659.25, 0.07, 0.14, 0.085, 'triangle');
  tone(783.99, 0.14, 0.16, 0.085, 'triangle');
  tone(1046.5, 0.22, 0.36, 0.095, 'sine');
  tone(1318.5, 0.34, 0.44, 0.075, 'sine');
}

export function playMiss() {
  // Friendly comedic soft boing — never sad or harsh!
  tone(340, 0, 0.14, 0.065, 'sine', 470);
  tone(460, 0.1, 0.18, 0.055, 'sine', 290);
}

export function playPawTick(attemptNumber: number) {
  const freqs = [493.88, 587.33, 698.46, 880];
  const f = freqs[Math.min(Math.max(0, attemptNumber - 1), 3)];
  tone(f, 0, 0.11, 0.07, 'triangle', f * 1.18);
}

export function playChallengeAppear() {
  tone(440, 0, 0.09, 0.055, 'triangle');
  tone(554.37, 0.06, 0.09, 0.055, 'triangle');
  tone(659.25, 0.12, 0.16, 0.065, 'sine');
}

export function playCoin() {
  tone(987.77, 0, 0.1, 0.07, 'sine');
  tone(1318.51, 0.075, 0.26, 0.08, 'sine');
}

export function playSurpriseOpen() {
  // Magical rising pastel glissando
  const notes = [523.25, 587.33, 659.25, 783.99, 987.77, 1046.5];
  notes.forEach((f, i) => {
    tone(f, i * 0.048, 0.18, 0.055, 'sine');
  });
}

export function playLeaderChange() {
  tone(783.99, 0, 0.12, 0.065, 'sine');
  tone(1046.5, 0.08, 0.24, 0.07, 'triangle');
}

export function playVictoryFanfare() {
  if (sfxEnabled) duckTemporarily(1400, 0.15);
  tone(523.25, 0, 0.18, 0.08, 'triangle');
  tone(659.25, 0.12, 0.18, 0.08, 'triangle');
  tone(783.99, 0.24, 0.2, 0.085, 'triangle');
  tone(1046.5, 0.36, 0.52, 0.095, 'sine');
  tone(1318.5, 0.52, 0.62, 0.08, 'sine');
}
