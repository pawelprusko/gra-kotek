import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Flag,
  Home,
  PawPrint,
  Play,
  Sparkles,
} from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import { AudioToggleRow } from './AudioToggleRow';
import { VoiceReplayButton } from './VoiceReplayButton';
import { DieFace } from './DieFace';
import {
  ACCENT_PALETTES,
  COMBO_META,
  JACKPOT_BONUS,
  type ChallengeCard,
  type ComboType,
  type Player,
  type SurpriseStory,
} from '../game/types';
import { playClick, playPawTick } from '../game/audioEngine';
import { playVoiceClip, stopLongSpeech } from '../audio/mascotVoiceEngine';
import { getBonusClipId, getTaskClipId } from '../data/voiceManifest';

/* 1. 2 PARY Reroll Modal */
interface TwoPairsModalProps {
  player: Player;
  isGoldenRoll?: boolean;
  onResolve: (resultCombo: Exclude<ComboType, 'none'>) => void;
  onCancel: () => void;
}

export function TwoPairsModal({
  player,
  isGoldenRoll = false,
  onResolve,
  onCancel,
}: TwoPairsModalProps) {
  const [attemptsDone, setAttemptsDone] = useState<number>(0);
  const [popPaw, setPopPaw] = useState<number>(0);
  const pal = ACCENT_PALETTES[player.color];
  const playedRef = useRef(false);

  useEffect(() => {
    if (playedRef.current) return;
    playedRef.current = true;
    playVoiceClip('two_pairs');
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#263038]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="two-pairs-title"
    >
      <div className="relative w-full max-w-[396px] bg-white rounded-3xl border-2 border-[#E6BD5A] border-b-[5px] border-b-[#C99B2E] p-4 shadow-[0_20px_44px_-14px_rgba(110,69,0,0.3)] flex flex-col gap-3 animate-modal-spring">
        <VoiceReplayButton
          clipId="two_pairs"
          variant="gold"
          size="sm"
          label="Odsłuchaj zasady 2 par jeszcze raz"
          className="absolute top-3 right-3 z-10"
        />
        <div className="text-center">
          <p className="text-sm font-extrabold text-[#6E4500] flex items-center justify-center gap-1 mb-0.5">
            <Sparkles className="w-4 h-4 text-[#C98A18]" />
            <span>Szansa na więcej</span>
          </p>
          <h2
            id="two-pairs-title"
            className="font-display font-extrabold text-3xl text-[#263038] leading-none"
          >
            2 PARY
          </h2>
          {isGoldenRoll && (
            <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF3C9] border border-[#E6BD5A] text-[13px] font-extrabold text-[#6E4500] leading-tight">
              <Sparkles className="w-3.5 h-3.5 text-[#C98A18]" />
              <span>Złoty Rzut ×2</span>
            </div>
          )}
          <p className="text-[18px] font-bold text-[#263038] leading-[1.35] mt-2">
            Zostaw jedną parę. Drugą rzucaj 4 razy.
          </p>
        </div>

        {/* 4 Clickable Paw Attempt Counters */}
        <div className="bg-[#FFF8E6] border-2 border-[#E6BD5A] rounded-2xl p-3 flex flex-col items-center gap-2">
          <p className="text-base font-extrabold text-[#6E4500] tabular-nums">
            Rzuty: {attemptsDone} z 4
          </p>
          <div className="grid grid-cols-4 gap-2 w-full max-w-[280px]">
            {[1, 2, 3, 4].map((num) => {
              const checked = num <= attemptsDone;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleTogglePaw(num)}
                  aria-label={`Rzut ${num}`}
                  aria-pressed={checked}
                  className={`relative aspect-square rounded-2xl border-2 border-b-[4px] flex flex-col items-center justify-center gap-0.5 transition-all active:translate-y-[2px] active:border-b-2 cursor-pointer ${
                    checked
                      ? 'bg-[#FFE082] border-[#C98A18] border-b-[#9E6E08] text-[#5C3D04]'
                      : 'bg-white border-[#E6BD5A] border-b-[#CFA63F] text-[#A88B44]'
                  } ${checked && popPaw === num ? 'animate-score-bump' : ''}`}
                >
                  <PawPrint className="w-6 h-6" />
                  <span className="text-sm font-extrabold tabular-nums leading-none">
                    {num}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Outcome buttons — consistent player accent styling + identical 5-pip dice visual */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            aria-label="Została Para, 2 takie same kostki"
            onClick={() => {
              stopLongSpeech();
              onResolve('pair');
            }}
            style={{
              backgroundColor: pal.soft,
              borderColor: pal.border,
              borderBottomColor: pal.edge,
              color: pal.text,
            }}
            className="w-full h-13 rounded-2xl token-btn font-display font-extrabold text-[17px] sm:text-lg flex items-center justify-between gap-2 px-3.5 cursor-pointer"
          >
            <span className="flex items-center gap-1.5 min-w-0">
              <span className="whitespace-nowrap">Została Para</span>
              {isGoldenRoll && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#FFF3C9] border border-[#E6BD5A] text-[12px] font-extrabold text-[#6E4500] leading-none tabular-nums">
                  +{COMBO_META.pair.points * 2}
                </span>
              )}
            </span>
            <span className="inline-flex items-center gap-[3px] shrink-0" aria-hidden="true">
              {Array.from({ length: 2 }).map((_, i) => (
                <DieFace key={i} value={5} className="w-[22px] h-[22px] sm:w-6 sm:h-6 shrink-0" />
              ))}
            </span>
          </button>

          <button
            type="button"
            aria-label="Weszła Trójka, 3 takie same kostki"
            onClick={() => {
              stopLongSpeech();
              onResolve('triple');
            }}
            style={{
              backgroundColor: pal.soft,
              borderColor: pal.border,
              borderBottomColor: pal.edge,
              color: pal.text,
            }}
            className="w-full h-13 rounded-2xl token-btn font-display font-extrabold text-[17px] sm:text-lg flex items-center justify-between gap-2 px-3.5 cursor-pointer"
          >
            <span className="flex items-center gap-1.5 min-w-0">
              <span className="whitespace-nowrap">Weszła Trójka</span>
              {isGoldenRoll && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#FFF3C9] border border-[#E6BD5A] text-[12px] font-extrabold text-[#6E4500] leading-none tabular-nums">
                  +{COMBO_META.triple.points * 2}
                </span>
              )}
            </span>
            <span className="inline-flex items-center gap-[3px] shrink-0" aria-hidden="true">
              {Array.from({ length: 3 }).map((_, i) => (
                <DieFace key={i} value={5} className="w-[22px] h-[22px] sm:w-6 sm:h-6 shrink-0" />
              ))}
            </span>
          </button>

          <button
            type="button"
            aria-label="Weszła Czwórka, 4 takie same kostki"
            onClick={() => {
              stopLongSpeech();
              onResolve('quad');
            }}
            style={{
              backgroundColor: pal.softStrong,
              borderColor: pal.accent,
              borderBottomColor: pal.edge,
              color: pal.text,
            }}
            className="w-full h-13 rounded-2xl token-btn font-display font-extrabold text-[17px] sm:text-lg flex items-center justify-between gap-2 px-3.5 cursor-pointer"
          >
            <span className="flex items-center gap-1.5 min-w-0">
              <span className="whitespace-nowrap">Weszła Czwórka</span>
              {isGoldenRoll && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#FFF3C9] border border-[#E6BD5A] text-[12px] font-extrabold text-[#6E4500] leading-none tabular-nums">
                  +{(COMBO_META.quad.points + JACKPOT_BONUS) * 2}
                </span>
              )}
            </span>
            <span className="inline-flex items-center gap-[3px] shrink-0" aria-hidden="true">
              {Array.from({ length: 4 }).map((_, i) => (
                <DieFace key={i} value={5} className="w-[22px] h-[22px] sm:w-6 sm:h-6 shrink-0" />
              ))}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            stopLongSpeech();
            playClick();
            onCancel();
          }}
          className="w-full h-11 rounded-2xl token-btn token-secondary text-base font-extrabold flex items-center justify-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Wróć</span>
        </button>
      </div>
    </div>
  );
}

