import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  CircleSlash,
  Crown,
  HelpCircle,
  Pause,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import { DieFace, MiniDiceCluster } from './DieFace';
import { ConfettiCanvas } from './ConfettiCanvas';
import {
  ChallengeOverlay,
  PauseModal,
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
  playFinalRoundChime,
  playJackpot,
  playLeaderChange,
  playMiss,
  playPair,
  playSurpriseOpen,
  playTriple,
  playTurnNext,
  setFinalRoundIntensity,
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
  onGoHome: () => void;
  onFinishGame: () => void;
  isRevealed?: boolean;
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

type CrownBadgeMode = 'idle' | 'pop' | 'land' | 'hop';

interface CrownFlight {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  toId: string;
  key: number;
}

function useAnimatedNumber(target: number) {
  const [display, setDisplay] = useState(target);
  const [pulseKey, setPulseKey] = useState(0);
  const prevRef = useRef(target);

  useEffect(() => {
    const start = prevRef.current;
    if (start === target) return;
    prevRef.current = target;
    setPulseKey((k) => k + 1);
    const diff = target - start;
    const duration = 280;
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

  return { shown: display, pulseKey };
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
  const { shown, pulseKey } = useAnimatedNumber(value);
  return (
    <span
      key={pulseKey > 0 ? `p-${pulseKey}` : 'init'}
      style={style}
      className={`${className} inline-block origin-center ${pulseKey > 0 ? 'animate-score-bump' : ''}`}
    >
      {shown}
    </span>
  );
}

/** 4 tiny golden sparkle dots radiating around the #1 crown badge */
function CrownSparkles({ burstKey }: { burstKey: number }) {
  if (burstKey <= 0) return null;
  const offsets: Array<[string, string]> = [
    ['-14px', '-14px'],
    ['18px', '-15px'],
    ['22px', '4px'],
    ['-16px', '6px'],
  ];
  return (
    <span key={`sp-${burstKey}`} className="pointer-events-none absolute inset-0" aria-hidden="true">
      {offsets.map(([sx, sy], i) => (
        <span
          key={i}
          style={{ '--sx': sx, '--sy': sy } as React.CSSProperties}
          className="absolute left-1/2 top-1/2 -ml-1 -mt-1 w-2 h-2 rounded-full bg-[#F5C74F] border border-[#C99B2E]/60 animate-crown-sparkle"
        />
      ))}
    </span>
  );
}

/** Shared-element flying crown badge animating along a gentle upward arc */
function FlyingCrownBadge({ flight, onDone }: { flight: CrownFlight; onDone: () => void }) {
  const elRef = useRef<HTMLDivElement | null>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const el = elRef.current;
    if (!el) {
      onDoneRef.current();
      return;
    }

    const dx = flight.toX - flight.fromX;
    const dy = flight.toY - flight.fromY;
    const midX = dx * 0.5;
    const midY = dy * 0.5 - 22; // gentle upward arc

    const anim = el.animate(
      [
        { transform: 'translate3d(0px, 0px, 0) scale(1) rotate(0deg)' },
        { transform: `translate3d(${midX}px, ${midY}px, 0) scale(1.2) rotate(${dx >= 0 ? 10 : -10}deg)`, offset: 0.52 },
        { transform: `translate3d(${dx}px, ${dy}px, 0) scale(1.12) rotate(0deg)` },
      ],
      {
        duration: 490,
        easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        fill: 'forwards',
      }
    );

    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      onDoneRef.current();
    };

    const doneTimer = window.setTimeout(finishOnce, 510);
    anim.onfinish = () => {
      window.clearTimeout(doneTimer);
      finishOnce();
    };
    return () => {
      window.clearTimeout(doneTimer);
      anim.cancel();
    };
  }, [flight]);

  return (
    <div
      ref={elRef}
      style={{ left: flight.fromX, top: flight.fromY }}
      className="pointer-events-none fixed z-50 px-1.5 h-[22px] rounded-full bg-[#F5C74F] border border-[#C99B2E] flex items-center gap-0.5 text-[12px] font-extrabold text-[#6E4500] shadow-md will-change-transform"
      aria-hidden="true"
    >
      <Crown className="w-3 h-3 fill-[#FFE38A] text-[#6E4500]" />
      <span>#1</span>
    </div>
  );
}

