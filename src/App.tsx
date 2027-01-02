import { useCallback, useEffect, useRef, useState } from 'react';
import { SplashScreen, type SplashStage } from './components/SplashScreen';
import { HomeScreen } from './components/HomeScreen';
import { WizardScreen } from './components/WizardScreen';
import { FeedingScreen } from './components/FeedingScreen';
import { GameScreen } from './components/GameScreen';
import { MatchWinnerScreen } from './components/MatchWinnerScreen';
import { SummaryScreen } from './components/SummaryScreen';
import { RulesModal } from './components/RulesModal';
import { PawTransitionOverlay, usePawTransition } from './components/PawTransition';
import { TurnTransitionOverlay } from './components/TurnTransitionOverlay';
import { PortraitLockOverlay } from './components/PortraitLockOverlay';
import { GiftModal } from './components/GiftModal';
import {
  COMBO_META,
  GAME_MODES,
  JACKPOT_BONUS,
  profilesToPlayers,
  TARGET_SCORE,
  type ActiveMatchState,
  type ActiveRoundEvent,
  type AppScreen,
  type ChallengeCard,
  type ComboType,
  type EquippedGadgets,
  type GadgetId,
  type GameModeId,
  type GiftCardId,
  type Player,
  type PlayerProfile,
  type SavedSquad,
  type SurpriseStory,
  type TargetWins,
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
  buildMatchWinnerUpdate,
  isEndgameState,
  needsFinalMission,
  syncFinalMissionFailedOnceState,
} from './game/tournament';
import { equipGadget } from './game/avatarGadgets';
import { drawMealPair } from './game/catMeals';
import { drawMatchThemeId } from './game/matchThemes';
import {
  cloneGiftPlanByPlayer,
  createInitialGiftPlanByPlayer,
  drawGiftCard,
  ensureGiftPlanForPlayers,
  isGiftReadyForPlayer,
} from './game/giftCards';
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
  playFinalMissionFail,
  playFinalMissionSuccess,
  playGiftDoubleTurnNext,
  playPawWhoosh,
  playPlayerTurnChange,
  playSpecialRoundApply,
  playSpecialRoundIntro,
  setAudioPreferences,
  setModalMusicMode,
  setMusicMood,
  startMusicFromGesture,
  unlockAudio,
} from './game/audioEngine';
import {
  maybePlayTurnCatSound,
  playRandomWelcome,
  playVoiceClip,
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
  const { requestWakeLock } = useWakeLock(
    hasEnteredApp || screen === 'FEEDING' || screen === 'PLAYING' || screen === 'MATCH_WINNER'
  );

  const [musicEnabled, setMusicEnabled] = useState(initialPrefs.musicEnabled);
  const [sfxEnabled, setSfxEnabled] = useState(initialPrefs.sfxEnabled);
  const [voiceEnabled, setVoiceEnabledState] = useState(initialPrefs.voiceEnabled);

  const [activeMatch, setActiveMatch] = useState<ActiveMatchState | null>(initialMatch);
  const [lastSquad, setLastSquad] = useState<LastSquadData | null>(initialLast);
  const [savedSquads, setSavedSquads] = useState<SavedSquad[]>(initialSquads);

  // Summary snapshot after clearing activeMatch at the end of a tournament
  const [summaryData, setSummaryData] = useState<{
    players: Player[];
    modeId: GameModeId;
    targetWins: TargetWins;
    matchesPlayed: number;
    tournamentWinsByPlayer: Record<string, number>;
    ownedGadgetsByPlayer: Record<string, GadgetId[]>;
    equippedGadgetsByPlayer: Record<string, EquippedGadgets>;
  } | null>(null);

  // Active turn transient overlays
  const [pendingChallenge, setPendingChallenge] = useState<ChallengeCard | null>(null);
  const [hadChallengeThisTurn, setHadChallengeThisTurn] = useState(false);
  const [pendingSurprise, setPendingSurprise] = useState<SurpriseStory | null>(null);
  const [pendingSurpriseBasePoints, setPendingSurpriseBasePoints] = useState(0);
  const [pendingSnapshotRef, setPendingSnapshotRef] = useState<TurnSnapshot | null>(null);
  const [finalMissionToast, setFinalMissionToast] = useState<{
    text: string;
    key: number;
  } | null>(null);
  const [specialRoundPending, setSpecialRoundPending] = useState<{
    event: ActiveRoundEvent;
    stage: 'intro' | 'modal';
  } | null>(null);
  const [specialRoundScoreFlashKey, setSpecialRoundScoreFlashKey] = useState(0);
  const [showMatchThemeIntro, setShowMatchThemeIntro] = useState(false);
  const [showRound1Ribbon, setShowRound1Ribbon] = useState(false);
  const [isRoundTransition, setIsRoundTransition] = useState(false);
  const [giftSkipExplosion, setGiftSkipExplosion] = useState(false);
  const [doubleTurnToast, setDoubleTurnToast] = useState<{
    text: string;
    key: number;
  } | null>(null);

  const turnAdvanceTimerRef = useRef<number | null>(null);
  const turnOverlayTimerRef = useRef<number | null>(null);
  const catSoundTimerRef = useRef<number | null>(null);
  const finalToastTimerRef = useRef<number | null>(null);
  const finalVoiceTimerRef = useRef<number | null>(null);
  const doubleTurnToastTimerRef = useRef<number | null>(null);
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
  const pendingFinalMissionRef = useRef<string | null>(null);
  pendingFinalMissionRef.current = activeMatch?.pendingFinalMissionPlayerId ?? null;
  const screenRef = useRef<AppScreen>(screen);
  screenRef.current = screen;
  const activeMatchRef = useRef<ActiveMatchState | null>(activeMatch);
  activeMatchRef.current = activeMatch;
  const surpriseAcceptedRef = useRef(false);
  const lastAdvancedHistoryLenRef = useRef(-1);

  const [turnOverlay, setTurnOverlay] = useState<{
    player: Player;
    equipped?: EquippedGadgets;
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
    (
      nextPlayer: Player,
      opts?: { suppressCatSound?: boolean; equipped?: EquippedGadgets }
    ) => {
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
        equipped: opts?.equipped,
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
              !specialRoundPendingRef.current &&
              !pendingFinalMissionRef.current &&
              !activeMatchRef.current?.pendingGiftCardId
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
    } else if (screen === 'SUMMARY' || screen === 'MATCH_WINNER') {
      setMusicMood('summary');
    } else {
      setModalMusicMode('none');
      setMusicMood('menu');
    }
  }, [screen]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (turnAdvanceTimerRef.current !== null) window.clearTimeout(turnAdvanceTimerRef.current);
      if (turnOverlayTimerRef.current !== null) window.clearTimeout(turnOverlayTimerRef.current);
      if (catSoundTimerRef.current !== null) window.clearTimeout(catSoundTimerRef.current);
      if (finalToastTimerRef.current !== null) window.clearTimeout(finalToastTimerRef.current);
      if (finalVoiceTimerRef.current !== null) window.clearTimeout(finalVoiceTimerRef.current);
      if (doubleTurnToastTimerRef.current !== null) {
        window.clearTimeout(doubleTurnToastTimerRef.current);
      }
      clearSpecialRoundTimers();
    };
  }, [clearSpecialRoundTimers]);

  // Persist active tournament state on every change in FEEDING, PLAYING and MATCH_WINNER
  useEffect(() => {
    if (
      activeMatch &&
      (screen === 'FEEDING' || screen === 'PLAYING' || screen === 'MATCH_WINNER')
    ) {
      saveActiveMatch(activeMatch);
    }
  }, [activeMatch, screen]);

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
    if (finalToastTimerRef.current !== null) {
      window.clearTimeout(finalToastTimerRef.current);
      finalToastTimerRef.current = null;
    }
    if (finalVoiceTimerRef.current !== null) {
      window.clearTimeout(finalVoiceTimerRef.current);
      finalVoiceTimerRef.current = null;
    }
    if (doubleTurnToastTimerRef.current !== null) {
      window.clearTimeout(doubleTurnToastTimerRef.current);
      doubleTurnToastTimerRef.current = null;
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
    setShowMatchThemeIntro(false);
    setShowRound1Ribbon(false);
    setFinalMissionToast(null);
    setDoubleTurnToast(null);
    setGiftSkipExplosion(false);
    setModalMusicMode('none');
    setPendingChallenge(null);
    setHadChallengeThisTurn(false);
    setPendingSurprise(null);
    setPendingSurpriseBasePoints(0);
    setPendingSnapshotRef(null);
  };

  const finishToTournamentSummary = (match: ActiveMatchState) => {
    const latestMatch = activeMatchRef.current ?? match;
    setModalMusicMode('none');
    clearTurnOverlay();
    runPawTransition(() => {
      clearPendingTurnOverlays();
      clearActiveMatch();
      setActiveMatch(null);
      activeMatchRef.current = null;
      setSummaryData({
        players: latestMatch.players,
        modeId: latestMatch.modeId,
        targetWins: latestMatch.targetWins,
        matchesPlayed: latestMatch.tournamentCurrentMatch,
        tournamentWinsByPlayer: latestMatch.tournamentWinsByPlayer,
        ownedGadgetsByPlayer: latestMatch.ownedGadgetsByPlayer,
        equippedGadgetsByPlayer: latestMatch.equippedGadgetsByPlayer,
      });
      setScreen('SUMMARY');
    });
  };

  const enterMatchWinnerScreen = (match: ActiveMatchState) => {
    const alreadyAwarded = Boolean(match.matchWinnerPhase?.matchWinsAwarded);
    const { nextWinsByPlayer, phase } = alreadyAwarded
      ? { nextWinsByPlayer: match.tournamentWinsByPlayer, phase: match.matchWinnerPhase! }
      : buildMatchWinnerUpdate(match);
    const updatedMatch: ActiveMatchState = {
      ...match,
      tournamentWinsByPlayer: nextWinsByPlayer,
      pendingFinalMissionPlayerId: null,
      matchWinnerPhase: phase,
      updatedAt: Date.now(),
    };

    setModalMusicMode('none');
    clearTurnOverlay();
    runPawTransition(() => {
      clearPendingTurnOverlays();
      setActiveMatch(updatedMatch);
      saveActiveMatch(updatedMatch);
      setScreen('MATCH_WINNER');
    });
  };

  const advanceTurnAfterScoring = (
    match: ActiveMatchState,
    opts?: { fromBonus?: boolean; forceAdvance?: boolean }
  ) => {
    // Hard guard: never advance the same completed roll twice (unless explicitly advancing after Final Mission)
    if (!opts?.forceAdvance && lastAdvancedHistoryLenRef.current === match.history.length) return;
    lastAdvancedHistoryLenRef.current = match.history.length;

    const playerCount = match.players.length;
    const nextIdx = (match.currentPlayerIndex + 1) % playerCount;
    const isWrapping = nextIdx === 0; // Always start every match and round from G1 (index 0)
    const nextRound = isWrapping ? match.round + 1 : match.round;

    // Equal-turns finish: when the round wraps AND at least one player finished Final Mission, resolve match winners!
    if (isWrapping && match.completedFinalPlayerIds.length > 0) {
      enterMatchWinnerScreen(match);
      return;
    }

    const triggeredSpecials = match.triggeredSpecialRounds ?? [];
    const startsSpecialRound =
      isWrapping &&
      isSpecialRound(nextRound) &&
      !triggeredSpecials.includes(nextRound);

    const nextPlayer = match.players[nextIdx];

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
      const updatedNextPlayer = updatedPlayers[nextIdx];

      // Check if Special Round puts G1 at >= TARGET_SCORE (or a penalty drops them below!)
      const nextNeedsFinal = needsFinalMission(
        updatedNextPlayer,
        match.targetScore,
        match.completedFinalPlayerIds
      );

      // Keep Turn 1 of Special Round free of Zadanie
      const { challenge, nextState } = maybeDrawChallenge(
        match.eventState,
        updatedNextPlayer.id,
        updatedPlayers.length,
        {
          isSpecialRoundStart: true,
          isEndgame: isEndgameState(updatedPlayers, match.targetScore),
          playerCompletedTurns: updatedNextPlayer.turnsPlayed,
          allPlayerIds: updatedPlayers.map((p) => p.id),
        }
      );

      const syncedFailedOnce = syncFinalMissionFailedOnceState(
        updatedPlayers,
        match.targetScore,
        match.finalMissionFailedOnceByPlayer
      );

      const specialMatch: ActiveMatchState = {
        ...match,
        players: updatedPlayers,
        currentPlayerIndex: nextIdx,
        round: nextRound,
        eventState: nextState,
        leaderIds: newLeaders,
        triggeredSpecialRounds: [...triggeredSpecials, nextRound],
        activeRoundEvent: event,
        lastSpecialRoundWasNegative: card.tone === 'negative',
        pendingFinalMissionPlayerId: nextNeedsFinal ? updatedNextPlayer.id : null,
        finalMissionFailedOnceByPlayer: syncedFailedOnce,
        pendingGiftCardId: null,
        pendingGiftPlayerId: null,
        activeGiftCardId: null,
        activeGiftPlayerId: null,
        doubleTurnRemaining: 0,
        doubleTurnStep: null,
        suppressEventsThisTurn: false,
        lastTurnOpenedGift: Boolean(
          match.activeGiftCardId &&
            match.activeGiftPlayerId === match.players[match.currentPlayerIndex]?.id
        ),
        updatedAt: Date.now(),
      };

      clearSpecialRoundTimers();
      roundTransitionKindRef.current = 'special';
      setIsRoundTransition(true);
      setModalMusicMode('hold');
      playSpecialRoundIntro(card.tone);
      setSpecialRoundPending({ event, stage: 'intro' });

      const modalModeForTone =
        card.tone === 'positive' ? 'special_positive' : 'special_negative';
      specialMusicBridgeTimerRef.current = window.setTimeout(() => {
        specialMusicBridgeTimerRef.current = null;
        if (specialRoundPendingRef.current?.event.round === nextRound) {
          setModalMusicMode(modalModeForTone, { skipStingLead: true, fadeInSec: 0.95 });
        }
      }, 1000);

      specialIntroTimerRef.current = window.setTimeout(() => {
        specialIntroTimerRef.current = null;
        setSpecialRoundPending((cur) =>
          cur && cur.event.round === nextRound ? { ...cur, stage: 'modal' } : cur
        );
      }, 2000);

      if (match.players.length > 1) {
        queuedTurnOverlayPlayerRef.current = updatedNextPlayer;
      }

      setActiveMatch(specialMatch);
      setHadChallengeThisTurn(Boolean(challenge));
      setPendingChallenge(challenge);
      return;
    }

    // Check if nextPlayer already has >= TARGET_SCORE (e.g. from an earlier Special Round or failed attempt)
    const nextNeedsFinal = needsFinalMission(
      nextPlayer,
      match.targetScore,
      match.completedFinalPlayerIds
    );

    const outgoingPlayer = match.players[match.currentPlayerIndex];
    const outgoingTurnOpenedGift = Boolean(
      match.activeGiftCardId &&
        outgoingPlayer &&
        match.activeGiftPlayerId === outgoingPlayer.id
    );
    const ensuredGiftPlan = ensureGiftPlanForPlayers(match.giftPlanByPlayer, match.players);
    const nextGiftReady =
      !nextNeedsFinal &&
      isGiftReadyForPlayer({
        plan: ensuredGiftPlan[nextPlayer.id],
        round: nextRound,
        score: nextPlayer.score,
        targetScore: match.targetScore,
        isDoubleTurnSecondRoll: false,
        lastTurnOpenedGift: outgoingTurnOpenedGift,
      });

    let challenge: ChallengeCard | null = null;
    let nextState = match.eventState;
    if (!nextNeedsFinal && !nextGiftReady) {
      const drawn = maybeDrawChallenge(
        match.eventState,
        nextPlayer.id,
        match.players.length,
        {
          isSpecialRoundStart: false,
          isEndgame: isEndgameState(match.players, match.targetScore),
          playerCompletedTurns: nextPlayer.turnsPlayed,
          allPlayerIds: match.players.map((p) => p.id),
        }
      );
      challenge = drawn.challenge;
      nextState = drawn.nextState;
    } else {
      nextState = { ...match.eventState, hadTaskThisTurn: false };
    }

    const syncedFailedOnce = syncFinalMissionFailedOnceState(
      match.players,
      match.targetScore,
      match.finalMissionFailedOnceByPlayer
    );

    const updatedMatch: ActiveMatchState = {
      ...match,
      currentPlayerIndex: nextIdx,
      round: nextRound,
      eventState: nextState,
      pendingFinalMissionPlayerId: nextNeedsFinal ? nextPlayer.id : null,
      finalMissionFailedOnceByPlayer: syncedFailedOnce,
      activeRoundEvent: isWrapping ? null : match.activeRoundEvent,
      giftPlanByPlayer: ensuredGiftPlan,
      pendingGiftCardId: null,
      pendingGiftPlayerId: null,
      activeGiftCardId: null,
      activeGiftPlayerId: null,
      doubleTurnRemaining: 0,
      doubleTurnStep: null,
      suppressEventsThisTurn: nextGiftReady,
      lastTurnOpenedGift: outgoingTurnOpenedGift,
      updatedAt: Date.now(),
    };

    if (isWrapping) {
      roundTransitionKindRef.current = 'normal';
      setIsRoundTransition(true);
      if (match.players.length > 1) {
        queuedTurnOverlayPlayerRef.current = nextPlayer;
      }
    } else if (match.players.length > 1) {
      roundTransitionKindRef.current = 'none';
      setIsRoundTransition(false);
      if (opts?.fromBonus) {
        setModalMusicMode('hold');
      }
      runTurnTransition(nextPlayer, {
        suppressCatSound: nextGiftReady,
        equipped: match.equippedGadgetsByPlayer[nextPlayer.id],
      });
    } else if (opts?.fromBonus) {
      setModalMusicMode(challenge ? 'challenge' : 'none');
    }

    setActiveMatch(updatedMatch);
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
        const m = activeMatchRef.current;
        const queuedGiftReady = Boolean(
          m &&
            isGiftReadyForPlayer({
              plan: m.giftPlanByPlayer?.[queued.id],
              round: m.round,
              score: queued.score,
              targetScore: m.targetScore,
              lastTurnOpenedGift: Boolean(m.lastTurnOpenedGift),
            })
        );
        runTurnTransition(queued, {
          suppressCatSound: queuedGiftReady,
          equipped: m?.equippedGadgetsByPlayer[queued.id],
        });
      }
    }, popDelayMs);
  };

  const startNewMatch = (modeId: GameModeId, profiles: PlayerProfile[]) => {
    unlockAudio();

    const modeMeta = GAME_MODES.find((m) => m.id === modeId) ?? GAME_MODES[1];
    const players = profilesToPlayers(profiles);
    const startingPlayerIndex = 0;
    const eventState = createInitialEventState(players.map((p) => p.id));

    const tournamentWinsByPlayer: Record<string, number> = {};
    const ownedGadgetsByPlayer: Record<string, GadgetId[]> = {};
    const equippedGadgetsByPlayer: Record<string, EquippedGadgets> = {};
    for (const p of players) {
      tournamentWinsByPlayer[p.id] = 0;
      ownedGadgetsByPlayer[p.id] = [];
      equippedGadgetsByPlayer[p.id] = {};
    }

    const initialMealPair = drawMealPair();
    const initialMatchThemeId = drawMatchThemeId();

    const newMatch: ActiveMatchState = {
      modeId: modeMeta.id,
      targetScore: TARGET_SCORE,
      lastTargetScore: TARGET_SCORE,
      targetWins: modeMeta.targetWins,
      tournamentCurrentMatch: 1,
      tournamentWinsByPlayer,
      ownedGadgetsByPlayer,
      equippedGadgetsByPlayer,
      finalRoundTriggered: false,
      completedFinalPlayerIds: [],
      pendingFinalMissionPlayerId: null,
      finalMissionFailedOnceByPlayer: {},
      matchWinnerPhase: null,
      phase: 'feeding',
      feedingPlayerIndex: 0,
      currentMealPairIds: initialMealPair,
      matchThemeId: initialMatchThemeId,
      matchThemeIntroShown: false,
      giftPlanByPlayer: createInitialGiftPlanByPlayer(players),
      pendingGiftCardId: null,
      pendingGiftPlayerId: null,
      activeGiftCardId: null,
      activeGiftPlayerId: null,
      doubleTurnRemaining: 0,
      doubleTurnStep: null,
      suppressEventsThisTurn: false,
      lastTurnOpenedGift: false,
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
      targetWins: modeMeta.targetWins,
    };

    runPawTransition(() => {
      clearPendingTurnOverlays();
      setHomeSlideBack(false);
      setLastSquad(savedLast);
      saveLastSquad(savedLast);
      activeMatchRef.current = newMatch;
      setActiveMatch(newMatch);
      saveActiveMatch(newMatch);
      setHadChallengeThisTurn(false);
      setPendingChallenge(null);
      setScreen('FEEDING');
    });
  };

  const finishFeedingIntoGame = (match: ActiveMatchState) => {
    stopLongSpeech();
    const playingMatch: ActiveMatchState = {
      ...match,
      phase: 'playing',
      feedingPlayerIndex: 0,
      currentMealPairIds: null,
      matchThemeId: match.matchThemeId ?? drawMatchThemeId(),
      updatedAt: Date.now(),
    };
    const needsThemeIntro = !playingMatch.matchThemeIntroShown;
    activeMatchRef.current = playingMatch;
    saveActiveMatch(playingMatch);

    runPawTransition(() => {
      clearPendingTurnOverlays();
      setIsRoundTransition(true);
      if (needsThemeIntro) {
        // Hold Round 1 voice & G1 turn overlay cleanly until MatchThemeOverlay closes!
        setShowMatchThemeIntro(true);
      } else {
        roundTransitionKindRef.current = 'round1';
        if (playingMatch.players.length > 1) {
          queuedTurnOverlayPlayerRef.current = playingMatch.players[0];
        }
        setShowRound1Ribbon(true);
      }
      setHomeSlideBack(false);
      setActiveMatch(playingMatch);
      setHadChallengeThisTurn(false);
      setPendingChallenge(null);
      setScreen('PLAYING');
    });
  };

  const handleDismissMatchThemeIntro = () => {
    const match = activeMatchRef.current ?? activeMatch;
    if (!match) {
      setShowMatchThemeIntro(false);
      setIsRoundTransition(false);
      return;
    }
    const updatedMatch: ActiveMatchState = {
      ...match,
      matchThemeIntroShown: true,
      updatedAt: Date.now(),
    };
    activeMatchRef.current = updatedMatch;
    saveActiveMatch(updatedMatch);
    setActiveMatch(updatedMatch);
    setShowMatchThemeIntro(false);

    if (updatedMatch.round === 1 && updatedMatch.history.length === 0) {
      roundTransitionKindRef.current = 'round1';
      setIsRoundTransition(true);
      if (updatedMatch.players.length > 1) {
        queuedTurnOverlayPlayerRef.current = updatedMatch.players[0];
      }
      setShowRound1Ribbon(true);
    } else {
      setIsRoundTransition(false);
    }
  };

  const handleAdvanceFeeding = () => {
    const match = activeMatchRef.current ?? activeMatch;
    if (!match) return;
    const nextIdx = (match.feedingPlayerIndex ?? 0) + 1;
    if (nextIdx < match.players.length) {
      const nextPair = drawMealPair();
      const updatedMatch: ActiveMatchState = {
        ...match,
        phase: 'feeding',
        feedingPlayerIndex: nextIdx,
        currentMealPairIds: nextPair,
        updatedAt: Date.now(),
      };
      activeMatchRef.current = updatedMatch;
      saveActiveMatch(updatedMatch);
      setActiveMatch(updatedMatch);
    } else {
      finishFeedingIntoGame(match);
    }
  };

  const handleToggleFeedingSound = () => {
    unlockAudio();
    const allMuted = !musicEnabled && !sfxEnabled && !voiceEnabled;
    setMusicEnabled(allMuted);
    setSfxEnabled(allMuted);
    setVoiceEnabledState(allMuted);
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

  const handleOpenGift = () => {
    const match = activeMatchRef.current ?? activeMatch;
    if (!match) return;
    if (match.pendingGiftCardId) return;
    const curPlayer = match.players[match.currentPlayerIndex];
    if (!curPlayer) return;

    const ensuredPlan = ensureGiftPlanForPlayers(match.giftPlanByPlayer, match.players);
    const playerPlan = ensuredPlan[curPlayer.id];
    const ready = isGiftReadyForPlayer({
      plan: playerPlan,
      round: match.round,
      score: curPlayer.score,
      targetScore: match.targetScore,
      isDoubleTurnSecondRoll:
        match.activeGiftCardId === 'double_turn' &&
        match.activeGiftPlayerId === curPlayer.id &&
        match.doubleTurnStep === 2,
      hasActiveGiftForPlayer: match.activeGiftPlayerId === curPlayer.id && Boolean(match.activeGiftCardId),
      lastTurnOpenedGift: Boolean(match.lastTurnOpenedGift),
    });
    if (!ready) return;

    unlockAudio();
    stopLongSpeech();

    const cardId: GiftCardId = drawGiftCard();
    const updatedPlan = {
      ...cloneGiftPlanByPlayer(ensuredPlan),
      [curPlayer.id]: {
        targetRound: playerPlan.targetRound,
        usedThisMatch: true,
      },
    };
    const updatedMatch: ActiveMatchState = {
      ...match,
      giftPlanByPlayer: updatedPlan,
      pendingGiftCardId: cardId,
      pendingGiftPlayerId: curPlayer.id,
      suppressEventsThisTurn: true,
      updatedAt: Date.now(),
    };

    setGiftSkipExplosion(false);
    activeMatchRef.current = updatedMatch;
    saveActiveMatch(updatedMatch);
    setActiveMatch(updatedMatch);
    setPendingChallenge(null);
    setHadChallengeThisTurn(false);
  };

  const handleConfirmGift = () => {
    const match = activeMatchRef.current ?? activeMatch;
    if (!match || !match.pendingGiftCardId) return;
    const cardId = match.pendingGiftCardId;
    const playerId = match.pendingGiftPlayerId ?? match.players[match.currentPlayerIndex]?.id ?? null;
    if (!playerId) return;

    const isDouble = cardId === 'double_turn';
    const updatedMatch: ActiveMatchState = {
      ...match,
      pendingGiftCardId: null,
      pendingGiftPlayerId: null,
      activeGiftCardId: cardId,
      activeGiftPlayerId: playerId,
      doubleTurnRemaining: isDouble ? 1 : 0,
      doubleTurnStep: isDouble ? 1 : null,
      suppressEventsThisTurn: true,
      updatedAt: Date.now(),
    };

    setGiftSkipExplosion(false);
    activeMatchRef.current = updatedMatch;
    saveActiveMatch(updatedMatch);
    setActiveMatch(updatedMatch);
  };

  const handleSubmitTurn = (combo: ComboType, fromTwoPairs: boolean) => {
    if (!activeMatch) {
      return {
        hasSurprise: false,
        totalEarned: 0,
        isJackpot: false,
        leaderChanged: false,
        triggersFinalMission: false,
        keptTurnForDouble: false,
      };
    }

    if (turnAdvanceTimerRef.current !== null) {
      window.clearTimeout(turnAdvanceTimerRef.current);
      turnAdvanceTimerRef.current = null;
    }

    const curIdx = activeMatch.currentPlayerIndex;
    const curPlayer = activeMatch.players[curIdx];
    const isActiveGiftForCur =
      Boolean(activeMatch.activeGiftCardId) &&
      activeMatch.activeGiftPlayerId === curPlayer.id;
    const isGoldenRoll = isActiveGiftForCur && activeMatch.activeGiftCardId === 'golden_roll';
    const isDoubleTurnFirstRoll =
      isActiveGiftForCur &&
      activeMatch.activeGiftCardId === 'double_turn' &&
      (activeMatch.doubleTurnRemaining ?? 0) > 0 &&
      activeMatch.doubleTurnStep === 1;
    const suppressEvents = Boolean(activeMatch.suppressEventsThisTurn || isActiveGiftForCur);

    const multiplier = isGoldenRoll ? 2 : 1;
    const basePoints = (combo === 'none' ? 0 : COMBO_META[combo].points) * multiplier;
    const jackpotPoints = (combo === 'quad' ? JACKPOT_BONUS : 0) * multiplier;
    const totalEarned = basePoints + jackpotPoints;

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

    // Balanced Koci bonus draw (hard rule: never alongside Zadanie OR during a Gift turn!)
    const { story, nextState } = suppressEvents
      ? { story: null, nextState: activeMatch.eventState }
      : maybeDrawSurprise(activeMatch.eventState, {
          isMiss: combo === 'none',
          isQuad: combo === 'quad',
          playerId: curPlayer.id,
          playerCompletedTurns: curPlayer.turnsPlayed + 1,
          playerCount: activeMatch.players.length,
          hadTaskThisTurn: Boolean(hadChallengeThisTurn || activeMatch.eventState.hadTaskThisTurn),
          isEndgame: isEndgameState(updatedPlayers, activeMatch.targetScore),
        });

    const newLeaders = computeLeaderIds(updatedPlayers);
    const leaderChanged = newLeaders.join(',') !== activeMatch.leaderIds.join(',');
    const triggersFinalMission =
      !story &&
      needsFinalMission(
        updatedPlayers[curIdx],
        activeMatch.targetScore,
        activeMatch.completedFinalPlayerIds
      );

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
      previousFinalRoundTriggered: activeMatch.finalRoundTriggered,
      previousCompletedFinalPlayerIds: activeMatch.completedFinalPlayerIds,
      previousPendingFinalMissionPlayerId: activeMatch.pendingFinalMissionPlayerId ?? null,
      previousFinalMissionFailedOnceByPlayer: {
        ...(activeMatch.finalMissionFailedOnceByPlayer ?? {}),
      },
      previousGiftPlanByPlayer: cloneGiftPlanByPlayer(activeMatch.giftPlanByPlayer),
      previousPendingGiftCardId: activeMatch.pendingGiftCardId ?? null,
      previousPendingGiftPlayerId: activeMatch.pendingGiftPlayerId ?? null,
      previousActiveGiftCardId: activeMatch.activeGiftCardId ?? null,
      previousActiveGiftPlayerId: activeMatch.activeGiftPlayerId ?? null,
      previousDoubleTurnRemaining: activeMatch.doubleTurnRemaining ?? 0,
      previousDoubleTurnStep: activeMatch.doubleTurnStep ?? null,
      previousSuppressEventsThisTurn: Boolean(activeMatch.suppressEventsThisTurn),
      previousLastTurnOpenedGift: Boolean(activeMatch.lastTurnOpenedGift),
    };

    const syncedFailedOnce = syncFinalMissionFailedOnceState(
      updatedPlayers,
      activeMatch.targetScore,
      activeMatch.finalMissionFailedOnceByPlayer
    );

    // If 1st roll of double_turn and player did NOT hit Final Mission, keep the same player for roll 2!
    const keepForSecondRoll = Boolean(isDoubleTurnFirstRoll && !triggersFinalMission && !story);

    const nextMatch: ActiveMatchState = {
      ...activeMatch,
      players: updatedPlayers,
      history: [...activeMatch.history, snapshot],
      eventState: nextState,
      leaderIds: newLeaders,
      pendingFinalMissionPlayerId: triggersFinalMission ? curPlayer.id : null,
      finalMissionFailedOnceByPlayer: syncedFailedOnce,
      activeGiftCardId: keepForSecondRoll ? 'double_turn' : triggersFinalMission ? null : activeMatch.activeGiftCardId,
      activeGiftPlayerId: keepForSecondRoll ? curPlayer.id : triggersFinalMission ? null : activeMatch.activeGiftPlayerId,
      doubleTurnRemaining: 0,
      doubleTurnStep: keepForSecondRoll ? 2 : null,
      suppressEventsThisTurn: keepForSecondRoll ? true : false,
      updatedAt: Date.now(),
    };

    activeMatchRef.current = nextMatch;
    saveActiveMatch(nextMatch);
    setActiveMatch(nextMatch);

    if (story) {
      surpriseAcceptedRef.current = false;
      setPendingSurprise(story);
      setPendingSurpriseBasePoints(basePoints);
      setPendingSnapshotRef(snapshot);
      return {
        hasSurprise: true,
        totalEarned,
        isJackpot: combo === 'quad',
        leaderChanged,
        triggersFinalMission: false,
        keptTurnForDouble: false,
      };
    }

    if (triggersFinalMission) {
      // Immediately open FinalMissionModal in this exact same turn (skips 2nd roll of double_turn)!
      return {
        hasSurprise: false,
        totalEarned,
        isJackpot: combo === 'quad',
        leaderChanged,
        triggersFinalMission: true,
        keptTurnForDouble: false,
      };
    }

    const delay = combo === 'quad' ? 1450 : 720;

    if (keepForSecondRoll) {
      turnAdvanceTimerRef.current = window.setTimeout(() => {
        turnAdvanceTimerRef.current = null;
        playGiftDoubleTurnNext();
        setDoubleTurnToast({ text: 'Jeszcze jeden rzut!', key: Date.now() });
        if (doubleTurnToastTimerRef.current !== null) {
          window.clearTimeout(doubleTurnToastTimerRef.current);
        }
        doubleTurnToastTimerRef.current = window.setTimeout(() => {
          doubleTurnToastTimerRef.current = null;
          setDoubleTurnToast(null);
        }, 1600);
      }, delay);
      return {
        hasSurprise: false,
        totalEarned,
        isJackpot: combo === 'quad',
        leaderChanged,
        triggersFinalMission: false,
        keptTurnForDouble: true,
      };
    }

    turnAdvanceTimerRef.current = window.setTimeout(() => {
      turnAdvanceTimerRef.current = null;
      advanceTurnAfterScoring(nextMatch);
    }, delay);

    return {
      hasSurprise: false,
      totalEarned,
      isJackpot: combo === 'quad',
      leaderChanged,
      triggersFinalMission: false,
      keptTurnForDouble: false,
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

    const triggersFinalMission = needsFinalMission(
      updatedPlayers[curIdx],
      activeMatch.targetScore,
      activeMatch.completedFinalPlayerIds
    );

    const syncedFailedOnce = syncFinalMissionFailedOnceState(
      updatedPlayers,
      activeMatch.targetScore,
      activeMatch.finalMissionFailedOnceByPlayer
    );

    const nextMatch: ActiveMatchState = {
      ...activeMatch,
      players: updatedPlayers,
      leaderIds: computeLeaderIds(updatedPlayers),
      pendingFinalMissionPlayerId: triggersFinalMission ? updatedPlayers[curIdx].id : null,
      finalMissionFailedOnceByPlayer: syncedFailedOnce,
      updatedAt: Date.now(),
    };

    if (pendingSnapshotRef) {
      void pendingSnapshotRef;
    }

    setPendingSurprise(null);
    setPendingSurpriseBasePoints(0);
    setPendingSnapshotRef(null);

    if (triggersFinalMission) {
      // Open FinalMissionModal immediately in this same turn right after accepting the bonus!
      setModalMusicMode('hold');
      setActiveMatch(nextMatch);
      return;
    }

    advanceTurnAfterScoring(nextMatch, { fromBonus: true });
  };

  const handleFinalMissionSuccess = () => {
    if (!activeMatch) return;
    const playerId = activeMatch.pendingFinalMissionPlayerId ?? activeMatch.players[activeMatch.currentPlayerIndex]?.id;
    if (!playerId) return;

    playFinalMissionSuccess();
    if (finalVoiceTimerRef.current !== null) {
      window.clearTimeout(finalVoiceTimerRef.current);
    }
    finalVoiceTimerRef.current = window.setTimeout(() => {
      finalVoiceTimerRef.current = null;
      playVoiceClip('final_mission_success');
    }, 240);

    const nextCompleted = activeMatch.completedFinalPlayerIds.includes(playerId)
      ? activeMatch.completedFinalPlayerIds
      : [...activeMatch.completedFinalPlayerIds, playerId];

    const updatedMatch: ActiveMatchState = {
      ...activeMatch,
      finalRoundTriggered: true,
      completedFinalPlayerIds: nextCompleted,
      pendingFinalMissionPlayerId: null,
      updatedAt: Date.now(),
    };

    setActiveMatch(updatedMatch);
    setFinalMissionToast({ text: 'Cel osiągnięty!', key: Date.now() });

    if (finalToastTimerRef.current !== null) {
      window.clearTimeout(finalToastTimerRef.current);
    }
    finalToastTimerRef.current = window.setTimeout(() => {
      finalToastTimerRef.current = null;
      setFinalMissionToast(null);
      advanceTurnAfterScoring(updatedMatch, { forceAdvance: true });
    }, 2200);
  };

  const handleFinalMissionFail = () => {
    if (!activeMatch) return;
    // Intentionally SFX-only (no TTS) so failure never overlaps the start of the next turn.
    stopLongSpeech();
    setModalMusicMode('none');
    playFinalMissionFail();
    const playerId =
      activeMatch.pendingFinalMissionPlayerId ??
      activeMatch.players[activeMatch.currentPlayerIndex]?.id;
    const updatedMatch: ActiveMatchState = {
      ...activeMatch,
      pendingFinalMissionPlayerId: null,
      finalMissionFailedOnceByPlayer: playerId
        ? { ...(activeMatch.finalMissionFailedOnceByPlayer ?? {}), [playerId]: true }
        : activeMatch.finalMissionFailedOnceByPlayer,
      updatedAt: Date.now(),
    };
    activeMatchRef.current = updatedMatch;
    saveActiveMatch(updatedMatch);
    setActiveMatch(updatedMatch);
    advanceTurnAfterScoring(updatedMatch, { forceAdvance: true });
  };

  const handleClaimGadgetReward = (playerId: string, gadgetId: GadgetId) => {
    if (!activeMatch || !activeMatch.matchWinnerPhase) return;
    const phase = activeMatch.matchWinnerPhase;
    const queue = phase.pendingRewardPlayerIds ?? [];
    const expectedPlayerId = queue[0] ?? phase.rewards[phase.currentRewardIndex]?.playerId;
    if (!expectedPlayerId || expectedPlayerId !== playerId) return;

    const targetRewardIndex = phase.rewards.findIndex(
      (entry) => entry.playerId === playerId && !entry.claimedGadgetId
    );
    if (targetRewardIndex === -1) return;
    const targetReward = phase.rewards[targetRewardIndex];
    if (!targetReward.choices.includes(gadgetId)) return;

    const currentOwned = activeMatch.ownedGadgetsByPlayer[playerId] ?? [];
    const nextOwned = currentOwned.includes(gadgetId)
      ? currentOwned
      : [...currentOwned, gadgetId];
    const nextEquipped = equipGadget(activeMatch.equippedGadgetsByPlayer[playerId], gadgetId);

    const nextRewards = phase.rewards.map((entry, idx) =>
      idx === targetRewardIndex ? { ...entry, claimedGadgetId: gadgetId } : entry
    );

    const nextPendingQueue =
      queue.length > 0
        ? queue.slice(1)
        : nextRewards
            .filter((entry) => !entry.claimedGadgetId && entry.choices.length > 0)
            .map((entry) => entry.playerId);

    const nextRewardIndex =
      nextPendingQueue.length > 0
        ? Math.max(
            0,
            nextRewards.findIndex(
              (entry) => entry.playerId === nextPendingQueue[0] && !entry.claimedGadgetId
            )
          )
        : nextRewards.length;

    const nextMatch: ActiveMatchState = {
      ...activeMatch,
      ownedGadgetsByPlayer: {
        ...activeMatch.ownedGadgetsByPlayer,
        [playerId]: nextOwned,
      },
      equippedGadgetsByPlayer: {
        ...activeMatch.equippedGadgetsByPlayer,
        [playerId]: nextEquipped,
      },
      matchWinnerPhase: {
        ...phase,
        rewards: nextRewards,
        pendingRewardPlayerIds: nextPendingQueue,
        currentRewardIndex: nextRewardIndex,
      },
      updatedAt: Date.now(),
    };

    activeMatchRef.current = nextMatch;
    setActiveMatch(nextMatch);
    saveActiveMatch(nextMatch);
  };

  const handleStartNextMatch = () => {
    if (!activeMatch) return;
    unlockAudio();

    const resetPlayers = profilesToPlayers(
      activeMatch.players.map((p) => ({
        id: p.id,
        name: p.name,
        color: p.color,
        cat: p.cat,
      }))
    );

    const nextMatchNumber = activeMatch.tournamentCurrentMatch + 1;

    const initialMealPair = drawMealPair();
    const initialMatchThemeId = drawMatchThemeId();

    const nextMatch: ActiveMatchState = {
      ...activeMatch,
      tournamentCurrentMatch: nextMatchNumber,
      players: resetPlayers,
      currentPlayerIndex: 0,
      startingPlayerIndex: 0,
      round: 1,
      history: [],
      eventState: createInitialEventState(resetPlayers.map((p) => p.id)),
      leaderIds: [],
      triggeredSpecialRounds: [],
      activeRoundEvent: null,
      lastSpecialRoundWasNegative: false,
      finalRoundTriggered: false,
      completedFinalPlayerIds: [],
      pendingFinalMissionPlayerId: null,
      finalMissionFailedOnceByPlayer: {},
      matchWinnerPhase: null,
      phase: 'feeding',
      feedingPlayerIndex: 0,
      currentMealPairIds: initialMealPair,
      matchThemeId: initialMatchThemeId,
      matchThemeIntroShown: false,
      giftPlanByPlayer: createInitialGiftPlanByPlayer(resetPlayers),
      pendingGiftCardId: null,
      pendingGiftPlayerId: null,
      activeGiftCardId: null,
      activeGiftPlayerId: null,
      doubleTurnRemaining: 0,
      doubleTurnStep: null,
      suppressEventsThisTurn: false,
      lastTurnOpenedGift: false,
      updatedAt: Date.now(),
    };

    runPawTransition(() => {
      clearPendingTurnOverlays();
      activeMatchRef.current = nextMatch;
      setActiveMatch(nextMatch);
      saveActiveMatch(nextMatch);
      setHadChallengeThisTurn(false);
      setPendingChallenge(null);
      setScreen('FEEDING');
    });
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
      finalRoundTriggered: Boolean(last.previousFinalRoundTriggered),
      completedFinalPlayerIds: last.previousCompletedFinalPlayerIds ?? [],
      pendingFinalMissionPlayerId: last.previousPendingFinalMissionPlayerId ?? null,
      finalMissionFailedOnceByPlayer: last.previousFinalMissionFailedOnceByPlayer ?? {},
      giftPlanByPlayer: last.previousGiftPlanByPlayer
        ? cloneGiftPlanByPlayer(last.previousGiftPlanByPlayer)
        : ensureGiftPlanForPlayers(activeMatch.giftPlanByPlayer, last.previousPlayers),
      pendingGiftCardId: last.previousPendingGiftCardId ?? null,
      pendingGiftPlayerId: last.previousPendingGiftPlayerId ?? null,
      activeGiftCardId: last.previousActiveGiftCardId ?? null,
      activeGiftPlayerId: last.previousActiveGiftPlayerId ?? null,
      doubleTurnRemaining: last.previousDoubleTurnRemaining ?? 0,
      doubleTurnStep: last.previousDoubleTurnStep ?? null,
      suppressEventsThisTurn: Boolean(last.previousSuppressEventsThisTurn),
      lastTurnOpenedGift: Boolean(last.previousLastTurnOpenedGift),
      history: activeMatch.history.slice(0, -1),
      updatedAt: Date.now(),
    });
  };

  const handleFinishEarly = () => {
    if (!activeMatch) return;
    finishToTournamentSummary(activeMatch);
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
                if (activeMatch?.matchWinnerPhase) {
                  setHomeSlideBack(false);
                  setScreen('MATCH_WINNER');
                } else if (activeMatch?.phase === 'feeding') {
                  let resumedMatch = activeMatch;
                  if (!resumedMatch.currentMealPairIds) {
                    resumedMatch = {
                      ...resumedMatch,
                      currentMealPairIds: drawMealPair(),
                      updatedAt: Date.now(),
                    };
                    activeMatchRef.current = resumedMatch;
                    setActiveMatch(resumedMatch);
                    saveActiveMatch(resumedMatch);
                  }
                  setHomeSlideBack(false);
                  setScreen('FEEDING');
                } else {
                  setHadChallengeThisTurn(Boolean(activeMatch?.eventState.hadTaskThisTurn));
                  if (activeMatch) {
                    const needsGiftPlan = !activeMatch.giftPlanByPlayer;
                    if (needsGiftPlan) {
                      const migrated: ActiveMatchState = {
                        ...activeMatch,
                        giftPlanByPlayer: ensureGiftPlanForPlayers(
                          activeMatch.giftPlanByPlayer,
                          activeMatch.players
                        ),
                        updatedAt: Date.now(),
                      };
                      activeMatchRef.current = migrated;
                      setActiveMatch(migrated);
                      saveActiveMatch(migrated);
                    }
                    if (activeMatch.pendingGiftCardId) {
                      setGiftSkipExplosion(true);
                    } else {
                      setGiftSkipExplosion(false);
                    }
                  }
                  if (activeMatch && activeMatch.matchThemeIntroShown === false) {
                    setIsRoundTransition(true);
                    setShowMatchThemeIntro(true);
                  } else {
                    setShowMatchThemeIntro(false);
                  }
                  setHomeSlideBack(false);
                  setScreen('PLAYING');
                }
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

        {screen === 'FEEDING' && activeMatch && activeMatch.currentMealPairIds && (
          <FeedingScreen
            players={activeMatch.players}
            feedingPlayerIndex={activeMatch.feedingPlayerIndex ?? 0}
            mealPairIds={activeMatch.currentMealPairIds}
            equippedGadgetsByPlayer={activeMatch.equippedGadgetsByPlayer}
            tournamentCurrentMatch={activeMatch.tournamentCurrentMatch}
            isSoundMuted={!musicEnabled && !sfxEnabled && !voiceEnabled}
            voiceEnabled={voiceEnabled}
            isRevealed={!isTransitioning}
            onToggleSound={handleToggleFeedingSound}
            onAdvancePlayer={handleAdvanceFeeding}
            onSkipAll={() => finishFeedingIntoGame(activeMatchRef.current ?? activeMatch)}
          />
        )}

        {screen === 'PLAYING' && activeMatch && (
          <GameScreen
            players={activeMatch.players}
            currentPlayerIndex={activeMatch.currentPlayerIndex}
            startingPlayerIndex={0}
            round={activeMatch.round}
            targetScore={activeMatch.targetScore}
            tournamentCurrentMatch={activeMatch.tournamentCurrentMatch}
            targetWins={activeMatch.targetWins}
            tournamentWinsByPlayer={activeMatch.tournamentWinsByPlayer}
            equippedGadgetsByPlayer={activeMatch.equippedGadgetsByPlayer}
            finalRoundTriggered={activeMatch.finalRoundTriggered}
            completedFinalPlayerIds={activeMatch.completedFinalPlayerIds}
            pendingFinalMissionPlayerId={activeMatch.pendingFinalMissionPlayerId ?? null}
            finalMissionFailedOnceByPlayer={activeMatch.finalMissionFailedOnceByPlayer}
            finalMissionToast={finalMissionToast}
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
            matchThemeId={activeMatch.matchThemeId ?? 'forest'}
            showMatchThemeIntro={showMatchThemeIntro}
            onDismissMatchThemeIntro={handleDismissMatchThemeIntro}
            onFinalBannerStateChange={(active) => {
              if (!active && roundTransitionKindRef.current === 'final') {
                roundTransitionKindRef.current = 'none';
                setIsRoundTransition(false);
                if (!specialRoundPendingRef.current && queuedTurnOverlayPlayerRef.current) {
                  const queued = queuedTurnOverlayPlayerRef.current;
                  queuedTurnOverlayPlayerRef.current = null;
                  const queuedGiftReady = isGiftReadyForPlayer({
                    plan: activeMatch.giftPlanByPlayer?.[queued.id],
                    round: activeMatch.round,
                    score: queued.score,
                    targetScore: activeMatch.targetScore,
                    lastTurnOpenedGift: Boolean(activeMatch.lastTurnOpenedGift),
                  });
                  runTurnTransition(queued, {
                    suppressCatSound: queuedGiftReady,
                    equipped: activeMatch.equippedGadgetsByPlayer[queued.id],
                  });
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
                  const queuedGiftReady = isGiftReadyForPlayer({
                    plan: activeMatch.giftPlanByPlayer?.[queued.id],
                    round: activeMatch.round,
                    score: queued.score,
                    targetScore: activeMatch.targetScore,
                    lastTurnOpenedGift: Boolean(activeMatch.lastTurnOpenedGift),
                  });
                  runTurnTransition(queued, {
                    suppressCatSound: isRound1 || queuedGiftReady,
                    equipped: activeMatch.equippedGadgetsByPlayer[queued.id],
                  });
                }
              }
            }}
            onToggleMusic={handleToggleMusic}
            onToggleSfx={handleToggleSfx}
            onToggleVoice={handleToggleVoice}
            onOpenRules={() => setShowRules(true)}
            isRulesOpen={showRules}
            giftPlanByPlayer={activeMatch.giftPlanByPlayer}
            pendingGiftCardId={activeMatch.pendingGiftCardId ?? null}
            activeGiftCardId={activeMatch.activeGiftCardId ?? null}
            activeGiftPlayerId={activeMatch.activeGiftPlayerId ?? null}
            doubleTurnStep={activeMatch.doubleTurnStep ?? null}
            doubleTurnToast={doubleTurnToast}
            lastTurnOpenedGift={Boolean(activeMatch.lastTurnOpenedGift)}
            onOpenGift={handleOpenGift}
            onResolveChallenge={handleResolveChallenge}
            onSubmitTurn={handleSubmitTurn}
            onAcceptSurprise={handleAcceptSurprise}
            onFinalMissionSuccess={handleFinalMissionSuccess}
            onFinalMissionFail={handleFinalMissionFail}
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

        {screen === 'PLAYING' &&
          activeMatch &&
          activeMatch.pendingGiftCardId &&
          !showMatchThemeIntro &&
          !isRoundTransition &&
          !turnOverlay &&
          !isTransitioning && (
            <GiftModal
              key={`gift-${activeMatch.pendingGiftPlayerId ?? activeMatch.players[activeMatch.currentPlayerIndex].id}-${activeMatch.pendingGiftCardId}`}
              player={
                activeMatch.players.find((p) => p.id === activeMatch.pendingGiftPlayerId) ??
                activeMatch.players[activeMatch.currentPlayerIndex]
              }
              cardId={activeMatch.pendingGiftCardId}
              skipExplosion={giftSkipExplosion}
              onConfirm={handleConfirmGift}
            />
          )}

        {screen === 'MATCH_WINNER' && activeMatch && activeMatch.matchWinnerPhase && (
          <MatchWinnerScreen
            players={activeMatch.players}
            phase={activeMatch.matchWinnerPhase}
            targetWins={activeMatch.targetWins}
            tournamentWinsByPlayer={activeMatch.tournamentWinsByPlayer}
            equippedGadgetsByPlayer={activeMatch.equippedGadgetsByPlayer}
            isRevealed={!isTransitioning}
            onClaimReward={handleClaimGadgetReward}
            onNextMatch={handleStartNextMatch}
            onFinishTournament={() => finishToTournamentSummary(activeMatch)}
          />
        )}

        {screen === 'SUMMARY' && summaryData && (
          <SummaryScreen
            players={summaryData.players}
            targetWins={summaryData.targetWins}
            matchesPlayed={summaryData.matchesPlayed}
            tournamentWinsByPlayer={summaryData.tournamentWinsByPlayer}
            ownedGadgetsByPlayer={summaryData.ownedGadgetsByPlayer}
            equippedGadgetsByPlayer={summaryData.equippedGadgetsByPlayer}
            isRevealed={!isTransitioning}
            onPlayAgain={handlePlayAgainSameSquad}
            onGoHome={() => {
              setModalMusicMode('none');
              clearActiveMatch();
              setActiveMatch(null);
              activeMatchRef.current = null;
              runPawTransition(() => {
                clearPendingTurnOverlays();
                setSummaryData(null);
                setHomeSlideBack(false);
                setScreen('HOME');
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
        equipped={turnOverlay?.equipped}
        transitionKey={turnOverlay?.key ?? 0}
        reducedMotion={turnOverlay?.reducedMotion ?? false}
      />

      <PortraitLockOverlay />
    </>
  );
}
