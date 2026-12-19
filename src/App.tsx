import { useCallback, useEffect, useState } from 'react';
import { SetupScreen } from './components/SetupScreen';
import { GameScreen } from './components/GameScreen';
import { SummaryScreen } from './components/SummaryScreen';
import { SplashScreen } from './components/SplashScreen';
import { RulesModal } from './components/RulesModal';
import {
  COMBO_META,
  createDefaultPlayers,
  resetPlayerScores,
  type ComboType,
  type GameScreen as GameScreenType,
  type PersistedState,
  type Player,
  type TurnRecord,
} from './game/types';
import {
  playVictorySound,
  startBackgroundMusic,
  stopBackgroundMusic,
  unlockAudio,
} from './game/sound';

const STORAGE_KEY = 'slodki-kotek-state-v2';
const LEGACY_STORAGE_KEY = 'slodki-kotek-state-v1';

function getInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        Array.isArray(parsed.players) &&
        parsed.players.length === 4 &&
        typeof parsed.playerCount === 'number' &&
        parsed.playerCount >= 1 &&
        parsed.playerCount <= 4
      ) {
        return {
          screen: parsed.screen ?? 'SETUP',
          playerCount: parsed.playerCount,
          players: parsed.players,
          currentPlayerIndex:
            typeof parsed.currentPlayerIndex === 'number'
              ? Math.min(Math.max(0, parsed.currentPlayerIndex), parsed.playerCount - 1)
              : 0,
          round: typeof parsed.round === 'number' && parsed.round >= 1 ? parsed.round : 1,
          history: Array.isArray(parsed.history) ? parsed.history : [],
          soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
          musicEnabled: typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : true,
        };
      }
    }

    // Carry over customized players from previous scoring version with fresh scores
    const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Partial<PersistedState>;
      if (
        Array.isArray(legacy.players) &&
        legacy.players.length === 4 &&
        typeof legacy.playerCount === 'number' &&
        legacy.playerCount >= 1 &&
        legacy.playerCount <= 4
      ) {
        return {
          screen: 'SETUP',
          playerCount: legacy.playerCount,
          players: resetPlayerScores(legacy.players),
          currentPlayerIndex: 0,
          round: 1,
          history: [],
          soundEnabled: typeof legacy.soundEnabled === 'boolean' ? legacy.soundEnabled : true,
          musicEnabled: true,
        };
      }
    }
  } catch {
    // Ignore storage read issues
  }

  return {
    screen: 'SETUP',
    playerCount: 2,
    players: createDefaultPlayers(4),
    currentPlayerIndex: 0,
    round: 1,
    history: [],
    soundEnabled: true,
    musicEnabled: true,
  };
}

function computeBestTurn(playerId: string, history: TurnRecord[]): Player['bestTurn'] {
  let best: Player['bestTurn'] = null;
  for (const rec of history) {
    if (rec.playerId !== playerId || rec.combo === 'none') continue;
    if (!best || rec.points > best.points) {
      best = {
        combo: rec.combo,
        points: rec.points,
      };
    }
  }
  return best;
}

