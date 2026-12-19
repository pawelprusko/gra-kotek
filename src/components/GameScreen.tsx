import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  CircleSlash,
  Crown,
  Flag,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import { MiniDiceCluster } from './DieFace';
import { TopAudioControls } from './TopAudioControls';
import { ConfettiCanvas } from './ConfettiCanvas';
import {
  ChallengeOverlay,
  FinishConfirmModal,
  SurpriseModal,
  TwoPairsModal,
} from './GameModals';
import {
  ACCENT_PALETTES,
  COMBO_META,
  JACKPOT_BONUS,
  type ChallengeCard,
  type ComboType,
  type Player,
  type SurpriseStory,
} from '../game/types';
import {
  playChallengeAppear,
  playClick,
  playCoin,
  playJackpot,
  playLeaderChange,
  playMiss,
  playPair,
  playSurpriseOpen,
  playTriple,
  playTurnNext,
} from '../game/audioEngine';

interface GameScreenProps {
  players: Player[];
  currentPlayerIndex: number;
  round: number;
  totalRounds: number;
  leaderIds: string[];
  canUndo: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  pendingChallenge: ChallengeCard | null;
  pendingSurprise: SurpriseStory | null;
  pendingSurpriseBasePoints: number;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onOpenRules: () => void;
  onResolveChallenge: (completed: boolean) => void;
  onSubmitTurn: (combo: ComboType, fromTwoPairs: boolean) => {
    hasSurprise: boolean;
    totalEarned: number;
    isJackpot: boolean;
    leaderChanged: boolean;
  };
  onAcceptSurprise: () => void;
  onUndo: () => void;
  onFinishGame: () => void;
}

interface ScoreFlash {
  playerId: string;
  label: string;
  accent: string;
  key: number;
}

interface QuickFeedback {
  combo: ComboType;
  player: Player;
  totalEarned: number;
  isJackpot: boolean;
}

function useAnimatedNumber(target: number) {
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);

  useEffect(() => {
    const start = prevRef.current;
    if (start === target) return;
    prevRef.current = target;
    const diff = target - start;
    const duration = 360;
    const startTime = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(start + diff * eased));
      if (p < 1) {
        raf = window.requestAnimationFrame(tick);
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [target]);

  return display;
}

function AnimatedScore({ value, className, style }: { value: number; className: string; style?: React.CSSProperties }) {
  const shown = useAnimatedNumber(value);
  return (
    <span style={style} className={className}>
      {shown}
    </span>
  );
}

