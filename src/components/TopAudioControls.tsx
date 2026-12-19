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
  const btnSize = compact ? 'w-10 h-10 sm:w-11 sm:h-11' : 'w-11 h-11';
  const iconSize = 'w-5 h-5';

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => {
          playClick();
          onOpenRules();
        }}
        aria-label="Zasady gry"
        className={`${btnSize} rounded-xl bg-white/90 border border-[#E3E0D6] flex items-center justify-center text-[#3D4A54] hover:bg-white active:scale-90 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A8C82]`}
      >
        <HelpCircle className={iconSize} />
      </button>

      <button
        type="button"
        onClick={onToggleMusic}
        aria-label={musicEnabled ? 'Wyłącz muzykę' : 'Włącz muzykę'}
        aria-pressed={musicEnabled}
        className={`${btnSize} rounded-xl border flex items-center justify-center active:scale-90 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A8C82] ${
          musicEnabled
            ? 'bg-[#ECF6F4] border-[#8FC7C0] text-[#1B615A]'
            : 'bg-white/90 border-[#E3E0D6] text-[#7D8B94] hover:bg-white'
        }`}
      >
        <Music className={iconSize} />
      </button>

      <button
        type="button"
        onClick={onToggleSfx}
        aria-label={sfxEnabled ? 'Wyłącz dźwięki' : 'Włącz dźwięki'}
        aria-pressed={sfxEnabled}
        className={`${btnSize} rounded-xl border flex items-center justify-center active:scale-90 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A8C82] ${
          sfxEnabled
            ? 'bg-white/90 border-[#E3E0D6] text-[#3D4A54] hover:bg-white'
            : 'bg-white/90 border-[#E3E0D6] text-[#7D8B94] hover:bg-white'
        }`}
      >
        {sfxEnabled ? <Volume2 className={iconSize} /> : <VolumeX className={iconSize} />}
      </button>
    </div>
  );
}
