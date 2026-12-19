import { HelpCircle, Music, Volume2, VolumeX } from 'lucide-react';
import { playClick } from '../game/audioEngine';

interface TopAudioControlsProps {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onOpenRules: () => void;
  compact?: boolean;
}

export function TopAudioControls({
  musicEnabled,
  sfxEnabled,
  onToggleMusic,
  onToggleSfx,
  onOpenRules,
  compact = false,
}: TopAudioControlsProps) {
  const btnSize = compact ? 'w-9 h-9 sm:w-10 sm:h-10' : 'w-10 h-10 sm:w-11 sm:h-11';
  const iconSize = compact ? 'w-4 h-4' : 'w-4 h-4 sm:w-5 sm:h-5';

  return (
    <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => {
          playClick();
          onOpenRules();
        }}
        aria-label="Instrukcja gry"
        className={`${btnSize} rounded-xl bg-white/85 border border-[#EFE0E5] flex items-center justify-center text-[#6B5761] hover:bg-white active:scale-90 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97]`}
      >
        <HelpCircle className={iconSize} />
      </button>

      <button
        type="button"
        onClick={onToggleMusic}
        aria-label={musicEnabled ? 'Wyłącz muzykę' : 'Włącz muzykę'}
        aria-pressed={musicEnabled}
        className={`${btnSize} rounded-xl border flex items-center justify-center active:scale-90 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97] ${
          musicEnabled
            ? 'bg-[#FDF2F7] border-[#F5B5D2] text-[#C94682]'
            : 'bg-white/85 border-[#EFE0E5] text-[#9A8790] hover:bg-white'
        }`}
      >
        <Music className={iconSize} />
      </button>

      <button
        type="button"
        onClick={onToggleSfx}
        aria-label={sfxEnabled ? 'Wyłącz dźwięki' : 'Włącz dźwięki'}
        aria-pressed={sfxEnabled}
        className={`${btnSize} rounded-xl border flex items-center justify-center active:scale-90 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97] ${
          sfxEnabled
            ? 'bg-white/85 border-[#EFE0E5] text-[#6B5761] hover:bg-white'
            : 'bg-white/85 border-[#EFE0E5] text-[#A8969F] hover:bg-white'
        }`}
      >
        {sfxEnabled ? <Volume2 className={iconSize} /> : <VolumeX className={iconSize} />}
      </button>
    </div>
  );
}
