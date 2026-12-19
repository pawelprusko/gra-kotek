import { useEffect, useRef, useState } from 'react';
import {
  CircleSlash,
  Flag,
  HelpCircle,
  Music,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import { MiniDiceCluster } from './DieFace';
import {
  ACCENT_PALETTES,
  COMBO_META,
  type ComboType,
  type Player,
} from '../game/types';
import {
  playMissSound,
  playScoreSound,
  playTapSound,
} from '../game/sound';

interface GameScreenProps {
  players: Player[];
  currentPlayerIndex: number;
  round: number;
  canUndo: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onOpenRules: () => void;
  onRecordTurn: (combo: ComboType) => void;
  onAdvanceTurn: () => void;
  onUndo: () => void;
  onFinishGame: () => void;
}

interface ScoreFlash {
  playerIndex: number;
  points: number;
  key: number;
}

interface TurnFeedback {
  combo: ComboType;
  playerName: string;
  points: number;
}

export function GameScreen({
  players,
  currentPlayerIndex,
  round,
  canUndo,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
  onOpenRules,
  onRecordTurn,
  onAdvanceTurn,
  onUndo,
  onFinishGame,
}: GameScreenProps) {
  const [feedback, setFeedback] = useState<TurnFeedback | null>(null);
  const [scoreFlash, setScoreFlash] = useState<ScoreFlash | null>(null);

  const advanceTimerRef = useRef<number | null>(null);
  const flashCounterRef = useRef(0);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const currentPlayer = players[currentPlayerIndex];
  const palette = ACCENT_PALETTES[currentPlayer.color];

  const displayName = (p: Player, idx: number) => p.name.trim() || `Gracz ${idx + 1}`;

  const handleSelectCombo = (combo: ComboType) => {
    if (feedback) return;

    const who = displayName(currentPlayer, currentPlayerIndex);
    const points = combo === 'none' ? 0 : COMBO_META[combo].points;

    if (combo === 'none') {
      playMissSound(soundEnabled);
    } else {
      playScoreSound(soundEnabled, points);
      flashCounterRef.current += 1;
      setScoreFlash({
        playerIndex: currentPlayerIndex,
        points,
        key: flashCounterRef.current,
      });
    }

    onRecordTurn(combo);
    setFeedback({ combo, playerName: who, points });

    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
    }
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      setFeedback(null);
      onAdvanceTurn();
    }, 650);
  };

  const handleUndoClick = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    setFeedback(null);
    setScoreFlash(null);
    playTapSound(soundEnabled);
    onUndo();
  };

  const handleFinishClick = () => {
    playTapSound(soundEnabled);
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
      setFeedback(null);
      onAdvanceTurn();
    }
    onFinishGame();
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden pastel-canvas flex flex-col">
      <div className="flex-1 min-h-0 w-full max-w-xl lg:max-w-4xl mx-auto px-3.5 sm:px-5 safe-pt safe-pb flex flex-col gap-2.5 sm:gap-3.5">
        {/* Top HUD Bar */}
        <header className="shrink-0 h-12 flex items-center justify-between gap-1.5">
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span className="font-display font-extrabold text-lg sm:text-2xl text-[#3A2E35] tabular-nums whitespace-nowrap">
              Runda {round}
            </span>
            {players.length > 1 && (
              <>
                <span className="text-[#C7B3BC] text-xs sm:text-sm" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#7A6770] tabular-nums whitespace-nowrap">
                  {currentPlayerIndex + 1}/{players.length}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                playTapSound(soundEnabled);
                onOpenRules();
              }}
              aria-label="Instrukcja gry"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/85 border border-[#EFE0E5] flex items-center justify-center text-[#6B5761] hover:bg-white active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97]"
            >
              <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={musicEnabled && soundEnabled ? 'Wyłącz muzykę' : 'Włącz muzykę'}
              aria-pressed={musicEnabled && soundEnabled}
              className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl border flex items-center justify-center active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97] ${
                musicEnabled && soundEnabled
                  ? 'bg-[#FDF2F7] border-[#F5B5D2] text-[#C94682]'
                  : 'bg-white/85 border-[#EFE0E5] text-[#9A8790] hover:bg-white'
              }`}
            >
              <Music className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Wycisz dźwięki' : 'Włącz dźwięki'}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/85 border border-[#EFE0E5] flex items-center justify-center text-[#6B5761] hover:bg-white active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97]"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
            <button
              type="button"
              onClick={handleFinishClick}
              className="h-10 sm:h-11 px-2.5 sm:px-3.5 rounded-xl bg-white/90 border border-[#EEDCE3] hover:bg-white text-[#5E4A54] text-xs sm:text-sm font-extrabold flex items-center gap-1 whitespace-nowrap active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97]"
            >
              <Flag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E05A97] shrink-0" />
              <span>Zakończ</span>
            </button>
          </div>
        </header>

        {/* Live Scoreboard — always visible */}
        <section aria-label="Punktacja graczy" className="shrink-0">
          <div
            className={`grid gap-2 sm:gap-2.5 ${
              players.length === 1
                ? 'grid-cols-1'
                : players.length === 2
                ? 'grid-cols-2'
                : players.length === 3
                ? 'grid-cols-3'
                : 'grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {players.map((player, idx) => {
              const pPal = ACCENT_PALETTES[player.color];
              const isCurrent = idx === currentPlayerIndex;
              const isFlashing = scoreFlash && scoreFlash.playerIndex === idx;

              return (
                <div
                  key={player.id}
                  style={{
                    backgroundColor: isCurrent ? pPal.soft : 'rgba(255,255,255,0.88)',
                    borderColor: isCurrent ? pPal.accent : '#EFE0E5',
                  }}
                  className={`relative rounded-2xl border-2 transition-all flex items-center justify-between gap-2 ${
                    players.length === 3
                      ? 'flex-col justify-center px-2 py-2 text-center gap-1 sm:flex-row sm:text-left sm:px-3 sm:py-2.5'
                      : 'px-2.5 sm:px-3.5 py-2 sm:py-2.5'
                  } ${isCurrent ? 'shadow-[0_6px_18px_-10px_rgba(90,50,70,0.22)]' : ''}`}
                >
                  <div
                    className={`flex items-center gap-2 min-w-0 ${
                      players.length === 3 ? 'flex-col sm:flex-row gap-1 sm:gap-2' : ''
                    }`}
                  >
                    <CatAvatar
                      style={player.cat}
                      color={player.color}
                      className={`shrink-0 ${
                        players.length === 1
                          ? 'w-12 h-12 sm:w-14 sm:h-14'
                          : players.length === 4
                          ? 'w-9 h-9 sm:w-11 sm:h-11'
                          : 'w-10 h-10 sm:w-12 sm:h-12'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-extrabold text-[#3A2E35] truncate leading-tight">
                        {displayName(player, idx)}
                      </p>
                      <p
                        style={{ color: isCurrent ? pPal.text : '#96838C' }}
                        className="text-[10px] sm:text-xs font-bold leading-tight mt-0.5 whitespace-nowrap"
                      >
                        {isCurrent ? 'Teraz' : `${player.turnsPlayed} rz.`}
                      </p>
                    </div>
                  </div>

                  <div className="relative shrink-0 flex items-baseline gap-1">
                    <span
                      key={isFlashing ? `score-${scoreFlash.key}` : 'score-static'}
                      style={{ color: isCurrent ? pPal.text : '#3A2E35' }}
                      className={`font-display font-extrabold tabular-nums leading-none ${
                        players.length === 1
                          ? 'text-3xl sm:text-4xl'
                          : 'text-2xl sm:text-3xl'
                      } ${isFlashing ? 'animate-score-bump' : ''}`}
                    >
                      {player.score}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold text-[#96838C]">pkt</span>

                    {isFlashing && (
                      <span
                        key={`flash-${scoreFlash.key}`}
                        style={{ color: pPal.accent }}
                        className="pointer-events-none absolute -top-5 right-0 font-display font-extrabold text-sm sm:text-base tabular-nums animate-float-up"
                      >
                        +{scoreFlash.points}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Active Turn Card — simple 1-tap choice */}
        <main
          style={{ borderColor: palette.border }}
          className="flex-1 min-h-0 bg-white rounded-3xl border-2 p-3.5 sm:p-5 flex flex-col gap-2.5 sm:gap-3.5 shadow-[0_12px_28px_-14px_rgba(140,86,112,0.18)]"
        >
          {/* Turn card header */}
          <div className="shrink-0 flex items-center justify-between gap-2 pb-2 border-b border-[#F4E9ED]">
            <div className="flex items-center gap-2 min-w-0">
              <CatAvatar
                style={currentPlayer.cat}
                color={currentPlayer.color}
                className="w-9 h-9 sm:w-10 sm:h-10 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-extrabold text-[#3A2E35] truncate leading-tight">
                  Kolej: {displayName(currentPlayer, currentPlayerIndex)}
                </p>
                <p
                  style={{ color: palette.text }}
                  className="text-[11px] sm:text-xs font-bold leading-tight"
                >
                  Rzuć kostkami i wybierz wynik
                </p>
              </div>
            </div>

            {canUndo && (
              <button
                type="button"
                onClick={handleUndoClick}
                className="min-h-[38px] px-2.5 rounded-xl bg-[#FAF6F8] hover:bg-[#F3EBEF] text-[#6D5A63] text-xs font-bold flex items-center gap-1 whitespace-nowrap active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Cofnij</span>
              </button>
            )}
          </div>

          {feedback ? (
            <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-2.5 animate-pop-in text-center px-2">
              {feedback.combo === 'none' ? (
                <div className="w-16 h-16 rounded-2xl bg-[#F5F1F3] flex items-center justify-center text-[#8B7781]">
                  <CircleSlash className="w-8 h-8" />
                </div>
              ) : (
                <div className="scale-125 py-1">
                  <MiniDiceCluster
                    count={COMBO_META[feedback.combo].diceCount}
                    accent={palette.accent}
                    border={palette.border}
                  />
                </div>
              )}

              <p
                style={{ color: feedback.combo === 'none' ? '#5E4D56' : palette.accent }}
                className="font-display font-extrabold text-4xl sm:text-5xl tabular-nums leading-none"
              >
                {feedback.combo === 'none' ? '0 pkt' : `+${feedback.points} pkt`}
              </p>
              <p className="text-sm sm:text-base font-bold text-[#7D6973]">
                {feedback.playerName} ·{' '}
                {feedback.combo === 'none' ? 'brak pary' : COMBO_META[feedback.combo].label}
              </p>
            </div>
          ) : (
            <div className="flex-1 min-h-0 flex flex-col gap-2.5 sm:gap-3 animate-pop-in">
              <h2 className="shrink-0 font-display font-extrabold text-xl sm:text-2xl text-center text-[#3A2E35] leading-tight">
                Co wypadło na kostkach?
              </h2>

              <div className="flex-1 min-h-0 grid grid-cols-2 gap-2.5 sm:gap-3.5">
                {(['pair', 'triple', 'quad'] as const).map((comboKey) => {
                  const meta = COMBO_META[comboKey];
                  return (
                    <button
                      key={comboKey}
                      type="button"
                      onClick={() => handleSelectCombo(comboKey)}
                      style={{
                        backgroundColor: palette.soft,
                        borderColor: palette.border,
                      }}
                      className="h-full min-h-[104px] rounded-2xl border-2 px-2 py-3 flex flex-col items-center justify-center gap-2.5 active:scale-[0.97] hover:brightness-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#E05A97]"
                    >
                      <MiniDiceCluster
                        count={meta.diceCount}
                        accent={palette.accent}
                        border={palette.border}
                      />
                      <div className="text-center">
                        <p className="font-display font-extrabold text-2xl sm:text-3xl text-[#3A2E35] leading-none">
                          {meta.label}
                        </p>
                        <p
                          style={{ color: palette.text }}
                          className="text-sm sm:text-base font-extrabold mt-1 leading-none tabular-nums"
                        >
                          +{meta.points} pkt
                        </p>
                      </div>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => handleSelectCombo('none')}
                  className="h-full min-h-[104px] rounded-2xl border-2 border-[#E9DFE3] bg-[#FAF7F8] hover:bg-[#F3ECEF] px-2 py-3 flex flex-col items-center justify-center gap-2.5 active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#9E8A94]"
                >
                  <span className="w-8 h-8 rounded-full bg-white border-2 border-[#DFD2D7] flex items-center justify-center text-[#8B7680]">
                    <CircleSlash className="w-4 h-4" />
                  </span>
                  <div className="text-center">
                    <p className="font-display font-extrabold text-2xl sm:text-3xl text-[#5E4D56] leading-none">
                      Brak pary
                    </p>
                    <p className="text-sm sm:text-base font-bold text-[#94808A] mt-1 leading-none tabular-nums">
                      0 pkt
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