export function GameScreen({
  players,
  currentPlayerIndex,
  round,
  totalRounds,
  leaderIds,
  canUndo,
  musicEnabled,
  sfxEnabled,
  pendingChallenge,
  pendingSurprise,
  pendingSurpriseBasePoints,
  onToggleMusic,
  onToggleSfx,
  onOpenRules,
  onResolveChallenge,
  onSubmitTurn,
  onAcceptSurprise,
  onUndo,
  onFinishGame,
}: GameScreenProps) {
  const [showTwoPairs, setShowTwoPairs] = useState(false);
  const [showFinishConfirm, setShowFinishConfirm] = useState(false);
  const [feedback, setFeedback] = useState<QuickFeedback | null>(null);
  const [scoreFlash, setScoreFlash] = useState<ScoreFlash | null>(null);
  const [confettiKey, setConfettiKey] = useState(0);
  const [crownHopKey, setCrownHopKey] = useState(0);

  const timerRef = useRef<number | null>(null);
  const flashCounterRef = useRef(0);
  const prevLeadersRef = useRef<string>(leaderIds.join(','));

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Detect leader change for crown hop + royal chime
  useEffect(() => {
    const key = leaderIds.join(',');
    if (key !== prevLeadersRef.current) {
      prevLeadersRef.current = key;
      if (leaderIds.length > 0) {
        setCrownHopKey((k) => k + 1);
        playLeaderChange();
      }
    }
  }, [leaderIds]);

  // Play gentle sound when challenge appears
  useEffect(() => {
    if (pendingChallenge) {
      playChallengeAppear();
    }
  }, [pendingChallenge]);

  // Play magical glissando when surprise modal opens
  useEffect(() => {
    if (pendingSurprise) {
      playSurpriseOpen();
    }
  }, [pendingSurprise]);

  const currentPlayer = players[currentPlayerIndex];
  const palette = ACCENT_PALETTES[currentPlayer.color];
  const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
  const nextPlayer = players[nextPlayerIndex];

  // Dynamic descending ranking for top bar (does NOT change turn order!)
  const rankedPlayers = [...players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return players.findIndex((p) => p.id === a.id) - players.findIndex((p) => p.id === b.id);
  });

  const rankCardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const prevRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const rankOrderKey = rankedPlayers.map((p) => p.id).join(',');

  useLayoutEffect(() => {
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const nextRects = new Map<string, DOMRect>();
    rankCardRefs.current.forEach((el, id) => {
      nextRects.set(id, el.getBoundingClientRect());
    });

    prevRectsRef.current.forEach((prevRect, id) => {
      const el = rankCardRefs.current.get(id);
      const nextRect = nextRects.get(id);
      if (!el || !nextRect) return;
      const dx = prevRect.left - nextRect.left;
      const dy = prevRect.top - nextRect.top;
      if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;

      el.style.transition = 'none';
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      el.getBoundingClientRect(); // force reflow
      el.style.transition = 'transform 400ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = 'translate3d(0, 0, 0)';
    });

    prevRectsRef.current = nextRects;
  }, [rankOrderKey, players.length]);

  const handleComboChoice = (combo: ComboType, fromTwoPairs = false) => {
    if (feedback || pendingChallenge || pendingSurprise) return;

    const result = onSubmitTurn(combo, fromTwoPairs);

    if (combo === 'none') {
      playMiss();
    } else if (combo === 'pair') {
      playPair();
    } else if (combo === 'triple') {
      playTriple();
    } else if (combo === 'quad') {
      playJackpot();
      setConfettiKey((k) => k + 1);
    }

    if (result.totalEarned > 0) {
      flashCounterRef.current += 1;
      setScoreFlash({
        playerId: currentPlayer.id,
        label: result.isJackpot ? `+${result.totalEarned}!` : `+${result.totalEarned}`,
        accent: result.isJackpot ? '#D49A1A' : palette.accent,
        key: flashCounterRef.current,
      });
    }

    if (result.hasSurprise) {
      // Surprise modal takes over right away; no temporary feedback needed
      return;
    }

    setFeedback({
      combo,
      player: currentPlayer,
      totalEarned: result.totalEarned,
      isJackpot: result.isJackpot,
    });

    const delay = result.isJackpot ? 1450 : 720;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setFeedback(null);
      playTurnNext();
    }, delay);
  };

  const handleTwoPairsResolve = (resultCombo: Exclude<ComboType, 'none'>) => {
    setShowTwoPairs(false);
    handleComboChoice(resultCombo, true);
  };

  const handleChallengeDone = () => {
    if (pendingChallenge?.isGolden) {
      playCoin();
      flashCounterRef.current += 1;
      setScoreFlash({
        playerId: currentPlayer.id,
        label: '+1',
        accent: '#D49A1A',
        key: flashCounterRef.current,
      });
    } else {
      playClick();
    }
    onResolveChallenge(true);
  };

  const handleChallengeSkip = () => {
    playClick();
    onResolveChallenge(false);
  };

  const handleSurpriseCollect = () => {
    playCoin();
    flashCounterRef.current += 1;
    setScoreFlash({
      playerId: currentPlayer.id,
      label: '★',
      accent: '#D49A1A',
      key: flashCounterRef.current,
    });
    onAcceptSurprise();
  };

  const handleUndo = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setFeedback(null);
    setShowTwoPairs(false);
    playClick();
    onUndo();
  };

  const resolvedSurpriseBadge = (() => {
    if (!pendingSurprise) return '';
    if (pendingSurprise.effect.kind === 'double') {
      const bonus = pendingSurpriseBasePoints > 0 ? pendingSurpriseBasePoints : 2;
      return pendingSurpriseBasePoints > 0 ? `2× (+${bonus} pkt)` : '+2 pkt';
    }
    return pendingSurprise.badgeText;
  })();

  const isLargeCrew = players.length >= 5;

  return (
    <div className="h-[100dvh] w-full overflow-hidden pastel-canvas flex flex-col">
      <ConfettiCanvas activeKey={confettiKey} />

      <div className="flex-1 min-h-0 w-full max-w-xl lg:max-w-4xl mx-auto px-3 sm:px-5 safe-pt safe-pb flex flex-col gap-2 sm:gap-3">
        {/* Top HUD Bar */}
        <header className="shrink-0 h-11 flex items-center justify-between gap-1.5">
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span className="font-display font-extrabold text-lg sm:text-2xl text-[#3A2E35] tabular-nums whitespace-nowrap">
              Runda {round}/{totalRounds}
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {canUndo && (
              <button
                type="button"
                onClick={handleUndo}
                aria-label="Cofnij ostatni ruch"
                className="h-9 sm:h-10 px-2 sm:px-2.5 rounded-xl bg-white/85 border border-[#EFE0E5] hover:bg-white text-[#6B5761] text-xs font-extrabold flex items-center gap-1 active:scale-90 transition-transform cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Cofnij</span>
              </button>
            )}

            <TopAudioControls
              compact
              musicEnabled={musicEnabled}
              sfxEnabled={sfxEnabled}
              onToggleMusic={onToggleMusic}
              onToggleSfx={onToggleSfx}
              onOpenRules={onOpenRules}
            />

            <button
              type="button"
              onClick={() => {
                playClick();
                setShowFinishConfirm(true);
              }}
              aria-label="Zakończ grę"
              className="h-9 sm:h-10 px-2 sm:px-3 rounded-xl bg-white/90 border border-[#EEDCE3] hover:bg-white text-[#5E4A54] text-xs font-extrabold flex items-center gap-1 whitespace-nowrap active:scale-90 transition-all cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5 text-[#E05A97] shrink-0" />
              <span className="hidden sm:inline">Zakończ</span>
            </button>
          </div>
        </header>

        {/* Dynamic Ranked Scoreboard */}
        <section aria-label="Ranking graczy" className="shrink-0">
          {isLargeCrew ? (
            /* Horizontal scroll strip for 5-8 players with leader on the left */
            <div className="flex items-stretch gap-2 overflow-x-auto no-scrollbar pb-0.5 snap-x">
              {rankedPlayers.map((player) => {
                const pPal = ACCENT_PALETTES[player.color];
                const isLeader = leaderIds.includes(player.id) && player.score > 0;
                const isCurrent = player.id === currentPlayer.id;
                const isFlashing = scoreFlash?.playerId === player.id;

                return (
                  <div
                    key={player.id}
                    ref={(el) => {
                      if (el) rankCardRefs.current.set(player.id, el);
                      else rankCardRefs.current.delete(player.id);
                    }}
                    style={{
                      backgroundColor: isCurrent ? pPal.soft : '#FFFFFF',
                      borderColor: isLeader ? '#E6B229' : isCurrent ? pPal.accent : '#EFE0E5',
                      boxShadow: isLeader ? '0 0 0 2px rgba(243,210,107,0.35)' : undefined,
                    }}
                    className="relative shrink-0 w-[108px] snap-start rounded-2xl border-2 px-2 py-1.5 flex items-center gap-1.5 transition-colors duration-300 ease-out"
                  >
                    {isLeader && (
                      <span
                        key={`crown-${crownHopKey}-${player.id}`}
                        className="absolute -top-2 -left-1.5 w-5 h-5 rounded-full bg-[#FFE082] border border-[#D49A1A] flex items-center justify-center animate-crown-hop"
                        aria-label="Lider"
                      >
                        <Crown className="w-3 h-3 fill-[#D49A1A] text-[#9E6E15]" />
                      </span>
                    )}
                    <CatAvatar style={player.cat} color={player.color} className="w-8 h-8 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-extrabold text-[#3A2E35] truncate leading-tight">
                        {player.name}
                      </p>
                      <div className="flex items-baseline gap-0.5 leading-none mt-0.5">
                        <AnimatedScore
                          value={player.score}
                          style={{ color: isCurrent ? pPal.text : '#3A2E35' }}
                          className={`font-display font-extrabold text-lg tabular-nums ${
                            isFlashing ? 'animate-score-bump' : ''
                          }`}
                        />
                        {isLeader && (
                          <span className="text-[9px] font-extrabold text-[#A8740B] ml-0.5">#1</span>
                        )}
                      </div>
                      {isCurrent && (
                        <p style={{ color: pPal.text }} className="text-[9px] font-extrabold leading-none mt-0.5">
                          Teraz
                        </p>
                      )}
                    </div>

                    {isFlashing && (
                      <span
                        key={`f-${scoreFlash.key}`}
                        style={{ color: scoreFlash.accent }}
                        className="pointer-events-none absolute -top-4 right-1 font-display font-extrabold text-sm animate-float-up"
                      >
                        {scoreFlash.label}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            /* 1-4 players grid */
            <div
              className={`grid gap-1.5 sm:gap-2.5 ${
                players.length === 1
                  ? 'grid-cols-1'
                  : players.length === 2
                  ? 'grid-cols-2'
                  : players.length === 3
                  ? 'grid-cols-3'
                  : 'grid-cols-2 lg:grid-cols-4'
              }`}
            >
              {rankedPlayers.map((player) => {
                const pPal = ACCENT_PALETTES[player.color];
                const isLeader = leaderIds.includes(player.id) && player.score > 0;
                const isCurrent = player.id === currentPlayer.id;
                const isFlashing = scoreFlash?.playerId === player.id;

                return (
                  <div
                    key={player.id}
                    ref={(el) => {
                      if (el) rankCardRefs.current.set(player.id, el);
                      else rankCardRefs.current.delete(player.id);
                    }}
                    style={{
                      backgroundColor: isCurrent ? pPal.soft : 'rgba(255,255,255,0.9)',
                      borderColor: isLeader ? '#E6B229' : isCurrent ? pPal.accent : '#EFE0E5',
                      boxShadow: isLeader
                        ? '0 0 0 2px rgba(243,210,107,0.38), 0 6px 14px -10px rgba(212,154,26,0.45)'
                        : isCurrent
                        ? '0 6px 16px -10px rgba(90,50,70,0.22)'
                        : undefined,
                    }}
                    className={`relative rounded-2xl border-2 transition-colors duration-300 ease-out flex items-center justify-between gap-1.5 ${
                      players.length === 3
                        ? 'flex-col justify-center px-1.5 py-1.5 text-center sm:flex-row sm:text-left sm:px-3 sm:py-2'
                        : 'px-2.5 sm:px-3.5 py-1.5 sm:py-2'
                    }`}
                  >
                    {isLeader && (
                      <span
                        key={`crown-${crownHopKey}-${player.id}`}
                        className="absolute -top-2.5 -left-1.5 px-1.5 h-5 rounded-full bg-[#FFE082] border border-[#D49A1A] flex items-center gap-0.5 text-[10px] font-extrabold text-[#7D5508] animate-crown-hop shadow-xs"
                      >
                        <Crown className="w-3 h-3 fill-[#D49A1A] text-[#9E6E15]" />
                        <span>#1</span>
                      </span>
                    )}

                    <div
                      className={`flex items-center gap-1.5 min-w-0 ${
                        players.length === 3 ? 'flex-col sm:flex-row gap-0.5 sm:gap-2' : ''
                      }`}
                    >
                      <CatAvatar
                        style={player.cat}
                        color={player.color}
                        className={`shrink-0 ${
                          players.length === 1
                            ? 'w-11 h-11 sm:w-13 sm:h-13'
                            : players.length === 4
                            ? 'w-8 h-8 sm:w-10 sm:h-10'
                            : 'w-9 h-9 sm:w-11 sm:h-11'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-extrabold text-[#3A2E35] truncate leading-tight">
                          {player.name}
                        </p>
                        <p
                          style={{ color: isCurrent ? pPal.text : '#96838C' }}
                          className="text-[10px] sm:text-xs font-bold leading-tight whitespace-nowrap"
                        >
                          {isCurrent ? 'Teraz' : `${player.turnsPlayed} rz.`}
                        </p>
                      </div>
                    </div>

                    <div className="relative shrink-0 flex items-baseline gap-0.5">
                      <AnimatedScore
                        value={player.score}
                        style={{ color: isCurrent ? pPal.text : '#3A2E35' }}
                        className={`font-display font-extrabold tabular-nums leading-none ${
                          players.length === 1 ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
                        } ${isFlashing ? 'animate-score-bump' : ''}`}
                      />
                      <span className="text-[10px] font-bold text-[#96838C]">pkt</span>

                      {isFlashing && (
                        <span
                          key={`f-${scoreFlash.key}`}
                          style={{ color: scoreFlash.accent }}
                          className="pointer-events-none absolute -top-5 right-0 font-display font-extrabold text-sm sm:text-base tabular-nums animate-float-up"
                        >
                          {scoreFlash.label}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Active Turn Card (immutable order!) */}
        <main
          style={{ borderColor: palette.border }}
          className="flex-1 min-h-0 bg-white rounded-3xl border-2 p-3 sm:p-4 flex flex-col gap-2 sm:gap-2.5 shadow-[0_12px_28px_-14px_rgba(140,86,112,0.18)]"
        >
          {/* Fixed Active Turn Banner */}
          <div
            key={`turn-${currentPlayer.id}-${round}`}
            style={{ backgroundColor: palette.soft, borderColor: palette.border }}
            className="shrink-0 rounded-2xl border px-3 py-1.5 sm:py-2 flex items-center justify-between gap-2 animate-banner-slide"
          >
            <div className="flex items-center gap-2 min-w-0">
              <CatAvatar
                style={currentPlayer.cat}
                color={currentPlayer.color}
                className="w-9 h-9 sm:w-10 sm:h-10 shrink-0"
              />
              <div className="min-w-0">
                <p className="font-display font-extrabold text-base sm:text-lg text-[#3A2E35] truncate leading-tight">
                  Kolej: {currentPlayer.name}
                </p>
                {players.length > 1 && (
                  <p style={{ color: palette.text }} className="text-[11px] font-bold leading-none">
                    Następny: {nextPlayer.name}
                  </p>
                )}
              </div>
            </div>
            <span
              style={{ color: palette.text }}
              className="text-[11px] font-extrabold whitespace-nowrap shrink-0"
            >
              Wybierz wynik
            </span>
          </div>

          {feedback ? (
            /* Quick joyful feedback state */
            <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-2 animate-pop-in text-center px-2">
              <div
                className={
                  feedback.isJackpot
                    ? 'animate-cat-dance'
                    : feedback.combo === 'none'
                    ? 'animate-cat-miss-wobble'
                    : 'animate-gentle-bob'
                }
              >
                <CatAvatar
                  style={feedback.player.cat}
                  color={feedback.player.color}
                  className="w-20 h-20 sm:w-24 sm:h-24"
                />
              </div>

              {feedback.isJackpot && (
                <div className="px-3.5 py-1 rounded-full bg-[#FFF6D1] border-2 border-[#E6B229] text-[#8A6008] font-display font-extrabold text-base sm:text-lg flex items-center gap-1.5 animate-gold-pulse">
                  <Sparkles className="w-4 h-4 text-[#D49A1A]" />
                  <span>Koci Jackpot: +{JACKPOT_BONUS} pkt extra!</span>
                </div>
              )}

              <p
                style={{
                  color:
                    feedback.combo === 'none'
                      ? '#6D5A63'
                      : feedback.isJackpot
                      ? '#D49A1A'
                      : palette.accent,
                }}
                className="font-display font-extrabold text-4xl sm:text-5xl tabular-nums leading-none"
              >
                {feedback.combo === 'none' ? '0 pkt' : `+${feedback.totalEarned} pkt`}
              </p>

              <p className="text-sm font-bold text-[#7D6973]">
                {feedback.player.name} ·{' '}
                {feedback.combo === 'none' ? 'brak pary' : COMBO_META[feedback.combo].label}
              </p>
            </div>
          ) : (
            /* 2x2 Grid with optically cut inner corners + centered "2 PARY" medallion */
            <div className="relative flex-1 min-h-0">
              <div className="w-full h-full grid grid-cols-2 grid-rows-2 gap-2.5 sm:gap-3">
                {/* Top-Left: PARA */}
                <button
                  type="button"
                  onClick={() => handleComboChoice('pair', false)}
                  style={{ backgroundColor: palette.soft, borderColor: palette.border }}
                  className="rounded-tl-2xl rounded-tr-2xl rounded-bl-2xl rounded-br-[52px] sm:rounded-br-[60px] border-2 p-2 pb-5 pr-5 sm:p-3 flex flex-col items-center justify-center gap-1.5 active:scale-[0.97] hover:brightness-[0.98] transition-all cursor-pointer"
                >
                  <MiniDiceCluster
                    count={2}
                    value={COMBO_META.pair.sampleDie}
                    accent={palette.accent}
                    border={palette.border}
                    sizeClass="w-7 h-7 sm:w-9 sm:h-9"
                  />
                  <p className="font-display font-extrabold text-2xl sm:text-3xl text-[#3A2E35] leading-none">
                    Para
                  </p>
                  <p style={{ color: palette.text }} className="text-[11px] sm:text-xs font-extrabold leading-none">
                    2 takie same · +2 pkt
                  </p>
                </button>

                {/* Top-Right: TRÓJKA */}
                <button
                  type="button"
                  onClick={() => handleComboChoice('triple', false)}
                  style={{ backgroundColor: palette.soft, borderColor: palette.border }}
                  className="rounded-tr-2xl rounded-tl-2xl rounded-br-2xl rounded-bl-[52px] sm:rounded-bl-[60px] border-2 p-2 pb-5 pl-5 sm:p-3 flex flex-col items-center justify-center gap-1.5 active:scale-[0.97] hover:brightness-[0.98] transition-all cursor-pointer"
                >
                  <MiniDiceCluster
                    count={3}
                    value={COMBO_META.triple.sampleDie}
                    accent={palette.accent}
                    border={palette.border}
                    sizeClass="w-6 h-6 sm:w-8 sm:h-8"
                  />
                  <p className="font-display font-extrabold text-2xl sm:text-3xl text-[#3A2E35] leading-none">
                    Trójka
                  </p>
                  <p style={{ color: palette.text }} className="text-[11px] sm:text-xs font-extrabold leading-none">
                    3 takie same · +3 pkt
                  </p>
                </button>

                {/* Bottom-Left: CZWÓRKA */}
                <button
                  type="button"
                  onClick={() => handleComboChoice('quad', false)}
                  style={{ backgroundColor: palette.softStrong, borderColor: palette.accent }}
                  className="rounded-bl-2xl rounded-tl-2xl rounded-br-2xl rounded-tr-[52px] sm:rounded-tr-[60px] border-2 p-2 pt-5 pr-5 sm:p-3 flex flex-col items-center justify-center gap-1.5 active:scale-[0.97] hover:brightness-[0.98] transition-all cursor-pointer"
                >
                  <MiniDiceCluster
                    count={4}
                    value={COMBO_META.quad.sampleDie}
                    accent={palette.accent}
                    border={palette.border}
                    sizeClass="w-6 h-6 sm:w-7 sm:h-7"
                  />
                  <p className="font-display font-extrabold text-2xl sm:text-3xl text-[#3A2E35] leading-none">
                    Czwórka
                  </p>
                  <p style={{ color: palette.text }} className="text-[11px] sm:text-xs font-extrabold leading-none">
                    4 takie same · +4 (+2)
                  </p>
                </button>

                {/* Bottom-Right: BRAK PARY */}
                <button
                  type="button"
                  onClick={() => handleComboChoice('none', false)}
                  className="rounded-br-2xl rounded-bl-2xl rounded-tr-2xl rounded-tl-[52px] sm:rounded-tl-[60px] border-2 border-[#E6DBE0] bg-[#FAF7F8] hover:bg-[#F2EBEE] p-2 pt-5 pl-5 sm:p-3 flex flex-col items-center justify-center gap-1.5 active:scale-[0.97] transition-all cursor-pointer"
                >
                  <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border-2 border-[#DFD2D7] flex items-center justify-center text-[#8B7680]">
                    <CircleSlash className="w-4 h-4 sm:w-5 sm:h-5" />
                  </span>
                  <p className="font-display font-extrabold text-xl sm:text-2xl text-[#5E4D56] leading-none">
                    Brak pary
                  </p>
                  <p className="text-[11px] sm:text-xs font-bold text-[#94808A] leading-none">
                    0 pkt
                  </p>
                </button>
              </div>

              {/* Centered large circular "2 PARY" medallion button */}
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowTwoPairs(true);
                }}
                aria-label="2 PARY — dogrywka"
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[88px] h-[88px] sm:w-[98px] sm:h-[98px] rounded-full bg-gradient-to-br from-[#FFF3C4] via-[#FFE082] to-[#F7C948] border-[4px] border-white ring-2 ring-[#E6B229] flex flex-col items-center justify-center text-[#6E4906] animate-gold-pulse active:scale-90 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E05A97]"
              >
                <Sparkles className="w-4 h-4 text-[#B87D10] mb-0.5" aria-hidden="true" />
                <span className="font-display font-extrabold text-base sm:text-lg leading-none">
                  2 PARY
                </span>
                <span className="text-[9px] font-extrabold tracking-tight text-[#8A6008] mt-0.5 leading-none">
                  dogrywka
                </span>
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Overlays & Modals */}
      {showTwoPairs && (
        <TwoPairsModal
          player={currentPlayer}
          onResolve={handleTwoPairsResolve}
          onCancel={() => setShowTwoPairs(false)}
        />
      )}

      {pendingChallenge && !feedback && (
        <ChallengeOverlay
          player={currentPlayer}
          challenge={pendingChallenge}
          onComplete={handleChallengeDone}
          onSkip={handleChallengeSkip}
        />
      )}

      {pendingSurprise && (
        <SurpriseModal
          player={currentPlayer}
          story={pendingSurprise}
          resolvedBadge={resolvedSurpriseBadge}
          onAccept={handleSurpriseCollect}
        />
      )}

      {showFinishConfirm && (
        <FinishConfirmModal
          onCancel={() => setShowFinishConfirm(false)}
          onConfirm={() => {
            setShowFinishConfirm(false);
            onFinishGame();
          }}
        />
      )}
    </div>
  );
}
