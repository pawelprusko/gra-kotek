import {
  CAT_SOUND_CLIP_IDS,
  FEEDING_INTRO_FIRST_CLIP_IDS,
  FEEDING_INTRO_NEXT_CLIP_IDS,
  FEEDING_REACT_CLIPS,
  getRoundNumberClipId,
  getVoiceClip,
  getVoiceClipsByCategory,
  ROUND_LEFT_CLIP_IDS,
  START_GAME_CLIP_IDS,
  WELCOME_CLIP_IDS,
  WIZARD_NEXT_CLIP_IDS,
} from '../data/voiceManifest';
import { setVoiceDucking } from '../game/audioEngine';

const VOICE_BASE_URL = '/audio/voice/';
const LONG_FADE_OUT_SEC = 0.1; // ~100ms smooth fade-out when switching step/screen
const MAX_WAIT_FOR_CAT_MS = 1200; // never let a queued long line stall forever

type VoiceListener = (activeClipId: string | null) => void;

interface ActivePlayback {
  clipId: string;
  source: AudioBufferSourceNode;
  gain: GainNode;
  stopTimerId: number | null;
  onEnded?: () => void;
}

let audioCtx: AudioContext | null = null;
let voiceEnabled = true;
let lifecycleBound = false;
let preloadStarted = false;

const bufferCache = new Map<string, AudioBuffer>();
const inflightLoads = new Map<string, Promise<AudioBuffer | null>>();
const missingClips = new Set<string>();

let activeLong: ActivePlayback | null = null;
let activeCat: ActivePlayback | null = null;
let pendingLongClipId: string | null = null;
let pendingLongWaitTimer: number | null = null;
let longRequestToken = 0;

let lastWelcomeId: string | null = null;
let lastWizardNextId: string | null = null;
let lastStartGameId: string | null = null;
let lastFeedingIntroFirstId: string | null = null;
let lastFeedingIntroNextId: string | null = null;
let lastFeedingReactId: string | null = null;
const lastRoundLeftIds: Record<1 | 2 | 3, string | null> = { 1: null, 2: null, 3: null };
let pendingStartGameWaitTimer: number | null = null;
let pendingRoundAfterStart: { clipId: string; token: number } | null = null;
let startGameInFlightToken: number | null = null;
let catBag: string[] = [];
let lastCatId: string | null = null;
let consecutiveSilentTurns = 0;

const listeners = new Set<VoiceListener>();

function emitVoiceState() {
  const current = activeLong?.clipId ?? activeCat?.clipId ?? null;
  listeners.forEach((fn) => fn(current));
}

function syncDucking() {
  const isSpeaking = Boolean(activeLong || activeCat);
  setVoiceDucking(isSpeaking);
}