const FINAL_SPARKLES = [
  { left: '8%', top: '76%', size: 7, dur: '6.8s', delay: '0s', dx: '12px', op: 0.3 },
  { left: '22%', top: '62%', size: 5, dur: '8.2s', delay: '-1.6s', dx: '-10px', op: 0.24 },
  { left: '38%', top: '84%', size: 6, dur: '7.4s', delay: '-3.1s', dx: '8px', op: 0.28 },
  { left: '54%', top: '72%', size: 8, dur: '8.8s', delay: '-0.8s', dx: '-12px', op: 0.32 },
  { left: '71%', top: '82%', size: 5, dur: '6.5s', delay: '-2.4s', dx: '14px', op: 0.25 },
  { left: '84%', top: '66%', size: 7, dur: '7.9s', delay: '-4.2s', dx: '-8px', op: 0.3 },
  { left: '92%', top: '78%', size: 6, dur: '8.5s', delay: '-1.1s', dx: '-14px', op: 0.22 },
];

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
  onGoHome,
  onFinishGame,
  isRevealed = true,
}: GameScreenProps) {
  const [showTwoPairs, setShowTwoPairs] = useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [feedback, setFeedback] = useState<QuickFeedback | null>(null);
  const [scoreFlash, setScoreFlash] = useState<ScoreFlash | null>(null);
  const [confettiKey, setConfettiKey] = useState(0);
  const [undoSlideKey, setUndoSlideKey] = useState(0);

  // Crown animation states (cards never reorder!)
  const [crownFlight, setCrownFlight] = useState<CrownFlight | null>(null);
  const [crownModes, setCrownModes] = useState<Record<string, CrownBadgeMode>>({});
  const [sparkleKeys, setSparkleKeys] = useState<Record<string, number>>({});
  const [exitingIds, setExitingIds] = useState<string[]>([]);

  const timerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const flashCounterRef = useRef(0);
  const flightCounterRef = useRef(0);
  const sparkleCounterRef = useRef(0);

  // Final 3 rounds escalation derived strictly from live game state (Undo reverts automatically!)
  const roundsLeft = totalRounds - round + 1;
  const finalStage: 0 | 1 | 2 | 3 =
    totalRounds >= 4
      ? roundsLeft === 3
        ? 1
        : roundsLeft === 2
        ? 2
        : roundsLeft === 1
        ? 3
        : 0
      : 0;

  // Non-blocking transient banner on start of each of the 3 final rounds
  const [finalBanner, setFinalBanner] = useState<{
    stage: 1 | 2 | 3;
    roundNum: number;
    exiting: boolean;
  } | null>(null);
  const [turnDieValue, setTurnDieValue] = useState<number>(5);
  const lastAnnouncedRoundRef = useRef<number | null>(null);
  const prevTurnKeyRef = useRef<string>(`${players[currentPlayerIndex]?.id ?? ''}-${round}`);
  const bannerHoldTimerRef = useRef<number | null>(null);
  const bannerExitTimerRef = useRef<number | null>(null);

  // Rotate the little banner die face smoothly when the turn changes
  const activeTurnKey = `${players[currentPlayerIndex]?.id ?? ''}-${round}`;
  useEffect(() => {
    if (prevTurnKeyRef.current === activeTurnKey) return;
    prevTurnKeyRef.current = activeTurnKey;
    const flickTimer = window.setTimeout(() => {
      setTurnDieValue((prev) => {
        const next = ((prev + 1 + Math.floor(Math.random() * 4)) % 6) + 1;
        return next === prev ? (prev % 6) + 1 : next;
      });
    }, 90);
    return () => window.clearTimeout(flickTimer);
  }, [activeTurnKey]);

  const playerCardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const prevLeadersListRef = useRef<string[]>(leaderIds);
  const prevCrownCoordsRef = useRef<Map<string, { x: number; y: number }>>(new Map());

  const clearBannerTimers = () => {
    if (bannerHoldTimerRef.current !== null) {
      window.clearTimeout(bannerHoldTimerRef.current);
      bannerHoldTimerRef.current = null;
    }
    if (bannerExitTimerRef.current !== null) {
      window.clearTimeout(bannerExitTimerRef.current);
      bannerExitTimerRef.current = null;
    }
  };

  const dismissFinalBanner = () => {
    clearBannerTimers();
    setFinalBanner((cur) => (cur && !cur.exiting ? { ...cur, exiting: true } : cur));
    bannerExitTimerRef.current = window.setTimeout(() => {
      bannerExitTimerRef.current = null;
      setFinalBanner(null);
    }, 280);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      clearBannerTimers();
      setFinalRoundIntensity(0);
    };
  }, []);

  // Safely open low-pass filter on the existing music loop during final 3 rounds (base in pause/exit)
  useEffect(() => {
    setFinalRoundIntensity(showPauseModal ? 0 : finalStage);
  }, [finalStage, showPauseModal]);

  // Trigger non-blocking banner + gentle chime ONCE at the start of each final round
  // (deferred until after the paw transition reveals the game screen)
  useEffect(() => {
    if (!isRevealed) return;
    if (finalStage === 0) return;
    if (currentPlayerIndex !== 0) return;
    if (lastAnnouncedRoundRef.current === round) return;

    lastAnnouncedRoundRef.current = round;
    clearBannerTimers();
    setFinalBanner({ stage: finalStage, roundNum: round, exiting: false });
    playFinalRoundChime(finalStage);

    bannerHoldTimerRef.current = window.setTimeout(() => {
      bannerHoldTimerRef.current = null;
      setFinalBanner((cur) => (cur && cur.roundNum === round ? { ...cur, exiting: true } : cur));
      bannerExitTimerRef.current = window.setTimeout(() => {
        bannerExitTimerRef.current = null;
        setFinalBanner(null);
      }, 280);
    }, 1900);
  }, [isRevealed, finalStage, round, currentPlayerIndex]);

  // Measure crown anchor coords after layout so we always have accurate launch/landing coordinates
  useLayoutEffect(() => {
    const nextCoords = new Map<string, { x: number; y: number }>();
    playerCardRefs.current.forEach((el, id) => {
      const rect = el.getBoundingClientRect();
      nextCoords.set(id, { x: rect.left - 4, y: rect.top - 12 });
    });
    prevCrownCoordsRef.current = nextCoords;
  });

  // In 5-8 player horizontal strip, smoothly scroll active player's card into view
  const currentPlayer = players[currentPlayerIndex];
  const isLargeCrew = players.length >= 5;

  useEffect(() => {
    if (!isLargeCrew) return;
    const card = playerCardRefs.current.get(currentPlayer.id);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [currentPlayer.id, isLargeCrew]);

  // Orchestrate #1 crown transitions (fly on solo lead change, hop+pop on tie, fade on exit)
  const leaderKey = leaderIds.join(',');
  useEffect(() => {
    const prev = prevLeadersListRef.current;
    const next = leaderIds;
    const prevKey = prev.join(',');
    if (prevKey === leaderKey) return;
    prevLeadersListRef.current = next;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const added = next.filter((id) => !prev.includes(id));
    const removed = prev.filter((id) => !next.includes(id));
    const stayed = next.filter((id) => prev.includes(id));

    const triggerSparkles = (ids: string[]) => {
      if (prefersReduced || ids.length === 0) return;
      sparkleCounterRef.current += 1;
      const k = sparkleCounterRef.current;
      setSparkleKeys((old) => {
        const copy = { ...old };
        ids.forEach((id) => {
          copy[id] = k;
        });
        return copy;
      });
    };

    // Case A: Exact solo lead change (1 previous -> 1 new different leader)
    if (prev.length === 1 && next.length === 1 && prev[0] !== next[0]) {
      const fromId = prev[0];
      const toId = next[0];
      playLeaderChange();

      const fromEl = playerCardRefs.current.get(fromId);
      const toEl = playerCardRefs.current.get(toId);
      const fromRect = fromEl?.getBoundingClientRect();
      const toRect = toEl?.getBoundingClientRect();

      if (!prefersReduced && fromRect && toRect) {
        flightCounterRef.current += 1;
        setCrownFlight({
          fromX: fromRect.left - 4,
          fromY: fromRect.top - 12,
          toX: toRect.left - 4,
          toY: toRect.top - 12,
          toId,
          key: flightCounterRef.current,
        });
        setCrownModes((old) => ({ ...old, [toId]: 'idle' }));
        return;
      }

      setCrownModes((old) => ({ ...old, [toId]: prefersReduced ? 'idle' : 'land' }));
      triggerSparkles([toId]);
      return;
    }

    // Case B: First solo leader emerges (0 -> 1)
    if (prev.length === 0 && next.length === 1) {
      playLeaderChange();
      setCrownModes((old) => ({ ...old, [next[0]]: prefersReduced ? 'idle' : 'pop' }));
      triggerSparkles(next);
      return;
    }

    // Case C: Tie formed or expanded (joining existing leader(s))
    if (next.length > 1 && added.length > 0) {
      const nextModes: Record<string, CrownBadgeMode> = {};
      stayed.forEach((id) => {
        nextModes[id] = prefersReduced ? 'idle' : 'hop';
      });
      added.forEach((id) => {
        nextModes[id] = prefersReduced ? 'idle' : 'pop';
      });
      setCrownModes(nextModes);
      triggerSparkles(added);
      return;
    }

    // Case D: Breaking a tie (some crowns exit with smooth fade+scale down; solo leader hops + gleams)
    if (removed.length > 0) {
      if (!prefersReduced) {
        setExitingIds(removed);
        if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = window.setTimeout(() => {
          setExitingIds([]);
          exitTimerRef.current = null;
        }, 280);
      }
      if (next.length === 1) {
        playLeaderChange();
        setCrownModes({ [next[0]]: prefersReduced ? 'idle' : 'land' });
        triggerSparkles(next);
      } else if (next.length > 1) {
        const nextModes: Record<string, CrownBadgeMode> = {};
        next.forEach((id) => {
          nextModes[id] = prefersReduced ? 'idle' : 'hop';
        });
        setCrownModes(nextModes);
      }
    }
  }, [leaderKey, leaderIds]);

  // Play gentle sound when task appears (after paw reveal finishes)
  useEffect(() => {
    if (pendingChallenge && isRevealed) {
      playChallengeAppear();
    }
  }, [pendingChallenge, isRevealed]);

  // Play gentle glissando when Koci bonus opens
  useEffect(() => {
    if (pendingSurprise) {
      playSurpriseOpen();
    }
  }, [pendingSurprise]);

  const palette = ACCENT_PALETTES[currentPlayer.color];
  const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
  const nextPlayer = players[nextPlayerIndex];

  const handleComboChoice = (combo: ComboType, fromTwoPairs = false) => {
    if (feedback || pendingChallenge || pendingSurprise || showPauseModal) return;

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
        accent: result.isJackpot ? '#6E4500' : palette.accent,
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

    const isLastRollOfGame =
      currentPlayerIndex === players.length - 1 && round >= totalRounds;
    const delay = result.isJackpot ? 1450 : 720;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      if (!isLastRollOfGame) {
        setFeedback(null);
        playTurnNext();
      }
    }, delay);
  };

  const handleTwoPairsResolve = (resultCombo: Exclude<ComboType, 'none'>) => {
    setShowTwoPairs(false);
    handleComboChoice(resultCombo, true);
  };

  const handleChallengeDone = () => {
    playClick();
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
      accent: '#2E8B63',
      key: flashCounterRef.current,
    });
    onAcceptSurprise();
  };

  const handleUndo = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    clearBannerTimers();
    setFinalBanner(null);
    lastAnnouncedRoundRef.current = null;
    setFeedback(null);
    setShowTwoPairs(false);
    setCrownFlight(null);
    setExitingIds([]);
    setUndoSlideKey((k) => k + 1);
    playClick();
    onUndo();
  };

  const resolvedSurpriseBadge = (() => {
    if (!pendingSurprise) return '';
    if (pendingSurprise.effect.kind === 'double') {
      const base = pendingSurpriseBasePoints > 0 ? pendingSurpriseBasePoints : 2;
      return `×2 (+${base} pkt)`;
    }
    return pendingSurprise.badgeText;
  })();

  const handleFlightDone = () => {
    const landedId = crownFlight?.toId;
    setCrownFlight(null);
    if (landedId) {
      sparkleCounterRef.current += 1;
      const sk = sparkleCounterRef.current;
      setCrownModes((old) => ({ ...old, [landedId]: 'land' }));
      setSparkleKeys((old) => ({ ...old, [landedId]: sk }));
    }
  };

  const getCrownClass = (id: string) => {
    const mode = crownModes[id];
    if (mode === 'land') return 'animate-crown-land';
    if (mode === 'pop') return 'animate-crown-pop-in';
    if (mode === 'hop') return 'animate-crown-hop';
    return '';
  };

  const finalBannerConfig =
    finalBanner?.stage === 1
      ? {
          text: 'Ostatnie 3 rundy!',
          bg: '#FFF6DC',
          border: '#EED07A',
          color: '#734D00',
        }
      : finalBanner?.stage === 2
      ? {
          text: 'Zostały 2 rundy!',
          bg: '#FFEFBE',
          border: '#E2B547',
          color: '#664100',
        }
      : finalBanner?.stage === 3
      ? {
          text: 'Ostatnia runda!',
          bg: '#FFE8A3',
          border: '#D99B26',
          color: '#5C3900',
        }
      : null;

  return (
    <div className="h-[100dvh] w-full overflow-hidden game-canvas paper-grain flex flex-col">
      {/* Graduated warm amber glow overlays (smooth 1s cross-fade, zero text contrast loss) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-1000 ease-out"
        style={{
          opacity: finalStage === 0 ? 0 : finalStage === 1 ? 0.55 : finalStage === 2 ? 0.85 : 1,
          backgroundImage:
            'radial-gradient(120% 52% at 50% -6%, rgba(248, 206, 98, 0.28) 0%, rgba(248, 206, 98, 0.08) 46%, rgba(248, 206, 98, 0) 78%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-1000 ease-out"
        style={{
          opacity: finalStage === 2 ? 0.55 : finalStage === 3 ? 0.92 : 0,
          backgroundImage:
            'radial-gradient(120% 44% at 50% 106%, rgba(244, 192, 74, 0.26) 0%, rgba(244, 192, 74, 0) 72%)',
        }}
      />

      {/* Subtle slow-drifting golden sparkles on the very last round only (disabled in reduced motion) */}
      {finalStage === 3 && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          {FINAL_SPARKLES.map((sp, i) => (
            <span
              key={i}
              style={
                {
                  left: sp.left,
                  top: sp.top,
                  width: sp.size,
                  height: sp.size,
                  '--sp-dur': sp.dur,
                  '--sp-delay': sp.delay,
                  '--sp-dx': sp.dx,
                  '--sp-op': sp.op,
                } as React.CSSProperties
              }
              className="absolute rounded-full bg-[#E8A828] animate-final-sparkle-drift opacity-0"
            />
          ))}
        </div>
      )}

      {/* Non-blocking transient banner at start of rounds 3, 2, 1 left (tap to dismiss) */}
      {finalBanner && finalBannerConfig && (
        <button
          type="button"
          onClick={dismissFinalBanner}
          style={{
            backgroundColor: finalBannerConfig.bg,
            borderColor: finalBannerConfig.border,
            color: finalBannerConfig.color,
          }}
          className={`fixed top-[calc(max(10px,env(safe-area-inset-top))+58px)] left-1/2 z-[60] px-5 py-2.5 rounded-2xl border-2 border-b-4 shadow-[0_14px_28px_-10px_rgba(140,94,12,0.36)] flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            finalBanner.exiting ? 'animate-final-banner-exit' : 'animate-final-banner-enter'
          }`}
          aria-live="polite"
        >
          {finalBanner.stage === 3 ? (
            <Crown className="w-5 h-5 fill-[#FFE38A] shrink-0" aria-hidden="true" />
          ) : (
            <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
          )}
          <span className="font-display font-extrabold text-[22px] sm:text-[24px] leading-none tracking-tight">
            {finalBannerConfig.text}
          </span>
          {finalBanner.stage >= 2 && (
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
        </button>
      )}

      <ConfettiCanvas activeKey={confettiKey} />

      {/* Transient shared-element flying crown badge */}
      {crownFlight && (
        <FlyingCrownBadge
          key={crownFlight.key}
          flight={crownFlight}
          onDone={handleFlightDone}
        />
      )}

      <div className="app-shell flex-1 min-h-0 safe-pt safe-pb flex flex-col gap-1.5">
        {/* Clean Top HUD Bar: Runda X/Y (+ final pill) | Cofnij (opt) | ? | Pauza pill */}
        <header
          className={`shrink-0 flex items-center justify-between gap-1.5 ${
            finalStage > 0 ? 'min-h-[52px]' : 'h-11'
          }`}
        >
          <div className="flex flex-col items-start justify-center min-w-0">
            <span className="font-display font-extrabold text-[22px] text-[#263038] tabular-nums leading-none whitespace-nowrap">
              Runda {round}/{totalRounds}
            </span>
            {finalStage === 1 && (
              <span className="mt-1 px-2 py-0.5 rounded-full bg-[#FFF6DC] border border-[#EED07A] text-[14px] font-extrabold text-[#734D00] leading-none whitespace-nowrap">
                3 do końca
              </span>
            )}
            {finalStage === 2 && (
              <span className="mt-1 px-2 py-0.5 rounded-full bg-[#FFEFBE] border-[1.5px] border-[#E2B547] text-[14px] font-extrabold text-[#664100] leading-none whitespace-nowrap animate-final-pill-breathe">
                2 do końca
              </span>
            )}
            {finalStage === 3 && (
              <span className="mt-1 px-2 py-0.5 rounded-full bg-[#FFE8A3] border-[1.5px] border-[#D99B26] text-[14px] font-extrabold text-[#5C3900] leading-none whitespace-nowrap inline-flex items-center gap-1 animate-final-pill-glow">
                <Sparkles className="w-3.5 h-3.5 text-[#A86F08] shrink-0" aria-hidden="true" />
                <span>Ostatnia runda!</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {canUndo && (
              <button
                type="button"
                onClick={handleUndo}
                aria-label="Cofnij ostatni ruch"
                className="w-10 h-10 rounded-xl token-btn token-secondary flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-[18px] h-[18px]" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                playClick();
                onOpenRules();
              }}
              aria-label="Zasady gry"
              className="w-10 h-10 rounded-xl token-btn token-secondary flex items-center justify-center cursor-pointer"
            >
              <HelpCircle className="w-[19px] h-[19px]" />
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                setShowPauseModal(true);
              }}
              className="h-10 px-3 rounded-xl token-btn token-secondary text-sm font-extrabold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Pause className="w-4 h-4 fill-current shrink-0" />
              <span>Pauza</span>
            </button>
          </div>
        </header>

        {/* IMMUTABLE ORDER Scoreboard (Gracz 1 -> 2 -> 3 -> ... -> N; only #1 crown moves!) */}
        <section aria-label="Wyniki graczy" className="shrink-0 pt-[14px]">
          {isLargeCrew ? (
            /* Horizontal scroll strip for 5-8 players in fixed turn order */
            <div className="flex items-stretch gap-2 overflow-x-auto no-scrollbar pt-1 pb-1 snap-x">
              {players.map((player) => {
                const pPal = ACCENT_PALETTES[player.color];
                const isLeader = leaderIds.includes(player.id) && player.score > 0;
                const isExiting = exitingIds.includes(player.id) && !isLeader;
                const isFlyingIntoThis = crownFlight?.toId === player.id;
                const isCurrent = player.id === currentPlayer.id;
                const isFlashing = scoreFlash?.playerId === player.id;

                return (
                  <div
                    key={player.id}
                    ref={(el) => {
                      if (el) playerCardRefs.current.set(player.id, el);
                      else playerCardRefs.current.delete(player.id);
                    }}
                    style={{
                      backgroundColor: isCurrent ? pPal.soft : '#FFFFFF',
                      borderColor: isCurrent ? pPal.accent : '#DCD7CE',
                      borderBottomColor: isCurrent ? pPal.edge : '#C6C0B5',
                    }}
                    className="relative shrink-0 min-w-[108px] snap-center rounded-2xl border-2 border-b-[3px] px-2 py-1.5 flex items-center gap-1.5 transition-colors duration-300 ease-out"
                  >
                    {isLeader && !isFlyingIntoThis && (
                      <span
                        key={`crown-${player.id}-${crownModes[player.id] ?? 'idle'}-${sparkleKeys[player.id] ?? 0}`}
                        className={`absolute -top-3 -left-1 px-1.5 h-[22px] rounded-full bg-[#F5C74F] border border-[#C99B2E] flex items-center gap-0.5 text-[12px] font-extrabold text-[#6E4500] shadow-xs z-10 ${getCrownClass(player.id)}`}
                        aria-label="Pierwsze miejsce"
                      >
                        <CrownSparkles burstKey={sparkleKeys[player.id] ?? 0} />
                        <Crown className="w-3 h-3 fill-[#FFE38A] text-[#6E4500]" />
                        <span>#1</span>
                      </span>
                    )}
                    {isExiting && (
                      <span
                        className="pointer-events-none absolute -top-3 -left-1 px-1.5 h-[22px] rounded-full bg-[#F5C74F] border border-[#C99B2E] flex items-center gap-0.5 text-[12px] font-extrabold text-[#6E4500] shadow-xs z-10 animate-crown-exit"
                        aria-hidden="true"
                      >
                        <Crown className="w-3 h-3 fill-[#FFE38A] text-[#6E4500]" />
                        <span>#1</span>
                      </span>
                    )}

                    <CatAvatar
                      style={player.cat}
                      color={player.color}
                      className="w-9 h-9 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-extrabold text-[#263038] leading-tight whitespace-nowrap">
                        {player.name}
                      </p>
                      <div className="flex items-baseline gap-1 leading-none mt-0.5">
                        <AnimatedScore
                          value={player.score}
                          style={{ color: isCurrent ? pPal.text : '#263038' }}
                          className="font-display font-extrabold text-2xl tabular-nums leading-none"
                        />
                        {isCurrent && (
                          <span
                            style={{ color: pPal.text }}
                            className="text-[12px] font-extrabold leading-none"
                          >
                            Teraz
                          </span>
                        )}
                      </div>
                    </div>

                    {isFlashing && (
                      <span
                        key={`f-${scoreFlash.key}`}
                        style={{ color: scoreFlash.accent }}
                        className="pointer-events-none absolute -top-5 right-1 font-display font-extrabold text-base animate-float-up"
                      >
                        {scoreFlash.label}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            /* 1-3 players single equal row, 4 players compact 2x2 grid — FIXED ORDER */
            <div
              className={`grid gap-2 ${
                players.length === 1
                  ? 'grid-cols-1'
                  : players.length === 2
                  ? 'grid-cols-2'
                  : players.length === 3
                  ? 'grid-cols-3'
                  : 'grid-cols-2'
              }`}
            >
              {players.map((player) => {
                const pPal = ACCENT_PALETTES[player.color];
                const isLeader = leaderIds.includes(player.id) && player.score > 0;
                const isExiting = exitingIds.includes(player.id) && !isLeader;
                const isFlyingIntoThis = crownFlight?.toId === player.id;
                const isCurrent = player.id === currentPlayer.id;
                const isFlashing = scoreFlash?.playerId === player.id;
                const isThree = players.length === 3;

                return (
                  <div
                    key={player.id}
                    ref={(el) => {
                      if (el) playerCardRefs.current.set(player.id, el);
                      else playerCardRefs.current.delete(player.id);
                    }}
                    style={{
                      backgroundColor: isCurrent ? pPal.soft : '#FFFFFF',
                      borderColor: isCurrent ? pPal.accent : '#DCD7CE',
                      borderBottomColor: isCurrent ? pPal.edge : '#C6C0B5',
                    }}
                    className={`relative rounded-2xl border-2 border-b-[3px] transition-colors duration-300 ease-out flex items-center ${
                      isThree
                        ? 'flex-col justify-center px-1.5 py-1.5 text-center gap-0.5'
                        : 'justify-between px-2 py-1.5 gap-1.5'
                    }`}
                  >
                    {isLeader && !isFlyingIntoThis && (
                      <span
                        key={`crown-${player.id}-${crownModes[player.id] ?? 'idle'}-${sparkleKeys[player.id] ?? 0}`}
                        className={`absolute -top-3 -left-1 px-1.5 h-[22px] rounded-full bg-[#F5C74F] border border-[#C99B2E] flex items-center gap-0.5 text-[12px] font-extrabold text-[#6E4500] shadow-xs z-10 ${getCrownClass(player.id)}`}
                        aria-label="Pierwsze miejsce"
                      >
                        <CrownSparkles burstKey={sparkleKeys[player.id] ?? 0} />
                        <Crown className="w-3 h-3 fill-[#FFE38A] text-[#6E4500]" />
                        <span>#1</span>
                      </span>
                    )}
                    {isExiting && (
                      <span
                        className="pointer-events-none absolute -top-3 -left-1 px-1.5 h-[22px] rounded-full bg-[#F5C74F] border border-[#C99B2E] flex items-center gap-0.5 text-[12px] font-extrabold text-[#6E4500] shadow-xs z-10 animate-crown-exit"
                        aria-hidden="true"
                      >
                        <Crown className="w-3 h-3 fill-[#FFE38A] text-[#6E4500]" />
                        <span>#1</span>
                      </span>
                    )}

                    <div
                      className={`flex items-center min-w-0 ${
                        isThree ? 'flex-col gap-0.5' : 'gap-1.5'
                      }`}
                    >
                      <CatAvatar
                        style={player.cat}
                        color={player.color}
                        className={`shrink-0 ${
                          players.length === 1 ? 'w-11 h-11' : 'w-9 h-9'
                        }`}
                      />
                      <div className={isThree ? '' : 'min-w-0'}>
                        <p className="text-[clamp(13px,3.6vw,15px)] font-extrabold text-[#263038] leading-tight whitespace-nowrap">
                          {player.name}
                        </p>
                        {isCurrent && (
                          <p
                            style={{ color: pPal.text }}
                            className="text-[12px] font-extrabold leading-tight whitespace-nowrap"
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
                        className={`font-display font-extrabold tabular-nums leading-none ${
                          players.length === 1
                            ? 'text-[32px]'
                            : isThree
                            ? 'text-[22px]'
                            : 'text-[26px]'
                        }`}
                      />
                      <span className="text-[12px] font-bold text-[#52606A]">pkt</span>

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
          key={undoSlideKey > 0 ? `board-undo-${undoSlideKey}` : 'board-main'}
          style={{ borderColor: palette.border, borderBottomColor: palette.edge }}
          className={`flex-1 min-h-0 bg-white rounded-3xl border-2 border-b-[5px] p-2.5 flex flex-col gap-2 shadow-[0_12px_26px_-14px_rgba(38,48,56,0.16)] ${
            undoSlideKey > 0 ? 'animate-slide-fade-back' : ''
          }`}
        >
          {/* Active Turn Banner */}
          <div
            key={`turn-${currentPlayer.id}-${round}`}
            style={{ backgroundColor: palette.soft, borderColor: palette.border }}
            className="shrink-0 rounded-2xl border-2 px-3 py-1.5 flex items-center gap-2.5 overflow-visible animate-banner-slide"
          >
            <CatAvatar
              style={currentPlayer.cat}
              color={currentPlayer.color}
              className="w-11 h-11 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="font-display font-extrabold text-xl text-[#263038] leading-tight truncate">
                Kolej: {currentPlayer.name}
              </p>
              {players.length > 1 && (
                <p
                  style={{ color: palette.text }}
                  className="text-sm font-extrabold leading-tight truncate"
                >
                  Potem: {nextPlayer.name}
                </p>
              )}
            </div>

            {/* Small animated ivory die signaling "it's this player's turn to roll!" */}
            <div
              aria-hidden="true"
              className="pointer-events-none shrink-0 pr-0.5 flex items-center justify-center overflow-visible"
            >
              <div className="animate-turn-die-idle overflow-visible">
                <div className="animate-turn-die-enter overflow-visible">
                  <DieFace
                    value={turnDieValue}
                    className="w-9 h-9 drop-shadow-[0_3px_5px_rgba(43,51,60,0.14)]"
                    bgColor="#FFFDF7"
                    borderColor="#2B333C"
                    pipColor="#2B333C"
                    edgeColor="#ADA28E"
                  />
                </div>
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
                  className="w-24 h-24"
                />
              </div>

              {feedback.isJackpot && (
                <div className="px-4 py-1.5 rounded-full bg-[#FFF3C9] border-2 border-[#E6BD5A] text-[#6E4500] font-display font-extrabold text-lg flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-[#C98A18]" />
                  <span>Czwórka bonus: +{JACKPOT_BONUS} pkt!</span>
                </div>
              )}

              <p
                style={{
                  color:
                    feedback.combo === 'none'
                      ? '#52606A'
                      : feedback.isJackpot
                      ? '#6E4500'
                      : palette.text,
                }}
                className="font-display font-extrabold text-5xl tabular-nums leading-none"
              >
                {feedback.combo === 'none' ? '0 pkt' : `+${feedback.totalEarned} pkt`}
              </p>

              <p className="text-base font-bold text-[#3D4A54]">
                {feedback.player.name} ·{' '}
                {feedback.combo === 'none' ? 'brak pary' : COMBO_META[feedback.combo].label}
              </p>
            </div>
          ) : (
            /* Equal-height 2x2 Grid + centered embossed "2 PARY" medallion */
            <div className="relative flex-1 min-h-0">
              <div className="w-full h-full grid grid-cols-2 grid-rows-2 gap-2.5">
                {/* Top-Left: PARA */}
                <button
                  type="button"
                  onClick={() => handleComboChoice('pair', false)}
                  style={{
                    backgroundColor: palette.soft,
                    borderColor: palette.border,
                    borderBottomColor: palette.edge,
                  }}
                  className="h-full min-h-[168px] box-border rounded-tl-2xl rounded-tr-2xl rounded-bl-2xl rounded-br-[52px] token-btn px-2 pt-2 pb-6 flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:brightness-[0.98]"
                >
                  <MiniDiceCluster
                    count={2}
                    value={COMBO_META.pair.sampleDie}
                    sizeClass="w-8 h-8"
                  />
                  <p className="font-display font-extrabold text-[23px] text-[#263038] leading-none">
                    Para
                  </p>
                  <p
                    style={{ color: palette.text }}
                    className="text-sm font-bold leading-none text-center"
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
                  style={{
                    backgroundColor: palette.soft,
                    borderColor: palette.border,
                    borderBottomColor: palette.edge,
                  }}
                  className="h-full min-h-[168px] box-border rounded-tr-2xl rounded-tl-2xl rounded-br-2xl rounded-bl-[52px] token-btn px-2 pt-2 pb-6 flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:brightness-[0.98]"
                >
                  <MiniDiceCluster
                    count={3}
                    value={COMBO_META.triple.sampleDie}
                    sizeClass="w-7 h-7"
                  />
                  <p className="font-display font-extrabold text-[23px] text-[#263038] leading-none">
                    Trójka
                  </p>
                  <p
                    style={{ color: palette.text }}
                    className="text-sm font-bold leading-none text-center"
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

                {/* Bottom-Left: CZWÓRKA */}
                <button
                  type="button"
                  onClick={() => handleComboChoice('quad', false)}
                  style={{
                    backgroundColor: palette.soft,
                    borderColor: palette.border,
                    borderBottomColor: palette.edge,
                  }}
                  className="h-full min-h-[168px] box-border rounded-bl-2xl rounded-tl-2xl rounded-br-2xl rounded-tr-[52px] token-btn px-1.5 pt-5 pb-2 flex flex-col items-center justify-center gap-1 cursor-pointer hover:brightness-[0.98]"
                >
                  <MiniDiceCluster
                    count={4}
                    value={COMBO_META.quad.sampleDie}
                    grid2x2
                    sizeClass="w-7 h-7"
                  />
                  <p className="font-display font-extrabold text-[23px] text-[#263038] leading-none">
                    Czwórka
                  </p>
                  <p
                    style={{ color: palette.text }}
                    className="text-sm font-bold leading-none text-center"
                  >
                    4 takie same
                  </p>
                  <div className="inline-flex items-center gap-1.5 leading-none whitespace-nowrap">
                    <span
                      style={{ color: palette.text }}
                      className="text-base font-extrabold tabular-nums"
                    >
                      +4 pkt
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#FFF3C9] border border-[#E6BD5A] text-[13px] font-extrabold text-[#6E4500] leading-none tabular-nums">
                      +{JACKPOT_BONUS}
                    </span>
                  </div>
                </button>

                {/* Bottom-Right: BRAK PARY */}
                <button
                  type="button"
                  onClick={() => handleComboChoice('none', false)}
                  className="h-full min-h-[168px] box-border rounded-br-2xl rounded-bl-2xl rounded-tr-2xl rounded-tl-[52px] token-btn border-[#D9D4CB] border-b-[#C2BBB0] bg-[#F5F3EF] hover:bg-[#ECE8E0] px-2 pt-5 pb-2 flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="w-10 h-10 rounded-full bg-white border-2 border-[#CEC8BD] flex items-center justify-center text-[#52606A]">
                    <CircleSlash className="w-5 h-5" />
                  </span>
                  <p className="font-display font-extrabold text-[22px] text-[#3D4A54] leading-none text-center">
                    Brak pary
                  </p>
                  <p className="text-base font-bold text-[#52606A] leading-none tabular-nums">
                    0 pkt
                  </p>
                </button>
              </div>

              {/* Centered embossed double-ring "2 PARY" gold token */}
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowTwoPairs(true);
                }}
                aria-label="2 PARY — szansa"
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[90px] h-[90px] rounded-full bg-gradient-to-br from-[#FFF4C9] via-[#F5C74F] to-[#E8A828] border-[4px] border-white ring-2 ring-[#C99B2E] flex flex-col items-center justify-center text-[#6E4500] animate-gold-pulse active:scale-90 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#6B5AA6]"
              >
                <span className="w-[74px] h-[74px] rounded-full border-2 border-[#D4A024]/70 flex flex-col items-center justify-center">
                  <Sparkles className="w-4 h-4 text-[#6E4500] mb-0.5" aria-hidden="true" />
                  <span className="font-display font-extrabold text-[19px] leading-none tracking-tight">
                    2 PARY
                  </span>
                  <span className="text-[12px] font-extrabold text-[#6E4500] leading-none mt-0.5">
                    Szansa
                  </span>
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

      {pendingChallenge && isRevealed && !feedback && (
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

      {showPauseModal && (
        <PauseModal
          musicEnabled={musicEnabled}
          sfxEnabled={sfxEnabled}
          onToggleMusic={onToggleMusic}
          onToggleSfx={onToggleSfx}
          onResume={() => setShowPauseModal(false)}
          onGoHome={onGoHome}
          onConfirmFinish={onFinishGame}
        />
      )}
    </div>
  );
}
