import { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import { DieFace, MiniDiceCluster } from './DieFace';
import { ACCENT_PALETTES, COMBO_META, JACKPOT_BONUS } from '../game/types';

interface RulesModalProps {
  onClose: () => void;
}

export function RulesModal({ onClose }: RulesModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const teal = ACCENT_PALETTES.teal;
  const amber = ACCENT_PALETTES.amber;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-[#263038]/35 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-3xl border-2 border-[#E3E0D6] p-4 sm:p-5 shadow-[0_18px_40px_-14px_rgba(38,48,56,0.26)] flex flex-col gap-3 animate-modal-spring"
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#ECEAE2]">
          <h2 id="rules-title" className="font-display font-extrabold text-2xl text-[#263038] leading-none">
            Zasady gry
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij"
            className="w-10 h-10 rounded-xl bg-[#F4F2EC] hover:bg-[#EAE6DC] text-[#3D4A54] flex items-center justify-center active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A8C82]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-base font-bold text-[#263038] leading-[1.4]">
          Rzucacie 4 kostkami po kolei. Liczą się takie same oczka.
        </p>

        <div className="grid grid-cols-3 gap-2">
          {(['pair', 'triple', 'quad'] as const).map((key) => {
            const meta = COMBO_META[key];
            const isQuad = key === 'quad';
            return (
              <div
                key={key}
                style={{
                  backgroundColor: isQuad ? '#FFFDF8' : teal.soft,
                  borderColor: isQuad ? '#E8A828' : teal.border,
                }}
                className="rounded-2xl border-2 px-1 py-2.5 flex flex-col items-center justify-center gap-1 text-center"
              >
                <div className="flex items-center justify-center min-h-[44px]">
                  <MiniDiceCluster
                    count={meta.diceCount}
                    value={meta.sampleDie}
                    grid2x2={isQuad}
                    sizeClass="w-5 h-5"
                  />
                </div>
                <p className="font-display font-extrabold text-base text-[#263038] leading-none">
                  {meta.label}
                </p>
                <p
                  style={{ color: isQuad ? '#263038' : teal.text }}
                  className="text-sm font-extrabold tabular-nums leading-none"
                >
                  +{meta.points} pkt
                </p>
                {isQuad && (
                  <p className="text-sm font-extrabold text-[#805506] leading-none flex items-center gap-0.5">
                    <Sparkles className="w-3.5 h-3.5" />+{JACKPOT_BONUS}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div
          style={{ backgroundColor: amber.soft, borderColor: amber.border }}
          className="rounded-2xl border-2 p-3 flex flex-col gap-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-display font-extrabold text-lg text-[#805506] leading-tight">
              2 PARY
            </p>
            <div className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
              <DieFace value={3} className="w-6 h-6" />
              <DieFace value={3} className="w-6 h-6" />
              <span className="text-sm font-extrabold text-[#805506] mx-0.5">+</span>
              <DieFace value={5} className="w-6 h-6" />
              <DieFace value={5} className="w-6 h-6" />
            </div>
          </div>
          <p className="text-base font-semibold text-[#3D4A54] leading-[1.4]">
            Masz 2 pary? Zostaw jedną parę. Drugą rzucaj 4 razy.
          </p>
        </div>

        <p className="text-sm font-semibold text-[#5A6770] leading-[1.4]">
          Czasem wpadnie zadanie albo niespodzianka za dodatkowe punkty.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="w-full h-12 rounded-2xl bg-[#2A8C82] hover:bg-[#22736B] active:scale-[0.98] text-white font-display font-extrabold text-lg transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2A8C82]"
        >
          Rozumiem
        </button>
      </div>
    </div>
  );
}
