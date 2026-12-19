import type { AudioMood } from './types';

// Warm mid-to-low register notes (C2 - G5; no piercing high music-box octave)
const NOTE_FREQ: Record<string, number> = {
  C2: 65.41,
  D2: 73.42,
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  B2: 123.47,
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
};

interface BarChord {
  bass: string;
  fifth: string;
  voicing: string[];
}

// 16-bar cozy indie board-game / soft lo-fi progression (Maj7 / m7 / add9 / 6add9)
const PROGRESSION_16: BarChord[] = [
  // A-section (bars 1-8): Fmaj7 -> Em7 -> Dm7 -> Cmaj7 -> Fmaj7 -> Em7 -> Am7 -> G6add9
  { bass: 'F2', fifth: 'C3', voicing: ['A3', 'C4', 'E4'] },
  { bass: 'E2', fifth: 'B2', voicing: ['G3', 'B3', 'D4'] },
  { bass: 'D2', fifth: 'A2', voicing: ['F3', 'A3', 'C4'] },
  { bass: 'C2', fifth: 'G2', voicing: ['E3', 'G3', 'B3', 'D4'] },
  { bass: 'F2', fifth: 'C3', voicing: ['A3', 'C4', 'E4', 'G4'] },
  { bass: 'E2', fifth: 'B2', voicing: ['G3', 'B3', 'D4'] },
  { bass: 'A2', fifth: 'E3', voicing: ['G3', 'C4', 'E4'] },
  { bass: 'G2', fifth: 'D3', voicing: ['A3', 'B3', 'E4'] },
  // B-section (bars 9-16): gentle adventurous shift
  { bass: 'D2', fifth: 'A2', voicing: ['F3', 'A3', 'C4', 'E4'] },
  { bass: 'E2', fifth: 'B2', voicing: ['G3', 'B3', 'D4', 'G4'] },
  { bass: 'F2', fifth: 'C3', voicing: ['A3', 'C4', 'E4'] },
  { bass: 'G2', fifth: 'D3', voicing: ['A3', 'B3', 'D4', 'E4'] },
  { bass: 'A2', fifth: 'E3', voicing: ['G3', 'B3', 'C4', 'E4'] },
  { bass: 'E2', fifth: 'B2', voicing: ['G3', 'B3', 'D4'] },
  { bass: 'F2', fifth: 'C3', voicing: ['G3', 'A3', 'C4', 'E4'] },
  { bass: 'C2', fifth: 'G2', voicing: ['E3', 'G3', 'B3', 'D4'] },
];

// 16 bars × 8 eighth-notes = 128 steps per loop (warm mellow pentatonic/maj7 lines in C4-E5)
const GAME_MELODY_128: Array<string | null> = [
  // 1: Fmaj7
  'E4', null, null, 'G4', 'A4', null, 'E4', null,
  // 2: Em7
  null, 'D4', 'G4', null, 'B4', null, 'G4', null,
  // 3: Dm7
  'F4', null, 'A4', null, 'C5', null, 'A4', 'G4',
  // 4: Cmaj7
  'E4', null, null, 'D4', 'E4', null, null, null,
  // 5: Fmaj7
  'A4', null, 'G4', 'E4', null, 'C4', 'E4', null,
  // 6: Em7
  'D4', null, null, 'B3', 'D4', null, 'G4', null,
  // 7: Am7
  'E4', null, 'G4', null, 'A4', 'B4', 'C5', null,
  // 8: G6add9
  'B4', null, 'A4', null, 'G4', null, null, null,
  // 9: Dm9
  'A4', null, null, 'C5', 'E5', null, 'D5', null,
  // 10: Em7
  'B4', null, 'G4', null, 'D5', null, 'B4', null,
  // 11: Fmaj7
  'C5', null, 'A4', 'G4', 'E4', null, 'A4', null,
  // 12: G6add9
  'B4', null, null, 'G4', 'A4', null, 'D5', null,
  // 13: Am9
  'C5', null, 'B4', 'G4', 'E4', null, 'G4', null,
  // 14: Em7
  'D4', null, 'E4', 'G4', 'B4', null, 'G4', null,
  // 15: Fmaj9
  'A4', null, 'G4', null, 'E4', null, 'D4', null,
  // 16: Cmaj9
  'E4', null, null, 'G4', 'D4', null, null, null,
];