/* 2. Calm Physical Task Overlay (0 pkt ONLY, warm orange/terracotta, player's cat avatar) */
interface ChallengeOverlayProps {
  player: Player;
  challenge: ChallengeCard;
  onComplete: () => void;
  onSkip: () => void;
}

export function ChallengeOverlay({
  player,
  challenge,
  onComplete,
  onSkip,
}: ChallengeOverlayProps) {
  const clipId = getTaskClipId(challenge.id);
  const lastPlayedRef = useRef<string | null>(null);

  useEffect(() => {
    if (lastPlayedRef.current === clipId) return;
    lastPlayedRef.current = clipId;
    playVoiceClip(clipId);
  }, [clipId]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#263038]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-[360px] bg-[#FFF3EB] rounded-3xl border-2 border-[#F0C4A6] border-b-[5px] border-b-[#D49770] p-5 shadow-[0_20px_44px_-14px_rgba(142,68,23,0.28)] flex flex-col items-center text-center gap-3.5 animate-card-flip-in">
        <VoiceReplayButton
          clipId={clipId}
          variant="warm"
          size="sm"
          label="Odsłuchaj zadanie jeszcze raz"
          className="absolute top-3 right-3 z-10"
        />

        <div className="flex flex-col items-center gap-2">
          <div className="rounded-full p-1 bg-white border-2 border-[#F0C4A6] shadow-xs">
            <CatAvatar
              style={player.cat}
              color={player.color}
              className="w-16 h-16"
            />
          </div>

          <p className="text-sm font-extrabold text-[#8E4417] tracking-wide uppercase">
            Zadanie · {player.name}
          </p>

          <h2 className="font-display font-bold text-[22px] text-[#263038] leading-[1.35]">
            {challenge.text}
          </h2>
        </div>

        <div className="w-full flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              stopLongSpeech();
              onComplete();
            }}
            className="w-full h-13 rounded-2xl token-btn token-task font-display font-extrabold text-lg cursor-pointer shadow-xs"
          >
            Zrobione
          </button>

          <button
            type="button"
            onClick={() => {
              stopLongSpeech();
              onSkip();
            }}
            className="w-full h-11 rounded-2xl border-2 border-[#F0C4A6] border-b-[3px] border-b-[#D4A484] bg-white hover:bg-[#FFF9F5] text-[#8E4417] text-base font-bold cursor-pointer active:translate-y-[1px]"
          >
            Pomiń
          </button>
        </div>
      </div>
    </div>
  );
}

