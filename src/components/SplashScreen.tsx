import { useEffect } from 'react';
import { CatAvatar } from './CatAvatar';
import type { AccentColorId, CatStyleId } from '../game/types';

interface SplashScreenProps {
  cat: CatStyleId;
  color: AccentColorId;
  onDone: () => void;
}

export function SplashScreen({ cat, color, onDone }: SplashScreenProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onDone();
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      onClick={onDone}
      role="status"
      aria-label="Kocie Oczka"
      className="h-[100dvh] w-full overflow-hidden pastel-canvas flex flex-col items-center justify-center px-6 cursor-pointer select-none"
    >
      <div className="flex flex-col items-center gap-4 animate-modal-spring">
        <div className="animate-gentle-bob">
          <CatAvatar
            style={cat}
            color={color}
            className="w-36 h-36 sm:w-44 sm:h-44 drop-shadow-[0_14px_28px_rgba(224,90,151,0.18)]"
          />
        </div>
        <div className="text-center">
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight text-[#3A2E35] leading-none">
            Kocie Oczka
          </h1>
          <p className="text-sm font-bold text-[#9A808D] mt-2">Dotknij, aby zacząć</p>
        </div>
      </div>
    </div>
  );
}
