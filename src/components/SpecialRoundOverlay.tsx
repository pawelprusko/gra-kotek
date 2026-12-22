import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bath,
  BedDouble,
  BookOpen,
  Box,
  Bug,
  CloudRain,
  Cookie,
  Droplets,
  Fish,
  Flower2,
  Footprints,
  Gift,
  Heart,
  Milk,
  Music,
  PartyPopper,
  PawPrint,
  Refrigerator,
  ScrollText,
  Sparkles,
  Star,
  Stethoscope,
  Sun,
  Target,
  Wind,
  Zap,
} from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import { VoiceReplayButton } from './VoiceReplayButton';
import { playVoiceClip, stopLongSpeech } from '../audio/mascotVoiceEngine';
import { getSpecialRoundClipId } from '../data/voiceManifest';
import type {
  ActiveRoundEvent,
  Player,
  SpecialRoundIconId,
} from '../game/types';

export function SpecialRoundIcon({
  icon,
  className = 'w-6 h-6',
}: {
  icon: SpecialRoundIconId;
  className?: string;
}) {
  switch (icon) {
    case 'sun':
      return <Sun className={className} />;
    case 'yarn':
      return <Sparkles className={className} />;
    case 'box':
      return <Box className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'milk':
      return <Milk className={className} />;
    case 'butterfly':
      return <Bug className={className} />;
    case 'scratch':
      return <Zap className={className} />;
    case 'paw':
      return <PawPrint className={className} />;
    case 'paper':
      return <ScrollText className={className} />;
    case 'blanket':
      return <Heart className={className} />;
    case 'fish':
      return <Fish className={className} />;
    case 'fridge':
      return <Refrigerator className={className} />;
    case 'party':
      return <PartyPopper className={className} />;
    case 'treat':
      return <Cookie className={className} />;
    case 'parade':
      return <PartyPopper className={className} />;
    case 'target':
      return <Target className={className} />;
    case 'tuna':
      return <Gift className={className} />;
    case 'treasure':
      return <Sparkles className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'wind':
      return <Wind className={className} />;
    case 'tail':
      return <PawPrint className={className} />;
    case 'shortcut':
      return <Footprints className={className} />;
    case 'water':
      return <Droplets className={className} />;
    case 'bed':
      return <BedDouble className={className} />;
    case 'bowl':
      return <CloudRain className={className} />;
    case 'bath':
      return <Bath className={className} />;
    case 'vacuum':
      return <Wind className={className} />;
    case 'plant':
      return <Flower2 className={className} />;
    case 'vet':
      return <Stethoscope className={className} />;
    case 'vase':
      return <Droplets className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

/** Playful blinking glowing cat eyes SVG used for mischievous ("negative") Special Rounds */
function BlinkingCatEyes({ size = 'lg' }: { size?: 'lg' | 'sm' }) {
  const cls = size === 'lg' ? 'w-24 h-12' : 'w-14 h-7';
  return (
    <svg viewBox="0 0 120 60" className={cls} aria-hidden="true">
      {/* Subtle ears behind eyes */}
      <path d="M22 22 L12 4 L34 16 Z" fill="#2A2044" stroke="#E7DCFF" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M98 22 L108 4 L86 16 Z" fill="#2A2044" stroke="#E7DCFF" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Left blinking eye */}
      <g className="animate-sr-eye-blink" style={{ transformOrigin: '36px 32px' }}>
        <ellipse cx="36" cy="32" rx="18" ry="15" fill="#FFE79E" stroke="#1E1733" strokeWidth="2.5" />
        <ellipse cx="37" cy="32" rx="6" ry="11.5" fill="#1E1733" />
        <circle cx="32" cy="26" r="3" fill="#FFFFFF" />
      </g>
      {/* Right blinking eye */}
      <g className="animate-sr-eye-blink" style={{ transformOrigin: '84px 32px' }}>
        <ellipse cx="84" cy="32" rx="18" ry="15" fill="#FFE79E" stroke="#1E1733" strokeWidth="2.5" />
        <ellipse cx="83" cy="32" rx="6" ry="11.5" fill="#1E1733" />
        <circle cx="79" cy="26" r="3" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

const INTRO_SPARKLES: Array<{ dx: string; dy: string; size: number }> = [
  { dx: '-64px', dy: '-54px', size: 10 },
  { dx: '68px', dy: '-52px', size: 9 },
  { dx: '-86px', dy: '4px', size: 8 },
  { dx: '88px', dy: '6px', size: 10 },
  { dx: '-54px', dy: '56px', size: 8 },
  { dx: '58px', dy: '54px', size: 9 },
  { dx: '0px', dy: '-76px', size: 11 },
  { dx: '0px', dy: '68px', size: 8 },
];

const MODAL_SPARKLES = [
  { left: '10%', top: '76%', size: 8, dur: '6.5s', delay: '0s', dx: '10px', op: 0.35 },
  { left: '26%', top: '24%', size: 6, dur: '7.8s', delay: '-2s', dx: '-8px', op: 0.28 },
  { left: '78%', top: '70%', size: 9, dur: '6.9s', delay: '-1.2s', dx: '-10px', op: 0.32 },
  { left: '86%', top: '28%', size: 6, dur: '8.1s', delay: '-3.4s', dx: '8px', op: 0.26 },
  { left: '52%', top: '86%', size: 7, dur: '7.2s', delay: '-0.8s', dx: '12px', op: 0.25 },
];

interface SpecialRoundOverlayProps {
  event: ActiveRoundEvent;
  players: Player[];
  isPreview?: boolean;
  stage: 'intro' | 'modal';
  onClose: () => void;
}

export function SpecialRoundOverlay({
  event,
  players,
  isPreview = false,
  stage,
  onClose,
}: SpecialRoundOverlayProps) {
  const [exiting, setExiting] = useState(false);
  const clipId = getSpecialRoundClipId(event.card.id);
  const lastAutoPlayedRef = useRef<string | null>(null);

  useEffect(() => {
    setExiting(false);
    if (stage === 'intro') {
      lastAutoPlayedRef.current = null;
    }
  }, [event.round, event.card.id, isPreview, stage]);

  // Auto-play narration ONLY when Stage 2 story modal opens during live gameplay (never on badge preview)
  useEffect(() => {
    if (stage !== 'modal' || isPreview) return;
    const key = `${event.round}:${clipId}`;
    if (lastAutoPlayedRef.current === key) return;
    lastAutoPlayedRef.current = key;
    playVoiceClip(clipId);
  }, [stage, isPreview, event.round, clipId]);

  if (typeof document === 'undefined') return null;

  const isNegative = event.card.tone === 'negative';

  const handleCloseClick = () => {
    if (exiting) return;
    stopLongSpeech();
    setExiting(true);
    window.setTimeout(() => {
      onClose();
    }, 230);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9400] flex items-center justify-center p-4 overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`Runda ${event.round}: ${event.card.title}`}
      onClick={stage === 'modal' && isPreview ? handleCloseClick : undefined}
    >
      {/* Dramatic tinted backdrop / vignette */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${
          exiting ? 'animate-sr-backdrop-out' : 'animate-sr-backdrop-in'
        }`}
        style={{
          backgroundColor: isNegative
            ? 'rgba(29, 21, 51, 0.72)'
            : 'rgba(67, 50, 118, 0.55)',
          backgroundImage: isNegative
            ? 'radial-gradient(85% 65% at 50% 44%, rgba(92, 70, 140, 0.34) 0%, rgba(29, 21, 51, 0.88) 78%)'
            : 'radial-gradient(80% 60% at 50% 44%, rgba(255, 248, 224, 0.36) 0%, rgba(107, 90, 166, 0.42) 55%, rgba(56, 42, 98, 0.65) 100%)',
          backdropFilter: 'blur(2px)',
        }}
      />

      {/* STAGE 1: Dramatic opening emblem (~2000ms: 250ms in / 1450ms hold / 300ms out) */}
      {stage === 'intro' && (
        <div className="relative z-10 flex flex-col items-center justify-center gap-4 text-center px-4 animate-sr-emblem-pop">
          {isNegative ? (
            <div className="relative w-32 h-32 flex items-center justify-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-full bg-[#9F8CD4]/30 blur-xl animate-sr-glow-pulse"
              />
              <div className="relative w-32 h-32 rounded-full bg-[#2B2245] border-[4px] border-[#9F8CD4] shadow-[0_18px_40px_-8px_rgba(12,8,24,0.65)] flex items-center justify-center animate-sr-eyes-wiggle">
                <BlinkingCatEyes size="lg" />
              </div>
            </div>
          ) : (
            <div className="relative w-32 h-32 flex items-center justify-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-full bg-[#FFE694]/45 blur-xl animate-sr-glow-pulse"
              />
              {INTRO_SPARKLES.map((sp, i) => (
                <span
                  key={`a-${i}`}
                  aria-hidden="true"
                  style={
                    {
                      width: sp.size,
                      height: sp.size,
                      '--sr-dx': sp.dx,
                      '--sr-dy': sp.dy,
                      animationDelay: '60ms',
                    } as React.CSSProperties
                  }
                  className="absolute rounded-full bg-[#FFE694] border border-[#E8A828] animate-sr-star-burst"
                />
              ))}
              {INTRO_SPARKLES.map((sp, i) => (
                <span
                  key={`b-${i}`}
                  aria-hidden="true"
                  style={
                    {
                      width: Math.max(6, sp.size - 2),
                      height: Math.max(6, sp.size - 2),
                      '--sr-dx': sp.dx,
                      '--sr-dy': sp.dy,
                      animationDelay: '780ms',
                    } as React.CSSProperties
                  }
                  className="absolute rounded-full bg-[#FFF7D6] border border-[#F5C74F] animate-sr-star-burst"
                />
              ))}
              <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-[#FFF9E6] via-[#EFE6FF] to-[#D4C5F5] border-[4px] border-white shadow-[0_18px_40px_-8px_rgba(56,42,98,0.55)] flex items-center justify-center">
                <Star className="w-14 h-14 text-[#6B5AA6] fill-[#F8CE50] stroke-[2.2] animate-sr-spin-gentle" />
              </div>
            </div>
          )}

          <p
            style={{
              color: '#FAF7FF',
              textShadow: isNegative
                ? '0 3px 14px rgba(10,6,22,0.8)'
                : '0 3px 14px rgba(48,34,88,0.65)',
            }}
            className="font-display font-extrabold text-[29px] sm:text-[32px] leading-tight tracking-tight"
          >
            {isNegative
              ? `Runda ${event.round} · Kocia psota!`
              : `Runda ${event.round} · Wydarzenie specjalne!`}
          </p>
        </div>
      )}

      {/* STAGE 2: Distinct Special Round Story Card Modal */}
      {stage === 'modal' && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={
            isNegative
              ? {
                  backgroundColor: '#3B3058',
                  borderColor: '#A996DE',
                  borderBottomColor: '#7562B5',
                  color: '#FAF7FF',
                }
              : {
                  backgroundColor: '#F5EFFC',
                  borderColor: '#6B5AA6',
                  borderBottomColor: '#4F4085',
                  color: '#263038',
                }
          }
          className={`relative z-10 box-border w-full max-w-[368px] rounded-3xl border-[3px] border-b-[6px] p-5 shadow-[0_26px_54px_-12px_rgba(24,16,46,0.55)] flex flex-col items-center text-center gap-3 ${
            exiting ? 'animate-sr-card-exit-up' : 'animate-sr-card-open'
          }`}
        >
          {/* Inner clipped layer for background gradient & decorative particles so outer 3D border stays 100% crisp */}
          <div
            aria-hidden="true"
            style={{
              backgroundImage: isNegative
                ? 'linear-gradient(180deg, #453A63 0%, #32294D 100%)'
                : 'linear-gradient(180deg, #FCF9FF 0%, #EFE8FA 100%)',
            }}
            className="pointer-events-none absolute inset-0 rounded-[21px] overflow-hidden"
          >
            {!isNegative &&
              MODAL_SPARKLES.map((sp, i) => (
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
                  className="absolute rounded-full bg-[#B9A4EE] animate-final-sparkle-drift opacity-0"
                />
              ))}

            {isNegative && (
              <>
                <span className="absolute top-3 left-5 w-8 h-8 rounded-full bg-white/6" />
                <span className="absolute bottom-14 right-4 w-12 h-12 rounded-full bg-white/5" />
                <span className="absolute top-16 right-7 w-5 h-5 rounded-full bg-white/7" />
              </>
            )}
          </div>

          {/* Top-right replay button (works in both live Stage 2 and badge preview) */}
          <VoiceReplayButton
            clipId={clipId}
            variant={isNegative ? 'dark' : 'light'}
            size="sm"
            label="Odsłuchaj rundę specjalną jeszcze raz"
            className="absolute top-3 right-3 z-20"
          />

          {/* Top emblem / blinking cat eyes */}
          <div className="relative z-10 flex flex-col items-center gap-1.5">
            {isNegative ? (
              <div className="flex items-center justify-center mb-0.5">
                <BlinkingCatEyes size="sm" />
              </div>
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-white border-2 border-[#6B5AA6] border-b-[4px] border-b-[#4F4085] flex items-center justify-center text-[#6B5AA6] shadow-xs">
                <SpecialRoundIcon icon={event.card.icon} className="w-8 h-8" />
              </div>
            )}

            <p
              className={`text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ${
                isNegative
                  ? 'bg-[#282040] text-[#E9DFFF] border border-[#7E6DB3]/50'
                  : 'bg-[#E7DFF7] text-[#4B3C82]'
              }`}
            >
              {isNegative
                ? `Runda ${event.round} · Kocia psota!`
                : `Runda ${event.round} · Wydarzenie!`}
            </p>
          </div>

          {/* Big readable Title & Story */}
          <div className="relative z-10 flex flex-col gap-1.5">
            <h2
              className={`font-display font-extrabold text-[27px] leading-[1.15] ${
                isNegative ? 'text-[#FAF7FF]' : 'text-[#2B2246]'
              }`}
            >
              {event.card.title}
            </h2>
            <p
              className={`text-[17px] font-bold leading-[1.38] ${
                isNegative ? 'text-[#ECE6FF]' : 'text-[#3F3A52]'
              }`}
            >
              {event.card.story}
            </p>
          </div>

          {/* Effect summary badge */}
          <div
            className={`relative z-10 px-4 py-1.5 rounded-2xl border-2 font-display font-extrabold text-xl tabular-nums ${
              isNegative
                ? 'bg-[#2B2245] border-[#8D7BC2] text-[#FFE8A6]'
                : 'bg-white border-[#6B5AA6]/50 text-[#4B3C82]'
            }`}
          >
            {event.resolvedLabel}
          </div>

          {/* Live per-player result pills showing exact applied delta */}
          <div className="relative z-10 w-full flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
            {players.map((p) => {
              const delta = event.appliedDeltas[p.id] ?? 0;
              const hitZeroFloor = isNegative && delta === 0;
              const deltaLabel =
                delta > 0
                  ? `+${delta}`
                  : delta < 0
                  ? `−${Math.abs(delta)}`
                  : hitZeroFloor
                  ? '0 (już masz 0)'
                  : '0';

              return (
                <div
                  key={p.id}
                  className={`inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full border text-[13px] font-extrabold ${
                    isNegative
                      ? 'bg-[#2B2245]/85 border-[#7E6DB3]/60 text-[#FAF7FF]'
                      : 'bg-white/95 border-[#D2C9E8] text-[#263038]'
                  }`}
                >
                  <CatAvatar style={p.cat} color={p.color} className="w-6 h-6 shrink-0" />
                  <span className="max-w-[76px] truncate">{p.name}</span>
                  <span
                    className={`tabular-nums ${
                      delta > 0
                        ? isNegative
                          ? 'text-[#B5F0CC]'
                          : 'text-[#1E6E4A]'
                        : delta < 0
                        ? 'text-[#FFD0B5]'
                        : isNegative
                        ? 'text-[#D6CCF2]'
                        : 'text-[#6A7580]'
                    }`}
                  >
                    {deltaLabel}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Single main CTA button */}
          <button
            type="button"
            onClick={handleCloseClick}
            className={`relative z-10 w-full h-13 mt-1 rounded-2xl token-btn font-display font-extrabold text-xl cursor-pointer ${
              isNegative
                ? 'bg-[#FAF7FF] hover:bg-white border-[#D6CCF0] border-b-[#B8AAE0] text-[#352B52]'
                : 'token-primary'
            }`}
          >
            {isPreview
              ? 'Zamknij'
              : isNegative
              ? 'Ups, gramy dalej!'
              : 'Super, gramy!'}
          </button>
        </div>
      )}
    </div>,
    document.body
  );
}
