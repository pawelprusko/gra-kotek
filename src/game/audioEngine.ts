import type { AudioMood } from './types';

export type ModalMusicMode =
  | 'none'
  | 'challenge'
  | 'bonus'
  | 'special_positive'
  | 'special_negative'
  | 'two_pairs'
  | 'final_mission'
  | 'victory'
  | 'hold';

// Warm mid-to-low register notes (C2 - G5; no piercing high music-box octave)
const NOTE_FREQ: Record<string, number> = {
  C2: 65.41,
  D2: 73.42,
  Eb2: 77.78,
  E2: 82.41,
  F2: 87.31,
  'F#2': 92.5,
  G2: 98.0,
  'G#2': 103.83,
  A2: 110.0,
  'A#2': 116.54,
  B2: 123.47,
  C3: 130.81,
  'C#3': 138.59,
  D3: 146.83,
  'D#3': 155.56,
  E3: 164.81,
  F3: 174.61,
  'F#3': 185.0,
  G3: 196.0,
  'G#3': 207.65,
  A3: 220.0,
  'A#3': 233.08,
  B3: 246.94,
  C4: 261.63,
  'C#4': 277.18,
  D4: 293.66,
  'D#4': 311.13,
  E4: 329.63,
  F4: 349.23,
  'F#4': 369.99,
  G4: 392.0,
  'G#4': 415.3,
  A4: 440.0,
  'A#4': 466.16,
  B4: 493.88,
  C5: 523.25,
  'C#5': 554.37,
  D5: 587.33,
  'D#5': 622.25,
  E5: 659.25,
  F5: 698.46,
  'F#5': 739.99,
  G5: 783.99,
  'G#5': 830.61,
  A5: 880.0,
  'A#5': 932.33,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
};

function transposeHz(note: string, semitones: number): number {
  const base = NOTE_FREQ[note];
  if (!base) return 0;
  if (semitones === 0) return base;
  return base * Math.pow(2, semitones / 12);
}

interface BarChord {
  bass: string;
  fifth: string;
  voicing: string[];
}

// Bright, sunny, playful "curious cat walk" progression (Gmaj7 / Em7 / Cmaj7 / D9 / Bm7 / Am7)
const PROGRESSION_16: BarChord[] = [
  // A-section: cheerful bouncy loop
  { bass: 'G2', fifth: 'D3', voicing: ['B3', 'D4', 'F#4'] },     // Gmaj7
  { bass: 'E2', fifth: 'B2', voicing: ['G3', 'B3', 'D4', 'F#4'] }, // Em9
  { bass: 'C3', fifth: 'G2', voicing: ['E3', 'G3', 'B3', 'D4'] }, // Cmaj9
  { bass: 'D3', fifth: 'A2', voicing: ['F#3', 'A3', 'C4', 'E4'] }, // D9
  { bass: 'G2', fifth: 'D3', voicing: ['B3', 'D4', 'F#4'] },     // Gmaj7
  { bass: 'E2', fifth: 'B2', voicing: ['G3', 'B3', 'D4'] },      // Em7
  { bass: 'A2', fifth: 'E3', voicing: ['G3', 'C4', 'E4'] },      // Am7
  { bass: 'D3', fifth: 'A2', voicing: ['F#3', 'B3', 'E4'] },     // D6add9
  // B-section: uplifting sunny lift
  { bass: 'C3', fifth: 'G2', voicing: ['E3', 'G3', 'B3', 'E4'] }, // Cmaj7
  { bass: 'D3', fifth: 'A2', voicing: ['F#3', 'A3', 'B3', 'E4'] }, // D6add9
  { bass: 'B2', fifth: 'F#2', voicing: ['D3', 'F#3', 'A3', 'D4'] }, // Bm7
  { bass: 'E2', fifth: 'B2', voicing: ['G3', 'B3', 'D4', 'F#4'] }, // Em9
  { bass: 'A2', fifth: 'E3', voicing: ['G3', 'C4', 'E4'] },      // Am7
  { bass: 'B2', fifth: 'F#2', voicing: ['A3', 'D4', 'F#4'] },    // Bm7
  { bass: 'C3', fifth: 'G2', voicing: ['E3', 'G3', 'B3', 'D4'] }, // Cmaj9
  { bass: 'D3', fifth: 'A2', voicing: ['F#3', 'A3', 'C4', 'E4'] }, // D9
];

// Playful mid-register pizzicato / marimba cat-walk melody (16 bars × 8 eighth-notes = 128 steps)
const GAME_MELODY_128: Array<string | null> = [
  // 1: Gmaj7
  'B4', null, 'D5', null, 'F#4', 'G4', 'A4', null,
  // 2: Em9
  'B4', null, 'G4', null, 'E4', null, 'G4', 'A4',
  // 3: Cmaj9
  'B4', null, 'G4', 'E4', null, 'D4', 'E4', 'G4',
  // 4: D9
  'A4', null, 'F#4', null, 'E4', 'F#4', 'A4', null,
  // 5: Gmaj7
  'B4', null, 'D5', null, 'B4', 'A4', 'G4', null,
  // 6: Em7
  'E4', 'G4', 'B4', null, 'A4', null, 'G4', null,
  // 7: Am7
  'C5', null, 'A4', 'G4', 'E4', null, 'A4', 'B4',
  // 8: D6add9
  'A4', null, 'F#4', null, 'D4', null, 'E4', 'F#4',
  // 9: Cmaj7
  'E4', 'G4', 'B4', null, 'D5', null, 'B4', null,
  // 10: D6add9
  'A4', null, 'F#4', 'A4', 'D5', null, 'B4', null,
  // 11: Bm7
  'F#4', null, 'A4', null, 'D5', 'B4', 'A4', null,
  // 12: Em9
  'G4', null, 'B4', null, 'E4', 'G4', 'A4', 'B4',
  // 13: Am7
  'C5', null, 'B4', 'A4', 'G4', null, 'E4', null,
  // 14: Bm7
  'D4', 'F#4', 'A4', null, 'B4', null, 'A4', null,
  // 15: Cmaj9
  'G4', null, 'B4', null, 'D5', 'B4', 'G4', null,
  // 16: D9
  'A4', null, 'E4', 'F#4', 'A4', null, null, null,
];

// Lighter, breezier menu version of the cheerful cat theme
const MENU_MELODY_128: Array<string | null> = [
  'B4', null, null, 'D5', 'A4', null, 'G4', null,
  null, null, 'G4', null, 'B4', null, null, null,
  'G4', null, null, 'E4', 'G4', null, 'B4', null,
  'A4', null, null, null, 'F#4', null, null, null,
  'B4', null, null, 'D5', 'B4', null, 'G4', null,
  'E4', null, null, null, 'G4', null, null, null,
  'C5', null, null, 'A4', 'G4', null, 'E4', null,
  'A4', null, null, null, 'F#4', null, null, null,
  'G4', null, null, 'B4', 'D5', null, null, null,
  'A4', null, null, null, 'F#4', null, 'A4', null,
  'B4', null, null, 'A4', 'F#4', null, null, null,
  'G4', null, null, null, 'E4', null, null, null,
  'C5', null, null, 'A4', 'G4', null, null, null,
  'F#4', null, null, null, 'A4', null, null, null,
  'G4', null, null, 'B4', 'A4', null, 'G4', null,
  'A4', null, null, null, null, null, null, null,
];

// Bright celebratory summary melody
const SUMMARY_MELODY_128: Array<string | null> = [
  'B4', null, 'D5', null, 'E5', null, 'D5', 'B4',
  'G4', null, 'B4', null, 'D5', null, null, null,
  'C5', null, 'E5', 'D5', 'B4', null, 'G4', null,
  'A4', null, 'D5', null, 'E5', null, 'D5', null,
  'B4', null, 'D5', 'E5', 'F#5', null, 'E5', null,
  'D5', null, 'B4', null, 'G4', null, 'B4', null,
  'C5', null, 'A4', null, 'G4', 'A4', 'B4', null,
  'D5', null, 'A4', null, 'F#4', null, 'A4', null,
  'E5', null, 'D5', null, 'B4', null, 'G4', null,
  'A4', null, 'B4', null, 'D5', null, 'E5', null,
  'D5', null, 'B4', 'A4', 'F#4', null, 'A4', null,
  'G4', null, 'B4', null, 'D5', null, 'B4', null,
  'C5', null, 'E5', null, 'D5', null, 'C5', 'B4',
  'A4', null, 'B4', null, 'D5', null, null, null,
  'B4', null, 'D5', null, 'E5', 'D5', 'B4', null,
  'A4', null, 'B4', null, 'D5', null, null, null,
];

// "Zadanie" — playful sneaky-cat riddle in D minor / chromatic (80 BPM, 4 bars × 8 eighth-steps = 32)
// Sparse staccato notes with clear silent gaps ("skradanie się"!)
const CHALLENGE_BASS_32: Array<string | null> = [
  'D2', null, 'F2', null, 'G2', null, 'G#2', null,
  'A2', null, null, null, 'G#2', null, 'G2', null,
  'F2', null, null, 'E2', 'D2', null, null, null,
  'A2', null, 'C#3', null, 'D2', null, null, null,
];
const CHALLENGE_MELODY_32: Array<string | null> = [
  null, null, null, 'A3', null, 'A#3', null, null,
  'A3', null, 'F3', null, null, null, 'E3', null,
  null, 'D4', 'C#4', null, null, null, 'A3', null,
  null, 'F3', null, 'G3', 'F3', null, null, null,
];
// Quiet dry woodblock clock-tick steps (no shaker!)
const CHALLENGE_WOODBLOCK_32: Array<'hi' | 'lo' | null> = [
  'lo', null, null, 'hi', null, null, 'lo', null,
  'lo', null, null, null, 'hi', null, null, null,
  'lo', null, null, 'hi', null, null, 'lo', null,
  null, 'hi', null, null, 'lo', null, null, null,
];

// "Koci bonus" — luminous discovered-treasure harp/celesta loop in F Lydian (132 BPM, octave higher!)
const BONUS_ARP_32: Array<string | null> = [
  'F5', 'A5', 'C6', 'E5', 'B5', 'A5', 'G5', 'C6',
  'G5', 'B5', 'D6', 'A5', 'E6', 'D6', 'B5', 'G5',
  'F5', 'A5', 'B5', 'C6', 'E6', 'C6', 'A5', 'F5',
  'G5', 'B5', 'C6', 'D6', 'F5', 'A5', 'C6', 'E6',
];
const BONUS_BELL_ACCENTS_32: Array<string | null> = [
  'C6', null, null, null, 'B5', null, null, null,
  'D6', null, null, null, 'E6', null, null, null,
  'A5', null, null, null, 'C6', null, null, null,
  'B5', null, null, null, 'E6', null, null, null,
];

// "Runda Specjalna (special_positive)" — ceremonial magical storybook waltz in 3/4 meter (100 BPM)
// 8 bars × 6 eighth-notes = 48 steps ("RAZ-i-dwa-i-trzy-i"), F major / warm fairy-tale register (no shaker, no piercing high bells!)
const SPECIAL_POS_WALTZ_CHORDS: Array<{ bass: string; pad: string[]; waltzPulse: string[] }> = [
  { bass: 'F2', pad: ['F3', 'A3', 'C4', 'E4'], waltzPulse: ['A3', 'C4'] },   // Fmaj7
  { bass: 'D2', pad: ['F3', 'A3', 'C4', 'E4'], waltzPulse: ['A3', 'D4'] },   // Dm9
  { bass: 'A#2', pad: ['F3', 'A3', 'D4'], waltzPulse: ['A3', 'D4'] },        // Bbmaj7
  { bass: 'C3', pad: ['E3', 'G3', 'A3', 'D4'], waltzPulse: ['G3', 'C4'] },   // C6add9
  { bass: 'F2', pad: ['F3', 'A3', 'C4', 'E4'], waltzPulse: ['A3', 'C4'] },   // Fmaj7
  { bass: 'A2', pad: ['E3', 'G3', 'C4', 'E4'], waltzPulse: ['G3', 'C4'] },   // Am7
  { bass: 'G2', pad: ['F3', 'A3', 'D4'], waltzPulse: ['A#3', 'D4'] },        // Gm9
  { bass: 'C3', pad: ['E3', 'G3', 'B3', 'C4'], waltzPulse: ['G3', 'A#3'] },  // C9 gentle turn-back
];
const SPECIAL_POS_WALTZ_MEL_48: Array<string | null> = [
  // 1: Fmaj7  (1  .  2  .  3  .)
  'C4', null, 'F4', null, 'A4', null,
  // 2: Dm9
  'G4', null, 'F4', 'E4', 'F4', null,
  // 3: Bbmaj7
  'D4', null, 'F4', null, 'A4', null,
  // 4: C6add9
  'G4', null, null, null, 'E4', null,
  // 5: Fmaj7
  'A4', null, 'C5', null, 'A4', null,
  // 6: Am7
  'G4', null, 'E4', null, 'C4', 'D4',
  // 7: Gm9
  'F4', null, 'A4', null, 'G4', null,
  // 8: C9 turn-back
  'E4', null, 'G4', null, 'C4', null,
];

