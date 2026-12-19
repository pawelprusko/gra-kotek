import { Music, Volume2, VolumeX } from 'lucide-react';

interface AudioToggleRowProps {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
}

/** Discreet bottom toggle row for Music & SFX placed inside Pause and Rules modals */
export function AudioToggleRow({
  musicEnabled,
  sfxEnabled,
  onToggleMusic,
  onToggleSfx,
}: AudioToggleRowProps) {
  return (
    <div className="pt-2.5 border-t border-[#EAE5F2] grid grid-cols-2 gap-2">
      <button
        type="button"
        onClick={onToggleMusic}
        aria-pressed={musicEnabled}
        className={`h-10 px-2.5 rounded-xl border-2 text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
          musicEnabled
            ? 'bg-[#F2EEF9] border-[#B5A8DF] text-[#453870]'
            : 'bg-[#F7F5F2] border-[#DED9D0] text-[#6E7780]'
        }`}
      >
        <Music className="w-4 h-4 shrink-0" />
        <span>Muzyka: {musicEnabled ? 'wł.' : 'wył.'}</span>
      </button>

      <button
        type="button"
        onClick={onToggleSfx}
        aria-pressed={sfxEnabled}
        className={`h-10 px-2.5 rounded-xl border-2 text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
          sfxEnabled
            ? 'bg-[#F2EEF9] border-[#B5A8DF] text-[#453870]'
            : 'bg-[#F7F5F2] border-[#DED9D0] text-[#6E7780]'
        }`}
      >
        {sfxEnabled ? (
          <Volume2 className="w-4 h-4 shrink-0" />
        ) : (
          <VolumeX className="w-4 h-4 shrink-0" />
        )}
        <span>Dźwięki: {sfxEnabled ? 'wł.' : 'wył.'}</span>
      </button>
    </div>
  );
}