// Even calmer, sparser melody for Menu / Home / Wizard screens
const MENU_MELODY_128: Array<string | null> = [
  'E4', null, null, null, 'G4', null, 'A4', null,
  null, null, 'G4', null, 'E4', null, null, null,
  'F4', null, null, null, 'A4', null, 'G4', null,
  'E4', null, null, null, null, null, null, null,
  'A4', null, null, null, 'E4', null, 'G4', null,
  null, null, 'D4', null, 'G4', null, null, null,
  'E4', null, null, 'G4', 'C5', null, null, null,
  'B4', null, null, null, 'G4', null, null, null,
  'A4', null, null, null, 'C5', null, null, 'D5',
  'B4', null, null, null, 'G4', null, null, null,
  'A4', null, 'G4', null, 'E4', null, null, null,
  'B4', null, null, null, 'A4', null, null, null,
  'C5', null, null, 'B4', 'G4', null, null, null,
  'D4', null, null, null, 'G4', null, 'E4', null,
  'A4', null, null, null, 'E4', null, 'G4', null,
  'E4', null, null, null, null, null, null, null,
];

// Warm uplifting variation for Summary / Podium screen
const SUMMARY_MELODY_128: Array<string | null> = [
  'A4', null, 'C5', null, 'E5', null, 'C5', null,
  'B4', null, 'G4', null, 'D5', null, null, null,
  'C5', null, 'A4', 'G4', 'F4', null, 'A4', null,
  'G4', null, 'B4', null, 'D5', null, null, null,
  'C5', null, 'E5', null, 'D5', null, 'C5', null,
  'B4', null, 'G4', null, 'B4', null, null, null,
  'C5', null, 'B4', 'A4', 'E4', null, 'G4', null,
  'B4', null, 'A4', null, 'G4', null, null, null,
  'A4', null, 'C5', 'D5', 'E5', null, 'D5', null,
  'B4', null, 'D5', null, 'E5', null, 'B4', null,
  'C5', null, 'A4', null, 'G4', null, 'A4', null,
  'B4', null, 'A4', null, 'D5', null, null, null,
  'E5', null, 'C5', null, 'B4', null, 'G4', null,
  'D4', null, 'G4', null, 'B4', null, 'G4', null,
  'A4', null, 'C5', null, 'G4', null, 'E4', null,
  'E4', null, 'G4', null, 'B4', null, null, null,
];

let ctx: AudioContext | null = null;
let musicBusFilter: BiquadFilterNode | null = null;
let musicMasterGain: GainNode | null = null;
let musicDuckGain: GainNode | null = null;
let sfxBusFilter: BiquadFilterNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

let sfxEnabled = true;
let musicEnabled = true;
let currentMood: AudioMood = 'menu';
let isMicDucking = false;
let duckTimeoutId: number | null = null;

let schedulerId: number | null = null;
let stepIndex = 0;
let nextNoteTime = 0;
let isMusicRunning = false;
let hasUserUnlocked = false;
let lifecycleBound = false;
let whooshBuffer: AudioBuffer | null = null;
let finalRoundStage: 0 | 1 | 2 | 3 = 0;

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
  if (ctx.state === 'suspended' && typeof document !== 'undefined' && !document.hidden) {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function getWhooshBuffer(ac: AudioContext): AudioBuffer {
  if (whooshBuffer) return whooshBuffer;
  const length = Math.floor(ac.sampleRate * 0.65);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  // Smooth velvety pink-ish noise for a cozy paw swipe whoosh
  let last = 0;
  let last2 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.08 * white) / 1.08;
    last2 = (last2 + 0.16 * last) / 1.16;
    data[i] = last2 * 3.8;
  }
  whooshBuffer = buffer;
  return buffer;
}

function getNoiseBuffer(ac: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const length = Math.floor(ac.sampleRate * 0.22);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  // Softened pink-ish noise so shaker feels like a warm brush
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.12 * white) / 1.12;
    data[i] = last * 2.2;
  }
  noiseBuffer = buffer;
  return buffer;
}

function ensureMusicGraph(ac: AudioContext): {
  bus: BiquadFilterNode;
  master: GainNode;
  duck: GainNode;
} {
  if (!musicBusFilter || !musicMasterGain || !musicDuckGain) {
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1350, ac.currentTime);
    filter.Q.setValueAtTime(0.65, ac.currentTime);

    const master = ac.createGain();
    const duck = ac.createGain();
    // Subtle tabletop level so conversation is never drowned out
    master.gain.setValueAtTime(musicEnabled ? 0.72 : 0.0001, ac.currentTime);
    duck.gain.setValueAtTime(1.0, ac.currentTime);

    filter.connect(master);
    master.connect(duck);
    duck.connect(ac.destination);

    musicBusFilter = filter;
    musicMasterGain = master;
    musicDuckGain = duck;
  }
  return { bus: musicBusFilter, master: musicMasterGain, duck: musicDuckGain };
}

