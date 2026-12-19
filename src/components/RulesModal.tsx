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

  const rose = ACCENT_PALETTES.rose;
  const lavender = ACCENT_PALETTES.lavender;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3.5 bg-[#3A2E35]/35 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-3xl border-2 border-[#F3DCE6] p-4 sm:p-5 shadow-[0_18px_40px_-14px_rgba(70,40,56,0.28)] flex flex-col gap-3 animate-modal-spring"
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F4E9ED]">
          <h2 id="rules-title" className="font-display font-extrabold text-2xl text-[#3A2E35] leading-none">
            Instrukcja gry
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij instrukcję"
            className="w-10 h-10 rounded-xl bg-[#FAF6F8] hover:bg-[#F2E9ED] text-[#6B5761] flex items-center justify-center active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm font-semibold text-[#5C4A53] leading-snug">
          Potrzebujecie <strong className="text-[#3A2E35]">4 kostek</strong>. Gracze rzucają kolejno w kółko i wybierają swój wynik — liczą się dowolne takie same oczka!
        </p>

        <div className="grid grid-cols-3 gap-2">
          {(['pair', 'triple', 'quad'] as const).map((key) => {
            const meta = COMBO_META[key];
            return (
              <div
                key={key}
                style={{ backgroundColor: rose.soft, borderColor: rose.border }}
                className="rounded-2xl border px-1 py-2.5 flex flex-col items-center justify-center gap-1 text-center"
              >
                <div className="scale-[0.72] -my-1">
                  <MiniDiceCluster
                    count={meta.diceCount}
                    value={meta.sampleDie}
                    accent={rose.accent}
                    border={rose.border}
                    sizeClass="w-7 h-7"
                  />
                </div>
                <p className="font-display font-extrabold text-base text-[#3A2E35] leading-none">
                  {meta.label}
                </p>
                <p className="text-[11px] font-extrabold text-[#A82E67] tabular-nums leading-none">
                  +{meta.points} pkt
                </p>
                {key === 'quad' && (
                  <p className="text-[10px] font-extrabold text-[#B87D10] leading-none flex items-center gap-0.5">
                    <Sparkles className="w-2.5 h-2.5" />+{JACKPOT_BONUS} Jackpot
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div
          style={{ backgroundColor: lavender.soft, borderColor: lavender.border }}
          className="rounded-2xl border p-3 flex flex-col gap-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-display font-extrabold text-base text-[#5837B8] leading-tight">
              Dogrywka: 2 PARY
            </p>
            <div className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
              <DieFace value={3} className="w-6 h-6" pipColor={lavender.accent} borderColor={lavender.border} />
              <DieFace value={3} className="w-6 h-6" pipColor={lavender.accent} borderColor={lavender.border} />
              <span className="text-xs font-bold text-[#8A76B0] mx-0.5">+</span>
              <DieFace value={5} className="w-6 h-6" pipColor={lavender.accent} borderColor={lavender.border} />
              <DieFace value={5} className="w-6 h-6" pipColor={lavender.accent} borderColor={lavender.border} />
            </div>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-[#54446B] leading-snug">
            Gdy trafią się 2 pary (np. dwie 3 i dwie 5), zostaw jedną parę na stole. Drugą parą rzucasz do <strong className="text-[#3A2E35]">4 razy</strong>. Jeśli wpadnie kolejna pasująca kostka, odłóż ją i rzucaj ostatnią!
          </p>
        </div>

        <p className="text-xs font-semibold text-[#7A6670] leading-snug">
          W trakcie gry pojawiają się też zabawne <strong>mini-wyzwania</strong> i <strong>Kocie Niespodzianki</strong> z dodatkowymi punktami!
        </p>

        <button
          type="button"
          onClick={onClose}
          className="w-full h-12 rounded-2xl bg-[#E05A97] hover:bg-[#C94682] active:scale-[0.98] text-white font-display font-extrabold text-lg transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#E05A97]"
        >
          Rozumiem
        </button>
      </div>
    </div>
  );
}
