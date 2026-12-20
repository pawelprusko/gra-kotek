import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play } from 'lucide-react';
import { BrandMascotCluster } from './BrandMascotCluster';
import { PawSwipeGraphic } from './PawTransition';
import type { AccentColorId, CatStyleId } from '../game/types';

export type SplashStage = 'visible' | 'exiting' | 'done';

interface SplashScreenProps {
  stage: SplashStage;
  cat: CatStyleId;
  color: AccentColorId;
  /** Runs synchronously inside the click gesture (audio unlock + whoosh + music fade + wake lock) */
  onEnter: () => void;
  /** Runs after the transition finishes to move splashStage -> 'done' and unmount */
  onDone: () => void;
}

/**
 * Standalone full-screen opaque splash overlay portaled directly onto document.body.
 * Completely covers the underlying HomeScreen (fixed, inset: 0, 100dvh, z-index: 9999)
 * with zero bleed-through or vertical stacking. Reveals HomeScreen via diagonal paw wipe.
 */
export function SplashScreen({ stage, cat, color, onEnter, onDone }: SplashScreenProps) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const enteredRef = useRef(false);
  const doneTimerRef = useRef<number | null>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    return () => {
      if (doneTimerRef.current !== null) {
        window.clearTimeout(doneTimerRef.current);
      }
    };
  }, []);

  if (stage === 'done' || typeof document === 'undefined') {
    return null;
  }

  const isLeaving = stage === 'exiting';

  const handleStartClick = () => {
    if (enteredRef.current || isLeaving) return;
    enteredRef.current = true;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReducedMotion(prefersReduced);

    // Run audio unlock, paw whoosh SFX, soft lo-fi fade-in, Wake Lock & switch stage='exiting'
    onEnter();

    const durationMs = prefersReduced ? 320 : 730;
    doneTimerRef.current = window.setTimeout(() => {
      doneTimerRef.current = null;
      onDoneRef.current();
    }, durationMs);
  };

  return createPortal(
    <>
      {/* 100% opaque standalone splash surface — fixed inset:0 z-index:9999 */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Kocie Oczka"
        className={`splash-overlay select-none ${
          isLeaving
            ? reducedMotion
              ? 'animate-splash-fade-out'
              : 'animate-splash-paw-reveal'
            : ''
        }`}
        style={{
          pointerEvents: isLeaving ? 'none' : 'auto',
          touchAction: 'none',
        }}
      >
        <div className="app-shell h-full w-full safe-pt safe-pb flex flex-col items-center justify-between gap-4 overflow-visible">
          {/* Top spacer for vertical optical centering */}
          <div className="shrink-0 h-6" aria-hidden="true" />

          {/* Centered brand cluster (cat + 4 unclipped motifs) + title */}
          <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center gap-3 sm:gap-5 overflow-visible animate-modal-spring">
            <BrandMascotCluster cat={cat} color={color} size="splash" />
            <h1 className="font-display font-extrabold text-[clamp(36px,11vw,48px)] tracking-tight text-[#263038] leading-none text-center relative z-10">
              Kocie Oczka
            </h1>
          </div>

          {/* Single large primary CTA button */}
          <div className="shrink-0 w-full flex justify-center pb-4 sm:pb-6 pt-2">
            <button
              type="button"
              onClick={handleStartClick}
              disabled={isLeaving}
              className="w-full max-w-[280px] min-h-[56px] px-6 rounded-2xl token-btn token-primary font-display font-bold text-[22px] leading-none tracking-tight flex items-center justify-center gap-2.5 cursor-pointer shadow-[0_12px_24px_-10px_rgba(79,64,133,0.48)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#6B5AA6] disabled:cursor-default"
            >
              <Play className="w-5 h-5 fill-current shrink-0" aria-hidden="true" />
              <span>Zaczynamy!</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sweeping cat paw SVG + soft streaks above the clipped splash surface */}
      {isLeaving && !reducedMotion && <PawSwipeGraphic />}
    </>,
    document.body
  );
}
