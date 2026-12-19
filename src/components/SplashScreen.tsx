import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play } from 'lucide-react';
import { BrandMascotCluster } from './BrandMascotCluster';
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
      {isLeaving && !reducedMotion && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            pointerEvents: 'none',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <div className="animate-paw-swipe-across relative flex items-center">
            {/* Soft semi-transparent motion streaks & sparkles trailing behind the paw */}
            <svg
              viewBox="0 0 180 180"
              className="absolute left-[135px] top-1/2 -translate-y-1/2 w-[170px] h-[170px] animate-paw-trail-fade overflow-visible"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6 48 Q74 38 148 44"
                stroke="#6B5AA6"
                strokeWidth="7"
                strokeLinecap="round"
                opacity="0.22"
              />
              <path
                d="M0 92 Q86 84 166 90"
                stroke="#FFFDF9"
                strokeWidth="10"
                strokeLinecap="round"
                opacity="0.58"
              />
              <path
                d="M12 134 Q78 126 144 132"
                stroke="#6B5AA6"
                strokeWidth="6"
                strokeLinecap="round"
                opacity="0.18"
              />
              <path
                d="M58 26 L61 35 L70 38 L61 41 L58 50 L55 41 L46 38 L55 35 Z"
                fill="#F2D28B"
                opacity="0.72"
              />
              <path
                d="M108 144 L110.2 150.5 L117 152.7 L110.2 155 L108 161.5 L105.8 155 L99 152.7 L105.8 150.5 Z"
                fill="#A89AD1"
                opacity="0.65"
              />
              <path
                d="M124 62 L126 67 L131 69 L126 71 L124 76 L122 71 L117 69 L122 67 Z"
                fill="#FFFDF9"
                opacity="0.82"
              />
            </svg>

            {/* Cute plump cream-white cat paw matching CatAvatar line weight & palette */}
            <svg
              viewBox="0 0 210 180"
              className="w-[min(62vw,260px)] h-auto drop-shadow-[0_16px_28px_rgba(43,51,60,0.2)]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M94 56 L196 42 C204 41 208 139 196 140 L94 130 Z"
                fill="#FFFDF9"
                stroke="#2B333C"
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <path
                d="M144 52 C142 66 143 78 146 86 M168 48 C166 64 167 78 170 88"
                stroke="#DED6EC"
                strokeWidth="9"
                strokeLinecap="round"
              />
              <path
                d="M106 42 C72 34 38 42 24 66 C14 82 14 106 26 122 C42 144 76 146 106 138 Z"
                fill="#FFFDF9"
                stroke="#2B333C"
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <path
                d="M28 70 C40 72 48 64 46 56 M22 95 C38 96 46 88 46 80 M28 118 C42 118 48 112 48 104"
                stroke="#2B333C"
                strokeWidth="4.5"
                strokeLinecap="round"
                opacity="0.32"
              />
              <path
                d="M108 92 C108 109 94 121 79 118 C67 115 62 103 65 92 C68 80 78 68 90 69 C101 70 108 80 108 92 Z"
                fill="#E8DEF4"
              />
              <path
                d="M100 92 C100 104 90 112 80 110 C72 108 69 100 71 92 C73 84 80 76 89 77 C96 78 100 84 100 92 Z"
                fill="#F2D28B"
                opacity="0.45"
              />
              <ellipse cx="48" cy="64" rx="11" ry="8.5" transform="rotate(-14 48 64)" fill="#E2D7F0" />
              <ellipse cx="40" cy="91" rx="12" ry="9" transform="rotate(-4 40 91)" fill="#E2D7F0" />
              <ellipse cx="49" cy="117" rx="11" ry="8.5" transform="rotate(14 49 117)" fill="#E2D7F0" />
              <circle cx="44" cy="61" r="2.6" fill="#FFFDF9" opacity="0.8" />
              <circle cx="36" cy="88" r="2.8" fill="#FFFDF9" opacity="0.8" />
              <circle cx="45" cy="114" r="2.6" fill="#FFFDF9" opacity="0.8" />
            </svg>
          </div>
        </div>
      )}
    </>,
    document.body
  );
}
