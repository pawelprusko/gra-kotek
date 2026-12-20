import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { playPawWhoosh } from '../game/audioEngine';

/**
 * Shared exact cat paw swipe + trailing streaks SVG extracted verbatim from SplashScreen.
 * Do not duplicate or alter its paths, colors, stroke weight, or timing classes.
 */
export function PawSwipeGraphic() {
  return (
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
  );
}

interface PawTransitionOverlayProps {
  activeKey: number;
  isTransitioning: boolean;
  reducedMotion: boolean;
}

/**
 * Global portaled transition layer outside all overflow:hidden/transform containers.
 * Reuses the exact .splash-overlay surface and PawSwipeGraphic from SplashScreen.
 */
export function PawTransitionOverlay({
  activeKey,
  isTransitioning,
  reducedMotion,
}: PawTransitionOverlayProps) {
  if (!isTransitioning || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      key={`paw-tr-${activeKey}`}
      aria-hidden="true"
      className="fixed inset-0 z-[9999]"
      style={{ pointerEvents: 'auto', touchAction: 'none' }}
    >
      <div
        className={`splash-overlay ${
          reducedMotion ? 'animate-paw-fade-pass' : 'animate-paw-curtain-pass'
        }`}
        style={{ pointerEvents: 'none' }}
      />
      {!reducedMotion && <PawSwipeGraphic />}
    </div>,
    document.body
  );
}

function resetViewportScroll() {
  if (typeof window !== 'undefined') {
    window.scrollTo(0, 0);
  }
  if (typeof document !== 'undefined') {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }
}

export interface PawTransitionOptions {
  /** Called immediately after the paw wipe fully reveals the new screen */
  onRevealed?: () => void;
}

/**
 * Manages a single locked, timer-safe paw wipe transition between major screens.
 * - Swaps the screen strictly during the 100% opaque plateau (zero flash).
 * - Blocks double-clicks synchronously via busyRef + overlay pointer capture.
 * - Never interrupts, ducks, or restarts background music.
 * - Cleans up all timers safely on unmount so the overlay can never get stuck.
 */
export function usePawTransition() {
  const [state, setState] = useState<{
    active: boolean;
    key: number;
    reducedMotion: boolean;
  }>({ active: false, key: 0, reducedMotion: false });

  const busyRef = useRef(false);
  const swapTimerRef = useRef<number | null>(null);
  const doneTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const clearTimers = useCallback(() => {
    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }
    if (doneTimerRef.current !== null) {
      window.clearTimeout(doneTimerRef.current);
      doneTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      busyRef.current = false;
      clearTimers();
    };
  }, [clearTimers]);

  const runPawTransition = useCallback(
    (onSwap: () => void, options?: PawTransitionOptions) => {
      if (busyRef.current) return;
      busyRef.current = true;
      clearTimers();

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      playPawWhoosh();

      setState((prev) => ({
        active: true,
        key: prev.key + 1,
        reducedMotion: prefersReduced,
      }));

      // Full-cover midpoint:
      // Normal: 43%..57% of 700ms (301..399ms) is 100% opaque -> swap at 340ms
      // Reduced motion: 42%..58% of 300ms (126..174ms) is 100% opaque -> swap at 150ms
      const swapDelayMs = prefersReduced ? 150 : 340;
      const doneDelayMs = prefersReduced ? 320 : 730;

      swapTimerRef.current = window.setTimeout(() => {
        swapTimerRef.current = null;
        if (!mountedRef.current) return;
        onSwap();
        resetViewportScroll();
      }, swapDelayMs);

      doneTimerRef.current = window.setTimeout(() => {
        doneTimerRef.current = null;
        busyRef.current = false;
        if (!mountedRef.current) return;
        setState((prev) => ({ ...prev, active: false }));
        options?.onRevealed?.();
      }, doneDelayMs);
    },
    [clearTimers]
  );

  return {
    isTransitioning: state.active,
    transitionKey: state.key,
    transitionReducedMotion: state.reducedMotion,
    runPawTransition,
  };
}
