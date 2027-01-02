import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CircleSlash,
  Crown,
  HelpCircle,
  Pause,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import { DieFace, MiniDiceCluster } from './DieFace';
import { ConfettiCanvas, type ConfettiVariant } from './ConfettiCanvas';
import {
  ChallengeOverlay,
  PauseModal,
  SurpriseModal,
  TwoPairsModal,
} from './GameModals';
import { SpecialRoundOverlay } from './SpecialRoundOverlay';
import { FinalMissionModal } from './FinalMissionModal';
import { MatchThemeOverlay } from './MatchThemeOverlay';
import { AmbientLifeLayer } from './AmbientLifeLayer';
import { TrophyIcon } from '../game/avatarGadgets';
import {
  MATCH_THEME_BY_ID,
  MATCH_THEME_PATTERN_TILE_SIZE,
  MatchThemeCornerOrnament,
  MatchThemeFloor,
  MatchThemeMedallionIcon,
  MatchThemeMedallionRing,
} from '../game/matchThemes';
import {
  GIFT_CARD_META,
  GiftBoxSvg,
  GiftParticleSvg,
  GiftSunburstSvg,
  getActiveGiftPillLabel,
  isGiftReadyForPlayer,
  type GiftParticleShape,
} from '../game/giftCards';
import {
  ACCENT_PALETTES,
  COMBO_META,
  JACKPOT_BONUS,
  type ActiveRoundEvent,
  type ChallengeCard,
  type ComboType,
  type EquippedGadgets,
  type GiftCardId,
  type MatchThemeId,
  type Player,
  type PlayerGiftPlan,
  type SurpriseStory,
  type TargetWins,
} from '../game/types';
import {
  playChallengeAppear,
  playClick,
  playCoin,
  playFinalRoundChime,
  playGiftRattle,
  playGiftReady,
  playGiftReminder,
  playJackpot,
  playLeaderChange,
  playMiss,
  playNormalRoundTick,
  playPair,
  playSurpriseOpen,
  playTriple,
  playTwoPairsOpen,
  setFinalRoundIntensity,
  setModalMusicMode,
} from '../game/audioEngine';
import {
  isRoundVoiceActiveOrPending,
  playRoundAnnouncement,
  playVoiceClip,
  stopLongSpeech,
} from '../audio/mascotVoiceEngine';

interface GameScreenProps {
  players: Player[];
  currentPlayerIndex: number;
  startingPlayerIndex?: number;
  round: number;
  targetScore: number;
  tournamentCurrentMatch: number;
  targetWins: TargetWins;
  tournamentWinsByPlayer: Record<string, number>;
  equippedGadgetsByPlayer: Record<string, EquippedGadgets>;
  finalRoundTriggered: boolean;
  completedFinalPlayerIds: string[];
  pendingFinalMissionPlayerId?: string | null;
  finalMissionFailedOnceByPlayer?: Record<string, boolean>;
  finalMissionToast?: { text: string; key: number } | null;
  leaderIds: string[];
  canUndo: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  pendingChallenge: ChallengeCard | null;
  pendingSurprise: SurpriseStory | null;
  pendingSurpriseBasePoints: number;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onToggleVoice: () => void;
  onOpenRules: () => void;
  onResolveChallenge: (completed: boolean) => void;
  onSubmitTurn: (combo: ComboType, fromTwoPairs: boolean) => {
    hasSurprise: boolean;
    totalEarned: number;
    isJackpot: boolean;
    leaderChanged: boolean;
    triggersFinalMission: boolean;
    keptTurnForDouble?: boolean;
  };
  onAcceptSurprise: () => void;
  onFinalMissionSuccess: (dieValue: number) => void;
  onFinalMissionFail: () => void;
  onUndo: () => void;
  onGoHome: () => void;
  onFinishGame: () => void;
  isRevealed?: boolean;
  isTurnTransitioning?: boolean;
  isRoundTransition?: boolean;
  activeRoundEvent?: ActiveRoundEvent | null;
  specialRoundPending?: { event: ActiveRoundEvent; stage: 'intro' | 'modal' } | null;
  specialRoundScoreFlashKey?: number;
  onCloseSpecialRound?: () => void;
  showRound1Ribbon?: boolean;
  onRound1RibbonConsumed?: () => void;
  /** Signals App that a queued turn-change overlay may run now that a round ribbon finished */
  onFinalBannerStateChange?: (active: boolean) => void;
  onNormalRibbonStateChange?: (active: boolean) => void;
  isRulesOpen?: boolean;
  matchThemeId?: MatchThemeId;
  showMatchThemeIntro?: boolean;
  onDismissMatchThemeIntro?: () => void;
  giftPlanByPlayer?: Record<string, PlayerGiftPlan>;
  pendingGiftCardId?: GiftCardId | null;
  activeGiftCardId?: GiftCardId | null;
  activeGiftPlayerId?: string | null;
  doubleTurnStep?: 1 | 2 | null;
  doubleTurnToast?: { text: string; key: number } | null;
  lastTurnOpenedGift?: boolean;
  onOpenGift?: () => void;
}

interface WakeBurstParticle {
  id: number;
  dx: number;
  dy: number;
  rot: number;
  size: number;
  color: string;
  shape: GiftParticleShape;
  delayMs: number;
}

const WAKE_PARTICLE_COLORS = ['#FFD43B', '#FFF5B8', '#8B5CF6', '#35C9B9', '#F45D96', '#FFAE2B'];
const WAKE_PARTICLE_SHAPES: GiftParticleShape[] = ['star', 'sparkle', 'star', 'ribbon'];

