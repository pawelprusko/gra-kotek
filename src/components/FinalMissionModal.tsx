import { useEffect, useState } from 'react';
import { PawPrint, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import { DieFace } from './DieFace';
import {
  type EquippedGadgets,
  type Player,
} from '../game/types';
import {
  playClick,
  playFinalMissionOpen,
  playPawTick,
} from '../game/audioEngine';

interface FinalMissionModalProps {
  player: Player;
  equipped?: EquippedGadgets;
  targetScore: number;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onSuccess: (dieValue: number) => void;
  onFail: () => void;
}

const DIE_VALUES = [1, 2, 3, 4, 5, 6] as const;

export function FinalMissionModal({
  player,
  equipped,
  targetScore,
  musicEnabled,
  onToggleMusic,
  onSuccess,
  onFail,
}: FinalMissionModalProps) {
  const [selectedDie, setSelectedDie] = useState<number | null>(null);
  const [attemptsDone, setAttemptsDone] = useState<number>(0);
  const [popPaw, setPopPaw] = useState<number>(0);

  useEffect(() => {
    playFinalMissionOpen();
  }, []);

  const handleTogglePaw = (idx: number) => {
    const next = idx === attemptsDone ? Math.max(0, idx - 1) : idx;
    setAttemptsDone(next);
    if (next > attemptsDone) {
      playPawTick(next);
      setPopPaw(next);
    } else {
      playClick();
    }
  };

  const handlePickDie = (val: number) => {
    playClick();
    setSelectedDie(val);
  };

  const canConfirmSuccess = selectedDie !== null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#262038]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="final-mission-title"
    >
      <div className="relative w-full max-w-[396px] max-h-[calc(100dvh-20px)] overflow-y-auto no-scrollbar bg-white rounded-3xl border-2 border-[#E6BD5A] border-b-[5px] border-b-[#C99B2E] p-3 sm:p-4 shadow-[0_22px_48px_-14px_rgba(69,56,112,0.34)] flex flex-col gap-2.5 animate-modal-spring">
        {/* Top-right sound mute toggle */}
        <button
          type="button"
          onClick={() => {
            playClick();
            onToggleMusic();
          }}
          aria-label={musicEnabled ? 'Wycisz muzykę w tle' : 'Włącz muzykę w tle'}
          aria-pressed={!musicEnabled}
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full border-2 border-[#D2C9E8] bg-[#F2EEF9] hover:bg-[#EAE4F5] text-[#453870] flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
        >
          {musicEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4 text-[#7D7399]" />
          )}
        </button>

        {/* Top identity strip */}
        <div className="flex flex-col items-center text-center gap-1 pr-7 pl-1">
          <div className="flex items-center justify-center gap-2">
            <div className="w-12 h-12 rounded-full bg-[#F2EEF9] border-2 border-[#B9ACD9] flex items-center justify-center p-0.5 shrink-0">
              <CatAvatar
                style={player.cat}
                color={player.color}
                equipped={equipped}
                gadgetMode="full"
                className="w-11 h-11"
              />
            </div>
            <div className="text-left min-w-0">
              <p className="text-[12px] font-extrabold text-[#453870] flex items-center gap-1 leading-none uppercase tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-[#C98A18] shrink-0" />
                <span>{player.name} · {player.score}/{targetScore} pkt</span>
              </p>
              <h2
                id="final-mission-title"
                className="font-display font-extrabold text-[23px] sm:text-[26px] text-[#263038] leading-tight"
              >
                MISJA FINAŁOWA
              </h2>
            </div>
          </div>

          <p className="text-[14px] sm:text-[15px] font-bold text-[#3D4A54] leading-[1.3] mt-0.5">
            Wybierz oczka i wyrzuć parę (pasujące kostki zostają!)
          </p>
        </div>

        {/* Choose die value (2 × 3 large tactile grid for 6-year-olds) */}
        <div className="bg-[#F2EEF9] border-2 border-[#B9ACD9] rounded-2xl p-2.5 flex flex-col gap-2">
          <p className="text-[13px] sm:text-[14px] font-extrabold text-[#453870] text-center leading-none">
            {selectedDie === null
              ? 'Wybierz liczbę oczek'
              : `Wybierz oczka (wybrano: ${selectedDie})`}
          </p>
          <div className="grid grid-cols-3 gap-2.5" role="group" aria-label="Wybierz liczbę oczek">
            {DIE_VALUES.map((val) => {
              const isPicked = selectedDie === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => handlePickDie(val)}
                  aria-label={`Wybierz ${val} ${val === 1 ? 'oczko' : val < 5 ? 'oczka' : 'oczek'}`}
                  aria-pressed={isPicked}
                  className={`w-full min-h-[56px] sm:min-h-[60px] rounded-2xl border-2 border-b-[4px] flex items-center justify-center p-1.5 transition-all cursor-pointer active:translate-y-[2px] active:border-b-2 ${
                    isPicked
                      ? 'bg-[#FFE89C] border-[#C98A18] border-b-[#9E6E08] ring-2 ring-[#6B5AA6] scale-[1.03]'
                      : 'bg-white border-[#D2C9E8] border-b-[#B9ACD9] hover:bg-[#EAE4F5]'
                  }`}
                >
                  <DieFace
                    value={val}
                    className="w-[40px] h-[40px] sm:w-[44px] sm:h-[44px]"
                    bgColor={isPicked ? '#FFFDF5' : '#FFFFFF'}
                    borderColor={isPicked ? '#9E6E08' : '#4F4085'}
                    pipColor={isPicked ? '#6E4500' : '#453870'}
                    edgeColor={isPicked ? '#E5A724' : '#B9ACD9'}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* 2 Clickable Paw Attempt Counters */}
        <div className="bg-[#FFF8E6] border-2 border-[#E6BD5A] rounded-2xl p-2 sm:p-2.5 flex flex-col items-center gap-1.5">
          <p className="text-[14px] sm:text-[15px] font-extrabold text-[#6E4500] tabular-nums leading-none">
            Próby: {attemptsDone} z 2
          </p>
          <div className="grid grid-cols-2 gap-3 w-full max-w-[188px]">
            {[1, 2].map((num) => {
              const checked = num <= attemptsDone;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleTogglePaw(num)}
                  aria-label={`Próba ${num}`}
                  aria-pressed={checked}
                  className={`relative h-12 sm:h-13 rounded-2xl border-2 border-b-[4px] flex items-center justify-center gap-1.5 transition-all active:translate-y-[2px] active:border-b-2 cursor-pointer ${
                    checked
                      ? 'bg-[#FFE082] border-[#C98A18] border-b-[#9E6E08] text-[#5C3D04]'
                      : 'bg-white border-[#E6BD5A] border-b-[#CFA63F] text-[#A88B44]'
                  } ${checked && popPaw === num ? 'animate-score-bump' : ''}`}
                >
                  <PawPrint className="w-5 h-5" />
                  <span className="text-base font-extrabold tabular-nums leading-none">
                    {num}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary & Secondary Actions */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={!canConfirmSuccess}
            aria-label={
              selectedDie !== null
                ? `Mam parę! Dwie kostki z ${selectedDie} oczkami`
                : 'Mam parę! Najpierw wybierz oczka powyżej'
            }
            onClick={() => {
              if (selectedDie === null) return;
              onSuccess(selectedDie);
            }}
            className="w-full h-[52px] rounded-2xl token-btn bg-[#6B5AA6] hover:bg-[#604F9A] border-[#54448D] border-b-[#4F4085] text-white font-display font-extrabold text-[18px] flex items-center justify-between gap-2 px-4 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <span className="whitespace-nowrap">Mam parę!</span>
            <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
              {selectedDie !== null ? (
                <>
                  <DieFace
                    value={selectedDie}
                    className="w-6 h-6 sm:w-[26px] sm:h-[26px] shrink-0"
                    bgColor="#FFFFFF"
                    borderColor="#3D3169"
                    pipColor="#453870"
                    edgeColor="#D2C9E8"
                  />
                  <DieFace
                    value={selectedDie}
                    className="w-6 h-6 sm:w-[26px] sm:h-[26px] shrink-0"
                    bgColor="#FFFFFF"
                    borderColor="#3D3169"
                    pipColor="#453870"
                    edgeColor="#D2C9E8"
                  />
                </>
              ) : (
                <span className="text-[12px] font-bold text-white/90">Wybierz oczko</span>
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              onFail();
            }}
            className="w-full h-[42px] rounded-2xl border-2 border-[#DCD6E6] border-b-[3px] border-b-[#C5BDD4] bg-[#FAF8FC] hover:bg-[#F2EEF9] text-[#5B4D80] text-[15px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer active:translate-y-[1px] active:border-b-2 transition-colors"
          >
            <X className="w-4 h-4" />
            <span>Nie wyszło</span>
          </button>
        </div>
      </div>
    </div>
  );
}