// "Runda Specjalna (special_negative)" — playful comic cat mischief / "oops!" (~96 BPM, swayed 4/4, 32 steps)
const SPECIAL_NEG_BOING_BASS_32: Array<{ note: string; bendSemis: number } | null> = [
  { note: 'G2', bendSemis: -2.4 }, null, null, null, { note: 'D2', bendSemis: -1.8 }, null, null, null,
  { note: 'A#2', bendSemis: -2.8 }, null, null, { note: 'A2', bendSemis: -1.5 }, { note: 'G2', bendSemis: -3.0 }, null, null, null,
  { note: 'F2', bendSemis: -2.0 }, null, null, null, { note: 'E2', bendSemis: -2.5 }, null, null, null,
  { note: 'Eb2', bendSemis: -3.2 }, null, { note: 'D2', bendSemis: -2.2 }, null, { note: 'G2', bendSemis: -4.0 }, null, null, null,
];
const SPECIAL_NEG_XYLO_32: Array<{ note: string; surprise?: boolean } | null> = [
  null, null, { note: 'D4' }, { note: 'D#4', surprise: true }, null, { note: 'C4' }, null, { note: 'B3' },
  null, { note: 'G4', surprise: true }, null, null, { note: 'D4' }, null, { note: 'C4' }, null,
  null, null, { note: 'A3' }, { note: 'A#3' }, { note: 'C4' }, null, { note: 'E4', surprise: true }, null,
  { note: 'D#4', surprise: true }, null, { note: 'D4' }, { note: 'B3' }, null, { note: 'G3' }, null, null,
];

// "2 PARY" — golden exciting yet calm reroll chance theme in D major (116 BPM, 32 eighth-steps = 4 bars)
const TWO_PAIRS_CHORDS_4: Array<{ bass: string; fifth: string; pad: string[] }> = [
  { bass: 'D3', fifth: 'A2', pad: ['F#3', 'A3', 'D4'] },          // Dmaj
  { bass: 'B2', fifth: 'F#2', pad: ['F#3', 'A3', 'D4'] },         // Bm7
  { bass: 'G2', fifth: 'D3', pad: ['G3', 'B3', 'D4', 'F#4'] },    // Gmaj7
  { bass: 'A2', fifth: 'E3', pad: ['G3', 'A3', 'C#4', 'E4'] },    // A7sus/A7 lift
];
const TWO_PAIRS_ARP_32: Array<string | null> = [
  'D4', 'F#4', 'A4', 'D5', 'A4', 'F#4', 'A4', 'D5',
  'D4', 'F#4', 'B4', 'D5', 'B4', 'F#4', 'A4', 'B4',
  'G4', 'B4', 'D5', 'F#5', 'D5', 'B4', 'D5', 'F#5',
  'E4', 'A4', 'C#5', 'E5', 'D5', 'C#5', 'A4', null,
];
const TWO_PAIRS_MEL_32: Array<string | null> = [
  'F#5', null, null, 'E5', 'D5', null, 'A4', null,
  'B4', null, 'D5', null, 'F#5', null, null, null,
  'G5', null, 'F#5', null, 'D5', null, 'B4', null,
  'C#5', null, 'D5', null, 'E5', null, null, null,
];

// "Misja Finałowa" — gentle, warm-tense heartbeat theme in G/Em (110 BPM, 32 eighth-steps = 4 bars, softer than SFX)
const FINAL_MISSION_CHORDS_4: Array<{ bass: string; fifth: string; pad: string[] }> = [
  { bass: 'E2', fifth: 'B2', pad: ['G3', 'B3', 'D4'] },          // Em7
  { bass: 'C3', fifth: 'G2', pad: ['G3', 'B3', 'E4'] },          // Cmaj7
  { bass: 'D3', fifth: 'A2', pad: ['F#3', 'A3', 'D4'] },         // D
  { bass: 'B2', fifth: 'F#2', pad: ['A3', 'D4', 'F#4'] },        // Bm7 lift back to Em7
];
const FINAL_MISSION_PULSE_32: Array<string | null> = [
  'B3', null, 'E4', null, 'G4', null, 'E4', null,
  'C4', null, 'E4', null, 'G4', null, 'E4', null,
  'A3', null, 'D4', null, 'F#4', null, 'D4', null,
  'B3', null, 'D4', null, 'F#4', null, 'D4', null,
];
const FINAL_MISSION_SPARK_32: Array<string | null> = [
  'G4', null, null, 'F#4', null, null, 'E4', null,
  null, null, 'G4', null, 'B4', null, null, null,
  'A4', null, null, 'G4', 'F#4', null, null, null,
  'D4', null, 'F#4', null, 'A4', null, null, null,
];

// "Victory" — joyful celebratory fanfare-parade theme in C major (118 BPM, 64 eighth-steps = 8 bars)
const VICTORY_CHORDS_8: Array<{ bass: string; fifth: string; pad: string[] }> = [
  { bass: 'C3', fifth: 'G2', pad: ['E3', 'G3', 'C4', 'E4'] },     // C
  { bass: 'G2', fifth: 'D3', pad: ['G3', 'B3', 'D4'] },           // G/B
  { bass: 'A2', fifth: 'E3', pad: ['G3', 'C4', 'E4'] },           // Am7
  { bass: 'F2', fifth: 'C3', pad: ['F3', 'A3', 'C4', 'E4'] },     // Fmaj7
  { bass: 'C3', fifth: 'G2', pad: ['E3', 'G3', 'C4', 'D4'] },     // Cadd9
  { bass: 'F2', fifth: 'C3', pad: ['A3', 'C4', 'F4'] },           // F
  { bass: 'G2', fifth: 'D3', pad: ['G3', 'B3', 'D4', 'F4'] },     // G7
  { bass: 'C3', fifth: 'G2', pad: ['E3', 'G3', 'C4', 'E4'] },     // C home cadence
];
const VICTORY_MEL_64: Array<string | null> = [
  // 1: bright fanfare call
  'C5', null, 'E5', null, 'G5', null, 'E5', 'G5',
  // 2: joyful bounce
  'F5', null, 'D5', null, 'B4', null, 'D5', null,
  // 3: warm lift
  'E5', null, 'C5', 'D5', 'E5', null, 'G5', null,
  // 4: sunny peak
  'F5', null, 'E5', 'D5', 'C5', null, 'A4', null,
  // 5: cheerful march
  'G4', 'C5', 'E5', null, 'G5', null, 'E5', null,
  // 6: celebration skip
  'A5', null, 'G5', 'F5', 'E5', null, 'C5', null,
  // 7: grand turnaround
  'D5', null, 'F5', null, 'G5', 'F5', 'E5', 'D5',
  // 8: triumphant resolve
  'C5', null, 'E5', null, 'G5', null, null, null,
];
const VICTORY_BELL_64: Array<string | null> = [
  'G5', null, null, null, 'C6', null, null, null,
  null, null, null, null, 'B5', null, null, null,
  'C6', null, null, null, null, null, 'G5', null,
  'A5', null, null, null, null, null, 'F5', null,
  'G5', null, null, null, 'C6', null, null, null,
  'C6', null, null, null, 'A5', null, null, null,
  'B5', null, null, null, 'D6', null, null, null,
  'C6', null, null, null, 'C6', null, null, null,
];

let ctx: AudioContext | null = null;
let musicBusFilter: BiquadFilterNode | null = null;
let musicMasterGain: GainNode | null = null;
let musicPopupDuckGain: GainNode | null = null;
let musicDuckGain: GainNode | null = null;
let musicVoiceDuckGain: GainNode | null = null;

let modalBusFilter: BiquadFilterNode | null = null;
let modalMasterGain: GainNode | null = null;
let modalVoiceDuckGain: GainNode | null = null;
let modalTempDuckGain: GainNode | null = null;
let isVoiceDucked = false;

let sfxBusFilter: BiquadFilterNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let whooshBuffer: AudioBuffer | null = null;

let sfxEnabled = true;
let musicEnabled = true;
let currentMood: AudioMood = 'menu';
let modalMode: ModalMusicMode = 'none';
let activeModalLoop:
  | 'challenge'
  | 'bonus'
  | 'special_positive'
  | 'special_negative'
  | 'two_pairs'
  | 'final_mission'
  | 'victory'
  | null = null;
let duckTimeoutId: number | null = null;
let modalTempDuckTimeoutId: number | null = null;

let schedulerId: number | null = null;
let stepIndex = 0;
let nextNoteTime = 0;
let isMusicRunning = false;

let modalSchedulerId: number | null = null;
let modalStepIndex = 0;
let nextModalNoteTime = 0;

let hasUserUnlocked = false;
let lifecycleBound = false;
let finalRoundStage: 0 | 1 | 2 | 3 = 0;

function getFinalRoundParams(stage: 0 | 1 | 2 | 3) {
  if (stage === 1) {
    return { tempoMult: 1.09, semitones: 1, filterAdd: 400, pulseMult: 1.12 };
  }
  if (stage === 2) {
    return { tempoMult: 1.18, semitones: 2, filterAdd: 800, pulseMult: 1.24 };
  }
  if (stage === 3) {
    return { tempoMult: 1.26, semitones: 3, filterAdd: 1200, pulseMult: 1.36 };
  }
  return { tempoMult: 1.0, semitones: 0, filterAdd: 0, pulseMult: 1.0 };
}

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
  popupDuck: GainNode;
  duck: GainNode;
} {
  if (!musicBusFilter || !musicMasterGain || !musicPopupDuckGain || !musicDuckGain || !musicVoiceDuckGain) {
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, ac.currentTime);
    filter.Q.setValueAtTime(0.65, ac.currentTime);

    const master = ac.createGain();
    const popupDuck = ac.createGain();
    const duck = ac.createGain();
    const voiceDuck = ac.createGain();
    // Moderate cozy tabletop level so conversation stays effortless
    master.gain.setValueAtTime(musicEnabled ? 0.72 : 0.0001, ac.currentTime);
    popupDuck.gain.setValueAtTime(modalMode === 'none' ? 1.0 : 0.0001, ac.currentTime);
    duck.gain.setValueAtTime(1.0, ac.currentTime);
    voiceDuck.gain.setValueAtTime(isVoiceDucked ? 0.31 : 1.0, ac.currentTime);

    filter.connect(master);
    master.connect(popupDuck);
    popupDuck.connect(duck);
    duck.connect(voiceDuck);
    voiceDuck.connect(ac.destination);

    musicBusFilter = filter;
    musicMasterGain = master;
    musicPopupDuckGain = popupDuck;
    musicDuckGain = duck;
    musicVoiceDuckGain = voiceDuck;
  }
  return {
    bus: musicBusFilter,
    master: musicMasterGain,
    popupDuck: musicPopupDuckGain,
    duck: musicDuckGain,
  };
}