function getVoiceContext(): AudioContext | null {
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
  if (
    audioCtx.state === 'suspended' &&
    typeof document !== 'undefined' &&
    !document.hidden
  ) {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function clearPendingLong() {
  pendingLongClipId = null;
  if (pendingLongWaitTimer !== null) {
    window.clearTimeout(pendingLongWaitTimer);
    pendingLongWaitTimer = null;
  }
  pendingRoundAfterStart = null;
  if (pendingStartGameWaitTimer !== null) {
    window.clearTimeout(pendingStartGameWaitTimer);
    pendingStartGameWaitTimer = null;
  }
}

function stopPlayback(playback: ActivePlayback | null, fadeOutSec: number) {
  if (!playback) return;
  if (playback.stopTimerId !== null) {
    window.clearTimeout(playback.stopTimerId);
    playback.stopTimerId = null;
  }
  const cb = playback.onEnded;
  playback.onEnded = undefined;
  if (cb) cb();
  const ac = audioCtx;
  if (!ac) {
    try {
      playback.source.stop();
    } catch {
      // Ignore already-stopped nodes
    }
    return;
  }
  try {
    const now = ac.currentTime;
    playback.gain.gain.cancelScheduledValues(now);
    playback.gain.gain.setValueAtTime(Math.max(0.0001, playback.gain.gain.value), now);
    if (fadeOutSec > 0) {
      playback.gain.gain.exponentialRampToValueAtTime(0.0001, now + fadeOutSec);
      const node = playback.source;
      window.setTimeout(() => {
        try {
          node.stop();
          node.disconnect();
        } catch {
          // Ignore already-stopped nodes
        }
      }, Math.ceil(fadeOutSec * 1000) + 24);
    } else {
      playback.source.stop();
      playback.source.disconnect();
    }
  } catch {
    // Ignore stop errors
  }
}

function stopAllVoicesImmediate() {
  longRequestToken += 1;
  startGameInFlightToken = null;
  clearPendingLong();
  const prevLong = activeLong;
  const prevCat = activeCat;
  activeLong = null;
  activeCat = null;
  stopPlayback(prevLong, 0);
  stopPlayback(prevCat, 0);
  syncDucking();
  emitVoiceState();
}

function bindLifecycle() {
  if (
    lifecycleBound ||
    typeof window === 'undefined' ||
    typeof document === 'undefined'
  ) {
    return;
  }
  lifecycleBound = true;

  const onVisibilityChange = () => {
    if (document.hidden || document.visibilityState === 'hidden') {
      stopAllVoicesImmediate();
    }
  };
  const onPageHide = () => {
    stopAllVoicesImmediate();
  };

  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', onPageHide);
}

bindLifecycle();

async function fetchAndDecodeClip(clipId: string): Promise<AudioBuffer | null> {
  if (missingClips.has(clipId)) return null;
  const cached = bufferCache.get(clipId);
  if (cached) return cached;

  const existingPromise = inflightLoads.get(clipId);
  if (existingPromise) return existingPromise;

  const entry = getVoiceClip(clipId);
  if (!entry) return null;

  const url = `${VOICE_BASE_URL}${entry.filename}`;
  const promise = (async (): Promise<AudioBuffer | null> => {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        missingClips.add(clipId);
        return null;
      }
      const arrayBuf = await response.arrayBuffer();
      if (arrayBuf.byteLength < 64) {
        missingClips.add(clipId);
        return null;
      }
      const ac = getVoiceContext();
      if (!ac) return null;
      const decoded = await ac.decodeAudioData(arrayBuf.slice(0));
      bufferCache.set(clipId, decoded);
      return decoded;
    } catch {
      // Silently skip missing or unreadable WAV clips without breaking gameplay
      missingClips.add(clipId);
      return null;
    } finally {
      inflightLoads.delete(clipId);
    }
  })();

  inflightLoads.set(clipId, promise);
  return promise;
}

function flushPendingLongIfReady() {
  if (!pendingLongClipId) return;
  const nextId = pendingLongClipId;
  clearPendingLong();
  void startLongSpeechNow(nextId, longRequestToken);
}

function flushPendingRoundAfterStart() {
  if (!pendingRoundAfterStart) return;
  const { clipId, token } = pendingRoundAfterStart;
  pendingRoundAfterStart = null;
  if (pendingStartGameWaitTimer !== null) {
    window.clearTimeout(pendingStartGameWaitTimer);
    pendingStartGameWaitTimer = null;
  }
  if (token === longRequestToken) {
    playVoiceClip(clipId);
  }
}

async function startLongSpeechNow(
  clipId: string,
  token: number,
  onDone?: () => void,
  onStarted?: (durationMs: number) => void
): Promise<void> {
  let doneCalled = false;
  const finishCallback = () => {
    if (doneCalled) return;
    doneCalled = true;
    onDone?.();
  };

  if (!voiceEnabled) {
    if (startGameInFlightToken === token) {
      startGameInFlightToken = null;
      flushPendingRoundAfterStart();
    }
    finishCallback();
    return;
  }
  if (typeof document !== 'undefined' && document.hidden) {
    if (startGameInFlightToken === token) {
      startGameInFlightToken = null;
      flushPendingRoundAfterStart();
    }
    finishCallback();
    return;
  }

  const buffer = await fetchAndDecodeClip(clipId);
  if (!buffer) {
    if (startGameInFlightToken === token) {
      startGameInFlightToken = null;
      flushPendingRoundAfterStart();
    }
    finishCallback();
    return;
  }
  if (token !== longRequestToken) {
    if (startGameInFlightToken === token) {
      startGameInFlightToken = null;
    }
    finishCallback();
    return;
  }
  if (!voiceEnabled || (typeof document !== 'undefined' && document.hidden)) {
    if (startGameInFlightToken === token) {
      startGameInFlightToken = null;
      flushPendingRoundAfterStart();
    }
    finishCallback();
    return;
  }

  const ac = getVoiceContext();
  if (!ac) {
    if (startGameInFlightToken === token) {
      startGameInFlightToken = null;
      flushPendingRoundAfterStart();
    }
    finishCallback();
    return;
  }

  // Fade out previous long speech cleanly (~100ms)
  if (activeLong) {
    const prev = activeLong;
    activeLong = null;
    stopPlayback(prev, LONG_FADE_OUT_SEC);
  }

  const source = ac.createBufferSource();
  const gain = ac.createGain();
  source.buffer = buffer;
  gain.gain.setValueAtTime(1.0, ac.currentTime);
  source.connect(gain);
  gain.connect(ac.destination);

  const playback: ActivePlayback = {
    clipId,
    source,
    gain,
    stopTimerId: null,
    onEnded: finishCallback,
  };
  activeLong = playback;
  syncDucking();
  emitVoiceState();

  const finishLong = () => {
    if (playback.stopTimerId !== null) {
      window.clearTimeout(playback.stopTimerId);
      playback.stopTimerId = null;
    }
    if (activeLong === playback) {
      activeLong = null;
      syncDucking();
      emitVoiceState();
    }
    const cb = playback.onEnded;
    playback.onEnded = undefined;
    cb?.();
    if (startGameInFlightToken === token) {
      startGameInFlightToken = null;
      flushPendingRoundAfterStart();
    }
  };

  source.onended = finishLong;
  playback.stopTimerId = window.setTimeout(
    finishLong,
    Math.ceil(buffer.duration * 1000) + 320
  );

  try {
    source.start(0);
    onStarted?.(Math.ceil(buffer.duration * 1000));
  } catch {
    finishLong();
  }
}

