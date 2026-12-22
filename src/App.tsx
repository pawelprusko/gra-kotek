import { useCallback, useEffect, useRef, useState } from 'react';
import { SplashScreen, type SplashStage } from './components/SplashScreen';
import { HomeScreen } from './components/HomeScreen';
import { WizardScreen } from './components/WizardScreen';
import { GameScreen } from './components/GameScreen';
import { SummaryScreen } from './components/SummaryScreen';
import { RulesModal } from './components/RulesModal';
import { PawTransitionOverlay, usePawTransition } from './components/PawTransition';
import { TurnTransitionOverlay } from './components/TurnTransitionOverlay';
import {
  COMBO_META,
  GAME_MODES,
  JACKPOT_BONUS,
  profilesToPlayers,
  type ActiveMatchState,
  type ActiveRoundEvent,
  type AppScreen,
  type ChallengeCard,
  type ComboType,
  type GameModeId,
  type Player,
  type PlayerProfile,
  type SavedSquad,
  type SurpriseStory,
  type TurnSnapshot,
} from './game/types';
import {
  createInitialEventState,
  maybeDrawChallenge,
  maybeDrawSurprise,
} from './game/events';
import {
  drawSpecialRoundCard,
  isSpecialRound,
  resolveSpecialRoundEvent,
} from './game/specialRounds';
import {
  clearActiveMatch,
  loadActiveMatch,
  loadAudioPrefs,
  loadLastSquad,
  loadSavedSquads,
  saveActiveMatch,
  saveAudioPrefs,
  saveLastSquad,
  saveSavedSquads,
  type LastSquadData,
} from './game/storage';
import {
  playPawWhoosh,
  playPlayerTurnChange,
  playSpecialRoundApply,
  playSpecialRoundIntro,
  playVictoryFanfare,
  setAudioPreferences,
  setModalMusicMode,
  setMusicMood,
  startMusicFromGesture,
  unlockAudio,
} from './game/audioEngine';
import {
  maybePlayTurnCatSound,
  playRandomStartGame,
  playRandomWelcome,
  preloadCoreVoices,
  setVoiceEnabled,
  stopLongSpeech,
} from './audio/mascotVoiceEngine';
import { useWakeLock } from './hooks/useWakeLock';

function computeLeaderIds(players: Player[]): string[] {
  const max = players.reduce((m, p) => Math.max(m, p.score), 0);
  if (max <= 0) return [];
  return players.filter((p) => p.score === max).map((p) => p.id);
}