function ensureModalGraph(ac: AudioContext): {
  bus: BiquadFilterNode;
  master: GainNode;
} {
  if (!modalBusFilter || !modalMasterGain || !modalVoiceDuckGain || !modalTempDuckGain) {
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2100, ac.currentTime);
    filter.Q.setValueAtTime(0.55, ac.currentTime);

    const master = ac.createGain();
    const tempDuck = ac.createGain();
    const voiceDuck = ac.createGain();
    master.gain.setValueAtTime(0.0001, ac.currentTime);
    tempDuck.gain.setValueAtTime(1.0, ac.currentTime);
    voiceDuck.gain.setValueAtTime(isVoiceDucked ? 0.31 : 1.0, ac.currentTime);

    filter.connect(master);
    master.connect(tempDuck);
    tempDuck.connect(voiceDuck);
    voiceDuck.connect(ac.destination);

    modalBusFilter = filter;
    modalMasterGain = master;
    modalTempDuckGain = tempDuck;
    modalVoiceDuckGain = voiceDuck;
  }
  return { bus: modalBusFilter, master: modalMasterGain };
}

function ensureSfxBus(ac: AudioContext): BiquadFilterNode {
  if (!sfxBusFilter) {
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1950, ac.currentTime);
    filter.Q.setValueAtTime(0.55, ac.currentTime);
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
      now + 0.22
    );
  }
  if (ctx && modalMasterGain) {
    const now = ctx.currentTime;
    const target = musicEnabled && activeModalLoop !== null ? 0.85 : 0.0001;
    modalMasterGain.gain.cancelScheduledValues(now);
    modalMasterGain.gain.setValueAtTime(Math.max(0.0001, modalMasterGain.gain.value), now);
    modalMasterGain.gain.exponentialRampToValueAtTime(target, now + 0.2);
  }
}

/** Smoothly ducks both main and modal music down to ~31% (~120ms) while the mascot speaks, restoring over ~260ms. */
export function setVoiceDucking(ducked: boolean) {
  isVoiceDucked = ducked;
  if (!ctx) return;
  const now = ctx.currentTime;
  const target = ducked ? 0.31 : 1.0;
  const rampSec = ducked ? 0.12 : 0.26;
  if (musicVoiceDuckGain) {
    musicVoiceDuckGain.gain.cancelScheduledValues(now);
    musicVoiceDuckGain.gain.setValueAtTime(Math.max(0.0001, musicVoiceDuckGain.gain.value), now);
    musicVoiceDuckGain.gain.exponentialRampToValueAtTime(target, now + rampSec);
  }
  if (modalVoiceDuckGain) {
    modalVoiceDuckGain.gain.cancelScheduledValues(now);
    modalVoiceDuckGain.gain.setValueAtTime(Math.max(0.0001, modalVoiceDuckGain.gain.value), now);
    modalVoiceDuckGain.gain.exponentialRampToValueAtTime(target, now + rampSec);
  }
}

function getTargetMusicFilterHz(mood: AudioMood, stage: 0 | 1 | 2 | 3): number {
  const base = mood === 'menu' ? 1380 : mood === 'summary' ? 1720 : 1560;
  if (mood !== 'game') return base;
  return base + getFinalRoundParams(stage).filterAdd;
}

function applyMusicFilter(durationSec = 1.0) {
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
  applyMusicFilter(mood === 'game' ? 0.8 : 1.0);
}

/**
 * Smoothly shifts tempo, pitch (+1/+2/+3 semitones), filter cutoff (+400/+800/+1200 Hz),
 * and rhythmic pulse during the final 3 rounds — without restarting AudioContext or stacking loops.
 */
export function setFinalRoundIntensity(stage: 0 | 1 | 2 | 3) {
  if (finalRoundStage === stage) return;
  finalRoundStage = stage;
  applyMusicFilter(0.95);
}

function duckTemporarily(durationMs: number, targetLevel = 0.25) {
  if (!ctx || !musicDuckGain) return;
  const now = ctx.currentTime;
  musicDuckGain.gain.cancelScheduledValues(now);
  musicDuckGain.gain.setValueAtTime(Math.max(0.0001, musicDuckGain.gain.value), now);
  musicDuckGain.gain.exponentialRampToValueAtTime(targetLevel, now + 0.08);
  if (duckTimeoutId !== null) window.clearTimeout(duckTimeoutId);
  duckTimeoutId = window.setTimeout(() => {
    duckTimeoutId = null;
    if (!ctx || !musicDuckGain) return;
    const t = ctx.currentTime;
    musicDuckGain.gain.cancelScheduledValues(t);
    musicDuckGain.gain.setValueAtTime(Math.max(0.0001, musicDuckGain.gain.value), t);
    musicDuckGain.gain.exponentialRampToValueAtTime(1.0, t + 0.42);
  }, durationMs);
}

function duckModalTemporarily(durationMs: number, targetLevel = 0.16) {
  if (!ctx || !modalTempDuckGain) return;
  const now = ctx.currentTime;
  modalTempDuckGain.gain.cancelScheduledValues(now);
  modalTempDuckGain.gain.setValueAtTime(Math.max(0.0001, modalTempDuckGain.gain.value), now);
  modalTempDuckGain.gain.exponentialRampToValueAtTime(targetLevel, now + 0.05);
  if (modalTempDuckTimeoutId !== null) window.clearTimeout(modalTempDuckTimeoutId);
  modalTempDuckTimeoutId = window.setTimeout(() => {
    modalTempDuckTimeoutId = null;
    if (!ctx || !modalTempDuckGain) return;
    const t = ctx.currentTime;
    modalTempDuckGain.gain.cancelScheduledValues(t);
    modalTempDuckGain.gain.setValueAtTime(Math.max(0.0001, modalTempDuckGain.gain.value), t);
    modalTempDuckGain.gain.exponentialRampToValueAtTime(1.0, t + 0.36);
  }, durationMs);
}

function restoreModalTempDuckImmediate() {
  if (modalTempDuckTimeoutId !== null) {
    window.clearTimeout(modalTempDuckTimeoutId);
    modalTempDuckTimeoutId = null;
  }
  if (!ctx || !modalTempDuckGain) return;
  const t = ctx.currentTime;
  modalTempDuckGain.gain.cancelScheduledValues(t);
  modalTempDuckGain.gain.setValueAtTime(Math.max(0.0001, modalTempDuckGain.gain.value), t);
  modalTempDuckGain.gain.exponentialRampToValueAtTime(1.0, t + 0.12);
}

/** Warm felt-piano / soft Rhodes key */
function scheduleFeltKey(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  volume: number,
  attack = 0.02
) {
  if (freq <= 0) return;
  const osc1 = ac.createOscillator();
  const gain1 = ac.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, when);
  gain1.gain.setValueAtTime(0.0001, when);
  gain1.gain.exponentialRampToValueAtTime(volume, when + attack);
  gain1.gain.exponentialRampToValueAtTime(volume * 0.45, when + Math.min(0.16, duration * 0.35));
  gain1.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  osc1.connect(gain1);
  gain1.connect(dest);
  osc1.start(when);
  osc1.stop(when + duration + 0.04);

  const osc2 = ac.createOscillator();
  const gain2 = ac.createGain();
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq, when);
  osc2.detune.setValueAtTime(3.0, when);
  gain2.gain.setValueAtTime(0.0001, when);
  gain2.gain.exponentialRampToValueAtTime(volume * 0.3, when + attack * 1.1);
  gain2.gain.exponentialRampToValueAtTime(0.0001, when + duration * 0.68);
  osc2.connect(gain2);
  gain2.connect(dest);
  osc2.start(when);
  osc2.stop(when + duration * 0.72 + 0.04);
}

/** Playful soft pizzicato / wooden marimba pluck (mid-register, bouncy & warm) */
function schedulePizzPluck(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  volume: number
) {
  if (freq <= 0) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, when);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.008);
  gain.gain.exponentialRampToValueAtTime(volume * 0.25, when + Math.min(0.09, duration * 0.45));
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(when);
  osc.stop(when + duration + 0.03);

  const body = ac.createOscillator();
  const bodyGain = ac.createGain();
  body.type = 'sine';
  body.frequency.setValueAtTime(freq, when);
  bodyGain.gain.setValueAtTime(0.0001, when);
  bodyGain.gain.exponentialRampToValueAtTime(volume * 0.7, when + 0.009);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, when + duration * 0.85);
  body.connect(bodyGain);
  bodyGain.connect(dest);
  body.start(when);
  body.stop(when + duration + 0.03);
}

/** Warm rounded bass tone (reads clearly on phone speakers) */
function scheduleWarmBass(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  volume: number
) {
  if (freq <= 0) return;
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(520, when);

  const osc = ac.createOscillator();
  const tri = ac.createOscillator();
  const gain = ac.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, when);

  tri.type = 'triangle';
  tri.frequency.setValueAtTime(freq * 2, when);

  const triGain = ac.createGain();
  triGain.gain.setValueAtTime(0.22, when);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.018);
  gain.gain.exponentialRampToValueAtTime(volume * 0.55, when + duration * 0.4);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

  osc.connect(gain);
  tri.connect(triGain);
  triGain.connect(gain);
  gain.connect(lp);
  lp.connect(dest);

  osc.start(when);
  tri.start(when);
  osc.stop(when + duration + 0.04);
  tri.stop(when + duration + 0.04);
}

/** Soft breathy brush / shaker texture */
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
  bp.frequency.setValueAtTime(accent ? 2650 : 2200, when);
  bp.Q.setValueAtTime(1.5, when);

  const gain = ac.createGain();
  const dur = accent ? 0.1 : 0.06;
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.01);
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
  const lookahead = 0.34;

  while (nextNoteTime < ctx.currentTime + lookahead) {
    const mood = currentMood;
    const stage = mood === 'game' ? finalRoundStage : 0;
    const { tempoMult, semitones, pulseMult } = getFinalRoundParams(stage);

    const step = stepIndex % 128;
    const bar = Math.floor(step / 8);
    const beatInBar = step % 8; // 0..7 eighth-note slots
    const chord = PROGRESSION_16[bar];

    // Brighter, bouncier base BPM (102 menu / 108 game / 112 summary) scaled by final-round tempo
    const baseBpm = mood === 'menu' ? 102 : mood === 'summary' ? 112 : 108;
    const effectiveBpm = baseBpm * tempoMult;
    const eighth = 60 / effectiveBpm / 2;
    const swingOffset = beatInBar % 2 === 1 ? eighth * 0.1 : 0;
    const t = nextNoteTime + swingOffset;

    const melodyArr =
      mood === 'menu'
        ? MENU_MELODY_128
        : mood === 'summary'
        ? SUMMARY_MELODY_128
        : GAME_MELODY_128;

    // 1. Warm sunny felt-piano chord pad on beat 1 (+ buoyant off-beat comping)
    if (beatInBar === 0) {
      const chordVol = mood === 'menu' ? 0.026 : mood === 'summary' ? 0.032 : 0.028;
      chord.voicing.forEach((n, idx) => {
        const hz = transposeHz(n, semitones);
        if (hz > 0) {
          scheduleFeltKey(ctx!, bus, hz, t + idx * 0.022, eighth * 5.6, chordVol, 0.028);
        }
      });
    } else if ((beatInBar === 3 || beatInBar === 6) && mood !== 'menu') {
      const compVol = 0.015 * Math.min(1.25, pulseMult);
      chord.voicing.slice(0, 2).forEach((n, idx) => {
        const hz = transposeHz(n, semitones);
        if (hz > 0) {
          schedulePizzPluck(ctx!, bus, hz, t + idx * 0.014, eighth * 1.4, compVol);
        }
      });
    }

    // 2. Playful "curious cat" pizzicato / marimba lead melody
    const melNote = melodyArr[step];
    if (melNote) {
      const hz = transposeHz(melNote, semitones);
      if (hz > 0) {
        const melVol = mood === 'menu' ? 0.042 : mood === 'summary' ? 0.052 : 0.048;
        schedulePizzPluck(ctx!, bus, hz, t, eighth * 1.85, melVol);
      }
    }

    // 3. Cheerful bouncy bass pulse (stronger pulse during final 2 rounds!)
    const bassVol = (mood === 'menu' ? 0.048 : 0.064) * pulseMult;
    if (beatInBar === 0) {
      scheduleWarmBass(ctx!, bus, transposeHz(chord.bass, semitones), nextNoteTime, eighth * 2.8, bassVol);
    } else if (beatInBar === 4) {
      scheduleWarmBass(
        ctx!,
        bus,
        transposeHz(chord.fifth, semitones),
        nextNoteTime,
        eighth * 2.2,
        bassVol * 0.78
      );
    } else if (beatInBar === 6 && mood === 'game' && stage >= 2) {
      // Extra finale bounce pickup in final 2 rounds
      scheduleWarmBass(ctx!, bus, transposeHz(chord.bass, semitones), nextNoteTime, eighth * 1.0, bassVol * 0.56);
    } else if (beatInBar === 7 && bar % 2 === 1 && mood !== 'menu') {
      scheduleWarmBass(ctx!, bus, transposeHz(chord.fifth, semitones), t, eighth * 0.9, bassVol * 0.48);
    }

    // 4. Sprightly brush/shaker groove (livelier in final 3 rounds)
    const shakerBase = (mood === 'menu' ? 0.011 : 0.017) * pulseMult;
    if (beatInBar === 2 || beatInBar === 6) {
      scheduleBrushShaker(ctx!, bus, nextNoteTime, shakerBase, true);
    } else if (beatInBar === 0 || beatInBar === 4) {
      scheduleBrushShaker(ctx!, bus, nextNoteTime, shakerBase * 0.55, false);
    } else if (mood !== 'menu' && (beatInBar % 2 === 1 || stage >= 2)) {
      scheduleBrushShaker(ctx!, bus, t, shakerBase * (stage >= 2 ? 0.55 : 0.4), false);
    }

    nextNoteTime += eighth;
    stepIndex = (stepIndex + 1) % 128;
  }
}