function shuffleIds(ids: readonly string[]): string[] {
  const copy = [...ids];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickNoRepeat(ids: readonly string[], lastId: string | null): string {
  if (ids.length <= 1) return ids[0];
  const candidates = lastId ? ids.filter((id) => id !== lastId) : [...ids];
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function drawNextCatSoundId(): string {
  if (catBag.length === 0) {
    catBag = shuffleIds(CAT_SOUND_CLIP_IDS);
    // Guarantee no repeat across refill boundary
    if (catBag.length > 1 && catBag[0] === lastCatId) {
      const swapIdx = 1 + Math.floor(Math.random() * (catBag.length - 1));
      [catBag[0], catBag[swapIdx]] = [catBag[swapIdx], catBag[0]];
    }
  }
  const nextId = catBag.shift()!;
  lastCatId = nextId;
  return nextId;
}

export function subscribeVoiceState(listener: VoiceListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getVoiceEnabled(): boolean {
  return voiceEnabled;
}

export function setVoiceEnabled(enabled: boolean) {
  voiceEnabled = enabled;
  if (!enabled) {
    longRequestToken += 1;
    clearPendingLong();
    if (activeLong) {
      const prev = activeLong;
      activeLong = null;
      stopPlayback(prev, LONG_FADE_OUT_SEC);
    }
    if (activeCat) {
      const prevCat = activeCat;
      activeCat = null;
      stopPlayback(prevCat, 0.08);
    }
    syncDucking();
    emitVoiceState();
  }
}

export function preloadCoreVoices() {
  if (preloadStarted || typeof window === 'undefined') return;
  preloadStarted = true;
  getVoiceContext();
  const clipsToPreload = [
    ...getVoiceClipsByCategory('core'),
    ...getVoiceClipsByCategory('rounds'),
    ...getVoiceClipsByCategory('events').filter((clip) => !clip.id.startsWith('special_')),
  ];
  // Decode lazily in gentle micro-batches so startup stays silky smooth
  clipsToPreload.forEach((clip, idx) => {
    window.setTimeout(() => {
      void fetchAndDecodeClip(clip.id);
    }, idx * 85);
  });
}

/** Plays a clip on the interruptible longSpeechChannel (waits briefly if a cat sound is currently playing). */
export function playVoiceClip(clipId: string) {
  bindLifecycle();
  if (!voiceEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  if (!getVoiceClip(clipId)) return;
  getVoiceContext();

  longRequestToken += 1;
  const token = longRequestToken;
  clearPendingLong();

  // Never overlap a queued long line on top of an active non-interruptible cat sound
  if (activeCat) {
    pendingLongClipId = clipId;
    pendingLongWaitTimer = window.setTimeout(() => {
      pendingLongWaitTimer = null;
      if (pendingLongClipId === clipId && token === longRequestToken) {
        pendingLongClipId = null;
        void startLongSpeechNow(clipId, token);
      }
    }, MAX_WAIT_FOR_CAT_MS);
    return;
  }

  // Begin fading out any existing long speech right away while next clip resolves
  if (activeLong && activeLong.clipId !== clipId) {
    const prev = activeLong;
    activeLong = null;
    stopPlayback(prev, LONG_FADE_OUT_SEC);
    syncDucking();
    emitVoiceState();
  }

  void startLongSpeechNow(clipId, token);
}

/**
 * Plays a voice clip and invokes `onDone` once playback finishes, is interrupted, or falls back
 * after `fallbackMs` (so tie transitions never cut off a compliment and muted devices never hang).
 */
export function playVoiceClipWithCompletion(
  clipId: string,
  onDone: () => void,
  fallbackMs = 2500
): () => void {
  bindLifecycle();
  let settled = false;
  let fallbackTimer: number | null = null;

  const settle = () => {
    if (settled) return;
    settled = true;
    if (fallbackTimer !== null) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    onDone();
  };

  if (
    !voiceEnabled ||
    (typeof document !== 'undefined' && document.hidden) ||
    !getVoiceClip(clipId)
  ) {
    fallbackTimer = window.setTimeout(settle, 350);
    return () => {
      settled = true;
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    };
  }

  getVoiceContext();
  longRequestToken += 1;
  const token = longRequestToken;
  clearPendingLong();

  // Safety fallback if load/decode/playback fails, stalls on mobile Safari, or stays muted
  fallbackTimer = window.setTimeout(settle, fallbackMs);

  if (activeLong && activeLong.clipId !== clipId) {
    const prev = activeLong;
    activeLong = null;
    stopPlayback(prev, LONG_FADE_OUT_SEC);
    syncDucking();
    emitVoiceState();
  }

  void startLongSpeechNow(clipId, token, settle, (durationMs) => {
    if (settled) return;
    if (fallbackTimer !== null) {
      window.clearTimeout(fallbackTimer);
    }
    // Extend safety timeout past the decoded clip duration so the final word is never cut off
    fallbackTimer = window.setTimeout(settle, Math.max(fallbackMs, durationMs + 450));
  });

  return () => {
    settled = true;
    if (fallbackTimer !== null) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
  };
}

/** Smoothly fades out only longSpeechChannel (NEVER interrupts catSoundChannel). */
export function stopLongSpeech() {
  longRequestToken += 1;
  startGameInFlightToken = null;
  clearPendingLong();
  if (!activeLong) return;
  const prev = activeLong;
  activeLong = null;
  stopPlayback(prev, LONG_FADE_OUT_SEC);
  syncDucking();
  emitVoiceState();
}

/** Non-interruptible short cat chirp on catSoundChannel (never stopped by rapid combo taps). */
export async function playCatSoundClip(clipId: string): Promise<void> {
  bindLifecycle();
  if (!voiceEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  if (activeCat) return; // never cut or stack over an active cat sound

  const buffer = await fetchAndDecodeClip(clipId);
  if (!buffer) return;
  if (!voiceEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  if (activeCat) return;

  const ac = getVoiceContext();
  if (!ac) return;

  const source = ac.createBufferSource();
  const gain = ac.createGain();
  source.buffer = buffer;
  gain.gain.setValueAtTime(1.0, ac.currentTime);
  source.connect(gain);
  gain.connect(ac.destination);

  const playback: ActivePlayback = { clipId, source, gain, stopTimerId: null };
  activeCat = playback;
  syncDucking();
  emitVoiceState();

  const finishCat = () => {
    if (activeCat === playback) {
      activeCat = null;
      syncDucking();
      emitVoiceState();
      flushPendingLongIfReady();
    }
  };

  source.onended = finishCat;
  playback.stopTimerId = window.setTimeout(
    finishCat,
    Math.ceil(buffer.duration * 1000) + 180
  );

  try {
    source.start(0);
  } catch {
    finishCat();
  }
}

export function playRandomWelcome() {
  const clipId = pickNoRepeat(WELCOME_CLIP_IDS, lastWelcomeId);
  lastWelcomeId = clipId;
  playVoiceClip(clipId);
}

export function playWizardStep(
  stepId: 'wizard_players' | 'wizard_length' | 'wizard_first_player'
) {
  playVoiceClip(stepId);
}

export function playRandomWizardNext() {
  const clipId = pickNoRepeat(WIZARD_NEXT_CLIP_IDS, lastWizardNextId);
  lastWizardNextId = clipId;
  playVoiceClip(clipId);
}

/** Plays a crisp game-start shout during the paw wipe into a fresh match (never on Resume). */
export function playRandomStartGame() {
  const clipId = pickNoRepeat(START_GAME_CLIP_IDS, lastStartGameId);
  lastStartGameId = clipId;
  playVoiceClip(clipId);
  // Track the exact request token started by playVoiceClip so round_01 can wait cleanly
  startGameInFlightToken = longRequestToken;
}

function waitForStartGameAndPlayRound(clipId: string) {
  bindLifecycle();
  if (!voiceEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  if (!getVoiceClip(clipId)) return;

  const isStartGameActive =
    startGameInFlightToken !== null ||
    Boolean(activeLong?.clipId.startsWith('start_game_'));

  if (!isStartGameActive) {
    playVoiceClip(clipId);
    return;
  }

  // Wait for start_game_* to finish (max ~1s), without incrementing longRequestToken yet
  const waitToken = longRequestToken;
  if (pendingStartGameWaitTimer !== null) {
    window.clearTimeout(pendingStartGameWaitTimer);
  }
  pendingRoundAfterStart = { clipId, token: waitToken };
  pendingStartGameWaitTimer = window.setTimeout(() => {
    pendingStartGameWaitTimer = null;
    if (pendingRoundAfterStart && pendingRoundAfterStart.token === waitToken) {
      const next = pendingRoundAfterStart.clipId;
      pendingRoundAfterStart = null;
      startGameInFlightToken = null;
      if (longRequestToken === waitToken) {
        playVoiceClip(next);
      }
    }
  }, 1000);
}

/** Plays the spoken announcement matching the round ribbon or final-3-rounds toast. */
export function playRoundAnnouncement(roundNum: number, totalRounds: number) {
  // Always announce Round 1 with round_01 (unless totalRounds === 1)
  if (roundNum === 1 && totalRounds > 1) {
    waitForStartGameAndPlayRound('round_01');
    return;
  }

  const remaining = totalRounds - roundNum + 1;
  if (remaining === 3 || remaining === 2 || remaining === 1) {
    const clipId = pickNoRepeat(ROUND_LEFT_CLIP_IDS[remaining], lastRoundLeftIds[remaining]);
    lastRoundLeftIds[remaining] = clipId;
    playVoiceClip(clipId);
    return;
  }

  playVoiceClip(getRoundNumberClipId(roundNum));
}

/** True while a game-start or round announcement clip is actively playing or waiting to play. */
export function isRoundVoiceActiveOrPending(): boolean {
  if (!voiceEnabled) return false;
  if (typeof document !== 'undefined' && document.hidden) return false;
  if (pendingRoundAfterStart !== null) return true;
  if (
    activeLong &&
    (activeLong.clipId.startsWith('round_') || activeLong.clipId.startsWith('start_game_'))
  ) {
    return true;
  }
  return false;
}

/**
 * Plays a short non-interruptible cat sound with ~62% probability,
 * enforcing a max-2-silent-turns safety net (3rd turn guaranteed to chirp).
 */
export function maybePlayTurnCatSound() {
  if (!voiceEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;

  const mustPlay = consecutiveSilentTurns >= 2;
  const shouldPlay = mustPlay || Math.random() < 0.62;

  if (!shouldPlay) {
    consecutiveSilentTurns += 1;
    return;
  }

  consecutiveSilentTurns = 0;
  const clipId = drawNextCatSoundId();
  void playCatSoundClip(clipId);
}

export function resetTurnCatSoundStreak() {
  consecutiveSilentTurns = 0;
}

/** Pure no-repeat picker for FeedingScreen intro voice clips (first vs next player). */
export function pickFeedingIntroClipId(isFirstCatInMatch: boolean): string {
  if (isFirstCatInMatch) {
    const id = pickNoRepeat(FEEDING_INTRO_FIRST_CLIP_IDS, lastFeedingIntroFirstId);
    lastFeedingIntroFirstId = id;
    return id;
  }
  const id = pickNoRepeat(FEEDING_INTRO_NEXT_CLIP_IDS, lastFeedingIntroNextId);
  lastFeedingIntroNextId = id;
  return id;
}

/** No-repeat picker returning both exact WAV clip ID and matching speech-bubble text. */
export function pickFeedingReactionClip(): { id: string; text: string } {
  const candidates = lastFeedingReactId
    ? FEEDING_REACT_CLIPS.filter((c) => c.id !== lastFeedingReactId)
    : [...FEEDING_REACT_CLIPS];
  const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? FEEDING_REACT_CLIPS[0];
  lastFeedingReactId = chosen.id;
  return chosen;
}

