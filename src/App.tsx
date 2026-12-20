import { useCallback, useEffect, useRef, useState } from 'react';
import { SplashScreen, type SplashStage } from './components/SplashScreen';
import { HomeScreen } from './components/HomeScreen';
import { WizardScreen } from './components/WizardScreen';
import { GameScreen } from './components/GameScreen';
import { SummaryScreen } from './components/SummaryScreen';
import { RulesModal } from './components/RulesModal';
import { PawTransitionOverlay, usePawTransition } from './components/PawTransition';
import {
  COMBO_META,
  createDefaultProfiles,
  GAME_MODES,
  JACKPOT_BONUS,
  profilesToPlayers,
  type ActiveMatchState,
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
  playVictoryFanfare,
  setAudioPreferences,
  setMusicMood,
  startMusicFromGesture,
  unlockAudio,
} from './game/audioEngine';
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

  const turnAdvanceTimerRef = useRef<number | null>(null);

  // Sync audio prefs & persist
  useEffect(() => {
    setAudioPreferences(musicEnabled, sfxEnabled);
    saveAudioPrefs({ musicEnabled, sfxEnabled });
  }, [musicEnabled, sfxEnabled]);

  // Update music mood smoothly without interrupting melody
  useEffect(() => {
    if (screen === 'PLAYING') {
      setMusicMood('game');
    } else if (screen === 'SUMMARY') {
      setMusicMood('summary');
    } else {
      setMusicMood('menu');
    }
  }, [screen]);

  // Cleanup turn-advance timer on unmount
  useEffect(() => {
    return () => {
      if (turnAdvanceTimerRef.current !== null) {
        window.clearTimeout(turnAdvanceTimerRef.current);
      }
    };
  }, []);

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

  const clearPendingTurnOverlays = () => {
    if (turnAdvanceTimerRef.current !== null) {
      window.clearTimeout(turnAdvanceTimerRef.current);
      turnAdvanceTimerRef.current = null;
    }
    setPendingChallenge(null);
    setHadChallengeThisTurn(false);
    setPendingSurprise(null);
    setPendingSurpriseBasePoints(0);
    setPendingSnapshotRef(null);
  };

  const finishToSummary = (players: Player[], roundReached: number, modeId: GameModeId) => {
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

  const advanceTurnWithChallengeCheck = (match: ActiveMatchState) => {
    const nextIdx = (match.currentPlayerIndex + 1) % match.players.length;
    const isWrapping = nextIdx === 0;
    const nextRound = isWrapping ? match.round + 1 : match.round;

    // Auto-finish when planned rounds are completed
    if (isWrapping && match.round >= match.totalRounds) {
      finishToSummary(match.players, match.totalRounds, match.modeId);
      return;
    }

    const nextPlayer = match.players[nextIdx];
    const { challenge, nextState } = maybeDrawChallenge(
      match.eventState,
      nextPlayer.id,
      match.players.length
    );

    const updatedMatch: ActiveMatchState = {
      ...match,
      currentPlayerIndex: nextIdx,
      round: nextRound,
      eventState: nextState,
      updatedAt: Date.now(),
    };

    setActiveMatch(updatedMatch);
    setHadChallengeThisTurn(Boolean(challenge));
    setPendingChallenge(challenge);
  };

  const startNewMatch = (modeId: GameModeId, profiles: PlayerProfile[]) => {
    unlockAudio();

    const modeMeta = GAME_MODES.find((m) => m.id === modeId) ?? GAME_MODES[1];
    const players = profilesToPlayers(profiles);
    const eventState = createInitialEventState();

    // Optional challenge on very first turn (28% chance)
    const { challenge, nextState } = maybeDrawChallenge(
      eventState,
      players[0].id,
      players.length
    );

    const newMatch: ActiveMatchState = {
      modeId: modeMeta.id,
      totalRounds: modeMeta.rounds,
      players,
      currentPlayerIndex: 0,
      round: 1,
      history: [],
      eventState: nextState,
      leaderIds: [],
      updatedAt: Date.now(),
    };

    const savedLast: LastSquadData = { players: profiles, modeId: modeMeta.id };

    runPawTransition(() => {
      clearPendingTurnOverlays();
      setHomeSlideBack(false);
      setLastSquad(savedLast);
      saveLastSquad(savedLast);
      setActiveMatch(newMatch);
      saveActiveMatch(newMatch);
      setHadChallengeThisTurn(Boolean(challenge));
      setPendingChallenge(challenge);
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

    const curIdx = activeMatch.currentPlayerIndex;
    const curPlayer = activeMatch.players[curIdx];
    const basePoints = combo === 'none' ? 0 : COMBO_META[combo].points;
    const jackpotPoints = combo === 'quad' ? JACKPOT_BONUS : 0;
    const totalEarned = basePoints + jackpotPoints;

    // Max 1 special card per turn: skip Koci bonus if a calm task appeared before this roll
    const { story, nextState } = maybeDrawSurprise(
      activeMatch.eventState,
      combo === 'none',
      hadChallengeThisTurn,
      activeMatch.players.length
    );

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
    if (turnAdvanceTimerRef.current !== null) {
      window.clearTimeout(turnAdvanceTimerRef.current);
    }
    turnAdvanceTimerRef.current = window.setTimeout(() => {
      turnAdvanceTimerRef.current = null;
      advanceTurnWithChallengeCheck(nextMatch);
    }, delay);

    return {
      hasSurprise: false,
      totalEarned,
      isJackpot: combo === 'quad',
      leaderChanged,
    };
  };

  const handleAcceptSurprise = () => {
    if (!activeMatch || !pendingSurprise) return;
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
    advanceTurnWithChallengeCheck(nextMatch);
  };

  const handleUndo = () => {
    if (!activeMatch || activeMatch.history.length === 0) return;
    clearPendingTurnOverlays();

    const last = activeMatch.history[activeMatch.history.length - 1];
    setActiveMatch({
      ...activeMatch,
      players: last.previousPlayers,
      currentPlayerIndex: last.previousPlayerIndex,
      round: last.previousRound,
      eventState: last.previousEventState,
      leaderIds: last.previousLeaderIds,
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
        setScreen('WIZARD');
      });
    }
  };

  // Wizard defaults from last squad or fresh 8 defaults
  const wizardInitialProfiles = (() => {
    const defaults = createDefaultProfiles(8);
    if (!lastSquad) return defaults;
    return defaults.map((d, idx) => (lastSquad.players[idx] ? { ...lastSquad.players[idx] } : d));
  })();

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
                setHomeSlideBack(false);
                setScreen('PLAYING');
              });
            }}
            onQuickStartLastSquad={() => {
              if (lastSquad) {
                startNewMatch(lastSquad.modeId, lastSquad.players);
              } else {
                runPawTransition(() => {
                  setHomeSlideBack(false);
                  setScreen('WIZARD');
                });
              }
            }}
            onStartNewWizard={() => {
              runPawTransition(() => {
                setHomeSlideBack(false);
                setScreen('WIZARD');
              });
            }}
          />
        )}

        {screen === 'WIZARD' && (
          <WizardScreen
            initialModeId={lastSquad?.modeId ?? 'quick'}
            initialProfiles={wizardInitialProfiles}
            initialCount={lastSquad?.players.length ?? 2}
            savedSquads={savedSquads}
            onOpenRules={() => setShowRules(true)}
            onCancelToHome={() => {
              setHomeSlideBack(true);
              setScreen('HOME');
            }}
            onSaveSquad={handleSaveSquad}
            onDeleteSquad={handleDeleteSquad}
            onCompleteWizard={(modeId, chosenProfiles) => startNewMatch(modeId, chosenProfiles)}
          />
        )}

        {screen === 'PLAYING' && activeMatch && (
          <GameScreen
            players={activeMatch.players}
            currentPlayerIndex={activeMatch.currentPlayerIndex}
            round={activeMatch.round}
            totalRounds={activeMatch.totalRounds}
            leaderIds={activeMatch.leaderIds}
            canUndo={activeMatch.history.length > 0}
            musicEnabled={musicEnabled}
            sfxEnabled={sfxEnabled}
            pendingChallenge={pendingChallenge}
            pendingSurprise={pendingSurprise}
            pendingSurpriseBasePoints={pendingSurpriseBasePoints}
            isRevealed={!isTransitioning}
            onToggleMusic={handleToggleMusic}
            onToggleSfx={handleToggleSfx}
            onOpenRules={() => setShowRules(true)}
            onResolveChallenge={handleResolveChallenge}
            onSubmitTurn={handleSubmitTurn}
            onAcceptSurprise={handleAcceptSurprise}
            onUndo={handleUndo}
            onGoHome={() => {
              saveActiveMatch(activeMatch);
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
              runPawTransition(() => {
                setHomeSlideBack(false);
                setScreen('WIZARD');
              });
            }}
          />
        )}

        {showRules && (
          <RulesModal
            musicEnabled={musicEnabled}
            sfxEnabled={sfxEnabled}
            onToggleMusic={handleToggleMusic}
            onToggleSfx={handleToggleSfx}
            onClose={() => setShowRules(false)}
          />
        )}
      </div>

      {splashStage !== 'done' && (
        <SplashScreen
          stage={splashStage}
          cat={lastSquad?.players[0]?.cat ?? 'gules'}
          color={lastSquad?.players[0]?.color ?? 'lavender'}
          onEnter={handleSplashEnter}
          onDone={handleSplashDone}
        />
      )}

      <PawTransitionOverlay
        activeKey={transitionKey}
        isTransitioning={isTransitioning}
        reducedMotion={transitionReducedMotion}
      />
    </>
  );
}