/** Short, heavily low-passed staccato bassoon/pizzicato pluck for sneaky "Zadanie" loop */
function scheduleBassoonStaccato(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  volume: number,
  useSquare = false
) {
  if (freq <= 0) return;
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(useSquare ? 430 : 540, when);
  lp.Q.setValueAtTime(1.1, when);

  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = useSquare ? 'square' : 'triangle';
  osc.frequency.setValueAtTime(freq, when);

  // Crisp short staccato envelope leaving silence before next step
  const clipDur = Math.min(duration, 0.16);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.01);
  gain.gain.exponentialRampToValueAtTime(volume * 0.28, when + clipDur * 0.45);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + clipDur);

  osc.connect(lp);
  lp.connect(gain);
  gain.connect(dest);
  osc.start(when);
  osc.stop(when + clipDur + 0.03);
}

/** Quiet dry woodblock / clock-tick percussion for sneaky "Zadanie" loop */
function scheduleWoodblock(
  ac: AudioContext,
  dest: AudioNode,
  when: number,
  high: boolean,
  volume = 0.042
) {
  const osc = ac.createOscillator();
  const bp = ac.createBiquadFilter();
  const gain = ac.createGain();

  const baseFreq = high ? 940 : 680;
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(baseFreq, when);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, when + 0.038);

  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(high ? 1150 : 820, when);
  bp.Q.setValueAtTime(3.2, when);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.048);

  osc.connect(bp);
  bp.connect(gain);
  gain.connect(dest);
  osc.start(when);
  osc.stop(when + 0.065);
}

/** Shimmering pure celesta / harp bell for bright Lydian "Koci bonus" loop */
function scheduleCelestaBell(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  volume: number,
  withShimmer = false
) {
  if (freq <= 0) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, when);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.007);
  gain.gain.exponentialRampToValueAtTime(volume * 0.32, when + duration * 0.38);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(when);
  osc.stop(when + duration + 0.04);

  if (withShimmer) {
    // Gentle crystalline octave-5th/harmonic glint without harshness
    const harm = ac.createOscillator();
    const hGain = ac.createGain();
    harm.type = 'sine';
    harm.frequency.setValueAtTime(freq * 2, when);
    hGain.gain.setValueAtTime(0.0001, when);
    hGain.gain.exponentialRampToValueAtTime(volume * 0.16, when + 0.009);
    hGain.gain.exponentialRampToValueAtTime(0.0001, when + duration * 0.55);
    harm.connect(hGain);
    hGain.connect(dest);
    harm.start(when);
    harm.stop(when + duration * 0.6 + 0.04);
  }
}

/** Warm sustained music-box / soft organ pad for magical 3/4 waltz "special_positive" */
function scheduleStoryOrganTone(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  volume: number,
  attack = 0.07
) {
  if (freq <= 0) return;
  const osc1 = ac.createOscillator();
  const osc2 = ac.createOscillator();
  const g = ac.createGain();
  const g2 = ac.createGain();

  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, when);

  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq, when);
  osc2.detune.setValueAtTime(3.2, when);
  g2.gain.setValueAtTime(0.26, when);

  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(volume, when + attack);
  g.gain.exponentialRampToValueAtTime(volume * 0.68, when + duration * 0.52);
  g.gain.exponentialRampToValueAtTime(0.0001, when + duration);

  osc1.connect(g);
  osc2.connect(g2);
  g2.connect(g);
  g.connect(dest);

  osc1.start(when);
  osc2.start(when);
  osc1.stop(when + duration + 0.06);
  osc2.stop(when + duration + 0.06);
}

/** Warm mid-register flute/marimba voice for storybook waltz melody (no piercing high bell overtones) */
function scheduleStoryFluteMarimba(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  volume: number
) {
  if (freq <= 0) return;
  // Soft flute body
  const flute = ac.createOscillator();
  const fg = ac.createGain();
  flute.type = 'sine';
  flute.frequency.setValueAtTime(freq, when);
  fg.gain.setValueAtTime(0.0001, when);
  fg.gain.exponentialRampToValueAtTime(volume, when + 0.028);
  fg.gain.exponentialRampToValueAtTime(volume * 0.55, when + duration * 0.42);
  fg.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  flute.connect(fg);
  fg.connect(dest);
  flute.start(when);
  flute.stop(when + duration + 0.05);

  // Subtle wooden marimba attack
  const mar = ac.createOscillator();
  const mg = ac.createGain();
  mar.type = 'triangle';
  mar.frequency.setValueAtTime(freq, when);
  mg.gain.setValueAtTime(0.0001, when);
  mg.gain.exponentialRampToValueAtTime(volume * 0.36, when + 0.008);
  mg.gain.exponentialRampToValueAtTime(0.0001, when + Math.min(0.24, duration * 0.5));
  mar.connect(mg);
  mg.connect(dest);
  mar.start(when);
  mar.stop(when + Math.min(0.28, duration * 0.55) + 0.04);
}

/** Playful soft cartoonish "boing-boing" bass with gentle downward pitch bend */
function scheduleBoingBass(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  volume: number,
  bendSemis = -2.4
) {
  if (freq <= 0) return;
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(620, when);
  lp.Q.setValueAtTime(1.6, when);

  const osc = ac.createOscillator();
  const tri = ac.createOscillator();
  const triGain = ac.createGain();
  const g = ac.createGain();

  const startHz = freq * Math.pow(2, 0.5 / 12); // slight comical upward flip on attack
  const endHz = freq * Math.pow(2, bendSemis / 12);

  osc.type = 'sine';
  osc.frequency.setValueAtTime(startHz, when);
  osc.frequency.exponentialRampToValueAtTime(freq, when + 0.032);
  osc.frequency.exponentialRampToValueAtTime(Math.max(45, endHz), when + duration);

  tri.type = 'triangle';
  tri.frequency.setValueAtTime(startHz * 2, when);
  tri.frequency.exponentialRampToValueAtTime(freq * 2, when + 0.032);
  tri.frequency.exponentialRampToValueAtTime(Math.max(90, endHz * 2), when + duration);
  triGain.gain.setValueAtTime(0.22, when);

  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(volume, when + 0.016);
  g.gain.exponentialRampToValueAtTime(volume * 0.48, when + duration * 0.45);
  g.gain.exponentialRampToValueAtTime(0.0001, when + duration);

  osc.connect(g);
  tri.connect(triGain);
  triGain.connect(g);
  g.connect(lp);
  lp.connect(dest);

  osc.start(when);
  tri.start(when);
  osc.stop(when + duration + 0.04);
  tri.stop(when + duration + 0.04);
}

/** Cheeky dry xylophone / pizzicato pluck for comic mischief accents */
function scheduleComicXylo(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  volume: number,
  surprise = false
) {
  if (freq <= 0) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = 'triangle';
  if (surprise) {
    // Playful eyebrow-raise upward chirp on surprise notes
    osc.frequency.setValueAtTime(freq * 0.94, when);
    osc.frequency.exponentialRampToValueAtTime(freq, when + 0.028);
  } else {
    osc.frequency.setValueAtTime(freq, when);
  }

  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(volume, when + 0.006);
  g.gain.exponentialRampToValueAtTime(volume * 0.28, when + duration * 0.36);
  g.gain.exponentialRampToValueAtTime(0.0001, when + duration);

  osc.connect(g);
  g.connect(dest);
  osc.start(when);
  osc.stop(when + duration + 0.03);
}

