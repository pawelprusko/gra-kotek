import { useEffect } from 'react';

type LockableScreenOrientation = ScreenOrientation & {
  lock?: (orientation: 'portrait' | 'portrait-primary') => Promise<void>;
};

function tryLockPortrait() {
  try {
    if (typeof window === 'undefined' || !('screen' in window)) return;
    const orientation = window.screen.orientation as LockableScreenOrientation | undefined;
    if (!orientation || typeof orientation.lock !== 'function') return;
    const result = orientation.lock('portrait');
    if (result && typeof result.catch === 'function') {
      result.catch(() => {
        // Silently ignore unsupported or denied orientation lock (e.g., iOS Safari, desktop, non-fullscreen)
      });
    }
  } catch {
    // Silently ignore synchronous errors
  }
}

export function PortraitLockOverlay() {
  useEffect(() => {
    tryLockPortrait();

    const handleFirstGesture = () => {
      tryLockPortrait();
    };

    window.addEventListener('pointerdown', handleFirstGesture, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
    };
  }, []);

  return (
    <div
      className="portrait-lock-overlay"
      role="alert"
      aria-live="polite"
      aria-label="Obróć telefon pionowo, aby grać wygodniej"
    >
      <div className="w-full max-w-[360px] rounded-3xl bg-white/95 border-2 border-[#D2C9E8] border-b-[5px] border-b-[#B5A8DF] px-6 py-5 shadow-[0_20px_44px_-14px_rgba(69,56,112,0.28)] flex flex-col items-center text-center gap-3">
        <div className="relative w-16 h-16 flex items-center justify-center">
          <svg
            viewBox="0 0 64 64"
            className="w-15 h-15 animate-rotate-phone-hint"
            fill="none"
            aria-hidden="true"
          >
            {/* Subtle circular rotation arrow */}
            <path
              d="M49 24a18 18 0 0 0-25.2-10.6"
              stroke="#B5A8DF"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M46.5 19.5l3 5-5.5 1.2"
              stroke="#6B5AA6"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Friendly rounded phone silhouette */}
            <rect
              x="21"
              y="12"
              width="22"
              height="40"
              rx="5"
              fill="#F3EFFA"
              stroke="#6B5AA6"
              strokeWidth="3"
            />
            <rect x="26" y="18" width="12" height="24" rx="2" fill="#FFFFFF" stroke="#D2C9E8" strokeWidth="1.8" />
            <circle cx="32" cy="46.5" r="1.9" fill="#6B5AA6" />
          </svg>
        </div>

        <p className="font-display font-extrabold text-[22px] leading-[1.25] text-[#352B52]">
          Obróć telefon pionowo, aby grać wygodniej
        </p>
      </div>
    </div>
  );
}