/* 3. "Koci bonus" Modal (sage-meadow green ONLY) */
interface SurpriseModalProps {
  player: Player;
  story: SurpriseStory;
  resolvedBadge: string;
  onAccept: () => void;
}

export function SurpriseModal({
  player,
  story,
  resolvedBadge,
  onAccept,
}: SurpriseModalProps) {
  const clipId = getBonusClipId(story.id);
  const lastPlayedRef = useRef<string | null>(null);

  useEffect(() => {
    if (lastPlayedRef.current === clipId) return;
    lastPlayedRef.current = clipId;
    playVoiceClip(clipId);
  }, [clipId]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#263038]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-[360px] rounded-3xl border-2 border-[#A9D8C1] border-b-[5px] border-b-[#77B899] bg-[#EDF7F2] p-5 shadow-[0_24px_48px_-14px_rgba(30,90,64,0.3)] flex flex-col items-center text-center gap-3 animate-surprise-pop">
        <VoiceReplayButton
          clipId={clipId}
          variant="sage"
          size="sm"
          label="Odsłuchaj Koci bonus jeszcze raz"
          className="absolute top-3 right-3 z-10"
        />

        <div className="relative rounded-full p-1 bg-white border-2 border-[#A9D8C1] shadow-xs">
          <CatAvatar
            style={player.cat}
            color={player.color}
            className="w-18 h-18 animate-gentle-bob"
          />
          <Sparkles className="w-6 h-6 text-[#2E8B63] absolute -top-1 -right-1" />
        </div>

        <div>
          <p className="text-sm font-extrabold text-[#1E5A40] tracking-wide uppercase">
            Koci bonus
          </p>
          <p className="font-display font-bold text-[21px] text-[#263038] leading-[1.35] mt-1">
            {story.text}
          </p>
        </div>

        <div className="px-4 py-1.5 rounded-2xl border-2 border-[#A9D8C1] bg-white text-[#1E5A40] font-display font-extrabold text-2xl tabular-nums">
          {resolvedBadge}
        </div>

        <button
          type="button"
          onClick={() => {
            stopLongSpeech();
            onAccept();
          }}
          className="w-full h-13 rounded-2xl token-btn token-bonus font-display font-extrabold text-lg cursor-pointer shadow-xs"
        >
          Super! Dalej
        </button>
      </div>
    </div>
  );
}

