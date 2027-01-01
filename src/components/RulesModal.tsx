import { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import { DieFace, MiniDiceCluster } from './DieFace';
import { AudioToggleRow } from './AudioToggleRow';
import { COMBO_META, JACKPOT_BONUS, TARGET_SCORE } from '../game/types';

interface RulesModalProps {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onToggleVoice: () => void;
  onClose: () => void;
}

export function RulesModal({
  musicEnabled,
  sfxEnabled,
  voiceEnabled,
  onToggleMusic,
  onToggleSfx,
  onToggleVoice,
  onClose,
}: RulesModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const lav = {
    soft: '#F3F0FA',
    border: '#B5A8DF',
    edge: '#8C7BC0',
    text: '#453870',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#263038]/40 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[396px] bg-white rounded-3xl border-2 border-[#D2C9E8] border-b-[5px] border-b-[#B5A8DF] p-4 shadow-[0_18px_40px_-14px_rgba(69,56,112,0.3)] flex flex-col gap-3 animate-modal-spring"
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EAE5F2]">
          <h2 id="rules-title" className="font-display font-extrabold text-2xl text-[#263038] leading-none">
            Zasady gry
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij"
            className="w-10 h-10 rounded-xl token-btn token-secondary flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-base font-bold text-[#263038] leading-[1.35]">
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
                  backgroundColor: lav.soft,
                  borderColor: lav.border,
                  borderBottomColor: lav.edge,
                }}
                className="rounded-2xl border-2 border-b-[4px] px-1 py-2 flex flex-col items-center justify-center gap-1 text-center"
              >
                <div className="flex items-center justify-center min-h-[42px]">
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
                <div className="inline-flex items-center gap-1 leading-none whitespace-nowrap">
                  <span style={{ color: lav.text }} className="text-sm font-extrabold tabular-nums">
                    +{meta.points} pkt
                  </span>
                  {isQuad && (
                    <span className="px-1.5 py-0.5 rounded-md bg-[#FFF3C9] text-[#6E4500] text-[12px] font-extrabold leading-none">
                      +{JACKPOT_BONUS}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border-2 border-[#E6BD5A] border-b-[4px] border-b-[#C99B2E] bg-[#FFF8E6] p-3 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display font-extrabold text-lg text-[#6E4500] leading-tight inline-flex items-center gap-1">
              <Sparkles className="w-4 h-4" />
              <span>2 PARY</span>
            </p>
            <div className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
              <DieFace value={3} className="w-6 h-6" />
              <DieFace value={3} className="w-6 h-6" />
              <span className="text-sm font-extrabold text-[#6E4500] mx-0.5">+</span>
              <DieFace value={5} className="w-6 h-6" />
              <DieFace value={5} className="w-6 h-6" />
            </div>
          </div>
          <p className="text-sm font-semibold text-[#4A3810] leading-[1.35]">
            Masz 2 pary? Zostaw jedną parę. Drugą rzucaj 4 razy.
          </p>
        </div>

        <p className="text-sm font-semibold text-[#4B5560] leading-[1.35]">
          Kto zdobędzie <strong className="text-[#453870]">{TARGET_SCORE} pkt</strong>, wykonuje <strong className="text-[#6E4500]">Misję Finałową</strong> (wybrana szczęśliwa liczba w 1 rzucie). Każdy, kto ukończy ją w tej samej rundzie (niezależnie od liczby punktów), wygrywa partię i dostaje puchar oraz gadżet! Turniej wygrywa ten, kto pierwszy zdobędzie <strong className="text-[#453870]">1, 2, 3 lub 4 puchary</strong>. Czasem pojawi się też <strong className="text-[#8E4417]">Zadanie</strong> lub <strong className="text-[#1E5A40]">Koci bonus</strong>.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="w-full h-12 rounded-2xl token-btn token-primary font-display font-extrabold text-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#6B5AA6]"
        >
          Rozumiem
        </button>

        <AudioToggleRow
          musicEnabled={musicEnabled}
          sfxEnabled={sfxEnabled}
          voiceEnabled={voiceEnabled}
          onToggleMusic={onToggleMusic}
          onToggleSfx={onToggleSfx}
          onToggleVoice={onToggleVoice}
        />
      </div>
    </div>
  );
}
