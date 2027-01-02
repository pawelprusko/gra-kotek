import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles } from 'lucide-react';
import { VoiceReplayButton } from './VoiceReplayButton';
import {
  GIFT_CARD_META,
  GiftBoxBaseSvg,
  GiftBoxLidSvg,
  GiftCardArt,
  GiftParticleSvg,
  type GiftParticleShape,
} from '../game/giftCards';
import type { GiftCardId, Player } from '../game/types';
import { playGiftBurst, playGiftConfirm } from '../game/audioEngine';
import { playVoiceClip, stopLongSpeech } from '../audio/mascotVoiceEngine';

export const GIFT_MODAL_GHOST_TAP_GUARD_MS = 350;

interface GiftModalProps {
  player: Player;
  cardId: GiftCardId;
  skipExplosion?: boolean;
  onConfirm: () => void;
}

interface BurstParticle {
  id: number;
  dx: number;
  dy: number;
  rot: number;
  size: number;
  color: string;
  shape: GiftParticleShape;
  delayMs: number;
}

const PARTICLE_COLORS = ['#FFD43B', '#8B5CF6', '#35C9B9', '#F45D96', '#FFF5B8', '#FF9F2E'];
const PARTICLE_SHAPES: GiftParticleShape[] = ['star', 'sparkle', 'ribbon', 'star', 'circle', 'ribbon'];

function buildBurstParticles(count = 34): BurstParticle[] {
  const particles: BurstParticle[] = [];
  for (let i = 0; i < count; i += 1) {
    const ring = i % 3 === 0 ? 1.0 : i % 3 === 1 ? 0.78 : 0.56;
    const baseAngle = (i / count) * Math.PI * 2;
    const jitterAngle = ((i * 37) % 11 - 5) * 0.045;
    const angle = baseAngle + jitterAngle;
    // Spread boldly across 360px phone screen while avoiding horizontal overflow
    const maxRadiusX = 162 * ring + ((i * 17) % 14);
    const maxRadiusY = 255 * ring + ((i * 23) % 42);
    const dx = Math.round(Math.cos(angle) * maxRadiusX);
    const dy = Math.round(Math.sin(angle) * maxRadiusY - 58);
    const rot = (i % 2 === 0 ? 1 : -1) * (160 + ((i * 47) % 240));
    const size = i % 4 === 0 ? 30 : i % 4 === 1 ? 24 : i % 4 === 2 ? 20 : 16;
    particles.push({
      id: i,
      dx,
      dy,
      rot,
      size,
      color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
      shape: PARTICLE_SHAPES[i % PARTICLE_SHAPES.length],
      delayMs: (i % 5) * 18,
    });
  }
  return particles;
}

function getReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function GiftModal({
  player,
  cardId,
  skipExplosion = false,
  onConfirm,
}: GiftModalProps) {
  const reducedMotion = useMemo(() => getReducedMotion(), []);
  const shouldSkipAnim = skipExplosion || reducedMotion;

  const [phase, setPhase] = useState<'anticipation' | 'burst' | 'modal'>(
    shouldSkipAnim ? 'modal' : 'anticipation'
  );
  const [burstAlive, setBurstAlive] = useState(!shouldSkipAnim);
  const [canConfirm, setCanConfirm] = useState(false);

  const modalShownAtRef = useRef<number>(shouldSkipAnim ? Date.now() : 0);
  const confirmedRef = useRef(false);
  const burstSfxPlayedRef = useRef(false);
  const voicePlayedRef = useRef(false);
  const phaseTimersRef = useRef<number[]>([]);

  const particles = useMemo(() => buildBurstParticles(34), []);
  const meta = GIFT_CARD_META[cardId];

  useEffect(() => {
    let active = true;
    const clearAll = () => {
      phaseTimersRef.current.forEach((id) => window.clearTimeout(id));
      phaseTimersRef.current = [];
    };
    clearAll();

    if (shouldSkipAnim) {
      modalShownAtRef.current = Date.now();
      const guardTimer = window.setTimeout(() => {
        if (active) setCanConfirm(true);
      }, GIFT_MODAL_GHOST_TAP_GUARD_MS);
      const voiceTimer = window.setTimeout(() => {
        if (active && !voicePlayedRef.current && !confirmedRef.current) {
          voicePlayedRef.current = true;
          playVoiceClip(meta.voiceClipId);
        }
      }, 120);
      phaseTimersRef.current.push(guardTimer, voiceTimer);
      return () => {
        active = false;
        clearAll();
        if (voicePlayedRef.current) stopLongSpeech();
      };
    }

    // Play the anticipation -> pop -> sparkle arpeggio SFX once per open (StrictMode-safe)
    if (!burstSfxPlayedRef.current) {
      burstSfxPlayedRef.current = true;
      playGiftBurst();
    }

    // 0–220 ms: shaking charging box + growing golden halo
    // 220 ms: full explosion (gold-white flash, flying lid, 2 shockwaves, 34 particles)
    const burstTimer = window.setTimeout(() => {
      if (active) setPhase('burst');
    }, 220);

    // Card voice begins ~640 ms after click so explosion doesn't mask opening words
    const voiceTimer = window.setTimeout(() => {
      if (active && !voicePlayedRef.current && !confirmedRef.current) {
        voicePlayedRef.current = true;
        playVoiceClip(meta.voiceClipId);
      }
    }, 640);

    // Reveal GiftModal smoothly at ~650 ms while trailing sparkles drift around it
    const modalTimer = window.setTimeout(() => {
      if (!active) return;
      modalShownAtRef.current = Date.now();
      setPhase('modal');
      const guardTimer = window.setTimeout(() => {
        if (active) setCanConfirm(true);
      }, GIFT_MODAL_GHOST_TAP_GUARD_MS);
      phaseTimersRef.current.push(guardTimer);
    }, 650);

    // Remove particle & lid layer after trailing sparkles fade out (~1450 ms total)
    const cleanupTimer = window.setTimeout(() => {
      if (active) setBurstAlive(false);
    }, 1450);

    phaseTimersRef.current.push(burstTimer, voiceTimer, modalTimer, cleanupTimer);

    return () => {
      active = false;
      clearAll();
      if (voicePlayedRef.current) stopLongSpeech();
    };
  }, [shouldSkipAnim, meta.voiceClipId]);

  const handleConfirm = () => {
    if (confirmedRef.current) return;
    if (phase !== 'modal') return;
    if (Date.now() - modalShownAtRef.current < GIFT_MODAL_GHOST_TAP_GUARD_MS) return;
    confirmedRef.current = true;
    stopLongSpeech();
    playGiftConfirm();
    onConfirm();
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9400] flex items-center justify-center p-4 overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-modal-title"
      style={{
        backgroundColor:
          phase === 'modal' ? 'rgba(38, 48, 56, 0.46)' : 'rgba(38, 48, 56, 0.28)',
        backdropFilter: phase === 'modal' ? 'blur(2px)' : 'none',
        transition: 'background-color 220ms ease-out',
      }}
    >
      {/* Full-screen warm gold-white flash during burst (~440 ms) */}
      {phase === 'burst' || (phase === 'modal' && burstAlive) ? (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none animate-gift-screen-flash z-[9430]"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #FFF7CC 28%, #FFE066 56%, rgba(255, 212, 59, 0.45) 78%, rgba(255, 212, 59, 0) 100%)',
          }}
        />
      ) : null}

      {/* Anticipation & Explosion box + 2 shockwave rings + 34 inline SVG particles */}
      {burstAlive && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none flex items-center justify-center overflow-hidden z-[9420]"
        >
          <div className="relative w-[142px] h-[142px] flex items-center justify-center">
            {/* Growing golden halo charging behind box (0–220 ms) */}
            {phase === 'anticipation' && (
              <div
                className="absolute inset-0 rounded-full animate-gift-charge-halo"
                style={{
                  margin: '-34px',
                  background:
                    'radial-gradient(circle, rgba(255,244,184,0.92) 0%, rgba(255,212,59,0.55) 48%, rgba(255,212,59,0) 76%)',
                }}
              />
            )}

            {/* Two huge expanding golden shockwave rings */}
            {(phase === 'burst' || phase === 'modal') && (
              <>
                <div
                  className="absolute left-1/2 top-1/2 rounded-full border-[5px] border-[#FFD43B] animate-gift-shockwave"
                  style={{
                    width: '140px',
                    height: '140px',
                    marginLeft: '-70px',
                    marginTop: '-70px',
                  }}
                />
                <div
                  className="absolute left-1/2 top-1/2 rounded-full border-[4px] border-[#FFF5B8] animate-gift-shockwave"
                  style={{
                    width: '164px',
                    height: '164px',
                    marginLeft: '-82px',
                    marginTop: '-82px',
                    animationDelay: '100ms',
                  }}
                />
              </>
            )}

            <div
              className={`absolute inset-0 flex items-center justify-center ${
                phase === 'anticipation'
                  ? 'animate-gift-anticipation'
                  : 'animate-gift-base-pop'
              }`}
            >
              <GiftBoxBaseSvg className="w-[138px] h-[138px]" />
            </div>

            <div
              className={`absolute inset-0 flex items-center justify-center ${
                phase === 'anticipation'
                  ? 'animate-gift-anticipation'
                  : 'animate-gift-lid-fly'
              }`}
            >
              <GiftBoxLidSvg className="w-[138px] h-[138px]" />
            </div>

            {(phase === 'burst' || phase === 'modal') &&
              particles.map((pt) => (
                <div
                  key={pt.id}
                  className="absolute left-1/2 top-1/2 animate-gift-particle"
                  style={
                    {
                      width: `${pt.size}px`,
                      height: `${pt.size}px`,
                      marginLeft: `${-pt.size / 2}px`,
                      marginTop: `${-pt.size / 2}px`,
                      '--gp-x': `${pt.dx}px`,
                      '--gp-y': `${pt.dy}px`,
                      '--gp-r': `${pt.rot}deg`,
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
          </div>
        </div>
      )}

      {/* Manual-only Gift Card Modal (no auto-close, no backdrop close) */}
      {phase === 'modal' && (
        <div
          style={{
            borderColor: '#E6BD5A',
            borderBottomColor: '#B68012',
          }}
          className="relative z-[9410] w-full max-w-[388px] bg-white rounded-3xl border-[3px] border-b-[6px] p-5 shadow-[0_24px_52px_-16px_rgba(74,45,120,0.42)] flex flex-col items-center gap-3.5 text-center animate-gift-modal-reveal"
        >
          {/* Speaker replay button */}
          <VoiceReplayButton
            clipId={meta.voiceClipId}
            variant="gold"
            size="sm"
            label={`Odsłuchaj opis karty ${meta.title}`}
            className="absolute top-3.5 right-3.5 z-10"
          />

          {/* Top pill */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F4EEFF] border-2 border-[#B39FE5] text-[#4C328A] text-[13px] font-extrabold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5 text-[#C98A18]" />
            <span>PREZENT · {player.name}</span>
          </div>

          {/* Crisp 104 px inline SVG card art */}
          <div className="mt-0.5 flex items-center justify-center">
            <GiftCardArt cardId={cardId} className="w-[108px] h-[108px]" />
          </div>

          {/* Title + kid-friendly description */}
          <div className="flex flex-col items-center gap-1.5 px-1">
            <h2
              id="gift-modal-title"
              style={{ color: meta.textHex }}
              className="font-display font-extrabold text-[30px] sm:text-[32px] leading-tight"
            >
              {meta.title}
            </h2>
            <p className="text-[18px] sm:text-[19px] font-bold text-[#263038] leading-[1.35]">
              {meta.description}
            </p>
          </div>

          {/* Centered primary confirm button with 350 ms ghost-tap guard */}
          <button
            type="button"
            onClick={handleConfirm}
            aria-disabled={!canConfirm}
            style={{
              backgroundColor: '#7A5CC7',
              borderColor: '#563D99',
              borderBottomColor: '#432D7A',
            }}
            className={`mt-1 w-full max-w-[260px] h-[54px] rounded-2xl border-2 border-b-[5px] text-white font-display font-extrabold text-xl tracking-wide flex items-center justify-center gap-2 cursor-pointer transition-[transform,filter,opacity] active:translate-y-[2px] active:border-b-[3px] hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFD44D] ${
              canConfirm ? 'opacity-100' : 'opacity-90'
            }`}
          >
            <span>Super, gram!</span>
          </button>
        </div>
      )}
    </div>,
    document.body
  );
}