function ensureSfxBus(ac: AudioContext): BiquadFilterNode {
  if (!sfxBusFilter) {
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650, ac.currentTime);
    filter.Q.setValueAtTime(0.6, ac.currentTime);
    filter.connect(ac.destination);
    sfxBusFilter = filter;
  }
  return sfxBusFilter;
}

export function setAudioPreferences(nextMusic: boolean, nextSfx: boolean) {
  musicEnabled = nextMusic;
  sfxEnabled = nextSfx;
  if (ctx && musicMasterGain) {
    const now = ctx.currentTime;
    musicMasterGain.gain.cancelScheduledValues(now);
    musicMasterGain.gain.setValueAtTime(Math.max(0.0001, musicMasterGain.gain.value), now);
    musicMasterGain.gain.exponentialRampToValueAtTime(
      musicEnabled ? 0.72 : 0.0001,
      now + 0.25
    );
  }
}

function getTargetMusicFilterHz(mood: AudioMood, stage: 0 | 1 | 2 | 3): number {
  const base = mood === 'menu' ? 1240 : mood === 'summary' ? 1560 : 1420;
  if (mood !== 'game') return base;
  if (stage === 1) return base + 250; // 3 rounds left: +250 Hz
  if (stage === 2) return base + 550; // 2 rounds left: +550 Hz
  if (stage === 3) return base + 900; // Last round: +900 Hz
  return base;
}

function applyMusicFilter(durationSec = 1.2) {
  if (!ctx || !musicBusFilter) return;
  const now = ctx.currentTime;
  const targetHz = getTargetMusicFilterHz(currentMood, finalRoundStage);
  musicBusFilter.frequency.cancelScheduledValues(now);
  musicBusFilter.frequency.setValueAtTime(musicBusFilter.frequency.value, now);
  musicBusFilter.frequency.linearRampToValueAtTime(targetHz, now + durationSec);
}

export function setMusicMood(mood: AudioMood) {
  currentMood = mood;
  if (mood !== 'game') {
    finalRoundStage = 0;
  }
  applyMusicFilter(mood === 'game' ? 0.9 : 1.1);
}

/**
 * Gently opens the low-pass filter on the existing soft lo-fi loop during the final 3 rounds.
 * Never restarts the loop, changes tempo, or alters gain.
 */
export function setFinalRoundIntensity(stage: 0 | 1 | 2 | 3) {
  if (finalRoundStage === stage) return;
  finalRoundStage = stage;
  applyMusicFilter(1.2);
}

export function setMicDucking(active: boolean) {
  isMicDucking = active;
  if (!ctx || !musicDuckGain) return;
  const now = ctx.currentTime;
  musicDuckGain.gain.cancelScheduledValues(now);
  musicDuckGain.gain.setValueAtTime(Math.max(0.0001, musicDuckGain.gain.value), now);
  musicDuckGain.gain.exponentialRampToValueAtTime(active ? 0.0001 : 1.0, now + 0.16);
}

function duckTemporarily(durationMs: number, targetLevel = 0.25) {
  if (isMicDucking || !ctx || !musicDuckGain) return;
  const now = ctx.currentTime;
  musicDuckGain.gain.cancelScheduledValues(now);
  musicDuckGain.gain.setValueAtTime(Math.max(0.0001, musicDuckGain.gain.value), now);
  musicDuckGain.gain.exponentialRampToValueAtTime(targetLevel, now + 0.09);
  if (duckTimeoutId !== null) window.clearTimeout(duckTimeoutId);
  duckTimeoutId = window.setTimeout(() => {
    if (isMicDucking || !ctx || !musicDuckGain) return;
    const t = ctx.currentTime;
    musicDuckGain.gain.cancelScheduledValues(t);
    musicDuckGain.gain.setValueAtTime(Math.max(0.0001, musicDuckGain.gain.value), t);
    musicDuckGain.gain.exponentialRampToValueAtTime(1.0, t + 0.5);
  }, durationMs);
}