function tickModalScheduler() {
  if (!activeModalLoop || !ctx) return;
  if (ctx.state !== 'running') return;

  const { bus } = ensureModalGraph(ctx);
  const lookahead = 0.34;

  while (nextModalNoteTime < ctx.currentTime + lookahead) {
    if (activeModalLoop === 'challenge') {
      const step = modalStepIndex % 32;
      // Slow, sneaky D-minor cat riddle (80 BPM, crisp silences, bassoon + woodblock tick, NO shaker)
      const eighth = 60 / 80 / 2;
      const t = nextModalNoteTime;

      const bass = CHALLENGE_BASS_32[step];
      if (bass && NOTE_FREQ[bass]) {
        scheduleBassoonStaccato(ctx, bus, NOTE_FREQ[bass], t, 0.15, 0.075, true);
      }

      const mel = CHALLENGE_MELODY_32[step];
      if (mel && NOTE_FREQ[mel]) {
        scheduleBassoonStaccato(ctx, bus, NOTE_FREQ[mel], t + 0.01, 0.125, 0.072, false);
      }

      const tick = CHALLENGE_WOODBLOCK_32[step];
      if (tick) {
        scheduleWoodblock(ctx, bus, t, tick === 'hi', tick === 'hi' ? 0.036 : 0.028);
      }

      nextModalNoteTime += eighth;
      modalStepIndex = (modalStepIndex + 1) % 32;
    } else if (activeModalLoop === 'bonus') {
      const step = modalStepIndex % 32;
      // Lively luminous F-Lydian treasure celesta/harp arpeggio (132 BPM, octave higher, NO drums/shaker!)
      const eighth = 60 / 132 / 2;
      const t = nextModalNoteTime;

      const arp = BONUS_ARP_32[step];
      if (arp && NOTE_FREQ[arp]) {
        scheduleCelestaBell(ctx, bus, NOTE_FREQ[arp], t, eighth * 3.1, 0.032, step % 4 === 0);
      }

      const bell = BONUS_BELL_ACCENTS_32[step];
      if (bell && NOTE_FREQ[bell]) {
        scheduleCelestaBell(ctx, bus, NOTE_FREQ[bell], t, eighth * 4.8, 0.042, true);
      }

      nextModalNoteTime += eighth;
      modalStepIndex = (modalStepIndex + 1) % 32;
    } else if (activeModalLoop === 'special_positive') {
      // Ceremonial magical storybook waltz — 3/4 meter (6 eighths/bar × 8 bars = 48 steps) at 100 BPM
      const step = modalStepIndex % 48;
      const bar = Math.floor(step / 6);
      const beatInBar = step % 6; // 0 = RAZ, 2 = DWA, 4 = TRZY
      const eighth = 60 / 100 / 2;
      const chord = SPECIAL_POS_WALTZ_CHORDS[bar];
      const t = nextModalNoteTime;

      // Beat 1: warm long-sustaining organ/music-box chord + rounded low bass note
      if (beatInBar === 0) {
        if (NOTE_FREQ[chord.bass]) {
          scheduleWarmBass(ctx, bus, NOTE_FREQ[chord.bass], t, eighth * 5.2, 0.056);
        }
        chord.pad.forEach((n, idx) => {
          if (NOTE_FREQ[n]) {
            scheduleStoryOrganTone(
              ctx!,
              bus,
              NOTE_FREQ[n],
              t + idx * 0.025,
              eighth * 5.7,
              0.024,
              0.075
            );
          }
        });
      } else if (beatInBar === 2 || beatInBar === 4) {
        // Gentle waltz "dwa / trzy" cushion chord
        chord.waltzPulse.forEach((n, idx) => {
          if (NOTE_FREQ[n]) {
            scheduleStoryOrganTone(
              ctx!,
              bus,
              NOTE_FREQ[n],
              t + idx * 0.015,
              eighth * 1.65,
              0.015,
              0.022
            );
          }
        });
      }

      // Graceful mid-register flute/marimba fairy-tale melody
      const mel = SPECIAL_POS_WALTZ_MEL_48[step];
      if (mel && NOTE_FREQ[mel]) {
        scheduleStoryFluteMarimba(ctx, bus, NOTE_FREQ[mel], t, eighth * 2.1, 0.052);
      }

      nextModalNoteTime += eighth;
      modalStepIndex = (modalStepIndex + 1) % 48;
    } else if (activeModalLoop === 'special_negative') {
      // Mischievous comic "oops!" — swaying playful 4/4 at 96 BPM with boing-boing bass & xylo accents
      const step = modalStepIndex % 32;
      const eighth = 60 / 96 / 2;
      const swingOffset = step % 2 === 1 ? eighth * 0.14 : 0;
      const t = nextModalNoteTime + swingOffset;

      const boing = SPECIAL_NEG_BOING_BASS_32[step];
      if (boing && NOTE_FREQ[boing.note]) {
        scheduleBoingBass(ctx, bus, NOTE_FREQ[boing.note], t, 0.24, 0.088, boing.bendSemis);
      }

      const xylo = SPECIAL_NEG_XYLO_32[step];
      if (xylo && NOTE_FREQ[xylo.note]) {
        scheduleComicXylo(
          ctx,
          bus,
          NOTE_FREQ[xylo.note],
          t + 0.008,
          xylo.surprise ? 0.16 : 0.125,
          xylo.surprise ? 0.068 : 0.052,
          Boolean(xylo.surprise)
        );
      }

      // Sparse cheeky woodblock wink on off-beats
      if (step === 6 || step === 14 || step === 23 || step === 30) {
        scheduleWoodblock(ctx, bus, t, step === 6 || step === 23, 0.028);
      }

      nextModalNoteTime += eighth;
      modalStepIndex = (modalStepIndex + 1) % 32;
    } else if (activeModalLoop === 'two_pairs') {
      const step = modalStepIndex % 32;
      const bar = Math.floor(step / 8);
      const beatInBar = step % 8;
      const eighth = 60 / 116 / 2;
      const chord = TWO_PAIRS_CHORDS_4[bar];
      const t = nextModalNoteTime;

      // Soft warm felt chord foundation on beat 1
      if (beatInBar === 0) {
        chord.pad.forEach((n, idx) => {
          if (NOTE_FREQ[n]) {
            scheduleFeltKey(ctx!, bus, NOTE_FREQ[n], t + idx * 0.02, eighth * 5.8, 0.024, 0.03);
          }
        });
      }
      // Buoyant gentle heartbeat bass pulse
      if (beatInBar === 0) {
        scheduleWarmBass(ctx!, bus, NOTE_FREQ[chord.bass], t, eighth * 2.4, 0.056);
      } else if (beatInBar === 4) {
        scheduleWarmBass(ctx!, bus, NOTE_FREQ[chord.fifth], t, eighth * 2.0, 0.044);
      }
      // Sparkling harp/celesta golden arpeggio
      const arp = TWO_PAIRS_ARP_32[step];
      if (arp && NOTE_FREQ[arp]) {
        scheduleCelestaBell(ctx, bus, NOTE_FREQ[arp], t, eighth * 2.6, 0.026, beatInBar % 4 === 0);
      }
      // Friendly mid-high marimba sparkle melody
      const mel = TWO_PAIRS_MEL_32[step];
      if (mel && NOTE_FREQ[mel]) {
        scheduleStoryFluteMarimba(ctx, bus, NOTE_FREQ[mel], t, eighth * 2.2, 0.042);
      }

      nextModalNoteTime += eighth;
      modalStepIndex = (modalStepIndex + 1) % 32;
    } else if (activeModalLoop === 'final_mission') {
      const step = modalStepIndex % 32;
      const bar = Math.floor(step / 8);
      const beatInBar = step % 8;
      const eighth = 60 / 110 / 2;
      const chord = FINAL_MISSION_CHORDS_4[bar];
      const t = nextModalNoteTime;

      // Soft warm sustained felt-piano pad so table conversation stays effortless
      if (beatInBar === 0) {
        chord.pad.forEach((n, idx) => {
          if (NOTE_FREQ[n]) {
            scheduleFeltKey(ctx!, bus, NOTE_FREQ[n], t + idx * 0.025, eighth * 6.0, 0.017, 0.04);
          }
        });
      }
      // Subtle hopeful heartbeat bass ("bum... bum...")
      if (beatInBar === 0) {
        scheduleWarmBass(ctx!, bus, NOTE_FREQ[chord.bass], t, eighth * 2.2, 0.044);
      } else if (beatInBar === 4) {
        scheduleWarmBass(ctx!, bus, NOTE_FREQ[chord.fifth], t, eighth * 1.8, 0.032);
      }
      // Delicate soft marimba/pizzicato suspense pulse
      const pulse = FINAL_MISSION_PULSE_32[step];
      if (pulse && NOTE_FREQ[pulse]) {
        schedulePizzPluck(ctx, bus, NOTE_FREQ[pulse], t, eighth * 1.35, 0.022);
      }
      // Gentle celesta glints hinting at the golden target moment
      const spark = FINAL_MISSION_SPARK_32[step];
      if (spark && NOTE_FREQ[spark]) {
        scheduleCelestaBell(ctx, bus, NOTE_FREQ[spark], t, eighth * 2.8, 0.02, beatInBar === 0);
      }
      // Very quiet soft woodblock clock-tick on beats 2 and 6
      if (beatInBar === 2 || beatInBar === 6) {
        scheduleWoodblock(ctx, bus, t, beatInBar === 6, 0.014);
      }

      nextModalNoteTime += eighth;
      modalStepIndex = (modalStepIndex + 1) % 32;
    } else if (activeModalLoop === 'victory') {
      const step = modalStepIndex % 64;
      const bar = Math.floor(step / 8);
      const beatInBar = step % 8;
      const eighth = 60 / 118 / 2;
      const chord = VICTORY_CHORDS_8[bar];
      const t = nextModalNoteTime;

      // Celebratory warm fanfare chord hits on beat 1 (+ happy offbeat bounce on beat 5)
      if (beatInBar === 0) {
        chord.pad.forEach((n, idx) => {
          if (NOTE_FREQ[n]) {
            scheduleFeltKey(ctx!, bus, NOTE_FREQ[n], t + idx * 0.018, eighth * 5.0, 0.032, 0.022);
          }
        });
      } else if (beatInBar === 4) {
        chord.pad.slice(0, 3).forEach((n, idx) => {
          if (NOTE_FREQ[n]) {
            schedulePizzPluck(ctx!, bus, NOTE_FREQ[n], t + idx * 0.012, eighth * 1.6, 0.02);
          }
        });
      }
      // Joyful parade bass
      if (beatInBar === 0) {
        scheduleWarmBass(ctx!, bus, NOTE_FREQ[chord.bass], t, eighth * 2.5, 0.068);
      } else if (beatInBar === 4) {
        scheduleWarmBass(ctx!, bus, NOTE_FREQ[chord.fifth], t, eighth * 2.0, 0.056);
      } else if (beatInBar === 6 && bar % 2 === 1) {
        scheduleWarmBass(ctx!, bus, NOTE_FREQ[chord.bass], t, eighth * 1.0, 0.042);
      }
      // Festive light shaker groove
      if (beatInBar === 2 || beatInBar === 6) {
        scheduleBrushShaker(ctx, bus, t, 0.019, true);
      } else if (beatInBar === 0 || beatInBar === 4) {
        scheduleBrushShaker(ctx, bus, t, 0.011, false);
      }
      // Soaring joyful melody + sparkling bell accents
      const mel = VICTORY_MEL_64[step];
      if (mel && NOTE_FREQ[mel]) {
        scheduleStoryFluteMarimba(ctx, bus, NOTE_FREQ[mel], t, eighth * 2.1, 0.056);
      }
      const bell = VICTORY_BELL_64[step];
      if (bell && NOTE_FREQ[bell]) {
        scheduleCelestaBell(ctx, bus, NOTE_FREQ[bell], t, eighth * 3.8, 0.032, true);
      }

      nextModalNoteTime += eighth;
      modalStepIndex = (modalStepIndex + 1) % 64;
    }
  }
}

function stopModalLoopScheduler() {
  if (modalSchedulerId !== null) {
    window.clearInterval(modalSchedulerId);
    modalSchedulerId = null;
  }
}

function startModalLoopScheduler(ac: AudioContext, initialDelaySec = 0.05) {
  stopModalLoopScheduler();
  modalStepIndex = 0;
  nextModalNoteTime = ac.currentTime + initialDelaySec;
  modalSchedulerId = window.setInterval(tickModalScheduler, 95);
  tickModalScheduler();
}

/**
 * Fast, clean switch between main game music (~110ms fade-out) and dedicated popup soundtracks.
 * Delays the loop beat slightly so the entry sting plays cleanly first without melody overlap.
 * Use 'hold' between Bonus -> Turn Transition -> Zadanie so normal game music never blips back on!
 */
