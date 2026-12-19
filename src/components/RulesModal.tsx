import { useEffect } from 'react';
import { X } from 'lucide-react';
import { DieFace, MiniDiceCluster } from './DieFace';
import { ACCENT_PALETTES, COMBO_META } from '../game/types';

interface RulesModalProps {
  onClose: () => void;
}

export function RulesModal({ onClose }: RulesModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const rose = ACCENT_PALETTES.rose;
  const lavender = ACCENT_PALETTES.lavender;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3A2E35]/35 backdrop-blur-[2px] animate-pop-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-3xl border-2 border-[#F3DCE6] p-4 sm:p-5 shadow-[0_18px_40px_-14px_rgba(70,40,56,0.28)] flex flex-col gap-3 sm:gap-4"
      >
        {/* Header */}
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

        {/* Intro */}
        <p className="text-sm sm:text-[15px] font-semibold text-[#5C4A53] leading-snug">
          Do gry potrzebujecie <strong className="text-[#3A2E35]">4 kostek</strong>. Gracze rzucają po prostu jeden po drugim w kółko i wpisują swój wynik.
        </p>

        {/* Scoring grid */}
        <div className="grid grid-cols-3 gap-2">
          {(['pair', 'triple', 'quad'] as const).map((key) => {
            const meta = COMBO_META[key];
            return (
              <div
                key={key}
                style={{ backgroundColor: rose.soft, borderColor: rose.border }}
                className="rounded-2xl border px-1.5 py-2.5 flex flex-col items-center justify-center gap-1.5 text-center"
              >
                <div className="scale-[0.82] -my-0.5">
                  <MiniDiceCluster
                    count={meta.diceCount}
                    accent={rose.accent}
                    border={rose.border}
                  />
                </div>
                <p className="font-display font-extrabold text-base text-[#3A2E35] leading-none">
                  {meta.label}
                </p>
                <p className="text-xs font-extrabold text-[#A82E67] tabular-nums leading-none">
                  {meta.points} pkt
                </p>
              </div>
            );
          })}
        </div>

        {/* Special 2-pairs rule */}
        <div
          style={{ backgroundColor: lavender.soft, borderColor: lavender.border }}
          className="rounded-2xl border p-3 sm:p-3.5 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-display font-extrabold text-base sm:text-lg text-[#5837B8] leading-tight">
              Kiedy wypadną 2 pary
            </p>
            <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
              <DieFace value={3} className="w-6 h-6" pipColor={lavender.accent} borderColor={lavender.border} />
              <DieFace value={3} className="w-6 h-6" pipColor={lavender.accent} borderColor={lavender.border} />
              <span className="text-xs font-bold text-[#8A76B0] mx-0.5">+</span>
              <DieFace value={5} className="w-6 h-6" pipColor={lavender.accent} borderColor={lavender.border} />
              <DieFace value={5} className="w-6 h-6" pipColor={lavender.accent} borderColor={lavender.border} />
            </div>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-[#54446B] leading-snug">
            Gdy trafią się 2 pary (np. dwie 3 i dwie 5), możesz zostawić jedną z nich, a pozostałe <strong className="text-[#3A2E35]">2 kostki rzucać 4 razy</strong>, żeby z pozostawionej pary zrobić trójkę lub czwórkę.
          </p>
        </div>

        {/* Close button */}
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