/** Warm felt-piano / soft Rhodes electric-piano key (full midrange, no piercing high harmonics) */
function scheduleFeltKey(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  volume: number,
  attack = 0.024
) {
  // Fundamental sine body
  const osc1 = ac.createOscillator();
  const gain1 = ac.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, when);
  gain1.gain.setValueAtTime(0.0001, when);
  gain1.gain.exponentialRampToValueAtTime(volume, when + attack);
  gain1.gain.exponentialRampToValueAtTime(volume * 0.45, when + Math.min(0.18, duration * 0.35));
  gain1.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  osc1.connect(gain1);
  gain1.connect(dest);
  osc1.start(when);
  osc1.stop(when + duration + 0.04);

  // Subtle warm triangle layer slightly detuned for cozy chorus feel
  const osc2 = ac.createOscillator();
  const gain2 = ac.createGain();
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq, when);
  osc2.detune.setValueAtTime(3.2, when);
  gain2.gain.setValueAtTime(0.0001, when);
  gain2.gain.exponentialRampToValueAtTime(volume * 0.32, when + attack * 1.1);
  gain2.gain.exponentialRampToValueAtTime(0.0001, when + duration * 0.72);
  osc2.connect(gain2);
  gain2.connect(dest);
  osc2.start(when);
  osc2.stop(when + duration * 0.75 + 0.04);
}

/** Warm rounded bass tone (reads well on phone speakers) */
function scheduleWarmBass(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  volume: number
) {
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(420, when);

  const osc = ac.createOscillator();
  const tri = ac.createOscillator();
  const gain = ac.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, when);

  // Slight octave-up triangle keeps bass audible on tiny mobile speakers
  tri.type = 'triangle';
  tri.frequency.setValueAtTime(freq * 2, when);

  const triGain = ac.createGain();
  triGain.gain.setValueAtTime(0.18, when);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.028);
  gain.gain.exponentialRampToValueAtTime(volume * 0.6, when + duration * 0.4);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

  osc.connect(gain);
  tri.connect(triGain);
  triGain.connect(gain);
  gain.connect(lp);
  lp.connect(dest);

  osc.start(when);
  tri.start(when);
  osc.stop(when + duration + 0.05);
  tri.stop(when + duration + 0.05);
}

/** Very soft breathy lo-fi brush / shaker texture */
function scheduleBrushShaker(
  ac: AudioContext,
  dest: AudioNode,
  when: number,
  volume: number,
  accent = false
) {
  const src = ac.createBufferSource();
  src.buffer = getNoiseBuffer(ac);

  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(accent ? 2550 : 2100, when);
  bp.Q.setValueAtTime(1.5, when);

  const gain = ac.createGain();
  const dur = accent ? 0.11 : 0.065;
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);

  src.connect(bp);
  bp.connect(gain);
  gain.connect(dest);

  src.start(when);
  src.stop(when + dur + 0.02);
}