export function setModalMusicMode(
  nextMode: ModalMusicMode,
  opts?: { skipStingLead?: boolean; fadeInSec?: number }
) {
  if (modalMode === nextMode) return;
  const prevLoop = activeModalLoop;
  modalMode = nextMode;

  if (!ctx) {
    activeModalLoop =
      nextMode === 'challenge' ||
      nextMode === 'bonus' ||
      nextMode === 'special_positive' ||
      nextMode === 'special_negative' ||
      nextMode === 'two_pairs' ||
      nextMode === 'final_mission' ||
      nextMode === 'victory'
        ? nextMode
        : null;
    return;
  }
  const ac = ctx;
  const { popupDuck } = ensureMusicGraph(ac);
  const { bus: mBus, master: mMaster } = ensureModalGraph(ac);
  const now = ac.currentTime;

  // 1. Fast fade-out (~110ms) when opening a popup; smooth fade-in (~240ms) on close
  const targetMainGain = nextMode === 'none' ? 1.0 : 0.0001;
  popupDuck.gain.cancelScheduledValues(now);
  popupDuck.gain.setValueAtTime(Math.max(0.0001, popupDuck.gain.value), now);
  popupDuck.gain.exponentialRampToValueAtTime(targetMainGain, now + (nextMode === 'none' ? 0.24 : 0.11));

  // 2. Modal soundtrack loop handling
  if (
    nextMode === 'challenge' ||
    nextMode === 'bonus' ||
    nextMode === 'special_positive' ||
    nextMode === 'special_negative' ||
    nextMode === 'two_pairs' ||
    nextMode === 'final_mission' ||
    nextMode === 'victory'
  ) {
    const switchingLoops = prevLoop !== null && prevLoop !== nextMode;
    activeModalLoop = nextMode;

    // Distinct tonal filter per popup
    const targetFilterHz =
      nextMode === 'bonus'
        ? 3800
        : nextMode === 'victory'
        ? 3200
        : nextMode === 'two_pairs'
        ? 2900
        : nextMode === 'final_mission'
        ? 2150
        : nextMode === 'special_positive'
        ? 2200
        : nextMode === 'special_negative'
        ? 1750
        : 1450;
    mBus.frequency.cancelScheduledValues(now);
    mBus.frequency.setValueAtTime(mBus.frequency.value, now);
    mBus.frequency.linearRampToValueAtTime(targetFilterHz, now + 0.14);

    // Give the entry sting a clean micro-beat before the new loop begins (skip when Stage 1 sting already played or on preview)
    const stingLeadSec = opts?.skipStingLead
      ? 0.07
      : nextMode === 'victory'
      ? 0.56
      : nextMode === 'two_pairs'
      ? 0.42
      : nextMode === 'final_mission'
      ? 0.36
      : nextMode === 'bonus'
      ? 0.3
      : nextMode === 'special_positive'
      ? 0.38
      : nextMode === 'special_negative'
      ? 0.32
      : 0.26;
    if (!switchingLoops || modalSchedulerId === null) {
      startModalLoopScheduler(ac, stingLeadSec);
    } else {
      modalStepIndex = 0;
      nextModalNoteTime = now + stingLeadSec;
    }

    mMaster.gain.cancelScheduledValues(now);
    mMaster.gain.setValueAtTime(Math.max(0.0001, mMaster.gain.value), now);
    if (musicEnabled && !document.hidden) {
      const rampSec =
        opts?.fadeInSec ??
        (nextMode === 'two_pairs' || nextMode === 'final_mission'
          ? 0.38
          : nextMode === 'victory'
          ? 0.42
          : 0.16);
      mMaster.gain.exponentialRampToValueAtTime(
        nextMode === 'bonus' || nextMode === 'special_positive' || nextMode === 'victory'
          ? 0.9
          : nextMode === 'final_mission'
          ? 0.68
          : nextMode === 'two_pairs'
          ? 0.86
          : 0.88,
        now + rampSec
      );
    }
  } else {
    activeModalLoop = null;
    mMaster.gain.cancelScheduledValues(now);
    mMaster.gain.setValueAtTime(Math.max(0.0001, mMaster.gain.value), now);
    mMaster.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    stopModalLoopScheduler();
  }
}