/* 4. Pause Modal (Resume / Home / Finish with confirm + discreet audio toggles) */
interface PauseModalProps {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onToggleVoice: () => void;
  onResume: () => void;
  onGoHome: () => void;
  onConfirmFinish: () => void;
}

export function PauseModal({
  musicEnabled,
  sfxEnabled,
  voiceEnabled,
  onToggleMusic,
  onToggleSfx,
  onToggleVoice,
  onResume,
  onGoHome,
  onConfirmFinish,
}: PauseModalProps) {
  const [confirmingFinish, setConfirmingFinish] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#263038]/40 backdrop-blur-[2px]"
      onClick={onResume}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[340px] bg-white rounded-3xl border-2 border-[#D2C9E8] border-b-[5px] border-b-[#B5A8DF] p-5 shadow-xl flex flex-col gap-3 animate-modal-spring"
      >
        {confirmingFinish ? (
          <>
            <div className="text-center">
              <h2
                id="pause-title"
                className="font-display font-extrabold text-2xl text-[#263038] leading-tight"
              >
                Na pewno zakończyć?
              </h2>
              <p className="text-base font-semibold text-[#52606A] leading-[1.35] mt-1">
                Zobaczysz wyniki wszystkich graczy.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onConfirmFinish}
                className="w-full h-12 rounded-2xl token-btn token-primary font-display font-extrabold text-lg cursor-pointer"
              >
                Tak, zakończ grę
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setConfirmingFinish(false);
                }}
                className="w-full h-11 rounded-2xl token-btn token-secondary font-bold text-base cursor-pointer"
              >
                Wróć do pauzy
              </button>
            </div>
          </>
        ) : (
          <>
            <h2
              id="pause-title"
              className="font-display font-extrabold text-2xl text-[#263038] text-center leading-none"
            >
              Pauza
            </h2>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onResume();
                }}
                className="w-full h-13 rounded-2xl token-btn token-primary font-display font-extrabold text-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Wróć do gry</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  onGoHome();
                }}
                className="w-full h-12 rounded-2xl token-btn token-secondary font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Ekran główny</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  setConfirmingFinish(true);
                }}
                className="w-full h-11 rounded-2xl border-2 border-[#E3DCEB] bg-[#FAF8FC] hover:bg-[#F2EEF9] text-[#5B4D80] font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <Flag className="w-4 h-4" />
                <span>Zakończ grę</span>
              </button>
            </div>

            <AudioToggleRow
              musicEnabled={musicEnabled}
              sfxEnabled={sfxEnabled}
              voiceEnabled={voiceEnabled}
              onToggleMusic={onToggleMusic}
              onToggleSfx={onToggleSfx}
              onToggleVoice={onToggleVoice}
            />
          </>
        )}
      </div>
    </div>
  );
}
