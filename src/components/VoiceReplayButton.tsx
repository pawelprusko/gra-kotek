import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import {
  getVoiceEnabled,
  playVoiceClip,
  subscribeVoiceState,
} from '../audio/mascotVoiceEngine';

interface VoiceReplayButtonProps {
  clipId: string;
  label?: string;
  variant?: 'light' | 'dark' | 'warm' | 'sage' | 'gold';
  size?: 'sm' | 'md';
  className?: string;
}

const VARIANT_CLASSES: Record<NonNullable<VoiceReplayButtonProps['variant']>, string> = {
  light:
    'bg-white hover:bg-[#F7F4FD] border-[#D2C9E8] border-b-[#B5A8DF] text-[#4B3C82]',
  dark:
    'bg-[#2B2245] hover:bg-[#3A2F58] border-[#9B89CE] border-b-[#6E5BA8] text-[#FAF7FF]',
  warm:
    'bg-white hover:bg-[#FFF9F4] border-[#F0C4A6] border-b-[#D49770] text-[#8E4417]',
  sage:
    'bg-white hover:bg-[#F2FBF6] border-[#A9D8C1] border-b-[#77B899] text-[#1E5A40]',
  gold:
    'bg-white hover:bg-[#FFF8E6] border-[#E6BD5A] border-b-[#C99B2E] text-[#6E4500]',
};

/** Small reusable speaker replay icon button ready for voiced popups in future batches. */
export function VoiceReplayButton({
  clipId,
  label = 'Odtwórz głos kotka',
  variant = 'light',
  size = 'sm',
  className = '',
}: VoiceReplayButtonProps) {
  const [activeClipId, setActiveClipId] = useState<string | null>(null);

  useEffect(() => {
    return subscribeVoiceState((id) => setActiveClipId(id));
  }, []);

  if (!getVoiceEnabled()) return null;

  const isSpeaking = activeClipId === clipId;
  const sizeClass = size === 'sm' ? 'w-9 h-9 rounded-xl' : 'w-10 h-10 rounded-xl';
  const iconClass = size === 'sm' ? 'w-[18px] h-[18px]' : 'w-5 h-5';

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        playVoiceClip(clipId);
      }}
      aria-label={label}
      className={`${sizeClass} border-2 border-b-[3px] flex items-center justify-center transition-transform active:translate-y-[1px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6] ${
        VARIANT_CLASSES[variant]
      } ${isSpeaking ? 'scale-105 ring-2 ring-[#6B5AA6]/35' : ''} ${className}`}
    >
      <Volume2 className={`${iconClass} ${isSpeaking ? 'animate-pulse' : ''}`} />
    </button>
  );
}