function suspendAudioForBackground() {
  pauseMusicEngine();
  stopModalLoopScheduler();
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
    if (modalMasterGain) {
      const now = ctx.currentTime;
      modalMasterGain.gain.cancelScheduledValues(now);
      modalMasterGain.gain.setValueAtTime(0.0001, now);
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
  const { master, popupDuck, duck } = ensureMusicGraph(ac);
  const { master: mMaster } = ensureModalGraph(ac);

  const doFadeAndStart = () => {
    if (typeof document !== 'undefined' && document.hidden) return;
    const now = ac.currentTime;
    nextNoteTime = now + 0.1;

    duck.gain.cancelScheduledValues(now);
    duck.gain.setValueAtTime(1.0, now);

    if (musicVoiceDuckGain) {
      musicVoiceDuckGain.gain.cancelScheduledValues(now);
      musicVoiceDuckGain.gain.setValueAtTime(isVoiceDucked ? 0.31 : 1.0, now);
    }
    if (modalVoiceDuckGain) {
      modalVoiceDuckGain.gain.cancelScheduledValues(now);
      modalVoiceDuckGain.gain.setValueAtTime(isVoiceDucked ? 0.31 : 1.0, now);
    }

    popupDuck.gain.cancelScheduledValues(now);
    popupDuck.gain.setValueAtTime(modalMode === 'none' ? 1.0 : 0.0001, now);

    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(0.0001, now);
    if (musicEnabled) {
      master.gain.exponentialRampToValueAtTime(0.72, now + 0.26);
    }

    if (!isMusicRunning) {
      isMusicRunning = true;
      if (schedulerId === null) {
        schedulerId = window.setInterval(tickScheduler, 110);
      }
      tickScheduler();
    }

    if (activeModalLoop) {
      startModalLoopScheduler(ac);
      mMaster.gain.cancelScheduledValues(now);
      mMaster.gain.setValueAtTime(0.0001, now);
      if (musicEnabled) {
        mMaster.gain.exponentialRampToValueAtTime(0.85, now + 0.22);
      }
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

bindAudioLifecycle();

export function startMusicEngine() {
  bindAudioLifecycle();
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  ensureMusicGraph(ac);
  ensureModalGraph(ac);
  if (isMusicRunning) return;
  isMusicRunning = true;
  nextNoteTime = ac.currentTime + 0.08;
  if (schedulerId === null) {
    schedulerId = window.setInterval(tickScheduler, 110);
  }
  tickScheduler();
}

export function startMusicFromGesture() {
  bindAudioLifecycle();
  hasUserUnlocked = true;
  const ac = getCtx();
  if (!ac) return;
  const { master, popupDuck, duck } = ensureMusicGraph(ac);
  ensureModalGraph(ac);

  if (ac.state === 'suspended') {
    ac.resume().catch(() => {});
  }

  const now = ac.currentTime;
  nextNoteTime = now + 0.08;

  duck.gain.cancelScheduledValues(now);
  duck.gain.setValueAtTime(1.0, now);

  popupDuck.gain.cancelScheduledValues(now);
  popupDuck.gain.setValueAtTime(modalMode === 'none' ? 1.0 : 0.0001, now);

  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(0.0001, now);
  if (musicEnabled) {
    master.gain.exponentialRampToValueAtTime(0.72, now + 0.3);
  }

  if (!isMusicRunning) {
    isMusicRunning = true;
    if (schedulerId === null) {
      schedulerId = window.setInterval(tickScheduler, 110);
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
  ensureModalGraph(ac);
  if (!isMusicRunning) {
    startMusicEngine();
  }
}

// Warm wooden-tabletop SFX helper routed through low-pass bus
function warmTone(
  freq: number,
  offset: number,
  duration: number,
  volume = 0.07,
  type: OscillatorType = 'sine',
  endFreq?: number,
  attack = 0.016
) {
  if (!sfxEnabled) return;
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
  osc.stop(whenEnd(now, duration));
}

function whenEnd(start: number, duration: number) {
  return start + duration + 0.03;
}

function woodNote(freq: number, offset: number, duration: number, volume = 0.07) {
  warmTone(freq, offset, duration, volume, 'sine', undefined, 0.012);
  warmTone(freq, offset, duration * 0.55, volume * 0.35, 'triangle', undefined, 0.008);
}

export function playClick() {
  warmTone(290, 0, 0.065, 0.055, 'triangle', 195, 0.006);
  warmTone(435, 0.004, 0.04, 0.025, 'sine', 340, 0.005);
}

export function playCatSelect() {
  woodNote(392.0, 0, 0.14, 0.065);
  woodNote(493.88, 0.065, 0.2, 0.07);
}

export function playTurnNext() {
  warmTone(220, 0, 0.07, 0.042, 'triangle', 150, 0.006);
  woodNote(392.0, 0.05, 0.16, 0.048);
}

/** Playful pop-whoosh + 2 cheerful marimba notes + soft shimmering tail synced to ~1.46s turn overlay */
export function playPlayerTurnChange() {
  if (!sfxEnabled) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime;

  // Soft airy curtain whoosh spanning the entry & hold
  const src = ac.createBufferSource();
  src.buffer = getWhooshBuffer(ac);
  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.setValueAtTime(1.25, now);
  bp.frequency.setValueAtTime(380, now);
  bp.frequency.exponentialRampToValueAtTime(1380, now + 0.18);
  bp.frequency.exponentialRampToValueAtTime(520, now + 0.56);

  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.13, now + 0.1);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

  src.connect(bp);
  bp.connect(g);
  g.connect(dest);
  src.start(now);
  src.stop(now + 0.62);

  // Two cheerful rising wooden marimba notes with a soft resonant echo tail
  woodNote(392.0, 0.11, 0.24, 0.082); // G4
  woodNote(523.25, 0.22, 0.42, 0.092); // C5
  warmTone(783.99, 0.34, 0.68, 0.026, 'sine', undefined, 0.03); // airy G5 shimmer tail
}

export function playPair() {
  woodNote(329.63, 0, 0.18, 0.072);
  woodNote(440.0, 0.085, 0.28, 0.078);
}

export function playTriple() {
  // Level 1 (subtle): warm short rising chime + gentle sparkle overtone
  woodNote(329.63, 0, 0.17, 0.074);
  woodNote(440.0, 0.07, 0.18, 0.078);
  woodNote(493.88, 0.14, 0.34, 0.086);
  warmTone(659.25, 0.18, 0.36, 0.032, 'sine', undefined, 0.015);
}

export function playJackpot() {
  // Level 2 (clearly stronger): brief music duck + lush rising wooden fanfare + celesta chord glint
  if (sfxEnabled) {
    duckTemporarily(1120, 0.22);
    const ac = getCtx();
    if (ac) {
      const dest = ensureSfxBus(ac);
      const now = ac.currentTime;
      scheduleCelestaBell(ac, dest, NOTE_FREQ.G5, now + 0.28, 0.56, 0.056, true);
      scheduleCelestaBell(ac, dest, NOTE_FREQ.C6, now + 0.34, 0.68, 0.058, true);
    }
  }
  woodNote(261.63, 0, 0.2, 0.086);
  woodNote(329.63, 0.065, 0.2, 0.086);
  woodNote(392.0, 0.13, 0.22, 0.09);
  woodNote(493.88, 0.195, 0.38, 0.096);
  woodNote(587.33, 0.26, 0.54, 0.094);
}

/** Level 3 (biggest): grand golden D-major sparkle cascade played when opening "2 PARY" modal */
export function playTwoPairsOpen() {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  duckTemporarily(1150, 0.2);
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime;
  // Warm sustained D-major bed
  ['D3', 'F#3', 'A3'].forEach((n, idx) => {
    if (NOTE_FREQ[n]) {
      scheduleStoryOrganTone(ac, dest, NOTE_FREQ[n], now + idx * 0.02, 0.72, 0.044, 0.025);
    }
  });
  // Rising sparkling fanfare cascade
  woodNote(NOTE_FREQ.D4, 0, 0.2, 0.088);
  woodNote(NOTE_FREQ['F#4'], 0.06, 0.22, 0.09);
  woodNote(NOTE_FREQ.A4, 0.12, 0.26, 0.094);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.D5, now + 0.18, 0.55, 0.068, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ['F#5'], now + 0.24, 0.62, 0.066, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.A5, now + 0.3, 0.74, 0.068, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.D6, now + 0.36, 0.85, 0.056, true);
}

export function playMiss() {
  warmTone(246.94, 0, 0.13, 0.058, 'sine', 293.66, 0.01);
  warmTone(277.18, 0.1, 0.2, 0.052, 'triangle', 205, 0.012);
}

export function playPawTick(attemptNumber: number) {
  const freqs = [329.63, 392.0, 440.0, 493.88];
  const f = freqs[Math.min(Math.max(0, attemptNumber - 1), 3)];
  woodNote(f, 0, 0.13, 0.072);
}

/** Playful questioning "hmmm?!" sting when a sneaky Zadanie modal appears */
export function playChallengeAppear() {
  if (!sfxEnabled) return;
  // Subtle mischievous slide-up + curious dyad
  warmTone(220.0, 0, 0.14, 0.068, 'triangle', 311.13, 0.014); // A3 -> D#4 slide!
  warmTone(293.66, 0.11, 0.22, 0.065, 'triangle', 277.18, 0.012); // D4 -> C#4 wink
  warmTone(440.0, 0.13, 0.2, 0.032, 'sine', 466.16, 0.012); // curious question curl
}

export function playCoin() {
  woodNote(493.88, 0, 0.14, 0.068);
  woodNote(659.25, 0.075, 0.32, 0.076);
}

/** Warm 4-note sparkling "ta-daam!" treasure chord sting for Koci bonus */
export function playSurpriseOpen() {
  if (!sfxEnabled) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ac.destination;
  const now = ac.currentTime;
  // Bright F-Lydian sparkle chord: F5 -> A5 -> C6 -> E6
  scheduleCelestaBell(ac, dest, NOTE_FREQ.F5, now, 0.38, 0.06, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.A5, now + 0.055, 0.42, 0.06, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.C6, now + 0.11, 0.5, 0.065, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.E6, now + 0.17, 0.65, 0.058, true);
}

export function playLeaderChange() {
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
  if (!sfxEnabled) return;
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

  woodNote(493.88, 0.14, 0.2, 0.032);
  woodNote(659.25, 0.22, 0.26, 0.026);
}

/**
 * Distinct cheerful ascending alert fanfare ("ding-ding-fanfara") for final 3 rounds.
 * Louder than ordinary clicks, rising in pitch from 3 -> 2 -> 1 rounds left,
 * briefly ducking background music (~0.8s) so it clearly signals the finale!
 */
export function playFinalRoundChime(stage: 1 | 2 | 3) {
  if (!sfxEnabled) return;
  duckTemporarily(850, 0.26);

  if (stage === 1) {
    // 3 rounds left: G4 -> B4 -> D5
    woodNote(392.0, 0, 0.2, 0.095);
    woodNote(493.88, 0.11, 0.22, 0.1);
    woodNote(587.33, 0.22, 0.42, 0.11);
  } else if (stage === 2) {
    // 2 rounds left: A4 -> C#5 -> E5 -> A4
    woodNote(440.0, 0, 0.18, 0.1);
    woodNote(554.37, 0.1, 0.18, 0.105);
    woodNote(659.25, 0.2, 0.42, 0.115);
    warmTone(659.25, 0.2, 0.44, 0.04, 'sine', undefined, 0.015);
  } else {
    // Last round!: joyful 4-note fanfare B4 -> D5 -> F#5 -> G5
    woodNote(493.88, 0, 0.16, 0.105);
    woodNote(587.33, 0.095, 0.16, 0.11);
    woodNote(739.99, 0.19, 0.18, 0.115);
    woodNote(783.99, 0.29, 0.56, 0.125);
    warmTone(392.0, 0.29, 0.56, 0.055, 'triangle', undefined, 0.015);
  }
}

/** Very subtle single chime for a normal round transition (never ducks background music) */
export function playNormalRoundTick() {
  if (!sfxEnabled) return;
  woodNote(523.25, 0, 0.22, 0.036); // gentle soft C5 ping
}

/** Intro fanfare / comical slide played during Stage 1 of a Special Round */
export function playSpecialRoundIntro(tone: 'positive' | 'negative') {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime;

  if (tone === 'positive') {
    // Ceremonial warm "new chapter" bell-chord signal in F major bridging smoothly across 2s into the 3/4 waltz
    ['F3', 'A3', 'C4'].forEach((n, idx) => {
      if (NOTE_FREQ[n]) {
        scheduleStoryOrganTone(ac, dest, NOTE_FREQ[n], now + idx * 0.03, 1.85, 0.044, 0.06);
      }
    });
    scheduleCelestaBell(ac, dest, NOTE_FREQ.F4, now + 0.02, 0.56, 0.056, false);
    scheduleCelestaBell(ac, dest, NOTE_FREQ.A4, now + 0.16, 0.62, 0.058, false);
    scheduleCelestaBell(ac, dest, NOTE_FREQ.C5, now + 0.3, 0.72, 0.062, true);
    scheduleCelestaBell(ac, dest, NOTE_FREQ.F5, now + 0.46, 0.9, 0.058, true);
    scheduleCelestaBell(ac, dest, NOTE_FREQ.C5, now + 0.88, 0.72, 0.036, false);
  } else {
    // Playful comic downward slide ("uuuups!") with mischievous bounce bridging smoothly into the boing loop
    warmTone(466.16, 0, 0.26, 0.078, 'triangle', 233.08, 0.012);
    warmTone(349.23, 0.18, 0.38, 0.072, 'triangle', 174.61, 0.012);
    scheduleBoingBass(ac, dest, NOTE_FREQ.G2, now + 0.4, 0.38, 0.082, -3.5);
    scheduleBoingBass(ac, dest, NOTE_FREQ.D2, now + 0.86, 0.42, 0.064, -2.0);
  }
}

/** Short feedback chime when closing the Special Round card and applying scores to player cards */
export function playSpecialRoundApply(tone: 'positive' | 'negative') {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  if (tone === 'positive') {
    // Cheerful rising ping in F major
    woodNote(NOTE_FREQ.F4, 0, 0.14, 0.066);
    woodNote(NOTE_FREQ.A4, 0.08, 0.16, 0.072);
    woodNote(NOTE_FREQ.C5, 0.16, 0.28, 0.076);
  } else {
    // Soft affectionate "boop-boop"
    warmTone(NOTE_FREQ.C4, 0, 0.12, 0.064, 'triangle', NOTE_FREQ['A#3'], 0.01);
    warmTone(NOTE_FREQ.A3, 0.11, 0.2, 0.066, 'triangle', NOTE_FREQ.G3, 0.01);
  }
}

/** Gentle golden-violet opening sting when FinalMissionModal appears */
export function playFinalMissionOpen() {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime;
  scheduleStoryOrganTone(ac, dest, NOTE_FREQ.E3, now, 0.6, 0.032, 0.03);
  scheduleStoryOrganTone(ac, dest, NOTE_FREQ.B3, now + 0.02, 0.6, 0.028, 0.03);
  woodNote(NOTE_FREQ.G4, 0.02, 0.18, 0.064);
  woodNote(NOTE_FREQ.B4, 0.1, 0.24, 0.068);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.E5, now + 0.18, 0.52, 0.052, true);
}

let activeUnlockFanfareNodes: AudioScheduledSourceNode[] = [];
let activeUnlockFanfareBus: GainNode | null = null;
let activeUnlockFanfareFilter: BiquadFilterNode | null = null;

/** Immediately cuts any in-progress Final Mission unlock fanfare so fast modal close leaks zero audio. */
export function stopFinalMissionUnlockFanfare() {
  const prevNodes = activeUnlockFanfareNodes;
  const prevBus = activeUnlockFanfareBus;
  const prevFilter = activeUnlockFanfareFilter;
  activeUnlockFanfareNodes = [];
  activeUnlockFanfareBus = null;
  activeUnlockFanfareFilter = null;
  restoreModalTempDuckImmediate();

  if (prevBus && ctx) {
    try {
      const now = ctx.currentTime;
      prevBus.gain.cancelScheduledValues(now);
      prevBus.gain.setValueAtTime(Math.max(0.0001, prevBus.gain.value), now);
      prevBus.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
    } catch {
      // Ignore already-stopped nodes
    }
  }
  for (const node of prevNodes) {
    try {
      node.stop();
      node.disconnect();
    } catch {
      // Ignore already-stopped nodes
    }
  }
  if (prevBus || prevFilter) {
    window.setTimeout(() => {
      try {
        prevBus?.disconnect();
        prevFilter?.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    }, 50);
  }
}

/**
 * Distinct, joyful E-major "mission unlocked" fanfare (~0.76s) played ONLY on 1st entry (Variant A)
 * to FinalMissionModal. Routed through a brighter 4200Hz filter (bypassing the muted 1950Hz SFX bus)
 * and temporarily ducks background/modal music so phone speakers render it crisp and unmistakable.
 */
export function playFinalMissionUnlockFanfare() {
  stopFinalMissionUnlockFanfare();
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  if (ac.state === 'suspended') {
    void ac.resume().catch(() => {});
  }
  ensureMusicGraph(ac);
  ensureModalGraph(ac);

  duckTemporarily(860, 0.14);
  duckModalTemporarily(820, 0.14);

  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(4200, ac.currentTime);
  filter.Q.setValueAtTime(0.6, ac.currentTime);

  const bus = ac.createGain();
  bus.gain.setValueAtTime(1.0, ac.currentTime);
  bus.connect(filter);
  filter.connect(ac.destination);
  activeUnlockFanfareBus = bus;
  activeUnlockFanfareFilter = filter;

  const nodes: AudioScheduledSourceNode[] = [];
  const now = ac.currentTime;

  const addTone = (
    freq: number,
    offset: number,
    dur: number,
    vol: number,
    type: OscillatorType = 'sine',
    attack = 0.01
  ) => {
    const start = now + offset;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + attack);
    g.gain.exponentialRampToValueAtTime(vol * 0.42, start + Math.min(0.16, dur * 0.44));
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect(bus);
    osc.start(start);
    osc.stop(start + dur + 0.04);
    nodes.push(osc);
  };

  // Warm shimmering E-major brass/organ bed (distinct from C-major match victory fanfare)
  addTone(NOTE_FREQ.E3, 0, 0.68, 0.068, 'triangle', 0.025);
  addTone(NOTE_FREQ.B3, 0.012, 0.66, 0.056, 'triangle', 0.025);
  addTone(NOTE_FREQ['G#3'], 0.02, 0.64, 0.048, 'sine', 0.025);

  // Crisp rising golden fanfare motif: B4 -> E5 -> G#5 -> B5 + sparkling E6 crown
  addTone(NOTE_FREQ.B4, 0.0, 0.16, 0.12, 'triangle', 0.008);
  addTone(NOTE_FREQ.B4, 0.0, 0.16, 0.09, 'sine', 0.008);
  addTone(NOTE_FREQ.E5, 0.095, 0.19, 0.13, 'triangle', 0.008);
  addTone(NOTE_FREQ.E5, 0.095, 0.19, 0.095, 'sine', 0.008);
  addTone(NOTE_FREQ['G#5'], 0.195, 0.22, 0.135, 'sine', 0.008);
  addTone(NOTE_FREQ['G#5'], 0.195, 0.19, 0.072, 'triangle', 0.008);
  addTone(NOTE_FREQ.B5, 0.305, 0.44, 0.135, 'sine', 0.01);
  addTone(NOTE_FREQ.B5 * 2, 0.305, 0.26, 0.036, 'sine', 0.012);
  addTone(NOTE_FREQ.E6, 0.37, 0.4, 0.09, 'sine', 0.012);

  activeUnlockFanfareNodes = nodes;
}

/** Soft tactile xylophone tick when choosing a lucky die value (1-6) in FinalMissionModal */
export function playFinalMissionDieSelect(value: number) {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const scale = [392.0, 440.0, 493.88, 523.25, 587.33, 659.25];
  const idx = Math.min(Math.max(0, Math.round(value) - 1), scale.length - 1);
  const f = scale[idx];
  woodNote(f, 0, 0.13, 0.068);
  warmTone(f * 1.5, 0.015, 0.14, 0.022, 'sine', undefined, 0.008);
}

/** Joyful triumphant chord when completing the Final Mission ("Wypadła!") */
export function playFinalMissionSuccess() {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  duckTemporarily(1350, 0.22);
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime;
  ['G3', 'B3', 'D4'].forEach((n, idx) => {
    if (NOTE_FREQ[n]) {
      scheduleStoryOrganTone(ac, dest, NOTE_FREQ[n], now + idx * 0.018, 0.78, 0.038, 0.025);
    }
  });
  woodNote(NOTE_FREQ.G4, 0, 0.18, 0.082);
  woodNote(NOTE_FREQ.B4, 0.07, 0.2, 0.086);
  woodNote(NOTE_FREQ.D5, 0.14, 0.24, 0.09);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.G5, now + 0.22, 0.62, 0.066, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.B5, now + 0.28, 0.72, 0.062, true);
}

/** Warm, gentle, non-sad encouraging sound for Final Mission "Nie wypadła" */
export function playFinalMissionFail() {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  warmTone(NOTE_FREQ.E4, 0, 0.16, 0.052, 'sine', NOTE_FREQ.D4, 0.014);
  warmTone(NOTE_FREQ.D4, 0.13, 0.24, 0.048, 'triangle', NOTE_FREQ.B3, 0.016);
}

/** Short, joyful match victory fanfare played once on MatchWinnerScreen entry */
export function playMatchVictoryFanfare() {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  duckTemporarily(1300, 0.22);
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime;
  woodNote(NOTE_FREQ.C4, 0, 0.14, 0.076);
  woodNote(NOTE_FREQ.E4, 0.075, 0.14, 0.078);
  woodNote(NOTE_FREQ.G4, 0.15, 0.18, 0.084);
  woodNote(NOTE_FREQ.C5, 0.23, 0.42, 0.092);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.E5, now + 0.26, 0.52, 0.058, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.G5, now + 0.34, 0.64, 0.054, true);
}

/** Soft playful preview pop/click with gentle upward pitch when tapping a gadget tile */
export function playGadgetPreviewPop(tileIndex = 0) {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const lifts = [1.0, 1.12, 1.25];
  const mult = lifts[Math.min(Math.max(0, tileIndex), lifts.length - 1)];
  warmTone(280 * mult, 0, 0.075, 0.056, 'sine', 420 * mult, 0.008);
  woodNote(523.25 * mult, 0.018, 0.1, 0.042);
}

/** Joyful magical sparkle / level-up chord when equipping a new gadget ("Zakładam i dalej!") */
export function playGadgetEquipSparkle(opts?: { soft?: boolean }) {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime;
  const scale = opts?.soft ? 0.56 : 1.0;
  woodNote(NOTE_FREQ.D4, 0, 0.12, 0.066 * scale);
  woodNote(NOTE_FREQ['F#4'], 0.05, 0.14, 0.07 * scale);
  woodNote(NOTE_FREQ.A4, 0.1, 0.16, 0.074 * scale);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.D5, now + 0.13, 0.32, 0.054 * scale, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ['F#5'], now + 0.17, 0.36, 0.052 * scale, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.A5, now + 0.21, 0.42, 0.054 * scale, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.D6, now + 0.26, 0.48, 0.044 * scale, true);
}