function buildWakeBurstParticles(count = 18): WakeBurstParticle[] {
  const list: WakeBurstParticle[] = [];
  for (let i = 0; i < count; i += 1) {
    const ring = i % 2 === 0 ? 1.0 : 0.72;
    const angle = (i / count) * Math.PI * 2 + ((i * 19) % 7 - 3) * 0.05;
    const rx = 128 * ring + ((i * 13) % 18);
    const ry = 88 * ring + ((i * 17) % 16);
    list.push({
      id: i,
      dx: Math.round(Math.cos(angle) * rx - 18),
      dy: Math.round(Math.sin(angle) * ry),
      rot: (i % 2 === 0 ? 1 : -1) * (120 + ((i * 37) % 160)),
      size: i % 3 === 0 ? 26 : i % 3 === 1 ? 20 : 14,
      color: WAKE_PARTICLE_COLORS[i % WAKE_PARTICLE_COLORS.length],
      shape: WAKE_PARTICLE_SHAPES[i % WAKE_PARTICLE_SHAPES.length],
      delayMs: (i % 4) * 20,
    });
  }
  return list;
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

/** Animated SVG centerpiece inside the large final-3-rounds toast */
function FinalRoundToastArtwork({ stage }: { stage: 1 | 2 | 3 }) {
  if (stage === 1) {
    // 3 rounds left: 3 bouncing golden stars
    return (
      <svg viewBox="0 0 120 44" className="w-[108px] h-[40px] overflow-visible" aria-hidden="true">
        {[
          { x: 24, y: 24, s: 0.9, delay: '0s' },
          { x: 60, y: 18, s: 1.15, delay: '0.18s' },
          { x: 96, y: 24, s: 0.9, delay: '0.36s' },
        ].map((st, idx) => (
          <g
            key={idx}
            transform={`translate(${st.x}, ${st.y}) scale(${st.s})`}
          >
            <path
              style={{ animationDelay: st.delay }}
              className="animate-toast-star-hop"
              d="M0 -13 L3.6 -4.6 L12.6 -3.8 L5.8 2.1 L7.8 11 L0 6.3 L-7.8 11 L-5.8 2.1 L-12.6 -3.8 L-3.6 -4.6 Z"
              fill="#F8CF58"
              stroke="#B27808"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
          </g>
        ))}
      </svg>
    );
  }

  if (stage === 2) {
    // 2 rounds left: animated hourglass + 2 spinning sparkles
    return (
      <svg viewBox="0 0 120 50" className="w-[108px] h-[44px] overflow-visible" aria-hidden="true">
        {/* Left spinning sparkle */}
        <path
          d="M20 14 L22.5 21 L29.5 23.5 L22.5 26 L20 33 L17.5 26 L10.5 23.5 L17.5 21 Z"
          fill="#F5C74F"
          stroke="#B27808"
          strokeWidth="1.2"
          className="animate-toast-spin-slow"
          style={{ transformOrigin: '20px 23.5px' }}
        />
        {/* Hourglass */}
        <g className="animate-toast-hourglass-tilt" style={{ transformOrigin: '60px 25px' }}>
          <rect x="44" y="6" width="32" height="5" rx="2.5" fill="#B27808" />
          <rect x="44" y="39" width="32" height="5" rx="2.5" fill="#B27808" />
          <path
            d="M48 11 C48 21 56 23 58 25 C56 27 48 29 48 39 L72 39 C72 29 64 27 62 25 C64 23 72 21 72 11 Z"
            fill="#FFFDF5"
            stroke="#B27808"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M51 15 L69 15 C67 19 63 22 60 22 C57 22 53 19 51 15 Z" fill="#F2B830" />
          <path d="M52 38 C53 33 56 30 60 30 C64 30 67 33 68 38 Z" fill="#F2B830" />
          <circle cx="60" cy="26" r="1.7" fill="#D99B26" />
        </g>
        {/* Right spinning sparkle */}
        <path
          d="M100 14 L102.5 21 L109.5 23.5 L102.5 26 L100 33 L97.5 26 L90.5 23.5 L97.5 21 Z"
          fill="#F5C74F"
          stroke="#B27808"
          strokeWidth="1.2"
          className="animate-toast-spin-slow"
          style={{ transformOrigin: '100px 23.5px', animationDelay: '-1.1s' }}
        />
      </svg>
    );
  }

  // Last round: big shimmering golden crown with bursting sparkles
  return (
    <svg viewBox="0 0 132 58" className="w-[120px] h-[52px] overflow-visible" aria-hidden="true">
      <path
        d="M22 14 L24.5 20 L30.5 22 L24.5 24 L22 30 L19.5 24 L13.5 22 L19.5 20 Z"
        fill="#F8CF58"
        stroke="#B27808"
        strokeWidth="1"
        className="animate-toast-star-hop"
      />
      <path
        d="M110 14 L112.5 20 L118.5 22 L112.5 24 L110 30 L107.5 24 L101.5 22 L107.5 20 Z"
        fill="#F8CF58"
        stroke="#B27808"
        strokeWidth="1"
        className="animate-toast-star-hop"
        style={{ animationDelay: '0.28s' }}
      />
      <circle cx="34" cy="40" r="3" fill="#FFFDF5" stroke="#D99B26" strokeWidth="1.5" />
      <circle cx="98" cy="40" r="3" fill="#FFFDF5" stroke="#D99B26" strokeWidth="1.5" />
      <g className="animate-toast-crown-shimmer" style={{ transformOrigin: '66px 32px' }}>
        <path
          d="M36 44 L31 18 L52 30 L66 10 L80 30 L101 18 L96 44 Z"
          fill="#F8CE50"
          stroke="#9E6E08"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <rect
          x="36"
          y="40"
          width="60"
          height="9"
          rx="4"
          fill="#E5A724"
          stroke="#9E6E08"
          strokeWidth="2.8"
        />
        <circle cx="31" cy="17" r="4" fill="#FFE89C" stroke="#9E6E08" strokeWidth="2.2" />
        <circle cx="66" cy="9" r="4.8" fill="#FFE89C" stroke="#9E6E08" strokeWidth="2.2" />
        <circle cx="101" cy="17" r="4" fill="#FFE89C" stroke="#9E6E08" strokeWidth="2.2" />
        <circle cx="52" cy="44.5" r="2.2" fill="#FFFDF5" />
        <circle cx="66" cy="44.5" r="2.6" fill="#FFFDF5" />
        <circle cx="80" cy="44.5" r="2.2" fill="#FFFDF5" />
      </g>
    </svg>
  );
}

export function GameScreen({
  players,
  currentPlayerIndex,
  startingPlayerIndex = 0,
  round,
  targetScore,
  tournamentCurrentMatch,
  targetWins,
  tournamentWinsByPlayer,
  equippedGadgetsByPlayer,
  finalRoundTriggered,
  completedFinalPlayerIds,
  pendingFinalMissionPlayerId = null,
  finalMissionFailedOnceByPlayer,
  finalMissionToast = null,
  leaderIds,
  canUndo,
  musicEnabled,
  sfxEnabled,
  voiceEnabled,
  pendingChallenge,
  pendingSurprise,
  pendingSurpriseBasePoints,
  onToggleMusic,
  onToggleSfx,
  onToggleVoice,
  onOpenRules,
  onResolveChallenge,
  onSubmitTurn,
  onAcceptSurprise,
  onFinalMissionSuccess,
  onFinalMissionFail,
  onUndo,
  onGoHome,
  onFinishGame,
  isRevealed = true,
  isTurnTransitioning = false,
  isRoundTransition = false,
  activeRoundEvent = null,
  specialRoundPending = null,
  specialRoundScoreFlashKey = 0,
  onCloseSpecialRound,
  showRound1Ribbon = false,
  onRound1RibbonConsumed,
  onFinalBannerStateChange,
  onNormalRibbonStateChange,
  isRulesOpen = false,
  matchThemeId = 'forest',
  showMatchThemeIntro = false,
  onDismissMatchThemeIntro,
  giftPlanByPlayer,
  pendingGiftCardId = null,
  activeGiftCardId = null,
  activeGiftPlayerId = null,
  doubleTurnStep = null,
  doubleTurnToast = null,
  lastTurnOpenedGift = false,
  onOpenGift,
}: GameScreenProps) {
  const matchTheme = MATCH_THEME_BY_ID[matchThemeId] ?? MATCH_THEME_BY_ID.forest;
  const [showTwoPairs, setShowTwoPairs] = useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [previewingRoundEvent, setPreviewingRoundEvent] = useState(false);
  const [feedback, setFeedback] = useState<QuickFeedback | null>(null);
  const [scoreFlash, setScoreFlash] = useState<ScoreFlash | null>(null);
  const [multiScoreFlashes, setMultiScoreFlashes] = useState<ScoreFlash[]>([]);
  const [confettiKey, setConfettiKey] = useState(0);
  const [confettiVariant, setConfettiVariant] = useState<ConfettiVariant>('default');
  const [isConfettiActive, setIsConfettiActive] = useState(false);
  const [comboBurst, setComboBurst] = useState<{
    tier: 'triple' | 'quad' | 'twoPairs';
    key: number;
  } | null>(null);
  const [undoSlideKey, setUndoSlideKey] = useState(0);
  const comboBurstTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (confettiKey === 0) return;
    setIsConfettiActive(true);
    const ms = confettiVariant === 'triple' ? 920 : 2420;
    const t = window.setTimeout(() => setIsConfettiActive(false), ms);
    return () => window.clearTimeout(t);
  }, [confettiKey, confettiVariant]);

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

  // Warm finale ambiance derived from race score threshold (no fixed round count!)
  const anyNearTarget = players.some((p) => p.score >= targetScore - 4);
  const anyAtTarget = players.some((p) => p.score >= targetScore);
  const finalStage: 0 | 1 | 2 | 3 = finalRoundTriggered
    ? 3
    : anyAtTarget
    ? 2
    : anyNearTarget
    ? 1
    : 0;

  // Non-blocking transient banner on start of each of the 3 final rounds
  const [finalBanner, setFinalBanner] = useState<{
    stage: 1 | 2 | 3;
    roundNum: number;
    exiting: boolean;
  } | null>(null);
  // Light non-blocking horizontal ribbon on start of normal rounds (2100ms, synced with voice up to 3200ms)
  const [normalRibbon, setNormalRibbon] = useState<{
    roundNum: number;
    key: number;
    exiting: boolean;
  } | null>(null);
  const [headerHopKey, setHeaderHopKey] = useState(0);
  const [specialHeaderPulseKey, setSpecialHeaderPulseKey] = useState(0);
  const [pinnedBadgeKey, setPinnedBadgeKey] = useState(0);

  const [turnDieValue, setTurnDieValue] = useState<number>(5);
  const [giftWiggleKey, setGiftWiggleKey] = useState(0);
  const [giftReminderKey, setGiftReminderKey] = useState(0);
  const [giftRevealedTurnKey, setGiftRevealedTurnKey] = useState<string | null>(null);
  const [wakeBurst, setWakeBurst] = useState<{ x: number; y: number; key: number } | null>(null);
  const [wakePopKey, setWakePopKey] = useState(0);
  const giftAnchorRef = useRef<HTMLDivElement | null>(null);
  const giftBoxCenterRef = useRef<HTMLSpanElement | null>(null);
  const lastGiftReadySfxKeyRef = useRef<string | null>(null);
  const lastGiftReadyVoiceKeyRef = useRef<string | null>(null);
  const lastWakeAnimKeyRef = useRef<string | null>(null);
  const pendingWakeAnimRef = useRef<string | null>(null);
  const giftReadySfxTimerRef = useRef<number | null>(null);
  const giftReadyVoiceTimerRef = useRef<number | null>(null);
  const wakeBurstTimerRef = useRef<number | null>(null);
  const wakeBurstParticles = useMemo(() => buildWakeBurstParticles(18), []);
  const lastAnnouncedRoundRef = useRef<number | null>(null);
  const lastNormalRoundRef = useRef<number>(round);
  const lastSpecialFlashKeyRef = useRef<number>(0);
  const prevTurnKeyRef = useRef<string>(`${players[currentPlayerIndex]?.id ?? ''}-${round}`);
  const bannerHoldTimerRef = useRef<number | null>(null);
  const bannerExitTimerRef = useRef<number | null>(null);
  const ribbonTimerRef = useRef<number | null>(null);
  const ribbonExitTimerRef = useRef<number | null>(null);
  const multiFlashTimerRef = useRef<number | null>(null);
  const submitLockRef = useRef(false);

  // Rotate the little banner die face smoothly when the turn changes
  const activeTurnKey = `${players[currentPlayerIndex]?.id ?? ''}-${round}`;
  useEffect(() => {
    submitLockRef.current = false;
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
    if (ribbonTimerRef.current !== null) {
      window.clearTimeout(ribbonTimerRef.current);
      ribbonTimerRef.current = null;
    }
    if (ribbonExitTimerRef.current !== null) {
      window.clearTimeout(ribbonExitTimerRef.current);
      ribbonExitTimerRef.current = null;
    }
  };

  const onFinalBannerStateChangeRef = useRef(onFinalBannerStateChange);
  onFinalBannerStateChangeRef.current = onFinalBannerStateChange;
  const onNormalRibbonStateChangeRef = useRef(onNormalRibbonStateChange);
  onNormalRibbonStateChangeRef.current = onNormalRibbonStateChange;
  const onRound1RibbonConsumedRef = useRef(onRound1RibbonConsumed);
  onRound1RibbonConsumedRef.current = onRound1RibbonConsumed;

  const dismissFinalBanner = () => {
    clearBannerTimers();
    setFinalBanner((cur) => (cur && !cur.exiting ? { ...cur, exiting: true } : cur));
    bannerExitTimerRef.current = window.setTimeout(() => {
      bannerExitTimerRef.current = null;
      setFinalBanner(null);
      onFinalBannerStateChangeRef.current?.(false);
    }, 300);
  };

  const dismissNormalRibbon = () => {
    if (ribbonTimerRef.current !== null) {
      window.clearTimeout(ribbonTimerRef.current);
      ribbonTimerRef.current = null;
    }
    if (ribbonExitTimerRef.current !== null) {
      window.clearTimeout(ribbonExitTimerRef.current);
      ribbonExitTimerRef.current = null;
    }
    setNormalRibbon(null);
    onNormalRibbonStateChangeRef.current?.(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      if (multiFlashTimerRef.current !== null) window.clearTimeout(multiFlashTimerRef.current);
      if (comboBurstTimerRef.current !== null) window.clearTimeout(comboBurstTimerRef.current);
      if (giftReadySfxTimerRef.current !== null) window.clearTimeout(giftReadySfxTimerRef.current);
      if (giftReadyVoiceTimerRef.current !== null) window.clearTimeout(giftReadyVoiceTimerRef.current);
      if (wakeBurstTimerRef.current !== null) window.clearTimeout(wakeBurstTimerRef.current);
      clearBannerTimers();
      setFinalRoundIntensity(0);
      setModalMusicMode('none');
      onFinalBannerStateChangeRef.current?.(false);
      onNormalRibbonStateChangeRef.current?.(false);
    };
  }, []);

  // Safely shift tempo/pitch/filter on the existing music loop during final 3 rounds
  useEffect(() => {
    setFinalRoundIntensity(showPauseModal ? 0 : finalStage);
  }, [finalStage, showPauseModal]);

  // Trigger dramatic pulse on the Runda X/Y header when a Special Round opens
  useEffect(() => {
    if (specialRoundPending?.stage === 'intro') {
      setSpecialHeaderPulseKey((k) => k + 1);
    }
  }, [specialRoundPending?.stage, specialRoundPending?.event.round]);

  // Trigger floating +X / -X tags on ALL player cards + pinned badge hop after closing Special Round modal
  useEffect(() => {
    if (specialRoundScoreFlashKey <= 0) return;
    if (lastSpecialFlashKeyRef.current === specialRoundScoreFlashKey) return;
    lastSpecialFlashKeyRef.current = specialRoundScoreFlashKey;
    if (!activeRoundEvent) return;

    const isNeg = activeRoundEvent.card.tone === 'negative';
    const flashes: ScoreFlash[] = players.map((p) => {
      const d = activeRoundEvent.appliedDeltas[p.id] ?? 0;
      const label = d > 0 ? `+${d}` : d < 0 ? `−${Math.abs(d)}` : '0';
      const accent =
        d > 0 ? '#1E6E4A' : d < 0 ? '#9E3440' : isNeg ? '#5B4D80' : '#6A7580';
      return {
        playerId: p.id,
        label,
        accent,
        key: specialRoundScoreFlashKey,
      };
    });

    setMultiScoreFlashes(flashes);
    setPinnedBadgeKey((k) => k + 1);
    if (multiFlashTimerRef.current !== null) window.clearTimeout(multiFlashTimerRef.current);
    multiFlashTimerRef.current = window.setTimeout(() => {
      multiFlashTimerRef.current = null;
      setMultiScoreFlashes([]);
    }, 1050);
  }, [specialRoundScoreFlashKey, activeRoundEvent, players]);

  const triggerRoundRibbon = (roundNum: number) => {
    const startTs = Date.now();
    const minHoldMs = 1800; // 250ms enter + 1550ms hold (+ 300ms exit = 2100ms)
    const maxHoldMs = 2900; // hard cap (+ 300ms exit = 3200ms)

    setHeaderHopKey((k) => k + 1);
    playNormalRoundTick();
    if (
      roundNum <= 33 &&
      !(specialRoundPending || (activeRoundEvent && activeRoundEvent.round === roundNum))
    ) {
      playRoundAnnouncement(roundNum, 999);
    }
    onNormalRibbonStateChangeRef.current?.(true);
    setNormalRibbon({ roundNum, key: startTs, exiting: false });

    if (ribbonTimerRef.current !== null) window.clearTimeout(ribbonTimerRef.current);
    if (ribbonExitTimerRef.current !== null) window.clearTimeout(ribbonExitTimerRef.current);

    const startExit = () => {
      ribbonTimerRef.current = null;
      setNormalRibbon((cur) => (cur && cur.key === startTs ? { ...cur, exiting: true } : cur));
      ribbonExitTimerRef.current = window.setTimeout(() => {
        ribbonExitTimerRef.current = null;
        setNormalRibbon(null);
        onNormalRibbonStateChangeRef.current?.(false);
      }, 300);
    };

    const checkFinish = () => {
      const elapsed = Date.now() - startTs;
      if (elapsed < maxHoldMs && isRoundVoiceActiveOrPending()) {
        ribbonTimerRef.current = window.setTimeout(checkFinish, 90);
        return;
      }
      startExit();
    };

    ribbonTimerRef.current = window.setTimeout(checkFinish, minHoldMs);
  };

  // Trigger light "Runda 1 / Y" ribbon AFTER the paw curtain AND MatchThemeOverlay finish (NOT on Resume!)
  useEffect(() => {
    if (!isRevealed) return;
    if (showMatchThemeIntro) return;
    if (!showRound1Ribbon) return;
    if (round !== 1 || currentPlayerIndex !== startingPlayerIndex) return;

    onRound1RibbonConsumedRef.current?.();
    lastNormalRoundRef.current = 1;
    triggerRoundRibbon(1);
  }, [isRevealed, showMatchThemeIntro, showRound1Ribbon, round, currentPlayerIndex, startingPlayerIndex]);

  // Trigger light horizontal ribbon + subtle chime at start of normal rounds (non-special, non-final, round >= 2)
  useEffect(() => {
    if (!isRevealed) return;
    if (round === lastNormalRoundRef.current) return;
    const prevRound = lastNormalRoundRef.current;
    lastNormalRoundRef.current = round;
    if (round <= prevRound) return;
    if (currentPlayerIndex !== startingPlayerIndex) return;
    if (specialRoundPending || (activeRoundEvent && activeRoundEvent.round === round)) return;

    triggerRoundRibbon(round);
  }, [isRevealed, round, currentPlayerIndex, startingPlayerIndex, specialRoundPending, activeRoundEvent]);

  // Brief celebratory confetti burst when Final Mission succeeds ("Cel osiągnięty!")
  useEffect(() => {
    if (!finalMissionToast) return;
    setConfettiVariant('quad');
    setConfettiKey((k) => k + 1);
  }, [finalMissionToast?.key]);

  // Suppress legacy final-3-rounds countdown banner cleanly in score-race mode
  useEffect(() => {
    void finalBanner;
    void playFinalRoundChime;
  }, [finalBanner]);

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

  const pendingFinalPlayer = pendingFinalMissionPlayerId
    ? players.find((p) => p.id === pendingFinalMissionPlayerId) ?? null
    : null;

  const isFinalMissionVisible = Boolean(
    pendingFinalPlayer &&
      isRevealed &&
      !showMatchThemeIntro &&
      !showRound1Ribbon &&
      !isTurnTransitioning &&
      !isRoundTransition &&
      !normalRibbon &&
      !specialRoundPending &&
      !previewingRoundEvent &&
      !pendingSurprise &&
      !showTwoPairs &&
      !feedback &&
      multiScoreFlashes.length === 0
  );

  const isChallengeVisible = Boolean(
    pendingChallenge &&
      !pendingFinalPlayer &&
      isRevealed &&
      !showMatchThemeIntro &&
      !showRound1Ribbon &&
      !isTurnTransitioning &&
      !isRoundTransition &&
      !finalBanner &&
      !normalRibbon &&
      !specialRoundPending &&
      !previewingRoundEvent &&
      !feedback &&
      multiScoreFlashes.length === 0
  );

  // Sync dedicated looping popup soundtracks with open modals
  // (keep 'hold' during intro, score-pop handoff, and turn transition so normal music never blips!)
  useEffect(() => {
    const awaitingSpecialFlash =
      specialRoundScoreFlashKey > 0 &&
      lastSpecialFlashKeyRef.current !== specialRoundScoreFlashKey;

    if (specialRoundPending) {
      if (specialRoundPending.stage === 'intro') {
        setModalMusicMode('hold');
      } else {
        setModalMusicMode(
          specialRoundPending.event.card.tone === 'positive'
            ? 'special_positive'
            : 'special_negative',
          { skipStingLead: true }
        );
      }
      return;
    }
    if (previewingRoundEvent && activeRoundEvent) {
      setModalMusicMode(
        activeRoundEvent.card.tone === 'positive'
          ? 'special_positive'
          : 'special_negative',
        { skipStingLead: true }
      );
      return;
    }
    if (isFinalMissionVisible) {
      setModalMusicMode('final_mission');
      return;
    }
    if (pendingSurprise) {
      setModalMusicMode('bonus');
      return;
    }
    if (showTwoPairs) {
      setModalMusicMode('two_pairs');
      return;
    }
    if (isChallengeVisible) {
      setModalMusicMode('challenge');
      return;
    }
    if (awaitingSpecialFlash || isTurnTransitioning || multiScoreFlashes.length > 0) {
      // Hold silence between modal close -> score pops -> turn transition -> Zadanie (or normal return)
      setModalMusicMode('hold');
      return;
    }
    setModalMusicMode('none');
  }, [
    specialRoundPending,
    previewingRoundEvent,
    activeRoundEvent,
    isFinalMissionVisible,
    pendingSurprise,
    showTwoPairs,
    isChallengeVisible,
    isTurnTransitioning,
    specialRoundScoreFlashKey,
    multiScoreFlashes.length,
  ]);

  // Play gentle sound when task actually appears (after paw reveal, final toast, ribbon, special round, and turn transition)
  useEffect(() => {
    if (isChallengeVisible) {
      playChallengeAppear();
    }
  }, [isChallengeVisible]);

  // Play gentle glissando when Koci bonus opens
  useEffect(() => {
    if (pendingSurprise) {
      playSurpriseOpen();
    }
  }, [pendingSurprise]);

  const palette = ACCENT_PALETTES[currentPlayer.color];
  const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
  const nextPlayer = players[nextPlayerIndex];

  const currentGiftPlan = giftPlanByPlayer?.[currentPlayer.id] ?? null;
  const isActiveGiftForCurrentPlayer = Boolean(
    activeGiftCardId && activeGiftPlayerId === currentPlayer.id
  );
  const isGoldenRollActive = isActiveGiftForCurrentPlayer && activeGiftCardId === 'golden_roll';
  const isCatJokerActive = isActiveGiftForCurrentPlayer && activeGiftCardId === 'cat_joker';
  const isDoubleTurnActive = isActiveGiftForCurrentPlayer && activeGiftCardId === 'double_turn';
  const giftTurnKey = `${tournamentCurrentMatch}-${round}-${currentPlayer.id}`;
  const giftReadyForActivePlayer = isGiftReadyForPlayer({
    plan: currentGiftPlan,
    round,
    score: currentPlayer.score,
    targetScore,
    isDoubleTurnSecondRoll: isDoubleTurnActive && doubleTurnStep === 2,
    hasActiveGiftForPlayer: isActiveGiftForCurrentPlayer,
    hasPendingGiftForPlayer: Boolean(pendingGiftCardId),
    lastTurnOpenedGift,
  });
  // Visual reveal is strictly keyed per match-round-player so changing turns synchronously
  // hides OTWÓRZ! (shows calm Czeka + bright tiles) with zero leaked frames before/during splashscreen.
  const giftVisualRevealed =
    giftReadyForActivePlayer && giftRevealedTurnKey === giftTurnKey;
  const showGiftSleeping = Boolean(
    currentGiftPlan &&
      !currentGiftPlan.usedThisMatch &&
      !giftVisualRevealed &&
      !isActiveGiftForCurrentPlayer &&
      !pendingGiftCardId
  );
  const showGiftUsed = Boolean(
    currentGiftPlan &&
      currentGiftPlan.usedThisMatch &&
      !isActiveGiftForCurrentPlayer &&
      !pendingGiftCardId
  );

  const canAnnounceGift =
    giftReadyForActivePlayer &&
    isRevealed &&
    !showMatchThemeIntro &&
    !showRound1Ribbon &&
    !isTurnTransitioning &&
    !isRoundTransition &&
    !normalRibbon &&
    !finalBanner &&
    !specialRoundPending &&
    !previewingRoundEvent &&
    !isFinalMissionVisible &&
    !pendingChallenge &&
    !pendingSurprise &&
    !pendingGiftCardId &&
    !showPauseModal &&
    !feedback;

  // Frame-exact atomic reveal before browser paint:
  // 1) Flip giftRevealedTurnKey -> mounts OTWÓRZ! box + dims 4 tiles
  // 2) On that exact pre-paint commit, measure giftBoxCenterRef and trigger wake firework + playGiftReady()
  useLayoutEffect(() => {
    if (!canAnnounceGift) return;

    if (giftRevealedTurnKey !== giftTurnKey) {
      pendingWakeAnimRef.current = giftTurnKey;
      setGiftRevealedTurnKey(giftTurnKey);
      return;
    }

    if (pendingWakeAnimRef.current !== giftTurnKey) return;
    pendingWakeAnimRef.current = null;

    if (lastWakeAnimKeyRef.current !== giftTurnKey) {
      lastWakeAnimKeyRef.current = giftTurnKey;
      const prefersReduced =
        typeof window !== 'undefined' &&
        Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

      if (!prefersReduced && typeof window !== 'undefined') {
        const rect =
          giftBoxCenterRef.current?.getBoundingClientRect() ??
          giftAnchorRef.current?.getBoundingClientRect();
        const cx = rect ? rect.left + rect.width / 2 : window.innerWidth - 96;
        const cy = rect ? rect.top + rect.height / 2 : 168;
        const burstKey = Date.now();
        setWakePopKey(burstKey);
        setWakeBurst({ x: cx, y: cy, key: burstKey });
        if (wakeBurstTimerRef.current !== null) window.clearTimeout(wakeBurstTimerRef.current);
        wakeBurstTimerRef.current = window.setTimeout(() => {
          wakeBurstTimerRef.current = null;
          setWakeBurst(null);
        }, 780);
      }
    }

    if (lastGiftReadySfxKeyRef.current !== giftTurnKey) {
      lastGiftReadySfxKeyRef.current = giftTurnKey;
      playGiftReady();
    }
  }, [canAnnounceGift, giftRevealedTurnKey, giftTurnKey]);

  // Voice cue starts strictly after splashscreen exit + playGiftReady() chime (StrictMode-safe).
  useEffect(() => {
    if (!canAnnounceGift || !giftVisualRevealed) return;
    if (lastGiftReadyVoiceKeyRef.current === giftTurnKey) return;

    if (giftReadyVoiceTimerRef.current !== null) {
      window.clearTimeout(giftReadyVoiceTimerRef.current);
    }

    const timer = window.setTimeout(() => {
      giftReadyVoiceTimerRef.current = null;
      if (lastGiftReadyVoiceKeyRef.current === giftTurnKey) return;
      if (!isRoundVoiceActiveOrPending()) {
        lastGiftReadyVoiceKeyRef.current = giftTurnKey;
        stopLongSpeech();
        playVoiceClip('gift_ready');
      } else {
        giftReadyVoiceTimerRef.current = window.setTimeout(() => {
          giftReadyVoiceTimerRef.current = null;
          if (lastGiftReadyVoiceKeyRef.current === giftTurnKey) return;
          lastGiftReadyVoiceKeyRef.current = giftTurnKey;
          stopLongSpeech();
          playVoiceClip('gift_ready');
        }, 1200);
      }
    }, 360);
    giftReadyVoiceTimerRef.current = timer;

    return () => {
      if (giftReadyVoiceTimerRef.current === timer) {
        window.clearTimeout(timer);
        giftReadyVoiceTimerRef.current = null;
      }
    };
  }, [canAnnounceGift, giftVisualRevealed, giftTurnKey]);

  const triggerGiftReminder = () => {
    playGiftReminder();
    setGiftReminderKey((k) => k + 1);
  };

  const handleComboChoice = (combo: ComboType, fromTwoPairs = false) => {
    if (
      submitLockRef.current ||
      feedback ||
      pendingFinalPlayer ||
      pendingChallenge ||
      pendingSurprise ||
      pendingGiftCardId ||
      specialRoundPending ||
      previewingRoundEvent ||
      showPauseModal ||
      showMatchThemeIntro ||
      isTurnTransitioning ||
      isRoundTransition
    ) {
      return;
    }

    if (giftReadyForActivePlayer) {
      if (!giftVisualRevealed) {
        pendingWakeAnimRef.current = giftTurnKey;
        setGiftRevealedTurnKey(giftTurnKey);
      }
      triggerGiftReminder();
      return;
    }

    submitLockRef.current = true;
    if (normalRibbon) dismissNormalRibbon();
    if (finalBanner) dismissFinalBanner();
    stopLongSpeech();
    const result = onSubmitTurn(combo, fromTwoPairs);

    const triggerComboBurst = (tier: 'triple' | 'quad' | 'twoPairs', durationMs: number) => {
      if (comboBurstTimerRef.current !== null) {
        window.clearTimeout(comboBurstTimerRef.current);
      }
      setComboBurst({ tier, key: Date.now() });
      comboBurstTimerRef.current = window.setTimeout(() => {
        comboBurstTimerRef.current = null;
        setComboBurst(null);
      }, durationMs);
    };

    if (combo === 'none') {
      playMiss();
    } else if (combo === 'pair') {
      playPair();
    } else if (combo === 'triple') {
      playTriple();
      triggerComboBurst('triple', 720);
      setConfettiVariant('triple');
      setConfettiKey((k) => k + 1);
      if (!result.hasSurprise && !fromTwoPairs && !result.triggersFinalMission) {
        playVoiceClip('combo_triple');
      }
    } else if (combo === 'quad') {
      playJackpot();
      triggerComboBurst('quad', 860);
      setConfettiVariant('quad');
      setConfettiKey((k) => k + 1);
      if (!result.hasSurprise && !result.triggersFinalMission) {
        playVoiceClip('combo_quad');
      }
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

    if (result.hasSurprise || result.triggersFinalMission) {
      if (result.triggersFinalMission && !result.hasSurprise) {
        submitLockRef.current = false;
      }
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
      submitLockRef.current = false;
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
    const flashLabel =
      pendingSurprise?.effect.kind === 'flat'
        ? `+${pendingSurprise.effect.points}`
        : pendingSurprise?.effect.kind === 'all'
        ? `+${pendingSurprise.effect.pointsEach}`
        : pendingSurprise?.effect.kind === 'double'
        ? `+${pendingSurpriseBasePoints > 0 ? pendingSurpriseBasePoints : 2}`
        : '★';
    setScoreFlash({
      playerId: currentPlayer.id,
      label: flashLabel,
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
    if (multiFlashTimerRef.current !== null) {
      window.clearTimeout(multiFlashTimerRef.current);
      multiFlashTimerRef.current = null;
    }
    clearBannerTimers();
    setFinalBanner(null);
    setNormalRibbon(null);
    setPreviewingRoundEvent(false);
    setMultiScoreFlashes([]);
    lastAnnouncedRoundRef.current = null;
    lastGiftReadyVoiceKeyRef.current = null;
    if (giftReadySfxTimerRef.current !== null) {
      window.clearTimeout(giftReadySfxTimerRef.current);
      giftReadySfxTimerRef.current = null;
    }
    if (giftReadyVoiceTimerRef.current !== null) {
      window.clearTimeout(giftReadyVoiceTimerRef.current);
      giftReadyVoiceTimerRef.current = null;
    }
    submitLockRef.current = false;
    setFeedback(null);
    setComboBurst(null);
    setShowTwoPairs(false);
    setCrownFlight(null);
    setExitingIds([]);
    setUndoSlideKey((k) => k + 1);
    setModalMusicMode('none');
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

  void FinalRoundToastArtwork;

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden isolate game-canvas paper-grain flex flex-col">
      {/* Zone 3: Seamless 60fps GPU-scrolled repeating match-theme pattern (zero background-position) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className={`absolute will-change-transform ${matchTheme.patternAnimClass}`}
          style={{
            inset: -MATCH_THEME_PATTERN_TILE_SIZE,
            backgroundImage: matchTheme.patternDataUri,
            backgroundRepeat: 'repeat',
            backgroundSize: `${MATCH_THEME_PATTERN_TILE_SIZE}px ${MATCH_THEME_PATTERN_TILE_SIZE}px`,
            opacity: matchTheme.patternOpacity,
          }}
        />
      </div>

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

      {/* Light non-blocking horizontal ribbon for normal rounds (2100ms, voice-synced up to 3200ms, pointer-events: none) */}
      {normalRibbon && (
        <div className="fixed inset-x-0 top-[calc(max(12px,env(safe-area-inset-top))+58px)] z-[55] flex justify-center px-4 pointer-events-none select-none">
          <div
            key={`ribbon-${normalRibbon.key}`}
            role="status"
            aria-live="polite"
            className={`max-w-[calc(100vw-32px)] px-5 py-2.5 rounded-2xl bg-[#FCF9FF]/95 border-2 border-[#D2C9E8] border-b-[4px] border-b-[#B5A8DF] shadow-[0_14px_28px_-10px_rgba(69,56,112,0.3)] flex items-center gap-2.5 ${
              normalRibbon.exiting ? 'animate-round-ribbon-exit' : 'animate-round-ribbon-enter'
            }`}
          >
            <DieFace
              value={Math.max(1, Math.min(6, normalRibbon.roundNum))}
              className="w-7 h-7 shrink-0"
              bgColor="#FFFDF7"
              borderColor="#4F4085"
              pipColor="#4F4085"
              edgeColor="#B9ACD9"
            />
            <span className="font-display font-extrabold text-[28px] text-[#352B52] leading-none tabular-nums whitespace-nowrap">
              Runda {normalRibbon.roundNum}
            </span>
          </div>
        </div>
      )}

      {/* Brief celebratory toast when a player completes Final Mission ("Cel osiągnięty!") */}
      {finalMissionToast && (
        <div className="fixed inset-0 z-[62] flex items-center justify-center px-4 pointer-events-none select-none">
          <div
            key={`fm-toast-${finalMissionToast.key}`}
            role="status"
            aria-live="polite"
            className="max-w-[calc(100vw-32px)] px-5 py-3 rounded-3xl bg-[#FFF8E3] border-2 border-[#E6BD5A] border-b-[5px] border-b-[#C99B2E] shadow-[0_18px_36px_-12px_rgba(140,94,12,0.4)] flex items-center justify-center gap-2 text-center animate-final-banner-enter"
          >
            <Sparkles className="w-6 h-6 text-[#C98A18] shrink-0" />
            <span className="font-display font-extrabold text-[22px] sm:text-[24px] text-[#6E4500] leading-none whitespace-nowrap">
              {finalMissionToast.text}
            </span>
          </div>
        </div>
      )}



      <AmbientLifeLayer
        packId="koci-dom"
        paused={Boolean(
          !isRevealed ||
            isRulesOpen ||
            showMatchThemeIntro ||
            showTwoPairs ||
            pendingFinalPlayer ||
            isFinalMissionVisible ||
            finalMissionToast ||
            pendingChallenge ||
            isChallengeVisible ||
            pendingSurprise ||
            pendingGiftCardId ||
            doubleTurnToast ||
            showPauseModal ||
            specialRoundPending ||
            previewingRoundEvent ||
            isTurnTransitioning ||
            isRoundTransition ||
            showRound1Ribbon ||
            normalRibbon ||
            finalBanner ||
            isConfettiActive ||
            comboBurst ||
            feedback ||
            multiScoreFlashes.length > 0
        )}
      />

      {/* Brief centered toast for double_turn second roll ("Jeszcze jeden rzut!") */}
      {doubleTurnToast && (
        <div
          key={`dt-${doubleTurnToast.key}`}
          className="fixed inset-x-0 top-[42%] z-[9200] flex justify-center pointer-events-none px-4"
        >
          <div
            role="status"
            aria-live="polite"
            className="px-5 py-3 rounded-3xl bg-[#F3EEFF] border-2 border-[#9B82E0] border-b-[5px] border-b-[#6D4DC4] shadow-[0_18px_36px_-12px_rgba(60,40,115,0.4)] flex items-center justify-center gap-2 animate-gift-toast-pop"
          >
            <Sparkles className="w-6 h-6 text-[#7A5CC7] shrink-0" />
            <span className="font-display font-extrabold text-[22px] sm:text-[24px] text-[#3C2873] leading-none whitespace-nowrap">
              {doubleTurnToast.text}
            </span>
          </div>
        </div>
      )}

      <ConfettiCanvas activeKey={confettiKey} variant={confettiVariant} />

      {/* Transient shared-element flying crown badge */}
      {crownFlight && (
        <FlyingCrownBadge
          key={crownFlight.key}
          flight={crownFlight}
          onDone={handleFlightDone}
        />
      )}

      <div className="relative z-[2] app-shell flex-1 min-h-0 safe-pt pb-[8px] flex flex-col gap-1">
        {/* Clean Top HUD Bar: Partia X · Cel: TARGET_SCORE pkt · Runda N | Cofnij | ? | Pauza */}
        <header className="shrink-0 flex justify-between items-start gap-2 min-h-[46px]">
          <div className="flex flex-col items-start justify-center gap-0.5 min-w-0 rounded-xl bg-[#FCFBF8]/92 backdrop-blur-[2px] border border-[#E6E0D6]/80 px-2 py-0.5 shadow-[0_2px_6px_-4px_rgba(38,48,56,0.2)]">
            <div className="flex items-baseline gap-2 min-w-0 flex-wrap">
              <span className="font-display font-extrabold text-[19px] sm:text-[21px] text-[#263038] tabular-nums leading-none whitespace-nowrap">
                Partia {tournamentCurrentMatch}
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-[#F2EEF9] border border-[#B9ACD9] text-[12px] font-extrabold text-[#453870] tabular-nums leading-none whitespace-nowrap">
                Cel: {targetScore} pkt
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span
                key={`rc-${headerHopKey}-${specialHeaderPulseKey}`}
                className={`inline-block rounded-md text-[13px] font-extrabold text-[#453870] tabular-nums leading-none whitespace-nowrap origin-left ${
                  specialHeaderPulseKey > 0 && specialRoundPending?.stage === 'intro'
                    ? 'animate-round-counter-special text-[#4B3C82]'
                    : headerHopKey > 0
                    ? 'animate-round-counter-hop'
                    : ''
                }`}
              >
                Runda {round}
              </span>

              {finalRoundTriggered && (
                <span className="px-2 py-0.5 rounded-full bg-[#FFE8A3] border-[1.5px] border-[#D99B26] text-[12px] font-extrabold text-[#5C3900] leading-none whitespace-nowrap inline-flex items-center gap-1 animate-final-pill-glow">
                  <Sparkles className="w-3 h-3 text-[#A86F08] shrink-0" aria-hidden="true" />
                  <span>Ostatnia runda!</span>
                </span>
              )}
            </div>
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
        <section aria-label="Wyniki graczy" className="shrink-0 pt-[10px]">
          {isLargeCrew ? (
            /* Horizontal scroll strip for 5-8 players in fixed turn order */
            <div className="flex items-stretch gap-2 overflow-x-auto no-scrollbar pt-1 pb-1 snap-x">
              {players.map((player) => {
                const pPal = ACCENT_PALETTES[player.color];
                const isLeader = leaderIds.includes(player.id) && player.score > 0;
                const isExiting = exitingIds.includes(player.id) && !isLeader;
                const isFlyingIntoThis = crownFlight?.toId === player.id;
                const isCurrent = !isRoundTransition && player.id === currentPlayer.id;
                const isFlashing = scoreFlash?.playerId === player.id;
                const isReadyForFinal = player.score >= targetScore;
                const hasDoneFinal = completedFinalPlayerIds.includes(player.id);
                const cups = tournamentWinsByPlayer[player.id] ?? 0;
                const pct = Math.min(100, Math.round((player.score / targetScore) * 100));

                return (
                  <div
                    key={player.id}
                    ref={(el) => {
                      if (el) playerCardRefs.current.set(player.id, el);
                      else playerCardRefs.current.delete(player.id);
                    }}
                    style={{
                      backgroundColor: isCurrent ? pPal.soft : isReadyForFinal ? '#FFFBF0' : '#FFFFFF',
                      borderColor: isReadyForFinal ? '#D99B26' : isCurrent ? pPal.accent : '#DCD7CE',
                      borderBottomColor: isReadyForFinal ? '#A86E08' : isCurrent ? pPal.edge : '#C6C0B5',
                    }}
                    className="relative shrink-0 min-w-[116px] snap-center rounded-2xl border-2 border-b-[3px] px-2 py-1 flex items-center gap-1.5 transition-colors duration-[250ms] ease-out"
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
                    {isReadyForFinal && (
                      <span
                        className={`absolute -top-3 right-1 px-1.5 h-[20px] rounded-full border text-white text-[10px] font-extrabold flex items-center leading-none z-10 ${
                          hasDoneFinal
                            ? 'bg-[#54448D] border-[#3E316D]'
                            : 'bg-[#6B5AA6] border-[#4F4085]'
                        }`}
                      >
                        {hasDoneFinal ? 'Cel ✓' : 'Finał!'}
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
                      equipped={equippedGadgetsByPlayer[player.id]}
                      gadgetMode="compact"
                      className="w-9 h-9 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <p className="text-[12px] font-extrabold text-[#263038] leading-tight whitespace-nowrap truncate">
                          {player.name}
                        </p>
                        {cups > 0 && (
                          <span
                            className={`inline-flex items-center gap-0.5 text-[10px] font-extrabold text-[#6E4500] tabular-nums shrink-0 leading-none ${
                              targetWins >= 2 && cups === targetWins - 1
                                ? 'px-1 py-[2px] rounded-full bg-[#FFF4C9] border border-[#D99B26]'
                                : ''
                            }`}
                          >
                            <TrophyIcon className="w-3 h-3" />
                            {cups}/{targetWins}
                          </span>
                        )}
                      </div>
                      <div className="flex items-baseline gap-0.5 leading-none mt-0.5">
                        <AnimatedScore
                          value={player.score}
                          style={{ color: isCurrent ? pPal.text : '#263038' }}
                          className="font-display font-extrabold text-xl tabular-nums leading-none"
                        />
                        <span className="text-[11px] font-bold text-[#52606A] tabular-nums">
                          /{targetScore}
                        </span>
                      </div>
                      <div className="w-full h-1 rounded-full bg-[#E5E0D7] mt-1 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: isReadyForFinal ? '#D99B26' : pPal.accent,
                          }}
                        />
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
                    {(() => {
                      const mf = multiScoreFlashes.find((m) => m.playerId === player.id);
                      if (!mf) return null;
                      return (
                        <span
                          key={`mf-${mf.key}-${mf.playerId}`}
                          style={{ color: mf.accent }}
                          className="pointer-events-none absolute -top-5 right-1 font-display font-extrabold text-lg tabular-nums bg-white/90 px-1.5 rounded-full shadow-xs animate-float-up"
                        >
                          {mf.label}
                        </span>
                      );
                    })()}
                  </div>
                );
              })}
            </div>
          ) : (
            /* 1-3 players single equal row, 4 players compact 2x2 grid — FIXED ORDER */
            <div
              className={`grid gap-1.5 ${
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
                const isCurrent = !isRoundTransition && player.id === currentPlayer.id;
                const isFlashing = scoreFlash?.playerId === player.id;
                const isThree = players.length === 3;
                const isReadyForFinal = player.score >= targetScore;
                const hasDoneFinal = completedFinalPlayerIds.includes(player.id);
                const cups = tournamentWinsByPlayer[player.id] ?? 0;
                const pct = Math.min(100, Math.round((player.score / targetScore) * 100));

                return (
                  <div
                    key={player.id}
                    ref={(el) => {
                      if (el) playerCardRefs.current.set(player.id, el);
                      else playerCardRefs.current.delete(player.id);
                    }}
                    style={{
                      backgroundColor: isCurrent ? pPal.soft : isReadyForFinal ? '#FFFBF0' : '#FFFFFF',
                      borderColor: isReadyForFinal ? '#D99B26' : isCurrent ? pPal.accent : '#DCD7CE',
                      borderBottomColor: isReadyForFinal ? '#A86E08' : isCurrent ? pPal.edge : '#C6C0B5',
                    }}
                    className={`relative rounded-2xl border-2 border-b-[3px] transition-colors duration-[250ms] ease-out flex flex-col gap-0.5 ${
                      isThree
                        ? 'px-1.5 py-1 text-center items-center justify-center'
                        : 'px-2 py-1'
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
                    {isReadyForFinal && (
                      <span
                        className={`absolute -top-3 right-1 px-1.5 h-[20px] rounded-full border text-white text-[10px] font-extrabold flex items-center leading-none z-10 whitespace-nowrap ${
                          hasDoneFinal
                            ? 'bg-[#54448D] border-[#3E316D]'
                            : 'bg-[#6B5AA6] border-[#4F4085]'
                        }`}
                      >
                        {hasDoneFinal ? 'Cel ✓' : 'Finał!'}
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

                    <div className={`w-full flex items-center ${isThree ? 'flex-col gap-0.5' : 'justify-between gap-1.5'}`}>
                      <div
                        className={`flex items-center min-w-0 ${
                          isThree ? 'flex-col gap-0.5' : 'gap-1.5'
                        }`}
                      >
                        <CatAvatar
                          style={player.cat}
                          color={player.color}
                          equipped={equippedGadgetsByPlayer[player.id]}
                          gadgetMode="compact"
                          className={`shrink-0 ${
                            players.length === 1 ? 'w-11 h-11' : 'w-9 h-9'
                          }`}
                        />
                        <div className={isThree ? '' : 'min-w-0'}>
                          <p className="text-[clamp(12px,3.5vw,15px)] font-extrabold text-[#263038] leading-tight whitespace-nowrap truncate">
                            {player.name}
                          </p>
                          <div className={`flex items-center gap-1 leading-none mt-0.5 ${isThree ? 'justify-center' : ''}`}>
                            {cups > 0 && (
                              <span
                                className={`inline-flex items-center gap-0.5 text-[11px] font-extrabold text-[#6E4500] tabular-nums leading-none ${
                                  targetWins >= 2 && cups === targetWins - 1
                                    ? 'px-1.5 py-[2px] rounded-full bg-[#FFF4C9] border border-[#D99B26]'
                                    : ''
                                }`}
                              >
                                <TrophyIcon className="w-3.5 h-3.5" />
                                {cups}/{targetWins}
                              </span>
                            )}
                            {isCurrent && (
                              <span
                                style={{ color: pPal.text }}
                                className="text-[11px] font-extrabold leading-none whitespace-nowrap"
                              >
                                Teraz
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="relative shrink-0 flex items-baseline gap-0.5">
                        <AnimatedScore
                          value={player.score}
                          style={{ color: isCurrent ? pPal.text : '#263038' }}
                          className={`font-display font-extrabold tabular-nums leading-none ${
                            players.length === 1
                              ? 'text-[30px]'
                              : isThree
                              ? 'text-[21px]'
                              : 'text-[25px]'
                          }`}
                        />
                        <span className="text-[11px] font-bold text-[#52606A] tabular-nums">
                          /{targetScore}
                        </span>

                      {isFlashing && (
                        <span
                          key={`f-${scoreFlash.key}`}
                          style={{ color: scoreFlash.accent }}
                          className="pointer-events-none absolute -top-5 right-0 font-display font-extrabold text-base tabular-nums animate-float-up"
                        >
                          {scoreFlash.label}
                        </span>
                      )}
                      {(() => {
                        const mf = multiScoreFlashes.find((m) => m.playerId === player.id);
                        if (!mf) return null;
                        return (
                          <span
                            key={`mf-${mf.key}-${mf.playerId}`}
                            style={{ color: mf.accent }}
                            className="pointer-events-none absolute -top-5 right-0 font-display font-extrabold text-lg tabular-nums bg-white/90 px-1.5 rounded-full shadow-xs animate-float-up"
                          >
                            {mf.label}
                          </span>
                        );
                      })()}
                      </div>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-[#ECE7DE] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: isReadyForFinal ? '#D99B26' : pPal.accent,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Active Turn Board wrapped so crisp 84x84 "L" theme corners anchor strictly to outer board edges */}
        <div className="relative flex-1 min-h-0 flex flex-col">
          <MatchThemeCornerOrnament themeId={matchTheme.id} corner="tl" />
          <MatchThemeCornerOrnament themeId={matchTheme.id} corner="tr" />
          <MatchThemeCornerOrnament themeId={matchTheme.id} corner="bl" />
          <MatchThemeCornerOrnament themeId={matchTheme.id} corner="br" />

          <main
            key={undoSlideKey > 0 ? `board-undo-${undoSlideKey}` : 'board-main'}
            style={{
              backgroundColor: isRoundTransition ? '#FAF9F6' : '#FFFFFF',
              borderColor: isRoundTransition ? '#C9C3BB' : palette.border,
              borderBottomColor: isRoundTransition ? '#B5AEA5' : palette.edge,
            }}
            className={`flex-1 min-h-0 rounded-3xl border-2 border-b-[5px] p-2 flex flex-col gap-1.5 shadow-[0_12px_26px_-14px_rgba(38,48,56,0.16)] transition-colors duration-[250ms] ease-out ${
              undoSlideKey > 0 ? 'animate-slide-fade-back' : ''
            }`}
          >
            {/* Active Turn Banner (neutral "Przygotujcie kości…" during round transitions) */}
            {isRoundTransition ? (
              <div
                key={`turn-neutral-${round}`}
                style={{ backgroundColor: '#F5F3EF', borderColor: '#C9C3BB' }}
                className="shrink-0 h-[52px] rounded-2xl border-2 px-3 py-1 flex items-center justify-center gap-2 transition-colors duration-[250ms] ease-out"
              >
                {specialRoundPending ||
                (activeRoundEvent && activeRoundEvent.round === round) ? (
                  <span
                    aria-hidden="true"
                    className="w-8 h-8 rounded-full bg-white border-2 border-[#C9C3BB] flex items-center justify-center text-[#6D655C] shrink-0"
                  >
                    <Star className="w-[17px] h-[17px] fill-[#E8E2D8]" strokeWidth={2.2} />
                  </span>
                ) : (
                  <DieFace
                    value={Math.max(1, Math.min(6, round))}
                    className="w-8 h-8 shrink-0"
                    bgColor="#FFFDF7"
                    borderColor="#6D655C"
                    pipColor="#6D655C"
                    edgeColor="#C9C3BB"
                  />
                )}
                <p className="font-display font-extrabold text-[19px] sm:text-xl text-[#3D3A36] leading-tight whitespace-nowrap">
                  Przygotujcie kości…
                </p>
              </div>
            ) : (
              <div
                key={`turn-${currentPlayer.id}-${round}`}
                style={{ backgroundColor: palette.soft, borderColor: palette.border }}
                className="relative shrink-0 rounded-2xl border-2 px-2.5 py-1 flex items-center gap-2 overflow-visible animate-banner-slide transition-colors duration-[250ms] ease-out"
              >
                {/* Golden shimmer sweep across Kolej strip when gift wakes up */}
                {wakeBurst && (
                  <div
                    key={`shimmer-${wakeBurst.key}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
                  >
                    <div
                      className="w-[52%] h-full animate-gift-banner-shimmer"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(255,212,59,0) 0%, rgba(255,244,180,0.72) 48%, rgba(255,212,59,0.58) 65%, rgba(255,212,59,0) 100%)',
                      }}
                    />
                  </div>
                )}

                <CatAvatar
                  style={currentPlayer.cat}
                  color={currentPlayer.color}
                  equipped={equippedGadgetsByPlayer[currentPlayer.id]}
                  gadgetMode="full"
                  className="relative z-10 w-10 h-10 shrink-0"
                />
              <div className="relative z-10 min-w-0 flex-1">
                <p className="font-display font-extrabold text-[18px] sm:text-xl text-[#263038] leading-tight truncate">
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

              {/* Right slot in Kolej strip: 3 unmistakable Gift Box states (+ active turn pill) */}
              {giftVisualRevealed ? (
                <div
                  ref={giftAnchorRef}
                  className="relative z-20 shrink-0 flex items-center justify-center"
                >
                  {/* Separate outer wrapper for reminder pulse so it never overrides ready glow */}
                  <div
                    key={`gift-rem-${currentPlayer.id}-${round}-${giftReminderKey}-${wakePopKey}`}
                    className={
                      giftReminderKey > 0
                        ? 'animate-gift-reminder-pulse'
                        : wakePopKey > 0
                          ? 'animate-gift-wake-pop'
                          : ''
                    }
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (giftReadySfxTimerRef.current !== null) {
                          window.clearTimeout(giftReadySfxTimerRef.current);
                          giftReadySfxTimerRef.current = null;
                        }
                        if (giftReadyVoiceTimerRef.current !== null) {
                          window.clearTimeout(giftReadyVoiceTimerRef.current);
                          giftReadyVoiceTimerRef.current = null;
                        }
                        stopLongSpeech();
                        onOpenGift?.();
                      }}
                      aria-label={`Otwórz prezent dla ${currentPlayer.name}`}
                      className="relative flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-2xl bg-[#FFF6D6] border-2 border-[#2B333C] border-b-[4px] cursor-pointer active:translate-y-[1px] active:border-b-[2px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7A5CC7] animate-gift-ready-glow"
                    >
                      <span
                        ref={giftBoxCenterRef}
                        className="relative flex items-center justify-center w-[42px] h-[42px] -my-1 shrink-0"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-2.5 flex items-center justify-center animate-gift-sunburst-spin"
                        >
                          <GiftSunburstSvg className="w-[62px] h-[62px]" />
                        </span>
                        <span className="relative animate-gift-ready-hop">
                          <GiftBoxSvg variant="ready" className="w-[42px] h-[42px]" />
                        </span>
                      </span>
                      <span className="relative px-2.5 py-1 rounded-full bg-[#FFD43B] border-2 border-[#2B333C] font-display font-extrabold text-[12px] sm:text-[13px] leading-none text-[#2B1B4E] tracking-wide whitespace-nowrap">
                        OTWÓRZ!
                      </span>
                    </button>
                  </div>
                </div>
              ) : isActiveGiftForCurrentPlayer && activeGiftCardId ? (
                <span
                  style={{
                    backgroundColor: GIFT_CARD_META[activeGiftCardId].softHex,
                    borderColor: GIFT_CARD_META[activeGiftCardId].borderHex,
                    color: GIFT_CARD_META[activeGiftCardId].textHex,
                  }}
                  className="relative z-10 shrink-0 px-2.5 py-1 rounded-2xl border-2 text-[12px] sm:text-[13px] font-extrabold leading-tight whitespace-nowrap shadow-[0_2px_0_rgba(43,51,60,0.08)]"
                >
                  {getActiveGiftPillLabel(activeGiftCardId, doubleTurnStep)}
                </span>
              ) : showGiftSleeping ? (
                <div
                  ref={giftAnchorRef}
                  className="relative z-10 shrink-0 flex flex-col items-center justify-center"
                >
                  <button
                    key={`gift-sleep-${currentPlayer.id}-${giftWiggleKey}`}
                    type="button"
                    onClick={() => {
                      playGiftRattle();
                      setGiftWiggleKey((k) => k + 1);
                    }}
                    aria-label="Prezent niespodzianka jeszcze czeka"
                    className="flex flex-col items-center justify-center gap-[2px] px-1 cursor-default bg-transparent border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94A0B2] rounded-xl"
                  >
                    <span
                      className={
                        giftWiggleKey > 0 ? 'animate-gift-wiggle' : 'animate-gift-sleep-breathe'
                      }
                    >
                      <GiftBoxSvg variant="sleeping" className="w-[34px] h-[34px]" />
                    </span>
                    <span className="text-[12px] sm:text-[13px] font-extrabold leading-none text-[#334155] whitespace-nowrap">
                      Czeka
                    </span>
                  </button>
                </div>
              ) : showGiftUsed ? (
                <div
                  aria-label="Prezent już wykorzystany"
                  className="relative z-10 pointer-events-none shrink-0 pr-0.5 flex items-center justify-center"
                >
                  <GiftBoxSvg variant="used" className="w-[42px] h-[42px]" />
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="relative z-10 pointer-events-none shrink-0 pr-0.5 flex items-center justify-center overflow-visible"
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
              )}
            </div>
          )}

          {feedback ? (
            /* Quick joyful feedback state with tiered sparkle/glow effects */
            <div className="relative flex-1 min-h-0 flex flex-col items-center justify-center gap-2.5 animate-pop-in text-center px-2 overflow-hidden">
              {comboBurst?.tier === 'triple' && (
                <div
                  key={`cb-t-${comboBurst.key}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  {[
                    ['-48px', '-42px'],
                    ['50px', '-38px'],
                    ['-44px', '32px'],
                    ['48px', '30px'],
                    ['0px', '-58px'],
                  ].map(([dx, dy], idx) => (
                    <Sparkles
                      key={idx}
                      style={{ '--cs-dx': dx, '--cs-dy': dy } as React.CSSProperties}
                      className="w-5 h-5 text-[#F5C74F] absolute animate-combo-sparkle-pop"
                    />
                  ))}
                </div>
              )}
              {comboBurst?.tier === 'quad' && (
                <span
                  key={`cb-q-${comboBurst.key}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 w-36 h-36 rounded-full border-4 border-[#F5C74F] bg-[#FFF3C9]/45 animate-combo-ring-expand"
                />
              )}

              <div
                className={
                  feedback.isJackpot
                    ? 'animate-cat-dance'
                    : feedback.combo === 'triple'
                    ? 'animate-combo-triple-pulse'
                    : feedback.combo === 'none'
                    ? 'animate-cat-miss-wobble'
                    : 'animate-gentle-bob'
                }
              >
                <CatAvatar
                  style={feedback.player.cat}
                  color={feedback.player.color}
                  equipped={equippedGadgetsByPlayer[feedback.player.id]}
                  gadgetMode="full"
                  className="w-24 h-24"
                />
              </div>

              {feedback.isJackpot && (
                <div className="px-4 py-1.5 rounded-full bg-[#FFF3C9] border-2 border-[#E6BD5A] text-[#6E4500] font-display font-extrabold text-lg flex items-center gap-1.5 shadow-sm">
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
                className={`font-display font-extrabold text-5xl tabular-nums leading-none ${
                  feedback.combo === 'triple' ? 'animate-combo-triple-pulse' : ''
                }`}
              >
                {feedback.combo === 'none' ? '0 pkt' : `+${feedback.totalEarned} pkt`}
              </p>

              <p className="text-base font-bold text-[#3D4A54]">
                {feedback.player.name} ·{' '}
                {feedback.combo === 'none' ? 'brak pary' : COMBO_META[feedback.combo].label}
              </p>
            </div>
          ) : (
            /* Equal-height 2x2 Grid + themed "2 PARY" medallion (corners live on outer <main> frame) */
            <div
              className={`relative flex-1 min-h-0 rounded-2xl transition-[opacity,box-shadow] duration-[220ms] ${
                isRoundTransition ? 'pointer-events-none' : ''
              } ${giftVisualRevealed ? 'opacity-[0.65]' : 'opacity-100'} ${
                isGoldenRollActive
                  ? 'ring-[3px] ring-[#E6BD5A] animate-gift-golden-pulse p-0.5'
                  : isCatJokerActive
                  ? 'ring-[3px] ring-[#59C9BB] p-0.5'
                  : ''
              }`}
            >
              <div className="w-full h-full grid grid-cols-2 grid-rows-2 gap-2">
                {/* Top-Left: PARA */}
                <button
                  type="button"
                  disabled={isRoundTransition}
                  onClick={() => handleComboChoice('pair', false)}
                  style={{
                    backgroundColor: isRoundTransition
                      ? '#F5F3EF'
                      : isGoldenRollActive
                      ? '#FFF8DC'
                      : palette.soft,
                    borderColor: isRoundTransition
                      ? '#C9C3BB'
                      : isGoldenRollActive
                      ? '#E6BD5A'
                      : palette.border,
                    borderBottomColor: isRoundTransition
                      ? '#B5AEA5'
                      : isGoldenRollActive
                      ? '#B68012'
                      : palette.edge,
                  }}
                  className="h-full min-h-[138px] sm:min-h-[150px] box-border rounded-tl-2xl rounded-tr-2xl rounded-bl-2xl rounded-br-[56px] token-btn px-2 pt-1.5 pb-[40px] flex flex-col items-center justify-center gap-1 cursor-pointer hover:brightness-[0.98] disabled:hover:brightness-100 transition-[transform,border-bottom-width,background-color,border-color,color] duration-[250ms] ease-out"
                >
                  <MiniDiceCluster
                    count={2}
                    value={COMBO_META.pair.sampleDie}
                    sizeClass="w-7 h-7 sm:w-8 sm:h-8"
                  />
                  <p
                    style={{ color: isRoundTransition ? '#3D3A36' : '#263038' }}
                    className="font-display font-extrabold text-[22px] sm:text-[23px] leading-none transition-colors duration-[250ms] ease-out"
                  >
                    Para
                  </p>
                  <p
                    style={{
                      color: isRoundTransition
                        ? '#57534E'
                        : isGoldenRollActive
                        ? '#6E4500'
                        : palette.text,
                    }}
                    className="text-[13px] sm:text-sm font-bold leading-none text-center transition-colors duration-[250ms] ease-out"
                  >
                    2 takie same
                  </p>
                  <p
                    style={{
                      color: isRoundTransition
                        ? '#57534E'
                        : isGoldenRollActive
                        ? '#6E4500'
                        : palette.text,
                    }}
                    className="text-[15px] sm:text-base font-extrabold leading-none tabular-nums transition-colors duration-[250ms] ease-out"
                  >
                    +{isGoldenRollActive ? COMBO_META.pair.points * 2 : COMBO_META.pair.points} pkt
                  </p>
                </button>

                {/* Top-Right: TRÓJKA */}
                <button
                  type="button"
                  disabled={isRoundTransition}
                  onClick={() => handleComboChoice('triple', false)}
                  style={{
                    backgroundColor: isRoundTransition
                      ? '#F5F3EF'
                      : isGoldenRollActive
                      ? '#FFF8DC'
                      : palette.soft,
                    borderColor: isRoundTransition
                      ? '#C9C3BB'
                      : isGoldenRollActive
                      ? '#E6BD5A'
                      : palette.border,
                    borderBottomColor: isRoundTransition
                      ? '#B5AEA5'
                      : isGoldenRollActive
                      ? '#B68012'
                      : palette.edge,
                  }}
                  className="h-full min-h-[138px] sm:min-h-[150px] box-border rounded-tr-2xl rounded-tl-2xl rounded-br-2xl rounded-bl-[56px] token-btn px-2 pt-1.5 pb-[40px] flex flex-col items-center justify-center gap-1 cursor-pointer hover:brightness-[0.98] disabled:hover:brightness-100 transition-[transform,border-bottom-width,background-color,border-color,color] duration-[250ms] ease-out"
                >
                  <MiniDiceCluster
                    count={3}
                    value={COMBO_META.triple.sampleDie}
                    sizeClass="w-[26px] h-[26px] sm:w-7 sm:h-7"
                  />
                  <p
                    style={{ color: isRoundTransition ? '#3D3A36' : '#263038' }}
                    className="font-display font-extrabold text-[22px] sm:text-[23px] leading-none transition-colors duration-[250ms] ease-out"
                  >
                    Trójka
                  </p>
                  <p
                    style={{
                      color: isRoundTransition
                        ? '#57534E'
                        : isGoldenRollActive
                        ? '#6E4500'
                        : palette.text,
                    }}
                    className="text-[13px] sm:text-sm font-bold leading-none text-center transition-colors duration-[250ms] ease-out"
                  >
                    3 takie same
                  </p>
                  <p
                    style={{
                      color: isRoundTransition
                        ? '#57534E'
                        : isGoldenRollActive
                        ? '#6E4500'
                        : palette.text,
                    }}
                    className="text-[15px] sm:text-base font-extrabold leading-none tabular-nums transition-colors duration-[250ms] ease-out"
                  >
                    +{isGoldenRollActive ? COMBO_META.triple.points * 2 : COMBO_META.triple.points} pkt
                  </p>
                </button>

                {/* Bottom-Left: CZWÓRKA */}
                <button
                  type="button"
                  disabled={isRoundTransition}
                  onClick={() => handleComboChoice('quad', false)}
                  style={{
                    backgroundColor: isRoundTransition
                      ? '#F5F3EF'
                      : isGoldenRollActive
                      ? '#FFF8DC'
                      : palette.soft,
                    borderColor: isRoundTransition
                      ? '#C9C3BB'
                      : isGoldenRollActive
                      ? '#E6BD5A'
                      : palette.border,
                    borderBottomColor: isRoundTransition
                      ? '#B5AEA5'
                      : isGoldenRollActive
                      ? '#B68012'
                      : palette.edge,
                  }}
                  className="h-full min-h-[138px] sm:min-h-[150px] box-border rounded-bl-2xl rounded-tl-2xl rounded-br-2xl rounded-tr-[56px] token-btn px-1.5 pt-[38px] pb-1.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer hover:brightness-[0.98] disabled:hover:brightness-100 transition-[transform,border-bottom-width,background-color,border-color,color] duration-[250ms] ease-out"
                >
                  <MiniDiceCluster
                    count={4}
                    value={COMBO_META.quad.sampleDie}
                    grid2x2
                    sizeClass="w-6 h-6 sm:w-7 sm:h-7"
                  />
                  <p
                    style={{ color: isRoundTransition ? '#3D3A36' : '#263038' }}
                    className="font-display font-extrabold text-[21px] sm:text-[23px] leading-none transition-colors duration-[250ms] ease-out"
                  >
                    Czwórka
                  </p>
                  <p
                    style={{
                      color: isRoundTransition
                        ? '#57534E'
                        : isGoldenRollActive
                        ? '#6E4500'
                        : palette.text,
                    }}
                    className="text-[13px] sm:text-sm font-bold leading-none text-center transition-colors duration-[250ms] ease-out"
                  >
                    4 takie same
                  </p>
                  <div className="inline-flex items-center gap-1.5 leading-none whitespace-nowrap">
                    <span
                      style={{
                        color: isRoundTransition
                          ? '#57534E'
                          : isGoldenRollActive
                          ? '#6E4500'
                          : palette.text,
                      }}
                      className="text-[15px] sm:text-base font-extrabold tabular-nums transition-colors duration-[250ms] ease-out"
                    >
                      +{isGoldenRollActive ? COMBO_META.quad.points * 2 : COMBO_META.quad.points} pkt
                    </span>
                    <span
                      style={
                        isRoundTransition
                          ? {
                              backgroundColor: '#ECE8E1',
                              borderColor: '#C9C3BB',
                              color: '#57534E',
                            }
                          : undefined
                      }
                      className="px-2 py-0.5 rounded-full bg-[#FFF3C9] border border-[#E6BD5A] text-[12px] sm:text-[13px] font-extrabold text-[#6E4500] leading-none tabular-nums transition-colors duration-[250ms] ease-out"
                    >
                      +{isGoldenRollActive ? JACKPOT_BONUS * 2 : JACKPOT_BONUS}
                    </span>
                  </div>
                </button>

                {/* Bottom-Right: BRAK PARY */}
                <button
                  type="button"
                  disabled={isRoundTransition}
                  onClick={() => handleComboChoice('none', false)}
                  className="h-full min-h-[138px] sm:min-h-[150px] box-border rounded-br-2xl rounded-bl-2xl rounded-tr-2xl rounded-tl-[56px] token-btn border-[#C9C3BB] border-b-[#B5AEA5] bg-[#F5F3EF] hover:bg-[#ECE8E0] disabled:hover:bg-[#F5F3EF] px-2 pt-[40px] pb-1.5 flex flex-col items-center justify-center gap-1 cursor-pointer transition-[transform,border-bottom-width,background-color,border-color] duration-[250ms] ease-out"
                >
                  <span className="w-9 h-9 rounded-full bg-white border-2 border-[#CEC8BD] flex items-center justify-center text-[#52606A]">
                    <CircleSlash className="w-5 h-5" />
                  </span>
                  <p className="font-display font-extrabold text-[21px] sm:text-[22px] text-[#3D4A54] leading-none text-center">
                    Brak pary
                  </p>
                  <p className="text-[15px] sm:text-base font-bold text-[#52606A] leading-none tabular-nums">
                    0 pkt
                  </p>
                </button>
              </div>

              {/* Expanding golden burst ring synced with 2 PARY opening */}
              {comboBurst?.tier === 'twoPairs' && (
                <span
                  key={`cb-2p-${comboBurst.key}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 z-[9] w-44 h-44 rounded-full border-4 border-[#FDE047] bg-[#FFF4C9]/65 animate-combo-ring-expand"
                />
              )}

              {/* Zone 1: Animated outer decorative ring ONLY (pointer-events-none, hitbox unchanged) */}
              <MatchThemeMedallionRing themeId={matchTheme.id} muted={isRoundTransition} />

              {/* Centered embossed "2 PARY" medallion (static, horizontal, high-contrast labels) */}
              <button
                type="button"
                disabled={isRoundTransition}
                onClick={() => {
                  if (
                    isRoundTransition ||
                    showMatchThemeIntro ||
                    showTwoPairs ||
                    feedback ||
                    pendingFinalPlayer ||
                    pendingChallenge ||
                    pendingSurprise ||
                    pendingGiftCardId ||
                    specialRoundPending ||
                    previewingRoundEvent ||
                    showPauseModal ||
                    isTurnTransitioning
                  ) {
                    return;
                  }
                  if (giftReadyForActivePlayer) {
                    triggerGiftReminder();
                    return;
                  }
                  if (normalRibbon) dismissNormalRibbon();
                  if (finalBanner) dismissFinalBanner();
                  stopLongSpeech();
                  playTwoPairsOpen();
                  playVoiceClip('combo_two_pairs');
                  setConfettiVariant('twoPairs');
                  setConfettiKey((k) => k + 1);
                  if (comboBurstTimerRef.current !== null) {
                    window.clearTimeout(comboBurstTimerRef.current);
                  }
                  setComboBurst({ tier: 'twoPairs', key: Date.now() });
                  comboBurstTimerRef.current = window.setTimeout(() => {
                    comboBurstTimerRef.current = null;
                    setComboBurst(null);
                  }, 700);
                  setShowTwoPairs(true);
                }}
                aria-label="2 PARY — szansa"
                style={
                  isRoundTransition
                    ? undefined
                    : {
                        background: matchTheme.medallionGradient,
                        color: matchTheme.medallionText,
                        boxShadow: `0 0 0 2.5px ${matchTheme.medallionRing}, 0 8px 18px -8px ${matchTheme.medallionGlow}`,
                      }
                }
                className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[clamp(108px,29vw,122px)] h-[clamp(108px,29vw,122px)] rounded-full border-[4px] border-white flex flex-col items-center justify-center active:scale-90 transition-[transform,opacity,filter] duration-[250ms] ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#6B5AA6] ${
                  isRoundTransition
                    ? 'bg-gradient-to-br from-[#F5F3EF] via-[#E8E2D8] to-[#D6CFC5] opacity-80 saturate-[0.3] ring-2 ring-[#B5AEA5] text-[#4E4842] shadow-sm'
                    : ''
                }`}
              >
                <span
                  style={
                    isRoundTransition
                      ? undefined
                      : {
                          borderColor: matchTheme.medallionInnerBorder,
                          background: matchTheme.medallionDiscBg,
                        }
                  }
                  className={`w-[calc(100%-14px)] h-[calc(100%-14px)] rounded-full border-2 flex flex-col items-center justify-center gap-0 ${
                    isRoundTransition ? 'border-[#A8A095]/55' : ''
                  }`}
                >
                  {isRoundTransition ? (
                    <Sparkles className="w-[26px] h-[26px] shrink-0" aria-hidden="true" />
                  ) : (
                    <MatchThemeMedallionIcon
                      themeId={matchTheme.id}
                      className="w-[26px] h-[26px] sm:w-[28px] sm:h-[28px] shrink-0 mb-0.5"
                    />
                  )}
                  <span className="font-display font-extrabold text-[20px] sm:text-[21px] leading-[1.02] tracking-tight whitespace-nowrap">
                    2 PARY
                  </span>
                  <span
                    style={isRoundTransition ? undefined : { color: matchTheme.medallionSubtext }}
                    className="text-[12px] sm:text-[12.5px] font-extrabold leading-none mt-0.5 whitespace-nowrap"
                  >
                    Szansa
                  </span>
                </span>
              </button>
            </div>
          )}
          </main>
        </div>
      </div>

      {/* Full-bleed illustrated SVG floor with solid safe-area bottom fill */}
      <MatchThemeFloor themeId={matchTheme.id} />

      {/* Overlays & Modals */}
      {showTwoPairs && (
        <TwoPairsModal
          player={currentPlayer}
          isGoldenRoll={isGoldenRollActive}
          onResolve={handleTwoPairsResolve}
          onCancel={() => setShowTwoPairs(false)}
        />
      )}

      {isFinalMissionVisible && pendingFinalPlayer && (
        <FinalMissionModal
          key={`${pendingFinalPlayer.id}-${round}`}
          player={pendingFinalPlayer}
          round={round}
          equipped={equippedGadgetsByPlayer[pendingFinalPlayer.id]}
          targetScore={targetScore}
          hasFailedOnce={Boolean(finalMissionFailedOnceByPlayer?.[pendingFinalPlayer.id])}
          musicEnabled={musicEnabled}
          onToggleMusic={onToggleMusic}
          onSuccess={onFinalMissionSuccess}
          onFail={onFinalMissionFail}
        />
      )}

      {isChallengeVisible && pendingChallenge && (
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
          voiceEnabled={voiceEnabled}
          onToggleMusic={onToggleMusic}
          onToggleSfx={onToggleSfx}
          onToggleVoice={onToggleVoice}
          onResume={() => setShowPauseModal(false)}
          onGoHome={onGoHome}
          onConfirmFinish={onFinishGame}
        />
      )}

      {specialRoundPending && (
        <SpecialRoundOverlay
          event={specialRoundPending.event}
          players={players}
          stage={specialRoundPending.stage}
          onClose={() => onCloseSpecialRound?.()}
        />
      )}

      {!specialRoundPending && previewingRoundEvent && activeRoundEvent && (
        <SpecialRoundOverlay
          event={activeRoundEvent}
          players={players}
          isPreview
          stage="modal"
          onClose={() => setPreviewingRoundEvent(false)}
        />
      )}

      {showMatchThemeIntro && isRevealed && (
        <MatchThemeOverlay
          themeId={matchTheme.id}
          tournamentCurrentMatch={tournamentCurrentMatch}
          isMatchPoint={
            targetWins >= 2 &&
            players.some((p) => (tournamentWinsByPlayer[p.id] ?? 0) === targetWins - 1)
          }
          voiceEnabled={voiceEnabled}
          sfxEnabled={sfxEnabled}
          musicEnabled={musicEnabled}
          onDone={() => onDismissMatchThemeIntro?.()}
        />
      )}
      {wakeBurst &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            key={`wake-fx-${wakeBurst.key}`}
            aria-hidden="true"
            className="fixed inset-0 pointer-events-none z-[1000] overflow-hidden"
          >
            {/* Short bright gold radial flash centered at the gift box */}
            <div
              className="absolute rounded-full animate-gift-wake-flash"
              style={{
                left: `${wakeBurst.x - 140}px`,
                top: `${wakeBurst.y - 140}px`,
                width: '280px',
                height: '280px',
                background:
                  'radial-gradient(circle, rgba(255,253,220,0.98) 0%, rgba(255,212,59,0.68) 42%, rgba(255,212,59,0) 74%)',
              }}
            />

            {/* Two expanding golden shockwave rings */}
            <div
              className="absolute rounded-full border-[4px] border-[#FFD43B] animate-gift-shockwave"
              style={{
                left: `${wakeBurst.x - 42}px`,
                top: `${wakeBurst.y - 42}px`,
                width: '84px',
                height: '84px',
              }}
            />
            <div
              className="absolute rounded-full border-[3px] border-[#FFF5B8] animate-gift-shockwave"
              style={{
                left: `${wakeBurst.x - 52}px`,
                top: `${wakeBurst.y - 52}px`,
                width: '104px',
                height: '104px',
                animationDelay: '110ms',
              }}
            />

            {/* 18 large crisp inline SVG stars/sparkles radiating around Kolej strip */}
            {wakeBurstParticles.map((pt) => (
              <div
                key={pt.id}
                className="absolute animate-gift-wake-particle"
                style={
                  {
                    left: `${wakeBurst.x}px`,
                    top: `${wakeBurst.y}px`,
                    width: `${pt.size}px`,
                    height: `${pt.size}px`,
                    marginLeft: `${-pt.size / 2}px`,
                    marginTop: `${-pt.size / 2}px`,
                    '--gw-x': `${pt.dx}px`,
                    '--gw-y': `${pt.dy}px`,
                    '--gw-r': `${pt.rot}deg`,
                    animationDelay: `${pt.delayMs}ms`,
                  } as React.CSSProperties
                }
              >
                <GiftParticleSvg
                  shape={pt.shape}
                  color={pt.color}
                  size={pt.size}
                />
              </div>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
}
