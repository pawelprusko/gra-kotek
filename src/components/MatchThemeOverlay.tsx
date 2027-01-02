import { useEffect, useRef } from 'react';
import { Play } from 'lucide-react';
import { MATCH_THEME_BY_ID, MatchThemeEmblem } from '../game/matchThemes';
import type { MatchThemeId } from '../game/types';
import { playClick, playMatchThemeIntro } from '../game/audioEngine';
import { playVoiceClip, stopLongSpeech } from '../audio/mascotVoiceEngine';

export const MATCH_THEME_GHOST_TAP_GUARD_MS = 350;

interface MatchThemeOverlayProps {
  themeId: MatchThemeId;
  tournamentCurrentMatch: number;
  isMatchPoint?: boolean;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  musicEnabled: boolean;
  onDone: () => void;
}

export function MatchThemeOverlay({
  themeId,
  tournamentCurrentMatch,
  isMatchPoint = false,
  voiceEnabled,
  sfxEnabled,
  musicEnabled,
  onDone,
}: MatchThemeOverlayProps) {
  void sfxEnabled;
  void musicEnabled;
  const theme = MATCH_THEME_BY_ID[themeId];
  const closedRef = useRef(false);
  const mountedAtRef = useRef<number>(Date.now());
  const sfxTimerRef = useRef<number | null>(null);
  const voiceTimerRef = useRef<number | null>(null);
  const sfxStartedRef = useRef(false);
  const voiceStartedRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const cleanupTimers = () => {
    if (sfxTimerRef.current !== null) {
      window.clearTimeout(sfxTimerRef.current);
      sfxTimerRef.current = null;
    }
    if (voiceTimerRef.current !== null) {
      window.clearTimeout(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
  };

  // Manual-only dismissal triggered exclusively by clicking the "Gramy!" button.
  const handleConfirm = () => {
    if (closedRef.current) return;
    // Ignore stray ghost taps carried over from FeedingScreen buttons ("Zacznij rozgrywkę" / "Pomiń")
    if (Date.now() - mountedAtRef.current < MATCH_THEME_GHOST_TAP_GUARD_MS) return;
    closedRef.current = true;
    cleanupTimers();
    stopLongSpeech();
    playClick();
    onDoneRef.current();
  };

  useEffect(() => {
    // Reset timer refs cleanly on unmount while guarding playback against React StrictMode double-mount.
    // Audio end, mute state, or playback/autoplay errors NEVER close this overlay.
    if (!sfxStartedRef.current && !closedRef.current) {
      sfxTimerRef.current = window.setTimeout(() => {
        sfxTimerRef.current = null;
        if (closedRef.current || sfxStartedRef.current) return;
        sfxStartedRef.current = true;
        playMatchThemeIntro();
      }, 40);
    }

    if (voiceEnabled && !voiceStartedRef.current && !closedRef.current) {
      voiceTimerRef.current = window.setTimeout(() => {
        voiceTimerRef.current = null;
        if (closedRef.current || voiceStartedRef.current) return;
        voiceStartedRef.current = true;
        try {
          playVoiceClip(theme.voiceClipId);
        } catch {
          // Keep overlay open even if voice playback fails or autoplay is blocked
        }
      }, 220);
    }

    return () => {
      cleanupTimers();
      stopLongSpeech();
    };
  }, [theme.voiceClipId, voiceEnabled]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Klimat partii: ${theme.title}`}
      className="fixed inset-0 z-[72] bg-[#1E1A2B]/55 backdrop-blur-[3px] flex items-center justify-center p-4 animate-sr-backdrop-in"
    >
      <div
        style={{
          backgroundImage: theme.overlayGradient,
          borderColor: theme.accent,
          borderBottomColor: theme.accentEdge,
        }}
        className="w-full max-w-[328px] rounded-[28px] border-[3px] border-b-[6px] px-5 py-6 flex flex-col items-center text-center gap-3 shadow-[0_22px_48px_-14px_rgba(24,20,38,0.42)] animate-mt-overlay-in"
      >
        <div className="flex flex-col items-center gap-1.5">
          <span
            style={{
              backgroundColor: theme.badgeBg,
              borderColor: theme.badgeBorder,
              color: theme.badgeText,
            }}
            className="px-3 py-1 rounded-full border text-[12px] font-extrabold uppercase tracking-wider leading-none tabular-nums"
          >
            Partia {tournamentCurrentMatch}
          </span>
          {isMatchPoint && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#FFF4C9] border border-[#D99B26] text-[#6E4500] text-[11px] font-extrabold leading-none">
              Partia o puchar!
            </span>
          )}
        </div>

        <div className="relative flex items-center justify-center my-0.5">
          <MatchThemeEmblem
            themeId={theme.id}
            className="w-[104px] h-[104px] sm:w-[112px] sm:h-[112px] drop-shadow-[0_10px_18px_rgba(43,51,60,0.16)]"
          />
        </div>

        <div className="flex flex-col items-center gap-1">
          <h2
            style={{ color: theme.accentEdge }}
            className="font-display font-extrabold text-[27px] sm:text-[29px] leading-tight"
          >
            {theme.title}
          </h2>
          <p className="text-[15px] font-bold text-[#3D4A54] leading-snug">
            Runda 1 — zaczynamy!
          </p>
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          style={{
            backgroundColor: theme.accent,
            borderColor: theme.accentEdge,
          }}
          className="mt-1 h-12 px-7 rounded-2xl border-2 border-b-[4px] text-white font-display font-extrabold text-[18px] flex items-center justify-center gap-2 shadow-sm cursor-pointer active:translate-y-[2px] active:border-b-2 transition-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#6B5AA6]/45"
        >
          <Play className="w-4 h-4 fill-current" aria-hidden="true" />
          <span>Gramy!</span>
        </button>
      </div>
    </div>
  );
}