function tickScheduler() {
  if (!isMusicRunning || !ctx) return;
  if (ctx.state !== 'running') return;

  const { bus } = ensureMusicGraph(ctx);
  const lookahead = 0.36;

  while (nextNoteTime < ctx.currentTime + lookahead) {
    const mood = currentMood;
    const step = stepIndex % 128;
    const bar = Math.floor(step / 8);
    const beatInBar = step % 8; // 0..7 eighth-note slots per bar
    const chord = PROGRESSION_16[bar];

    const bpm = mood === 'menu' ? 90 : mood === 'summary' ? 96 : 94;
    const eighth = 60 / bpm / 2;
    // Gentle soft lo-fi swing offset on odd eighth notes
    const swingOffset = beatInBar % 2 === 1 ? eighth * 0.08 : 0;
    const t = nextNoteTime + swingOffset;

    const melodyArr =
      mood === 'menu'
        ? MENU_MELODY_128
        : mood === 'summary'
        ? SUMMARY_MELODY_128
        : GAME_MELODY_128;

    // 1. Warm rolled felt-piano chord pad on beat 1 (and soft touch on beat 3.5 in game/summary)
    if (beatInBar === 0) {
      const chordVol = mood === 'menu' ? 0.028 : mood === 'summary' ? 0.036 : 0.032;
      chord.voicing.forEach((n, idx) => {
        if (NOTE_FREQ[n]) {
          scheduleFeltKey(ctx!, bus, NOTE_FREQ[n], t + idx * 0.026, eighth * 6.8, chordVol, 0.036);
        }
      });
    } else if (beatInBar === 5 && mood !== 'menu') {
      // Gentle cozy comping echo on "and" of beat 3
      const compVol = 0.017;
      chord.voicing.slice(0, 2).forEach((n, idx) => {
        if (NOTE_FREQ[n]) {
          scheduleFeltKey(ctx!, bus, NOTE_FREQ[n], t + idx * 0.018, eighth * 2.6, compVol, 0.028);
        }
      });
    }

    // 2. Mellow melody in cozy mid-register (C4-E5)
    const melNote = melodyArr[step];
    if (melNote && NOTE_FREQ[melNote]) {
      const melVol = mood === 'menu' ? 0.044 : mood === 'summary' ? 0.056 : 0.05;
      scheduleFeltKey(ctx!, bus, NOTE_FREQ[melNote], t, eighth * 2.5, melVol, 0.022);
    }

    // 3. Soft warm bass pulse (beat 1 & gentle beat 3 / occasional fifth pickup)
    const bassVol = mood === 'menu' ? 0.052 : 0.068;
    if (beatInBar === 0 && NOTE_FREQ[chord.bass]) {
      scheduleWarmBass(ctx!, bus, NOTE_FREQ[chord.bass], nextNoteTime, eighth * 3.8, bassVol);
    } else if (beatInBar === 4 && NOTE_FREQ[chord.fifth]) {
      scheduleWarmBass(ctx!, bus, NOTE_FREQ[chord.fifth], nextNoteTime, eighth * 2.6, bassVol * 0.72);
    } else if (beatInBar === 7 && bar % 2 === 1 && mood === 'game' && NOTE_FREQ[chord.fifth]) {
      scheduleWarmBass(ctx!, bus, NOTE_FREQ[chord.fifth], t, eighth * 0.9, bassVol * 0.42);
    }

    // 4. Very soft breathy brush/shaker groove
    if (beatInBar === 2 || beatInBar === 6) {
      // Soft backbeat brush
      scheduleBrushShaker(ctx!, bus, nextNoteTime, mood === 'menu' ? 0.012 : 0.018, true);
    } else if (beatInBar === 4 || beatInBar === 0) {
      scheduleBrushShaker(ctx!, bus, nextNoteTime, mood === 'menu' ? 0.006 : 0.009, false);
    } else if (beatInBar % 2 === 1 && mood !== 'menu') {
      scheduleBrushShaker(ctx!, bus, t, 0.007, false);
    }

    nextNoteTime += eighth;
    stepIndex = (stepIndex + 1) % 128;
  }
}

function suspendAudioForBackground() {
  pauseMusicEngine();
  if (duckTimeoutId !== null) {
    window.clearTimeout(duckTimeoutId);
    duckTimeoutId = null;
  }
  if (!ctx) return;
  try {
    if (musicMasterGain) {
      const now = ctx.currentTime;
      musicMasterGain.gain.cancelScheduledValues(now);
      musicMasterGain.gain.setValueAtTime(0.0001, now);
    }
    if (ctx.state === 'running') {
      ctx.suspend().catch(() => {});
    }
  } catch {
    // Ignore suspend errors silently
  }
}

function resumeAudioForForeground() {
  if (!hasUserUnlocked) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  const { master, duck } = ensureMusicGraph(ac);

  const doFadeAndStart = () => {
    if (typeof document !== 'undefined' && document.hidden) return;
    const now = ac.currentTime;
    // Prevent overlapping or bursting queued notes
    nextNoteTime = now + 0.1;

    duck.gain.cancelScheduledValues(now);
    duck.gain.setValueAtTime(isMicDucking ? 0.0001 : 1.0, now);

    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(0.0001, now);
    if (musicEnabled) {
      master.gain.exponentialRampToValueAtTime(0.72, now + 0.26);
    }

    if (!isMusicRunning) {
      isMusicRunning = true;
      if (schedulerId === null) {
        schedulerId = window.setInterval(tickScheduler, 120);
      }
      tickScheduler();
    }
  };

  if (ac.state === 'suspended') {
    ac.resume().then(doFadeAndStart).catch(() => {});
  } else {
    doFadeAndStart();
  }
}

