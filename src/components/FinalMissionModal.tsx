import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import { DieFace } from './DieFace';
import {
  type EquippedGadgets,
  type Player,
} from '../game/types';
import {
  playClick,
  playFinalMissionDieSelect,
  playFinalMissionUnlockFanfare,
  setModalMusicMode,
  stopFinalMissionUnlockFanfare,
} from '../game/audioEngine';
import { playVoiceClip, stopLongSpeech } from '../audio/mascotVoiceEngine';

interface FinalMissionModalProps {
  player: Player;
  equipped?: EquippedGadgets;
  targetScore: number;
  hasFailedOnce: boolean;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onSuccess: (dieValue: number) => void;
  onFail: () => void;
}

const DIE_VALUES = [1, 2, 3, 4, 5, 6] as const;

const DIE_WORD_NOMINATIVE: Record<number, string> = {
  1: 'jedynka',
  2: 'dwójka',
  3: 'trójka',
  4: 'czwórka',
  5: 'piątka',
  6: 'szóstka',
};

export function FinalMissionModal({
  player,
  equipped,
  targetScore,
  hasFailedOnce,
  musicEnabled,
  onToggleMusic,
  onSuccess,
  onFail,
}: FinalMissionModalProps) {
  void targetScore;
  const [selectedDie, setSelectedDie] = useState<number | null>(null);
  // Capture failed-once flag & guard audio playback once per concrete modal opening (turn)
  const initialHasFailedOnceRef = useRef<boolean>(hasFailedOnce);
  const hasStartedAudioRef = useRef(false);
  const voiceTimerRef = useRef<number | null>(null);

  const stopModalAudio = () => {
    if (voiceTimerRef.current !== null) {
      window.clearTimeout(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
    stopFinalMissionUnlockFanfare();
    stopLongSpeech();
  };

  useEffect(() => {
    if (hasStartedAudioRef.current) return;
    hasStartedAudioRef.current = true;
    const isRetry = initialHasFailedOnceRef.current;

    if (!isRetry) {
      playFinalMissionUnlockFanfare();
    }
    const voiceDelayMs = isRetry ? 250 : 700;
    const clipId = isRetry ? 'final_mission_retry' : 'final_mission_start';
    voiceTimerRef.current = window.setTimeout(() => {
      voiceTimerRef.current = null;
      playVoiceClip(clipId);
    }, voiceDelayMs);
  }, []);

  useEffect(() => {
    return () => {
      stopModalAudio();
    };
  }, []);

  const handlePickDie = (val: number) => {
    playFinalMissionDieSelect(val);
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
      <div className="relative w-full max-w-[396px] max-h-[calc(100dvh-20px)] overflow-y-auto no-scrollbar bg-white rounded-3xl border-2 border-[#E6BD5A] border-b-[5px] border-b-[#C99B2E] p-4 sm:p-5 shadow-[0_22px_48px_-14px_rgba(69,56,112,0.34)] flex flex-col gap-3.5 animate-modal-spring">
        {/* Top-right sound mute toggle */}
        <button
          type="button"
          onClick={() => {
            playClick();
            onToggleMusic();
          }}
          aria-label={musicEnabled ? 'Wycisz muzykę w tle' : 'Włącz muzykę w tle'}
          aria-pressed={!musicEnabled}
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full border-2 border-[#D2C9E8] bg-[#F2EEF9] hover:bg-[#EAE4F5] text-[#453870] flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
        >
          {musicEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4 text-[#7D7399]" />
          )}
        </button>

        {/* Clean header: [Avatar] MISJA FINAŁOWA [Mute] */}
        <div className="flex flex-col items-center text-center gap-2.5">
          <div className="flex items-center justify-center gap-2.5 px-8">
            <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#F2EEF9] border-2 border-[#B9ACD9] flex items-center justify-center p-0.5 shrink-0">
              <CatAvatar
                style={player.cat}
                color={player.color}
                equipped={equipped}
                gadgetMode="full"
                className="w-11 h-11 sm:w-12 sm:h-12"
              />
            </div>
            <h2
              id="final-mission-title"
              className="font-display font-extrabold text-[23px] sm:text-[26px] text-[#263038] leading-tight text-left"
            >
              MISJA FINAŁOWA
            </h2>
          </div>

          <p className="text-[18px] font-bold text-[#263038] leading-[1.35]">
            Wybierz szczęśliwą liczbę i rzuć kostkami. Jeśli wypadnie — kończysz partię!
          </p>
        </div>

        {/* Choose lucky die value (2 × 3 large tactile grid) */}
        <div className="bg-[#F2EEF9] border-2 border-[#B9ACD9] rounded-2xl p-3 flex flex-col gap-2">
          <div className="grid grid-cols-3 gap-2.5" role="group" aria-label="Wybierz szczęśliwą liczbę">
            {DIE_VALUES.map((val) => {
              const isPicked = selectedDie === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => handlePickDie(val)}
                  aria-label={`Wybierz ${val} ${val === 1 ? 'oczko' : val < 5 ? 'oczka' : 'oczek'}`}
                  aria-pressed={isPicked}
                  className={`w-full min-h-[58px] sm:min-h-[62px] rounded-2xl border-2 border-b-[4px] flex items-center justify-center p-1.5 transition-all cursor-pointer active:translate-y-[2px] active:border-b-2 ${
                    isPicked
                      ? 'bg-[#FFE89C] border-[#C98A18] border-b-[#9E6E08] ring-2 ring-[#6B5AA6] scale-[1.03]'
                      : 'bg-white border-[#D2C9E8] border-b-[#B9ACD9] hover:bg-[#EAE4F5]'
                  }`}
                >
                  <DieFace
                    value={val}
                    className="w-[42px] h-[42px] sm:w-[46px] sm:h-[46px]"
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

        {/* Primary & Secondary Actions */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={!canConfirmSuccess}
            aria-label={
              selectedDie !== null
                ? `Wypadła ${DIE_WORD_NOMINATIVE[selectedDie]}`
                : 'Wybierz liczbę'
            }
            onClick={() => {
              if (selectedDie === null) return;
              stopModalAudio();
              setModalMusicMode('none');
              onSuccess(selectedDie);
            }}
            className={`w-full h-[54px] rounded-2xl token-btn bg-[#6B5AA6] hover:bg-[#604F9A] border-[#54448D] border-b-[#4F4085] text-white font-display font-extrabold text-[19px] flex items-center gap-2 px-4 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              selectedDie !== null ? 'justify-between' : 'justify-center'
            }`}
          >
            <span className="whitespace-nowrap">
              {selectedDie !== null ? 'Wypadła!' : 'Wybierz liczbę'}
            </span>
            {selectedDie !== null && (
              <DieFace
                value={selectedDie}
                className="w-[26px] h-[26px] sm:w-[28px] sm:h-[28px] shrink-0"
                bgColor="#FFFFFF"
                borderColor="#3D3169"
                pipColor="#453870"
                edgeColor="#D2C9E8"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              stopModalAudio();
              setModalMusicMode('none');
              onFail();
            }}
            className="w-full h-[44px] rounded-2xl border-2 border-[#DCD6E6] border-b-[3px] border-b-[#C5BDD4] bg-[#FAF8FC] hover:bg-[#F2EEF9] text-[#5B4D80] text-[15px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer active:translate-y-[1px] active:border-b-2 transition-colors"
          >
            <X className="w-4 h-4" />
            <span>Nie wypadła</span>
          </button>
        </div>
      </div>
    </div>
  );
}