export default function App() {
  const [initial] = useState<PersistedState>(() => getInitialState());

  const [screen, setScreen] = useState<GameScreenType>(initial.screen);
  const [playerCount, setPlayerCount] = useState<number>(initial.playerCount);
  const [players, setPlayers] = useState<Player[]>(initial.players);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState<number>(initial.currentPlayerIndex);
  const [round, setRound] = useState<number>(initial.round);
  const [history, setHistory] = useState<TurnRecord[]>(initial.history);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initial.soundEnabled);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(initial.musicEnabled);
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [showRules, setShowRules] = useState<boolean>(false);

  const handleSplashDone = useCallback(() => {
    setShowSplash(false);
  }, []);

  useEffect(() => {
    const stateToSave: PersistedState = {
      screen,
      playerCount,
      players,
      currentPlayerIndex,
      round,
      history,
      soundEnabled,
      musicEnabled,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // Ignore storage quota issues
    }
  }, [screen, playerCount, players, currentPlayerIndex, round, history, soundEnabled, musicEnabled]);

  // Run cheerful background music only during active play after splash finishes
  useEffect(() => {
    const shouldPlay = !showSplash && screen === 'PLAYING' && soundEnabled && musicEnabled;

    const syncVisibility = () => {
      if (document.hidden) {
        stopBackgroundMusic();
      } else if (shouldPlay) {
        startBackgroundMusic();
      }
    };

    if (shouldPlay && !document.hidden) {
      startBackgroundMusic();
    } else {
      stopBackgroundMusic();
    }

    const handleFirstGesture = () => {
      if (shouldPlay && !document.hidden) {
        unlockAudio();
        startBackgroundMusic();
      }
    };

    document.addEventListener('visibilitychange', syncVisibility);
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });

    return () => {
      document.removeEventListener('visibilitychange', syncVisibility);
      window.removeEventListener('pointerdown', handleFirstGesture);
    };
  }, [showSplash, screen, soundEnabled, musicEnabled]);

  useEffect(() => {
    return () => {
      stopBackgroundMusic();
    };
  }, []);

  const activePlayers = players.slice(0, playerCount);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => !prev);
  };

  const handleToggleMusic = () => {
    unlockAudio();
    if (!soundEnabled) {
      setSoundEnabled(true);
      setMusicEnabled(true);
      return;
    }
    setMusicEnabled((prev) => !prev);
  };

  const handleChangeCount = (count: number) => {
    setPlayerCount(count);
    if (currentPlayerIndex >= count) {
      setCurrentPlayerIndex(0);
    }
  };

  const handleUpdatePlayer = (
    index: number,
    patch: Partial<Pick<Player, 'name' | 'color' | 'cat'>>
  ) => {
    setPlayers((prev) =>
      prev.map((p, idx) => (idx === index ? { ...p, ...patch } : p))
    );
  };

  const handleStartGame = () => {
    unlockAudio();
    setPlayers((prev) => resetPlayerScores(prev));
    setCurrentPlayerIndex(0);
    setRound(1);
    setHistory([]);
    setScreen('PLAYING');
  };

  const handleRecordTurn = (combo: ComboType) => {
    const points = combo === 'none' ? 0 : COMBO_META[combo].points;
    const player = players[currentPlayerIndex];

    const record: TurnRecord = {
      playerIndex: currentPlayerIndex,
      playerId: player.id,
      round,
      combo,
      points,
      prevRound: round,
      prevPlayerIndex: currentPlayerIndex,
    };

    setHistory((prev) => [...prev, record]);
    setPlayers((prev) =>
      prev.map((p, idx) => {
        if (idx !== currentPlayerIndex) return p;
        const nextBest =
          combo !== 'none' && (!p.bestTurn || points > p.bestTurn.points)
            ? { combo, points }
            : p.bestTurn;
        return {
          ...p,
          score: p.score + points,
          turnsPlayed: p.turnsPlayed + 1,
          bestTurn: nextBest,
        };
      })
    );
  };

  const handleAdvanceTurn = () => {
    const nextIdx = (currentPlayerIndex + 1) % playerCount;
    setCurrentPlayerIndex(nextIdx);
    if (nextIdx === 0) {
      setRound((prev) => prev + 1);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    const remainingHistory = history.slice(0, -1);

    setHistory(remainingHistory);
    setPlayers((prev) =>
      prev.map((p, idx) => {
        if (idx !== last.playerIndex) return p;
        return {
          ...p,
          score: Math.max(0, p.score - last.points),
          turnsPlayed: Math.max(0, p.turnsPlayed - 1),
          bestTurn: computeBestTurn(p.id, remainingHistory),
        };
      })
    );
    setCurrentPlayerIndex(last.prevPlayerIndex);
    setRound(last.prevRound);
  };

  const handleFinishGame = () => {
    playVictorySound(soundEnabled);
    setScreen('SUMMARY');
  };

  const handlePlayAgain = () => {
    unlockAudio();
    setPlayers((prev) => resetPlayerScores(prev));
    setCurrentPlayerIndex(0);
    setRound(1);
    setHistory([]);
    setScreen('PLAYING');
  };

  const handleResumeGame = () => {
    unlockAudio();
    setScreen('PLAYING');
  };

  const handleEditPlayers = () => {
    setScreen('SETUP');
  };

  if (showSplash) {
    const splashPlayer = players[0];
    return (
      <SplashScreen
        cat={splashPlayer?.cat ?? 'bow'}
        color={splashPlayer?.color ?? 'rose'}
        onDone={handleSplashDone}
      />
    );
  }

  return (
    <>
      {screen === 'SETUP' ? (
        <SetupScreen
          playerCount={playerCount}
          players={players}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onOpenRules={() => setShowRules(true)}
          onChangeCount={handleChangeCount}
          onUpdatePlayer={handleUpdatePlayer}
          onStartGame={handleStartGame}
        />
      ) : screen === 'SUMMARY' ? (
        <SummaryScreen
          players={activePlayers}
          round={round}
          soundEnabled={soundEnabled}
          onPlayAgain={handlePlayAgain}
          onResumeGame={handleResumeGame}
          onEditPlayers={handleEditPlayers}
        />
      ) : (
        <GameScreen
          players={activePlayers}
          currentPlayerIndex={currentPlayerIndex}
          round={round}
          canUndo={history.length > 0}
          soundEnabled={soundEnabled}
          musicEnabled={musicEnabled}
          onToggleSound={handleToggleSound}
          onToggleMusic={handleToggleMusic}
          onOpenRules={() => setShowRules(true)}
          onRecordTurn={handleRecordTurn}
          onAdvanceTurn={handleAdvanceTurn}
          onUndo={handleUndo}
          onFinishGame={handleFinishGame}
        />
      )}

      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
    </>
  );
}