function bindAudioLifecycle() {
  if (lifecycleBound || typeof window === 'undefined' || typeof document === 'undefined') return;
  lifecycleBound = true;

  const onVisibilityChange = () => {
    if (document.hidden || document.visibilityState === 'hidden') {
      suspendAudioForBackground();
    } else {
      resumeAudioForForeground();
    }
  };

  const onPageHide = () => {
    suspendAudioForBackground();
  };

  const onPageShow = () => {
    if (!document.hidden) {
      resumeAudioForForeground();
    }
  };

  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', onPageHide);
  window.addEventListener('pageshow', onPageShow);
}

// Immediately bind lifecycle listeners in browser environments
bindAudioLifecycle();

export function startMusicEngine() {
  bindAudioLifecycle();
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  ensureMusicGraph(ac);
  if (isMusicRunning) return;
  isMusicRunning = true;
  nextNoteTime = ac.currentTime + 0.08;
  if (schedulerId === null) {
    schedulerId = window.setInterval(tickScheduler, 120);
  }
  tickScheduler();
}

/**
 * Unlocks AudioContext and starts soft lo-fi music with a gentle 300ms fade-in.
 * Must be called directly inside the user gesture handler ("Zaczynamy!").
 */
export function startMusicFromGesture() {
  bindAudioLifecycle();
  hasUserUnlocked = true;
  const ac = getCtx();
  if (!ac) return;
  const { master, duck } = ensureMusicGraph(ac);

  if (ac.state === 'suspended') {
    ac.resume().catch(() => {});
  }

  const now = ac.currentTime;
  nextNoteTime = now + 0.08;

  duck.gain.cancelScheduledValues(now);
  duck.gain.setValueAtTime(isMicDucking ? 0.0001 : 1.0, now);

  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(0.0001, now);
  if (musicEnabled) {
    master.gain.exponentialRampToValueAtTime(0.72, now + 0.3);
  }

  if (!isMusicRunning) {
    isMusicRunning = true;
    if (schedulerId === null) {
      schedulerId = window.setInterval(tickScheduler, 120);
    }
    tickScheduler();
  }
}

export function pauseMusicEngine() {
  isMusicRunning = false;
  if (schedulerId !== null) {
    window.clearInterval(schedulerId);
    schedulerId = null;
  }
}

export function unlockAudio() {
  bindAudioLifecycle();
  hasUserUnlocked = true;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  ensureMusicGraph(ac);
  if (!isMusicRunning) {
    startMusicEngine();
  }
}

