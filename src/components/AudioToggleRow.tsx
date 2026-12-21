import { MessageCircle, Music, Volume2, VolumeX } from 'lucide-react';

interface AudioToggleRowProps {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onToggleVoice: () => void;
}

/** Discreet bottom toggle row for Music, SFX, and Mascot Voice placed inside Pause and Rules modals */
export function AudioToggleRow({
  musicEnabled,
  sfxEnabled,
  voiceEnabled,
  onToggleMusic,
  onToggleSfx,
  onToggleVoice,
}: AudioToggleRowProps) {
  return (
    <div className="pt-2.5 border-t border-[#EAE5F2] flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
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

      <button
        type="button"
        onClick={onToggleVoice}
        aria-pressed={voiceEnabled}
        className={`h-10 px-3 rounded-xl border-2 text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
          voiceEnabled
            ? 'bg-[#F2EEF9] border-[#B5A8DF] text-[#453870]'
            : 'bg-[#F7F5F2] border-[#DED9D0] text-[#6E7780]'
        }`}
      >
        <MessageCircle className="w-4 h-4 shrink-0" />
        <span>Głos kotka: {voiceEnabled ? 'wł.' : 'wył.'}</span>
      </button>
    </div>
  );
}