/** Longer, warm tournament champion fanfare played once on SummaryScreen entry */
export function playTournamentChampionFanfare() {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  duckTemporarily(1950, 0.18);
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime;
  // Warm rising brass-like organ bed in F major
  ['F3', 'A3', 'C4'].forEach((n, idx) => {
    if (NOTE_FREQ[n]) {
      scheduleStoryOrganTone(ac, dest, NOTE_FREQ[n], now + idx * 0.03, 1.35, 0.04, 0.05);
    }
  });
  // Celebratory melodic flourish
  woodNote(NOTE_FREQ.F4, 0, 0.18, 0.08);
  woodNote(NOTE_FREQ.A4, 0.1, 0.18, 0.082);
  woodNote(NOTE_FREQ.C5, 0.2, 0.22, 0.086);
  woodNote(NOTE_FREQ.F5, 0.32, 0.44, 0.094);
  woodNote(NOTE_FREQ.E5, 0.46, 0.18, 0.078);
  woodNote(NOTE_FREQ.F5, 0.56, 0.68, 0.096);
  // Shimmering upper celesta crown
  scheduleCelestaBell(ac, dest, NOTE_FREQ.A5, now + 0.56, 0.78, 0.062, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.C6, now + 0.64, 0.92, 0.064, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.F6, now + 0.74, 1.05, 0.05, true);
}

/** 3 short, joyful crunchy nibbles (bandpass noise burst + crisp wood/tone snap) for solid cat meals. */
export function playMealCrunch() {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const noise = getNoiseBuffer(ac);
  const now = ac.currentTime;
  const offsets = [0, 0.165, 0.335];
  const centerHz = [2250, 2550, 2380];
  const toneHz = [420, 495, 560];

  offsets.forEach((off, i) => {
    const t = now + off;
    const src = ac.createBufferSource();
    src.buffer = noise;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(centerHz[i], t);
    bp.Q.setValueAtTime(2.6, t);
    const ng = ac.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(0.11, t + 0.01);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(dest);
    src.start(t);
    src.stop(t + 0.11);

    // Subtle cheerful tonal pop underneath each crunch
    warmTone(toneHz[i], off, 0.075, 0.052, 'triangle', toneHz[i] * 0.68, 0.007);
  });
}

/** 3 gentle, playful milk-lapping slurps (soft upward sine glides + tiny droplet pop) for milk meal. */
export function playMealSlurp() {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const noise = getNoiseBuffer(ac);
  const now = ac.currentTime;
  const offsets = [0, 0.19, 0.37];
  const startHz = [310, 345, 380];
  const endHz = [640, 710, 780];

  offsets.forEach((off, i) => {
    const t = now + off;
    // Soft upward liquid lap glide
    warmTone(startHz[i], off, 0.11, 0.064, 'sine', endHz[i], 0.022);
    // Tiny airy ripple hint
    const src = ac.createBufferSource();
    src.buffer = noise;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100 + i * 180, t);
    bp.frequency.exponentialRampToValueAtTime(1800 + i * 160, t + 0.09);
    bp.Q.setValueAtTime(3.2, t);
    const ng = ac.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(0.032, t + 0.025);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(dest);
    src.start(t);
    src.stop(t + 0.12);
  });
}

export function playMealEatSound(soundType: 'crunch' | 'slurp') {
  if (soundType === 'slurp') {
    playMealSlurp();
  } else {
    playMealCrunch();
  }
}

/** Gentle, joyful opening sparkle/whoosh played when MatchThemeOverlay reveals a new match theme. */
export function playMatchThemeIntro() {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime;

  // Soft airy curtain shimmer
  const src = ac.createBufferSource();
  src.buffer = getWhooshBuffer(ac);
  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.setValueAtTime(1.4, now);
  bp.frequency.setValueAtTime(420, now);
  bp.frequency.exponentialRampToValueAtTime(1500, now + 0.16);
  bp.frequency.exponentialRampToValueAtTime(640, now + 0.42);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.085, now + 0.08);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
  src.connect(bp);
  bp.connect(g);
  g.connect(dest);
  src.start(now);
  src.stop(now + 0.48);

  // Brief warm rising triad staying well underneath the upcoming Sulafat narrator voice
  woodNote(NOTE_FREQ.F4, 0.04, 0.18, 0.055);
  woodNote(NOTE_FREQ.A4, 0.1, 0.2, 0.058);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.C5, now + 0.16, 0.48, 0.048, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.F5, now + 0.22, 0.56, 0.042, true);
}

/** Playful soft wooden-box rattle when tapping a sleeping/waiting gift box. */
export function playGiftRattle() {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const noise = getNoiseBuffer(ac);
  const now = ac.currentTime;

  [0, 0.065, 0.13].forEach((off, i) => {
    const t = now + off;
    const src = ac.createBufferSource();
    src.buffer = noise;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600 + i * 260, t);
    bp.Q.setValueAtTime(3.2, t);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.075 - i * 0.012, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    src.connect(bp);
    bp.connect(g);
    g.connect(dest);
    src.start(t);
    src.stop(t + 0.06);
  });

  woodNote(NOTE_FREQ.G4, 0.01, 0.075, 0.042);
  woodNote(NOTE_FREQ.B4, 0.08, 0.08, 0.036);
}

/** Bright gentle two-note chime announcing a gift box is ready to open on turn start. */
export function playGiftReady() {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime;

  warmTone(NOTE_FREQ.E5, 0, 0.2, 0.075, 'triangle', NOTE_FREQ.E5 * 1.01, 0.01);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.G5, now + 0.08, 0.36, 0.06, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.C6, now + 0.16, 0.48, 0.064, true);
}

/**
 * Celebratory ~700 ms gift explosion SFX:
 * 0–200 ms rising tension shimmer -> crisp lid pop -> sparkling upward chime arpeggio.
 */
export function playGiftBurst() {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime;

  // Phase 1: 0–200 ms rising anticipation shimmer
  warmTone(280, 0.0, 0.21, 0.065, 'triangle', 680, 0.015);
  const shimmerSrc = ac.createBufferSource();
  shimmerSrc.buffer = getWhooshBuffer(ac);
  const shimmerBp = ac.createBiquadFilter();
  shimmerBp.type = 'bandpass';
  shimmerBp.Q.setValueAtTime(2.0, now);
  shimmerBp.frequency.setValueAtTime(520, now);
  shimmerBp.frequency.exponentialRampToValueAtTime(1900, now + 0.2);
  const shimmerG = ac.createGain();
  shimmerG.gain.setValueAtTime(0.0001, now);
  shimmerG.gain.exponentialRampToValueAtTime(0.075, now + 0.18);
  shimmerG.gain.exponentialRampToValueAtTime(0.0001, now + 0.23);
  shimmerSrc.connect(shimmerBp);
  shimmerBp.connect(shimmerG);
  shimmerG.connect(dest);
  shimmerSrc.start(now);
  shimmerSrc.stop(now + 0.25);

  // Phase 2: 205 ms crisp lid pop!
  const popAt = 0.205;
  warmTone(220, popAt, 0.12, 0.145, 'sine', 64, 0.006);
  const popNoise = ac.createBufferSource();
  popNoise.buffer = getNoiseBuffer(ac);
  const popBp = ac.createBiquadFilter();
  popBp.type = 'bandpass';
  popBp.frequency.setValueAtTime(1400, now + popAt);
  popBp.frequency.exponentialRampToValueAtTime(420, now + popAt + 0.12);
  popBp.Q.setValueAtTime(1.4, now + popAt);
  const popG = ac.createGain();
  popG.gain.setValueAtTime(0.0001, now + popAt);
  popG.gain.exponentialRampToValueAtTime(0.16, now + popAt + 0.008);
  popG.gain.exponentialRampToValueAtTime(0.0001, now + popAt + 0.13);
  popNoise.connect(popBp);
  popBp.connect(popG);
  popG.connect(dest);
  popNoise.start(now + popAt);
  popNoise.stop(now + popAt + 0.15);

  // Phase 3: 240–700 ms sparkling upward chime arpeggio
  const arpNotes = [
    NOTE_FREQ.C5,
    NOTE_FREQ.E5,
    NOTE_FREQ.G5,
    NOTE_FREQ.B5,
    NOTE_FREQ.C6,
    NOTE_FREQ.E6,
  ];
  arpNotes.forEach((freq, idx) => {
    const off = 0.24 + idx * 0.068;
    scheduleCelestaBell(ac, dest, freq, now + off, 0.42, 0.062 - idx * 0.004, true);
  });
}

/** Confident cheerful confirmation chord when tapping "Super, gram!" in GiftModal. */
export function playGiftConfirm() {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime;

  woodNote(NOTE_FREQ.F4, 0, 0.14, 0.075);
  woodNote(NOTE_FREQ.A4, 0.045, 0.16, 0.072);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.C5, now + 0.09, 0.32, 0.064, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.F5, now + 0.14, 0.4, 0.06, true);
}

/** Gentle playful nudge when tapping a combo tile before opening the ready gift. */
export function playGiftReminder() {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime;

  woodNote(NOTE_FREQ.E4, 0, 0.09, 0.062);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.G5, now + 0.06, 0.24, 0.048, true);
}

/** Upbeat two-hop fanfare when "Jeszcze jeden rzut!" triggers for double_turn. */
export function playGiftDoubleTurnNext() {
  if (!sfxEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ac = getCtx();
  if (!ac) return;
  const dest = ensureSfxBus(ac);
  const now = ac.currentTime;

  woodNote(NOTE_FREQ.C5, 0, 0.13, 0.072);
  woodNote(NOTE_FREQ.E5, 0.07, 0.14, 0.075);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.G5, now + 0.13, 0.3, 0.064, true);
  scheduleCelestaBell(ac, dest, NOTE_FREQ.C6, now + 0.2, 0.44, 0.066, true);
}