// Warm wooden-tabletop SFX helper routed through low-pass bus (no shrill beeps)
function warmTone(
  freq: number,
  offset: number,
  duration: number,
  volume = 0.07,
  type: OscillatorType = 'sine',
  endFreq?: number,
  attack = 0.016
) {
  if (!sfxEnabled || isMicDucking) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime + offset;

  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

/** Soft wooden pawn/marimba strike (fundamental sine + muted body triangle) */
function woodNote(freq: number, offset: number, duration: number, volume = 0.07) {
  warmTone(freq, offset, duration, volume, 'sine', undefined, 0.012);
  warmTone(freq, offset, duration * 0.55, volume * 0.35, 'triangle', undefined, 0.008);
}

export function playClick() {
  // Subtle wooden board-game token click
  warmTone(290, 0, 0.065, 0.055, 'triangle', 195, 0.006);
  warmTone(435, 0.004, 0.04, 0.025, 'sine', 340, 0.005);
}

export function playCatSelect() {
  // Warm marimba double-pluck
  woodNote(392.0, 0, 0.14, 0.065);
  woodNote(493.88, 0.065, 0.2, 0.07);
}

export function playMicDone() {
  woodNote(349.23, 0, 0.15, 0.065);
  woodNote(523.25, 0.085, 0.26, 0.072);
}

export function playTurnNext() {
  // Soft tabletop tap + mellow wooden chime
  warmTone(220, 0, 0.07, 0.042, 'triangle', 150, 0.006);
  woodNote(392.0, 0.05, 0.16, 0.048);
}

export function playPair() {
  // Cozy Maj7 dyad
  woodNote(329.63, 0, 0.18, 0.072);
  woodNote(440.0, 0.085, 0.28, 0.078);
}

export function playTriple() {
  // Warm Maj9 three-note bloom
  woodNote(329.63, 0, 0.17, 0.072);
  woodNote(440.0, 0.075, 0.18, 0.076);
  woodNote(493.88, 0.15, 0.34, 0.082);
}

export function playJackpot() {
  if (sfxEnabled) duckTemporarily(1050, 0.22);
  woodNote(261.63, 0, 0.2, 0.082);
  woodNote(329.63, 0.07, 0.2, 0.08);
  woodNote(392.0, 0.14, 0.22, 0.084);
  woodNote(493.88, 0.21, 0.38, 0.09);
  woodNote(587.33, 0.29, 0.52, 0.082);
}

export function playMiss() {
  // Soft warm wood-block dip (never sad or harsh)
  warmTone(246.94, 0, 0.13, 0.058, 'sine', 293.66, 0.01);
  warmTone(277.18, 0.1, 0.2, 0.052, 'triangle', 205, 0.012);
}

export function playPawTick(attemptNumber: number) {
  const freqs = [329.63, 392.0, 440.0, 493.88];
  const f = freqs[Math.min(Math.max(0, attemptNumber - 1), 3)];
  woodNote(f, 0, 0.13, 0.072);
}

export function playChallengeAppear() {
  // Mellow wooden card-flip chord
  woodNote(293.66, 0, 0.16, 0.058);
  woodNote(349.23, 0.06, 0.16, 0.058);
  woodNote(440.0, 0.12, 0.28, 0.065);
}

export function playCoin() {
  // Warm marimba-bell pickup
  woodNote(493.88, 0, 0.14, 0.068);
  woodNote(659.25, 0.075, 0.32, 0.076);
}

export function playSurpriseOpen() {
  // Warm meadow harp-marimba roll
  const notes = [293.66, 349.23, 440.0, 523.25, 587.33, 659.25];
  notes.forEach((f, i) => {
    woodNote(f, i * 0.055, 0.24, 0.052);
  });
}

export function playLeaderChange() {
  // Warm wooden-bell accent when claiming the solo #1 crown
  woodNote(392.0, 0, 0.16, 0.068);
  woodNote(493.88, 0.07, 0.18, 0.072);
  woodNote(587.33, 0.14, 0.26, 0.076);
  woodNote(783.99, 0.22, 0.42, 0.058);
}

export function playVictoryFanfare() {
  if (sfxEnabled) duckTemporarily(1500, 0.2);
  woodNote(261.63, 0, 0.22, 0.078);
  woodNote(329.63, 0.1, 0.22, 0.078);
  woodNote(392.0, 0.2, 0.24, 0.082);
  woodNote(493.88, 0.3, 0.42, 0.088);
  woodNote(587.33, 0.42, 0.56, 0.082);
  woodNote(659.25, 0.54, 0.68, 0.074);
}

/** Soft warm "szuu / whoosh" synced with the cat paw splash transition */
export function playPawWhoosh() {
  if (!sfxEnabled || isMicDucking) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime;

  const src = ac.createBufferSource();
  src.buffer = getWhooshBuffer(ac);

  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.setValueAtTime(1.15, now);
  bp.frequency.setValueAtTime(360, now);
  bp.frequency.exponentialRampToValueAtTime(1320, now + 0.2);
  bp.frequency.exponentialRampToValueAtTime(480, now + 0.54);

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.16, now + 0.16);
  gain.gain.exponentialRampToValueAtTime(0.09, now + 0.34);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

  src.connect(bp);
  bp.connect(gain);
  gain.connect(dest);

  src.start(now);
  src.stop(now + 0.62);

  // Subtle cozy marimba sparkle right at the peak of the paw swipe
  woodNote(493.88, 0.14, 0.2, 0.032);
  woodNote(659.25, 0.22, 0.26, 0.026);
}

/** Warm ascending wooden bell chime when entering each of the 3 final rounds */
export function playFinalRoundChime(stage: 1 | 2 | 3) {
  if (!sfxEnabled || isMicDucking) return;
  if (stage === 1) {
    // 3 rounds left: gentle warm triad
    woodNote(329.63, 0, 0.24, 0.056);
    woodNote(392.0, 0.09, 0.28, 0.058);
    woodNote(493.88, 0.18, 0.36, 0.062);
  } else if (stage === 2) {
    // 2 rounds left: +1 semitone lift
    woodNote(349.23, 0, 0.24, 0.06);
    woodNote(440.0, 0.09, 0.28, 0.062);
    woodNote(523.25, 0.18, 0.38, 0.066);
  } else {
    // Last round: bright golden lift (+2 semitones above stage 2)
    woodNote(392.0, 0, 0.24, 0.064);
    woodNote(493.88, 0.085, 0.28, 0.066);
    woodNote(587.33, 0.17, 0.42, 0.07);
  }
}