export default function App() {
  const [initialPrefs] = useState(() => loadAudioPrefs());
  const [initialMatch] = useState<ActiveMatchState | null>(() => loadActiveMatch());
  const [initialLast] = useState<LastSquadData | null>(() => loadLastSquad());
  const [initialSquads] = useState<SavedSquad[]>(() => loadSavedSquads());

  const [splashStage, setSplashStage] = useState<SplashStage>('visible');
  const [hasEnteredApp, setHasEnteredApp] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [screen, setScreen] = useState<AppScreen>('HOME');
  const [wizardStartMode, setWizardStartMode] = useState<'full' | 'lastSquadMode'>('full');
  const [homeSlideBack, setHomeSlideBack] = useState(false);

  const {
    isTransitioning,
    transitionKey,
    transitionReducedMotion,
    runPawTransition,
  } = usePawTransition();

  // Keep screen awake once user enters the app and throughout gameplay
  const { requestWakeLock } = useWakeLock(hasEnteredApp || screen === 'PLAYING');

  const [musicEnabled, setMusicEnabled] = useState(initialPrefs.musicEnabled);
  const [sfxEnabled, setSfxEnabled] = useState(initialPrefs.sfxEnabled);
  const [voiceEnabled, setVoiceEnabledState] = useState(initialPrefs.voiceEnabled);

  const [activeMatch, setActiveMatch] = useState<ActiveMatchState | null>(initialMatch);
  const [lastSquad, setLastSquad] = useState<LastSquadData | null>(initialLast);
  const [savedSquads, setSavedSquads] = useState<SavedSquad[]>(initialSquads);

  // Summary snapshot after clearing activeMatch
  const [summaryData, setSummaryData] = useState<{
    players: Player[];
    roundsPlayed: number;
    modeId: GameModeId;
  } | null>(null);

  // Active turn transient overlays
  const [pendingChallenge, setPendingChallenge] = useState<ChallengeCard | null>(null);
  const [hadChallengeThisTurn, setHadChallengeThisTurn] = useState(false);
  const [pendingSurprise, setPendingSurprise] = useState<SurpriseStory | null>(null);
  const [pendingSurpriseBasePoints, setPendingSurpriseBasePoints] = useState(0);
  const [pendingSnapshotRef, setPendingSnapshotRef] = useState<TurnSnapshot | null>(null);
  const [specialRoundPending, setSpecialRoundPending] = useState<{
    event: ActiveRoundEvent;
    stage: 'intro' | 'modal';
  } | null>(null);
  const [specialRoundScoreFlashKey, setSpecialRoundScoreFlashKey] = useState(0);
  const [showRound1Ribbon, setShowRound1Ribbon] = useState(false);
  const [isRoundTransition, setIsRoundTransition] = useState(false);

  const turnAdvanceTimerRef = useRef<number | null>(null);
  const turnOverlayTimerRef = useRef<number | null>(null);
  const catSoundTimerRef = useRef<number | null>(null);
  const specialIntroTimerRef = useRef<number | null>(null);
  const specialMusicBridgeTimerRef = useRef<number | null>(null);
  const specialPostCloseTimerRef = useRef<number | null>(null);
  const roundTransitionKindRef = useRef<'none' | 'round1' | 'normal' | 'final' | 'special'>('none');
  const queuedTurnOverlayPlayerRef = useRef<Player | null>(null);
  const specialRoundPendingRef = useRef<{
    event: ActiveRoundEvent;
    stage: 'intro' | 'modal';
  } | null>(null);
  specialRoundPendingRef.current = specialRoundPending;
  const pendingChallengeRef = useRef<ChallengeCard | null>(null);
  pendingChallengeRef.current = pendingChallenge;
  const screenRef = useRef<AppScreen>(screen);
  screenRef.current = screen;
  const surpriseAcceptedRef = useRef(false);
  const lastAdvancedHistoryLenRef = useRef(-1);

  const [turnOverlay, setTurnOverlay] = useState<{
    player: Player;
    key: number;
    reducedMotion: boolean;
  } | null>(null);

  const clearSpecialRoundTimers = useCallback(() => {
    if (specialIntroTimerRef.current !== null) {
      window.clearTimeout(specialIntroTimerRef.current);
      specialIntroTimerRef.current = null;
    }
    if (specialMusicBridgeTimerRef.current !== null) {
      window.clearTimeout(specialMusicBridgeTimerRef.current);
      specialMusicBridgeTimerRef.current = null;
    }
    if (specialPostCloseTimerRef.current !== null) {
      window.clearTimeout(specialPostCloseTimerRef.current);
      specialPostCloseTimerRef.current = null;
    }
  }, []);

  const clearTurnOverlay = useCallback(() => {
    if (turnOverlayTimerRef.current !== null) {
      window.clearTimeout(turnOverlayTimerRef.current);
      turnOverlayTimerRef.current = null;
    }
    if (catSoundTimerRef.current !== null) {
      window.clearTimeout(catSoundTimerRef.current);
      catSoundTimerRef.current = null;
    }
    queuedTurnOverlayPlayerRef.current = null;
    setTurnOverlay(null);
  }, []);

  const runTurnTransition = useCallback(
    (nextPlayer: Player, opts?: { suppressCatSound?: boolean }) => {
      if (turnOverlayTimerRef.current !== null) {
        window.clearTimeout(turnOverlayTimerRef.current);
        turnOverlayTimerRef.current = null;
      }
      if (catSoundTimerRef.current !== null) {
        window.clearTimeout(catSoundTimerRef.current);
        catSoundTimerRef.current = null;
      }
      queuedTurnOverlayPlayerRef.current = null;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const durationMs = prefersReduced ? 550 : 1460;

      playPlayerTurnChange();
      setTurnOverlay((prev) => ({
        player: nextPlayer,
        key: (prev?.key ?? 0) + 1,
        reducedMotion: prefersReduced,
      }));

      turnOverlayTimerRef.current = window.setTimeout(() => {
        turnOverlayTimerRef.current = null;
        setTurnOverlay(null);
        if (!opts?.suppressCatSound) {
          catSoundTimerRef.current = window.setTimeout(() => {
            catSoundTimerRef.current = null;
            if (
              screenRef.current === 'PLAYING' &&
              !pendingChallengeRef.current &&
              !specialRoundPendingRef.current
            ) {
              maybePlayTurnCatSound();
            }
          }, 300);
        }
      }, durationMs);
    },
    []
  );

  // Sync audio prefs & persist
  useEffect(() => {
    setAudioPreferences(musicEnabled, sfxEnabled);
    setVoiceEnabled(voiceEnabled);
    saveAudioPrefs({ musicEnabled, sfxEnabled, voiceEnabled });
  }, [musicEnabled, sfxEnabled, voiceEnabled]);

  // Update music mood smoothly without interrupting melody
  useEffect(() => {
    if (screen === 'PLAYING') {
      setMusicMood('game');
    } else if (screen === 'SUMMARY') {
      setMusicMood('summary');
    } else {
      setModalMusicMode('none');
      setMusicMood('menu');
    }
  }, [screen]);

  // Cleanup turn timers on unmount
  useEffect(() => {
    return () => {
      if (turnAdvanceTimerRef.current !== null) {
        window.clearTimeout(turnAdvanceTimerRef.current);
      }
      if (turnOverlayTimerRef.current !== null) {
        window.clearTimeout(turnOverlayTimerRef.current);
      }
      if (catSoundTimerRef.current !== null) {
        window.clearTimeout(catSoundTimerRef.current);
      }
      clearSpecialRoundTimers();
    };
  }, [clearSpecialRoundTimers]);

  // Persist active match on every change
  useEffect(() => {
    if (activeMatch && screen === 'PLAYING') {
      saveActiveMatch(activeMatch);
    }
  }, [activeMatch, screen]);

  // Triggered synchronously inside the "Zaczynamy!" click gesture
  const handleSplashEnter = useCallback(() => {
    setHasEnteredApp(true);
    playPawWhoosh();
    startMusicFromGesture();
    preloadCoreVoices();
    playRandomWelcome();
    void requestWakeLock();
    setSplashStage('exiting');
  }, [requestWakeLock]);

  const handleSplashDone = useCallback(() => {
    setSplashStage('done');
  }, []);

  const handleToggleMusic = () => {
    unlockAudio();
    setMusicEnabled((prev) => !prev);
  };

  const handleToggleSfx = () => {
    unlockAudio();
    setSfxEnabled((prev) => !prev);
  };

  const handleToggleVoice = () => {
    unlockAudio();
    setVoiceEnabledState((prev) => !prev);
  };

  const clearPendingTurnOverlays = (opts?: { keepLongSpeech?: boolean }) => {
    if (turnAdvanceTimerRef.current !== null) {
      window.clearTimeout(turnAdvanceTimerRef.current);
      turnAdvanceTimerRef.current = null;
    }
    if (!opts?.keepLongSpeech) {
      stopLongSpeech();
    }
    clearTurnOverlay();
    clearSpecialRoundTimers();
    surpriseAcceptedRef.current = false;
    lastAdvancedHistoryLenRef.current = -1;
    roundTransitionKindRef.current = 'none';
    setIsRoundTransition(false);
    setSpecialRoundPending(null);
    setShowRound1Ribbon(false);
    setModalMusicMode('none');
    setPendingChallenge(null);
    setHadChallengeThisTurn(false);
    setPendingSurprise(null);
    setPendingSurpriseBasePoints(0);
    setPendingSnapshotRef(null);
  };

  const finishToSummary = (players: Player[], roundReached: number, modeId: GameModeId) => {
    setModalMusicMode('none');
    clearTurnOverlay();
    runPawTransition(
      () => {
        clearPendingTurnOverlays();
        clearActiveMatch();
        setActiveMatch(null);
        setSummaryData({ players, roundsPlayed: roundReached, modeId });
        setScreen('SUMMARY');
      },
      {
        onRevealed: () => {
          playVictoryFanfare();
        },
      }
    );
  };

  const advanceTurnAfterScoring = (
    match: ActiveMatchState,
    opts?: { fromBonus?: boolean }
  ) => {
    // Hard guard: never advance the same completed roll twice (prevents double TurnTransitionOverlay)
    if (lastAdvancedHistoryLenRef.current === match.history.length) return;
    lastAdvancedHistoryLenRef.current = match.history.length;

    const playerCount = match.players.length;
    const startIdx =
      typeof match.startingPlayerIndex === 'number' &&
      Number.isInteger(match.startingPlayerIndex) &&
      match.startingPlayerIndex >= 0 &&
      match.startingPlayerIndex < playerCount
        ? match.startingPlayerIndex
        : 0;
    const nextIdx = (match.currentPlayerIndex + 1) % playerCount;
    const isWrapping = nextIdx === startIdx;
    const nextRound = isWrapping ? match.round + 1 : match.round;

    // Auto-finish when planned rounds are completed (NO turn transition overlay!)
    if (isWrapping && match.round >= match.totalRounds) {
      finishToSummary(match.players, match.totalRounds, match.modeId);
      return;
    }

    const nextRoundsLeft = match.totalRounds - nextRound + 1;
    const triggeredSpecials = match.triggeredSpecialRounds ?? [];
    const startsSpecialRound =
      isWrapping &&
      isSpecialRound(nextRound, match.totalRounds) &&
      !triggeredSpecials.includes(nextRound);
    const startsFinalRound =
      match.totalRounds >= 4 && isWrapping && nextRoundsLeft >= 1 && nextRoundsLeft <= 3;

    const nextPlayer = match.players[nextIdx];
    const { challenge, nextState } = maybeDrawChallenge(
      match.eventState,
      nextPlayer.id,
      match.players.length,
      {
        isSpecialRoundStart: startsSpecialRound,
        currentRound: nextRound,
        totalRounds: match.totalRounds,
        playerCompletedTurns: nextPlayer.turnsPlayed,
        allPlayerIds: match.players.map((p) => p.id),
      }
    );

    const updatedMatch: ActiveMatchState = {
      ...match,
      currentPlayerIndex: nextIdx,
      round: nextRound,
      eventState: nextState,
      updatedAt: Date.now(),
    };
    const startsNormalRound = isWrapping && !startsSpecialRound && !startsFinalRound;

    if (startsSpecialRound) {
      const card = drawSpecialRoundCard(
        match.players,
        Boolean(match.lastSpecialRoundWasNegative)
      );
      const { event, updatedPlayers } = resolveSpecialRoundEvent(
        nextRound,
        card,
        match.players
      );
      const newLeaders = computeLeaderIds(updatedPlayers);

      const specialMatch: ActiveMatchState = {
        ...updatedMatch,
        players: updatedPlayers,
        leaderIds: newLeaders,
        triggeredSpecialRounds: [...triggeredSpecials, nextRound],
        activeRoundEvent: event,
        lastSpecialRoundWasNegative: card.tone === 'negative',
      };

      clearSpecialRoundTimers();
      roundTransitionKindRef.current = 'special';
      setIsRoundTransition(true);
      setModalMusicMode('hold');
      playSpecialRoundIntro(card.tone);
      setSpecialRoundPending({ event, stage: 'intro' });

      // Smoothly crossfade from Stage 1 sting into the card soundtrack halfway through the 2s intro
      const modalModeForTone =
        card.tone === 'positive' ? 'special_positive' : 'special_negative';
      specialMusicBridgeTimerRef.current = window.setTimeout(() => {
        specialMusicBridgeTimerRef.current = null;
        if (specialRoundPendingRef.current?.event.round === nextRound) {
          setModalMusicMode(modalModeForTone, { skipStingLead: true, fadeInSec: 0.95 });
        }
      }, 1000);

      // Hold Stage 1 clearly for ~2000ms (both normal and prefers-reduced-motion)
      const introMs = 2000;
      specialIntroTimerRef.current = window.setTimeout(() => {
        specialIntroTimerRef.current = null;
        setSpecialRoundPending((cur) =>
          cur && cur.event.round === nextRound ? { ...cur, stage: 'modal' } : cur
        );
      }, introMs);

      if (match.players.length > 1) {
        // Sequence: Neutral board + Special Round Intro (2s) -> Modal -> Score pops -> Turn Transition -> Player 1 theme
        queuedTurnOverlayPlayerRef.current = nextPlayer;
      }

      setActiveMatch(specialMatch);
      setHadChallengeThisTurn(Boolean(challenge));
      setPendingChallenge(challenge);
      return;
    }

    const finalMatch: ActiveMatchState = isWrapping
      ? { ...updatedMatch, activeRoundEvent: null }
      : updatedMatch;

    if (startsFinalRound || startsNormalRound) {
      // Enter calm neutral board theme during round announcement (multiplayer & solo)
      roundTransitionKindRef.current = startsFinalRound ? 'final' : 'normal';
      setIsRoundTransition(true);
      if (match.players.length > 1) {
        // Sequence: Neutral board + Round-start toast/ribbon FIRST -> Turn Transition (switches theme) -> Zadanie (if any)
        queuedTurnOverlayPlayerRef.current = nextPlayer;
      }
    } else if (match.players.length > 1) {
      // Within the same round: direct player-to-player transition unchanged
      roundTransitionKindRef.current = 'none';
      setIsRoundTransition(false);
      if (opts?.fromBonus) {
        setModalMusicMode('hold');
      }
      runTurnTransition(nextPlayer);
    } else if (opts?.fromBonus) {
      setModalMusicMode(challenge ? 'challenge' : 'none');
    }

    setActiveMatch(finalMatch);
    setHadChallengeThisTurn(Boolean(challenge));
    setPendingChallenge(challenge);
  };

  const handleCloseSpecialRound = () => {
    if (!specialRoundPending) return;
    const tone = specialRoundPending.event.card.tone;
    clearSpecialRoundTimers();
    setModalMusicMode('hold');
    playSpecialRoundApply(tone);
    setSpecialRoundPending(null);
    setSpecialRoundScoreFlashKey((k) => k + 1);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const popDelayMs = prefersReduced ? 420 : 920;

    specialPostCloseTimerRef.current = window.setTimeout(() => {
      specialPostCloseTimerRef.current = null;
      roundTransitionKindRef.current = 'none';
      setIsRoundTransition(false);
      if (queuedTurnOverlayPlayerRef.current) {
        const queued = queuedTurnOverlayPlayerRef.current;
        queuedTurnOverlayPlayerRef.current = null;
        runTurnTransition(queued);
      }
    }, popDelayMs);
  };

  const startNewMatch = (modeId: GameModeId, profiles: PlayerProfile[]) => {
    unlockAudio();
    playRandomStartGame();

    const modeMeta = GAME_MODES.find((m) => m.id === modeId) ?? GAME_MODES[1];
    const players = profilesToPlayers(profiles);
    const sameSquadAsLast =
      Boolean(lastSquad) &&
      lastSquad!.players.length === players.length &&
      lastSquad!.players.every((p, idx) => p.id === players[idx].id);
    const prevStart =
      typeof lastSquad?.lastStartingPlayerIndex === 'number' &&
      Number.isInteger(lastSquad.lastStartingPlayerIndex) &&
      lastSquad.lastStartingPlayerIndex >= 0 &&
      lastSquad.lastStartingPlayerIndex < players.length
        ? lastSquad.lastStartingPlayerIndex
        : null;
    const startingPlayerIndex =
      players.length <= 1
        ? 0
        : sameSquadAsLast && prevStart !== null
        ? (prevStart + 1) % players.length
        : Math.floor(Math.random() * players.length);
    const eventState = createInitialEventState(players.map((p) => p.id));

    // Hard opening rule: first player in Round 1 never gets a Zadanie (starts from 2nd player in turn order, or Round 2 in solo mode)
    const newMatch: ActiveMatchState = {
      modeId: modeMeta.id,
      totalRounds: modeMeta.rounds,
      players,
      currentPlayerIndex: startingPlayerIndex,
      startingPlayerIndex,
      round: 1,
      history: [],
      eventState,
      leaderIds: [],
      triggeredSpecialRounds: [],
      activeRoundEvent: null,
      lastSpecialRoundWasNegative: false,
      updatedAt: Date.now(),
    };

    const savedLast: LastSquadData = {
      players: profiles,
      modeId: modeMeta.id,
      lastStartingPlayerIndex: startingPlayerIndex,
    };

    runPawTransition(() => {
      clearPendingTurnOverlays({ keepLongSpeech: true });
      roundTransitionKindRef.current = 'round1';
      setIsRoundTransition(true);
      if (players.length > 1) {
        queuedTurnOverlayPlayerRef.current = players[startingPlayerIndex];
      }
      setShowRound1Ribbon(true);
      setHomeSlideBack(false);
      setLastSquad(savedLast);
      saveLastSquad(savedLast);
      setActiveMatch(newMatch);
      saveActiveMatch(newMatch);
      setHadChallengeThisTurn(false);
      setPendingChallenge(null);
      setScreen('PLAYING');
    });
  };

  const handleSaveSquad = (name: string, profiles: PlayerProfile[]) => {
    const newSquad: SavedSquad = {
      id: `sq-${Date.now()}`,
      name,
      players: profiles,
      updatedAt: Date.now(),
    };
    const next = [newSquad, ...savedSquads].slice(0, 12);
    setSavedSquads(next);
    saveSavedSquads(next);
  };

  const handleDeleteSquad = (id: string) => {
    const next = savedSquads.filter((s) => s.id !== id);
    setSavedSquads(next);
    saveSavedSquads(next);
  };

  const handleResolveChallenge = (completed: boolean) => {
    if (!activeMatch || !pendingChallenge) return;

    if (completed) {
      const curIdx = activeMatch.currentPlayerIndex;
      const updatedPlayers = activeMatch.players.map((p, idx) =>
        idx === curIdx
          ? {
              ...p,
              stats: {
                ...p.stats,
                challengesCompleted: p.stats.challengesCompleted + 1,
              },
            }
          : p
      );
      setActiveMatch({
        ...activeMatch,
        players: updatedPlayers,
        updatedAt: Date.now(),
      });
    }

    setPendingChallenge(null);
  };

  const handleSubmitTurn = (combo: ComboType, fromTwoPairs: boolean) => {
    if (!activeMatch) {
      return { hasSurprise: false, totalEarned: 0, isJackpot: false, leaderChanged: false };
    }

    if (turnAdvanceTimerRef.current !== null) {
      window.clearTimeout(turnAdvanceTimerRef.current);
      turnAdvanceTimerRef.current = null;
    }

    const curIdx = activeMatch.currentPlayerIndex;
    const curPlayer = activeMatch.players[curIdx];
    const basePoints = combo === 'none' ? 0 : COMBO_META[combo].points;
    const jackpotPoints = combo === 'quad' ? JACKPOT_BONUS : 0;
    const totalEarned = basePoints + jackpotPoints;

    // Balanced Koci bonus draw (hard rule: never alongside Zadanie in the same turn!)
    const { story, nextState } = maybeDrawSurprise(activeMatch.eventState, {
      isMiss: combo === 'none',
      isQuad: combo === 'quad',
      playerId: curPlayer.id,
      playerCompletedTurns: curPlayer.turnsPlayed + 1,
      playerCount: activeMatch.players.length,
      hadTaskThisTurn: Boolean(hadChallengeThisTurn || activeMatch.eventState.hadTaskThisTurn),
      currentRound: activeMatch.round,
      totalRounds: activeMatch.totalRounds,
    });

    const updatedPlayers = activeMatch.players.map((p, idx) => {
      if (idx !== curIdx) return p;
      return {
        ...p,
        score: p.score + totalEarned,
        turnsPlayed: p.turnsPlayed + 1,
        stats: {
          ...p.stats,
          pairs: p.stats.pairs + (combo === 'pair' ? 1 : 0),
          triples: p.stats.triples + (combo === 'triple' ? 1 : 0),
          quads: p.stats.quads + (combo === 'quad' ? 1 : 0),
          twoPairs: p.stats.twoPairs + (fromTwoPairs ? 1 : 0),
          misses: p.stats.misses + (combo === 'none' ? 1 : 0),
          bonusPoints: p.stats.bonusPoints + jackpotPoints,
        },
      };
    });

    const newLeaders = computeLeaderIds(updatedPlayers);
    const leaderChanged = newLeaders.join(',') !== activeMatch.leaderIds.join(',');

    const snapshot: TurnSnapshot = {
      playerId: curPlayer.id,
      playerIndex: curIdx,
      round: activeMatch.round,
      combo,
      fromTwoPairs,
      basePoints,
      jackpotPoints,
      goldenChallengePoints: 0,
      surprisePointsForPlayer: 0,
      surpriseAllPlayersPoints: 0,
      previousPlayers: activeMatch.players,
      previousRound: activeMatch.round,
      previousPlayerIndex: activeMatch.currentPlayerIndex,
      previousEventState: activeMatch.eventState,
      previousLeaderIds: activeMatch.leaderIds,
      previousTriggeredSpecialRounds: activeMatch.triggeredSpecialRounds ?? [],
      previousActiveRoundEvent: activeMatch.activeRoundEvent ?? null,
      previousLastSpecialRoundWasNegative: Boolean(activeMatch.lastSpecialRoundWasNegative),
    };

    const nextMatch: ActiveMatchState = {
      ...activeMatch,
      players: updatedPlayers,
      history: [...activeMatch.history, snapshot],
      eventState: nextState,
      leaderIds: newLeaders,
      updatedAt: Date.now(),
    };

    setActiveMatch(nextMatch);

    if (story) {
      // Score current player ONLY, do NOT advance active player or trigger TurnTransitionOverlay yet!
      surpriseAcceptedRef.current = false;
      setPendingSurprise(story);
      // Story #34 doubles ONLY base points (not +2 Czwórka bonus): e.g. 4*2 + 2 = 10
      setPendingSurpriseBasePoints(basePoints);
      setPendingSnapshotRef(snapshot);
      return {
        hasSurprise: true,
        totalEarned,
        isJackpot: combo === 'quad',
        leaderChanged,
      };
    }

    const delay = combo === 'quad' ? 1450 : 720;
    turnAdvanceTimerRef.current = window.setTimeout(() => {
      turnAdvanceTimerRef.current = null;
      advanceTurnAfterScoring(nextMatch);
    }, delay);

    return {
      hasSurprise: false,
      totalEarned,
      isJackpot: combo === 'quad',
      leaderChanged,
    };
  };

  const handleAcceptSurprise = () => {
    if (!activeMatch || !pendingSurprise || surpriseAcceptedRef.current) return;
    surpriseAcceptedRef.current = true;
    if (turnAdvanceTimerRef.current !== null) {
      window.clearTimeout(turnAdvanceTimerRef.current);
      turnAdvanceTimerRef.current = null;
    }

    const curIdx = activeMatch.currentPlayerIndex;
    const effect = pendingSurprise.effect;

    let updatedPlayers = activeMatch.players;
    if (effect.kind === 'flat') {
      updatedPlayers = activeMatch.players.map((p, idx) =>
        idx === curIdx
          ? {
              ...p,
              score: p.score + effect.points,
              stats: { ...p.stats, bonusPoints: p.stats.bonusPoints + effect.points },
            }
          : p
      );
    } else if (effect.kind === 'all') {
      updatedPlayers = activeMatch.players.map((p) => ({
        ...p,
        score: p.score + effect.pointsEach,
        stats: { ...p.stats, bonusPoints: p.stats.bonusPoints + effect.pointsEach },
      }));
    } else if (effect.kind === 'double') {
      const extra = pendingSurpriseBasePoints > 0 ? pendingSurpriseBasePoints : 2;
      updatedPlayers = activeMatch.players.map((p, idx) =>
        idx === curIdx
          ? {
              ...p,
              score: p.score + extra,
              stats: { ...p.stats, bonusPoints: p.stats.bonusPoints + extra },
            }
          : p
      );
    }

    const nextMatch: ActiveMatchState = {
      ...activeMatch,
      players: updatedPlayers,
      leaderIds: computeLeaderIds(updatedPlayers),
      updatedAt: Date.now(),
    };

    // Note: keep previousPlayers in history untouched so Undo reverts the whole turn cleanly
    if (pendingSnapshotRef) {
      void pendingSnapshotRef;
    }

    setPendingSurprise(null);
    setPendingSurpriseBasePoints(0);
    setPendingSnapshotRef(null);
    advanceTurnAfterScoring(nextMatch, { fromBonus: true });
  };

  const handleUndo = () => {
    if (!activeMatch || activeMatch.history.length === 0) return;
    clearPendingTurnOverlays();

    const last = activeMatch.history[activeMatch.history.length - 1];
    setHadChallengeThisTurn(Boolean(last.previousEventState.hadTaskThisTurn));
    setActiveMatch({
      ...activeMatch,
      players: last.previousPlayers,
      currentPlayerIndex: last.previousPlayerIndex,
      round: last.previousRound,
      eventState: last.previousEventState,
      leaderIds: last.previousLeaderIds,
      triggeredSpecialRounds: last.previousTriggeredSpecialRounds ?? [],
      activeRoundEvent: last.previousActiveRoundEvent ?? null,
      lastSpecialRoundWasNegative: Boolean(last.previousLastSpecialRoundWasNegative),
      history: activeMatch.history.slice(0, -1),
      updatedAt: Date.now(),
    });
  };

  const handleFinishEarly = () => {
    if (!activeMatch) return;
    finishToSummary(activeMatch.players, activeMatch.round, activeMatch.modeId);
  };

  const handlePlayAgainSameSquad = () => {
    if (lastSquad) {
      startNewMatch(lastSquad.modeId, lastSquad.players);
    } else if (summaryData) {
      const profiles: PlayerProfile[] = summaryData.players.map((p) => ({
        id: p.id,
        name: p.name,
        color: p.color,
        cat: p.cat,
      }));
      startNewMatch(summaryData.modeId, profiles);
    } else {
      runPawTransition(() => {
        setHomeSlideBack(false);
        setWizardStartMode('full');
        setScreen('WIZARD');
      });
    }
  };

  return (
    <>
      {/* Underlying full-viewport screen container (locked while splash covers viewport) */}
      <div
        className="relative w-full min-h-[100dvh] h-[100dvh] overflow-hidden"
        aria-hidden={splashStage === 'visible'}
      >
        {screen === 'HOME' && (
          <HomeScreen
            activeMatch={activeMatch}
            lastSquad={lastSquad}
            enterSlideBack={homeSlideBack}
            onOpenRules={() => setShowRules(true)}
            onResumeMatch={() => {
              unlockAudio();
              runPawTransition(() => {
                clearPendingTurnOverlays();
                setHadChallengeThisTurn(Boolean(activeMatch?.eventState.hadTaskThisTurn));
                setHomeSlideBack(false);
                setScreen('PLAYING');
              });
            }}
            onQuickStartLastSquad={() => {
              if (lastSquad) {
                unlockAudio();
                runPawTransition(() => {
                  setHomeSlideBack(false);
                  setWizardStartMode('lastSquadMode');
                  setScreen('WIZARD');
                });
              } else {
                runPawTransition(() => {
                  setHomeSlideBack(false);
                  setWizardStartMode('full');
                  setScreen('WIZARD');
                });
              }
            }}
            onStartNewWizard={() => {
              runPawTransition(() => {
                setHomeSlideBack(false);
                setWizardStartMode('full');
                setScreen('WIZARD');
              });
            }}
          />
        )}

        {screen === 'WIZARD' && (
          <WizardScreen
            initialModeId={lastSquad?.modeId ?? 'quick'}
            initialCount={lastSquad?.players.length ?? 2}
            modeSelectOnly={wizardStartMode === 'lastSquadMode' && Boolean(lastSquad)}
            preloadedSquad={lastSquad?.players}
            savedSquads={savedSquads}
            onOpenRules={() => setShowRules(true)}
            onCancelToHome={() => {
              setWizardStartMode('full');
              setHomeSlideBack(true);
              setScreen('HOME');
            }}
            onSaveSquad={handleSaveSquad}
            onDeleteSquad={handleDeleteSquad}
            onCompleteWizard={(modeId, chosenProfiles) => {
              setWizardStartMode('full');
              startNewMatch(modeId, chosenProfiles);
            }}
          />
        )}

        {screen === 'PLAYING' && activeMatch && (
          <GameScreen
            players={activeMatch.players}
            currentPlayerIndex={activeMatch.currentPlayerIndex}
            startingPlayerIndex={activeMatch.startingPlayerIndex ?? 0}
            round={activeMatch.round}
            totalRounds={activeMatch.totalRounds}
            leaderIds={activeMatch.leaderIds}
            canUndo={activeMatch.history.length > 0}
            musicEnabled={musicEnabled}
            sfxEnabled={sfxEnabled}
            voiceEnabled={voiceEnabled}
            pendingChallenge={pendingChallenge}
            pendingSurprise={pendingSurprise}
            pendingSurpriseBasePoints={pendingSurpriseBasePoints}
            isRevealed={!isTransitioning}
            isTurnTransitioning={Boolean(turnOverlay)}
            isRoundTransition={isRoundTransition}
            activeRoundEvent={activeMatch.activeRoundEvent ?? null}
            specialRoundPending={specialRoundPending}
            specialRoundScoreFlashKey={specialRoundScoreFlashKey}
            onCloseSpecialRound={handleCloseSpecialRound}
            showRound1Ribbon={showRound1Ribbon}
            onRound1RibbonConsumed={() => setShowRound1Ribbon(false)}
            onFinalBannerStateChange={(active) => {
              if (!active && roundTransitionKindRef.current === 'final') {
                roundTransitionKindRef.current = 'none';
                setIsRoundTransition(false);
                if (!specialRoundPendingRef.current && queuedTurnOverlayPlayerRef.current) {
                  const queued = queuedTurnOverlayPlayerRef.current;
                  queuedTurnOverlayPlayerRef.current = null;
                  runTurnTransition(queued);
                }
              }
            }}
            onNormalRibbonStateChange={(active) => {
              if (
                !active &&
                (roundTransitionKindRef.current === 'normal' ||
                  roundTransitionKindRef.current === 'round1')
              ) {
                const isRound1 = roundTransitionKindRef.current === 'round1';
                roundTransitionKindRef.current = 'none';
                setIsRoundTransition(false);
                if (!specialRoundPendingRef.current && queuedTurnOverlayPlayerRef.current) {
                  const queued = queuedTurnOverlayPlayerRef.current;
                  queuedTurnOverlayPlayerRef.current = null;
                  runTurnTransition(queued, isRound1 ? { suppressCatSound: true } : undefined);
                }
              }
            }}
            onToggleMusic={handleToggleMusic}
            onToggleSfx={handleToggleSfx}
            onToggleVoice={handleToggleVoice}
            onOpenRules={() => setShowRules(true)}
            isRulesOpen={showRules}
            onResolveChallenge={handleResolveChallenge}
            onSubmitTurn={handleSubmitTurn}
            onAcceptSurprise={handleAcceptSurprise}
            onUndo={handleUndo}
            onGoHome={() => {
              saveActiveMatch(activeMatch);
              clearTurnOverlay();
              setModalMusicMode('none');
              runPawTransition(() => {
                clearPendingTurnOverlays();
                setHomeSlideBack(false);
                setScreen('HOME');
              });
            }}
            onFinishGame={handleFinishEarly}
          />
        )}

        {screen === 'SUMMARY' && summaryData && (
          <SummaryScreen
            players={summaryData.players}
            roundsPlayed={summaryData.roundsPlayed}
            isRevealed={!isTransitioning}
            onPlayAgain={handlePlayAgainSameSquad}
            onNewGame={() => {
              setModalMusicMode('none');
              runPawTransition(() => {
                setHomeSlideBack(false);
                setWizardStartMode('full');
                setScreen('WIZARD');
              });
            }}
          />
        )}

        {showRules && (
          <RulesModal
            musicEnabled={musicEnabled}
            sfxEnabled={sfxEnabled}
            voiceEnabled={voiceEnabled}
            onToggleMusic={handleToggleMusic}
            onToggleSfx={handleToggleSfx}
            onToggleVoice={handleToggleVoice}
            onClose={() => setShowRules(false)}
          />
        )}
      </div>

      {splashStage !== 'done' && (
        <SplashScreen
          stage={splashStage}
          cat={lastSquad?.players[0]?.cat ?? 'gules'}
          color={lastSquad?.players[0]?.color ?? 'blekit'}
          onEnter={handleSplashEnter}
          onDone={handleSplashDone}
        />
      )}

      <PawTransitionOverlay
        activeKey={transitionKey}
        isTransitioning={isTransitioning}
        reducedMotion={transitionReducedMotion}
      />

      <TurnTransitionOverlay
        player={turnOverlay?.player ?? null}
        transitionKey={turnOverlay?.key ?? 0}
        reducedMotion={turnOverlay?.reducedMotion ?? false}
      />
    </>
  );
}
