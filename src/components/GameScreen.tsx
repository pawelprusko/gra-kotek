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

function AnimatedScore({
  value,
  className,
  style,
}: {
  value: number;
  className: string;
  style?: React.CSSProperties;
}) {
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

  // Detect leader change for crown hop + chime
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

  // Play gentle glissando when surprise modal opens
  useEffect(() => {
    if (pendingSurprise) {
      playSurpriseOpen();
    }
  }, [pendingSurprise]);

  const currentPlayer = players[currentPlayerIndex];
  const palette = ACCENT_PALETTES[currentPlayer.color];
  const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
  const nextPlayer = players[nextPlayerIndex];

  // Dynamic descending ranking for top bar (turn order never changes!)
  const rankedPlayers = [...players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return players.findIndex((p) => p.id === a.id) - players.findIndex((p) => p.id === b.id);
  });

  const rankCardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const prevRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const rankOrderKey = rankedPlayers.map((p) => p.id).join(',');

  useLayoutEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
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
      el.getBoundingClientRect();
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
        accent: result.isJackpot ? '#C98A18' : palette.accent,
        key: flashCounterRef.current,
      });
    }

    if (result.hasSurprise) {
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
        accent: '#C98A18',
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
      accent: '#C98A18',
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
    <div className="h-[100dvh] w-full overflow-hidden calm-canvas flex flex-col">
      <ConfettiCanvas activeKey={confettiKey} />

      <div className="flex-1 min-h-0 w-full max-w-xl lg:max-w-4xl mx-auto px-2.5 sm:px-5 safe-pt safe-pb flex flex-col gap-2 sm:gap-2.5">
        {/* Top HUD Bar */}
        <header className="shrink-0 h-11 sm:h-12 flex items-center justify-between gap-1.5">
          <span className="font-display font-extrabold text-xl sm:text-2xl text-[#263038] tabular-nums whitespace-nowrap">
            Runda {round}/{totalRounds}
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            {canUndo && (
              <button
                type="button"
                onClick={handleUndo}
                aria-label="Cofnij ostatni ruch"
                className="min-w-[40px] h-10 sm:h-11 px-2.5 rounded-xl bg-white/90 border border-[#E3E0D6] hover:bg-white text-[#263038] text-sm font-extrabold flex items-center justify-center gap-1 active:scale-90 transition-transform cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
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
              className="min-w-[40px] h-10 sm:h-11 px-2.5 rounded-xl bg-white/90 border border-[#E3E0D6] hover:bg-white text-[#263038] text-sm font-extrabold flex items-center justify-center gap-1 whitespace-nowrap active:scale-90 transition-all cursor-pointer"
            >
              <Flag className="w-4 h-4 sm:w-5 sm:h-5 text-[#2A8C82] shrink-0" />
              <span className="hidden sm:inline">Zakończ</span>
            </button>
          </div>
        </header>

        {/* Dynamic Ranked Scoreboard */}
        <section aria-label="Wyniki graczy" className="shrink-0">
          {isLargeCrew ? (
            /* Horizontal scroll strip for 5-8 players with leader first */
            <div className="flex items-stretch gap-2 overflow-x-auto no-scrollbar py-1 snap-x">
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
                      borderColor: isLeader ? '#E8A828' : isCurrent ? pPal.accent : '#E3E0D6',
                      boxShadow: isLeader ? '0 0 0 2px rgba(244,192,74,0.32)' : undefined,
                    }}
                    className="relative shrink-0 w-[132px] snap-start rounded-2xl border-2 px-2 py-1.5 flex items-center gap-2 transition-colors duration-300 ease-out"
                  >
                    {isLeader && (
                      <span
                        key={`crown-${crownHopKey}-${player.id}`}
                        className="absolute -top-2.5 -left-1.5 px-1.5 h-5 rounded-full bg-[#FFE082] border border-[#D49A1A] flex items-center gap-0.5 text-sm font-extrabold text-[#7D5508] animate-crown-hop"
                        aria-label="Pierwsze miejsce"
                      >
                        <Crown className="w-3.5 h-3.5 fill-[#E8A828] text-[#805506]" />
                        <span>#1</span>
                      </span>
                    )}
                    <CatAvatar
                      style={player.cat}
                      color={player.color}
                      className="w-11 h-11 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold text-[#263038] truncate leading-tight">
                        {player.name}
                      </p>
                      <div className="flex items-baseline gap-1 leading-none mt-0.5">
                        <AnimatedScore
                          value={player.score}
                          style={{ color: isCurrent ? pPal.text : '#263038' }}
                          className={`font-display font-extrabold text-[28px] tabular-nums leading-none ${
                            isFlashing ? 'animate-score-bump' : ''
                          }`}
                        />
                        {isCurrent && (
                          <span
                            style={{ color: pPal.text }}
                            className="text-sm font-extrabold leading-none"
                          >
                            •
                          </span>
                        )}
                      </div>
                      {isCurrent && (
                        <p
                          style={{ color: pPal.text }}
                          className="text-sm font-extrabold leading-none mt-0.5"
                        >
                          Teraz
                        </p>
                      )}
                    </div>

                    {isFlashing && (
                      <span
                        key={`f-${scoreFlash.key}`}
                        style={{ color: scoreFlash.accent }}
                        className="pointer-events-none absolute -top-4 right-1 font-display font-extrabold text-base animate-float-up"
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
              className={`grid gap-2 sm:gap-2.5 pt-1 ${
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
                      backgroundColor: isCurrent ? pPal.soft : 'rgba(255,255,255,0.94)',
                      borderColor: isLeader ? '#E8A828' : isCurrent ? pPal.accent : '#E3E0D6',
                      boxShadow: isLeader
                        ? '0 0 0 2px rgba(244,192,74,0.34), 0 6px 14px -10px rgba(201,138,24,0.42)'
                        : isCurrent
                        ? '0 6px 16px -10px rgba(38,48,56,0.2)'
                        : undefined,
                    }}
                    className={`relative rounded-2xl border-2 transition-colors duration-300 ease-out flex items-center justify-between gap-1.5 ${
                      players.length === 3
                        ? 'flex-col justify-center px-1.5 py-2 text-center sm:flex-row sm:text-left sm:px-3 sm:py-2'
                        : 'px-2 sm:px-3.5 py-1.5 sm:py-2'
                    }`}
                  >
                    {isLeader && (
                      <span
                        key={`crown-${crownHopKey}-${player.id}`}
                        className="absolute -top-3 -left-1.5 px-2 h-6 rounded-full bg-[#FFE082] border border-[#D49A1A] flex items-center gap-0.5 text-sm font-extrabold text-[#7D5508] animate-crown-hop shadow-xs"
                      >
                        <Crown className="w-3.5 h-3.5 fill-[#E8A828] text-[#805506]" />
                        <span>#1</span>
                      </span>
                    )}

                    <div
                      className={`flex items-center gap-1.5 min-w-0 ${
                        players.length === 3 ? 'flex-col sm:flex-row gap-1 sm:gap-2' : ''
                      }`}
                    >
                      <CatAvatar
                        style={player.cat}
                        color={player.color}
                        className="shrink-0 w-11 h-11 sm:w-12 sm:h-12"
                      />
                      <div className="min-w-0">
                        <p className="text-sm sm:text-base font-extrabold text-[#263038] truncate leading-tight">
                          {player.name}
                        </p>
                        {isCurrent && (
                          <p
                            style={{ color: pPal.text }}
                            className="text-sm font-extrabold leading-tight whitespace-nowrap"
                          >
                            Teraz
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="relative shrink-0 flex items-baseline gap-0.5">
                      <AnimatedScore
                        value={player.score}
                        style={{ color: isCurrent ? pPal.text : '#263038' }}
                        className={`font-display font-extrabold tabular-nums leading-none text-[28px] sm:text-[32px] ${
                          isFlashing ? 'animate-score-bump' : ''
                        }`}
                      />
                      <span className="text-sm font-bold text-[#5A6770]">pkt</span>

                      {isFlashing && (
                        <span
                          key={`f-${scoreFlash.key}`}
                          style={{ color: scoreFlash.accent }}
                          className="pointer-events-none absolute -top-5 right-0 font-display font-extrabold text-base tabular-nums animate-float-up"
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

        {/* Active Turn Board */}
        <main
          style={{ borderColor: palette.border }}
          className="flex-1 min-h-0 bg-white rounded-3xl border-2 p-2.5 sm:p-4 flex flex-col gap-2 sm:gap-2.5 shadow-[0_12px_28px_-14px_rgba(38,48,56,0.16)]"
        >
          {/* Active Turn Banner */}
          <div
            key={`turn-${currentPlayer.id}-${round}`}
            style={{ backgroundColor: palette.soft, borderColor: palette.border }}
            className="shrink-0 rounded-2xl border px-3 py-1.5 sm:py-2 flex items-center justify-between gap-2 animate-banner-slide"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CatAvatar
                style={currentPlayer.cat}
                color={currentPlayer.color}
                className="w-11 h-11 sm:w-12 sm:h-12 shrink-0"
              />
              <div className="min-w-0">
                <p className="font-display font-extrabold text-lg sm:text-xl text-[#263038] truncate leading-tight">
                  Kolej: {currentPlayer.name}
                </p>
                {players.length > 1 && (
                  <p
                    style={{ color: palette.text }}
                    className="text-sm sm:text-base font-bold leading-tight truncate"
                  >
                    Potem: {nextPlayer.name}
                  </p>
                )}
              </div>
            </div>
          </div>

          {feedback ? (
            /* Quick joyful feedback state */
            <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-2.5 animate-pop-in text-center px-2">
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
                  className="w-24 h-24 sm:w-28 sm:h-28"
                />
              </div>

              {feedback.isJackpot && (
                <div className="px-4 py-1.5 rounded-full bg-[#FFF8E6] border-2 border-[#E8A828] text-[#805506] font-display font-extrabold text-lg sm:text-xl flex items-center gap-1.5 animate-gold-pulse">
                  <Sparkles className="w-5 h-5 text-[#C98A18]" />
                  <span>Koci bonus: +{JACKPOT_BONUS} pkt!</span>
                </div>
              )}

              <p
                style={{
                  color:
                    feedback.combo === 'none'
                      ? '#5A6770'
                      : feedback.isJackpot
                      ? '#C98A18'
                      : palette.accent,
                }}
                className="font-display font-extrabold text-5xl sm:text-6xl tabular-nums leading-none"
              >
                {feedback.combo === 'none' ? '0 pkt' : `+${feedback.totalEarned} pkt`}
              </p>

              <p className="text-base sm:text-lg font-bold text-[#3D4A54]">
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
                  className="rounded-tl-2xl rounded-tr-2xl rounded-bl-2xl rounded-br-[56px] sm:rounded-br-[64px] border-2 px-2 py-2 pb-7 pr-4 sm:p-3 flex flex-col items-center justify-center gap-1.5 active:scale-[0.97] hover:brightness-[0.98] transition-all cursor-pointer"
                >
                  <MiniDiceCluster
                    count={2}
                    value={COMBO_META.pair.sampleDie}
                    sizeClass="w-9 h-9 sm:w-10 sm:h-10"
                  />
                  <p className="font-display font-extrabold text-[22px] sm:text-2xl text-[#263038] leading-none">
                    Para
                  </p>
                  <p
                    style={{ color: palette.text }}
                    className="text-base font-bold leading-tight text-center"
                  >
                    2 takie same
                  </p>
                  <p
                    style={{ color: palette.text }}
                    className="text-base font-extrabold leading-none tabular-nums"
                  >
                    +2 pkt
                  </p>
                </button>

                {/* Top-Right: TRÓJKA */}
                <button
                  type="button"
                  onClick={() => handleComboChoice('triple', false)}
                  style={{ backgroundColor: palette.soft, borderColor: palette.border }}
                  className="rounded-tr-2xl rounded-tl-2xl rounded-br-2xl rounded-bl-[56px] sm:rounded-bl-[64px] border-2 px-2 py-2 pb-7 pl-4 sm:p-3 flex flex-col items-center justify-center gap-1.5 active:scale-[0.97] hover:brightness-[0.98] transition-all cursor-pointer"
                >
                  <MiniDiceCluster
                    count={3}
                    value={COMBO_META.triple.sampleDie}
                    sizeClass="w-8 h-8 sm:w-9 sm:h-9"
                  />
                  <p className="font-display font-extrabold text-[22px] sm:text-2xl text-[#263038] leading-none">
                    Trójka
                  </p>
                  <p
                    style={{ color: palette.text }}
                    className="text-base font-bold leading-tight text-center"
                  >
                    3 takie same
                  </p>
                  <p
                    style={{ color: palette.text }}
                    className="text-base font-extrabold leading-none tabular-nums"
                  >
                    +3 pkt
                  </p>
                </button>

                {/* Bottom-Left: CZWÓRKA (clean bright neutral surface with subtle gold border + 2x2 dice) */}
                <button
                  type="button"
                  onClick={() => handleComboChoice('quad', false)}
                  className="rounded-bl-2xl rounded-tl-2xl rounded-br-2xl rounded-tr-[56px] sm:rounded-tr-[64px] border-2 border-[#E8A828] bg-[#FFFDF8] hover:bg-[#FFF8E6] px-2 py-2 pt-7 pr-4 sm:p-3 flex flex-col items-center justify-center gap-1 active:scale-[0.97] transition-all cursor-pointer"
                >
                  <MiniDiceCluster
                    count={4}
                    value={COMBO_META.quad.sampleDie}
                    grid2x2
                    sizeClass="w-8 h-8 sm:w-9 sm:h-9"
                  />
                  <p className="font-display font-extrabold text-[22px] sm:text-2xl text-[#263038] leading-none">
                    Czwórka
                  </p>
                  <p className="text-base font-bold text-[#3D4A54] leading-tight text-center">
                    4 takie same
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-1.5 leading-none">
                    <span className="text-base font-extrabold text-[#263038] tabular-nums">
                      +4 pkt
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-[#FFF2C6] border border-[#EFC968] text-sm font-extrabold text-[#805506] tabular-nums">
                      +{JACKPOT_BONUS} bonus
                    </span>
                  </div>
                </button>

                {/* Bottom-Right: BRAK PARY */}
                <button
                  type="button"
                  onClick={() => handleComboChoice('none', false)}
                  className="rounded-br-2xl rounded-bl-2xl rounded-tr-2xl rounded-tl-[56px] sm:rounded-tl-[64px] border-2 border-[#E0DDD4] bg-[#F7F5F0] hover:bg-[#EFECE4] px-2 py-2 pt-7 pl-4 sm:p-3 flex flex-col items-center justify-center gap-1.5 active:scale-[0.97] transition-all cursor-pointer"
                >
                  <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border-2 border-[#D4D0C6] flex items-center justify-center text-[#5A6770]">
                    <CircleSlash className="w-5 h-5 sm:w-6 sm:h-6" />
                  </span>
                  <p className="font-display font-extrabold text-[22px] sm:text-2xl text-[#3D4A54] leading-none text-center">
                    Brak pary
                  </p>
                  <p className="text-base font-bold text-[#5A6770] leading-none tabular-nums">
                    0 pkt
                  </p>
                </button>
              </div>

              {/* Centered circular "2 PARY" amber medallion button */}
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowTwoPairs(true);
                }}
                aria-label="2 PARY — 4 rzuty"
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[94px] h-[94px] sm:w-[104px] sm:h-[104px] rounded-full bg-gradient-to-br from-[#FFF3C4] via-[#F9D86B] to-[#E8A828] border-[4px] border-white ring-2 ring-[#D49A1A] flex flex-col items-center justify-center text-[#5C3D04] animate-gold-pulse active:scale-90 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2A8C82]"
              >
                <span className="font-display font-extrabold text-xl sm:text-[22px] leading-none">
                  2 PARY
                </span>
                <span className="text-sm font-extrabold text-[#6E4906] mt-0.5 leading-none">
                  4 rzuty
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
