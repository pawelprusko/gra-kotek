import { useEffect, useRef, useState } from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import { MEAL_BY_ID, MealIcon } from '../game/catMeals';
import {
  ACCENT_PALETTES,
  type EquippedGadgets,
  type MealId,
  type Player,
  type TournamentLength,
} from '../game/types';
import { playClick, playMealEatSound } from '../game/audioEngine';
import {
  pickFeedingIntroClipId,
  pickFeedingReactionClip,
  playVoiceClip,
  playVoiceClipWithCompletion,
  stopLongSpeech,
} from '../audio/mascotVoiceEngine';

interface FeedingScreenProps {
  players: Player[];
  feedingPlayerIndex: number;
  mealPairIds: [MealId, MealId];
  equippedGadgetsByPlayer: Record<string, EquippedGadgets>;
  tournamentCurrentMatch: number;
  tournamentTotalMatches: TournamentLength;
  isSoundMuted: boolean;
  voiceEnabled?: boolean;
  isRevealed?: boolean;
  onToggleSound: () => void;
  onAdvancePlayer: () => void;
  onSkipAll: () => void;
}

type FeedingStage = 'picking' | 'flying' | 'reacting';

interface FlightGeom {
  mealId: MealId;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  key: number;
}

const CRUMB_OFFSETS: ReadonlyArray<{ x: string; y: string; color: string; r: number }> = [
  { x: '-30px', y: '-18px', color: '#F5C74F', r: 4.5 },
  { x: '30px', y: '-22px', color: '#FFE89C', r: 4 },
  { x: '-22px', y: '18px', color: '#F4A6B8', r: 3.5 },
  { x: '26px', y: '16px', color: '#B7A3E3', r: 3.5 },
];

export function FeedingScreen({
  players,
  feedingPlayerIndex,
  mealPairIds,
  equippedGadgetsByPlayer,
  tournamentCurrentMatch,
  tournamentTotalMatches,
  isSoundMuted,
  voiceEnabled = true,
  isRevealed = true,
  onToggleSound,
  onAdvancePlayer,
  onSkipAll,
}: FeedingScreenProps) {
  const player = players[feedingPlayerIndex] ?? players[0];
  const palette = ACCENT_PALETTES[player.color];
  const isFirstCat = feedingPlayerIndex === 0;
  const isLastCat = feedingPlayerIndex >= players.length - 1;
  const equipped = equippedGadgetsByPlayer[player.id];

  const [stage, setStage] = useState<FeedingStage>('picking');
  const [selectedMealId, setSelectedMealId] = useState<MealId | null>(null);
  const [flight, setFlight] = useState<FlightGeom | null>(null);
  const [isMunching, setIsMunching] = useState(false);
  const [showSparkles, setShowSparkles] = useState(false);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [isSlideLocked, setIsSlideLocked] = useState(false);

  const avatarWrapRef = useRef<HTMLDivElement | null>(null);
  const tileRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const flyingElRef = useRef<HTMLDivElement | null>(null);

  const hasChosenRef = useRef(false);
  const hasAdvancedRef = useRef(false);
  const introPlayedKeyRef = useRef<string | null>(null);
  const introTimerRef = useRef<number | null>(null);
  const eatSfxTimerRef = useRef<number | null>(null);
  const munchTimerRef = useRef<number | null>(null);
  const reactTimerRef = useRef<number | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const cancelReactWaitRef = useRef<(() => void) | null>(null);
  const onAdvanceRef = useRef(onAdvancePlayer);
  onAdvanceRef.current = onAdvancePlayer;

  const clearAllTimers = () => {
    if (introTimerRef.current !== null) {
      window.clearTimeout(introTimerRef.current);
      introTimerRef.current = null;
    }
    if (eatSfxTimerRef.current !== null) {
      window.clearTimeout(eatSfxTimerRef.current);
      eatSfxTimerRef.current = null;
    }
    if (munchTimerRef.current !== null) {
      window.clearTimeout(munchTimerRef.current);
      munchTimerRef.current = null;
    }
    if (reactTimerRef.current !== null) {
      window.clearTimeout(reactTimerRef.current);
      reactTimerRef.current = null;
    }
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    cancelReactWaitRef.current?.();
    cancelReactWaitRef.current = null;
  };

  // Reset transient state & guards cleanly whenever moving to the next cat
  useEffect(() => {
    clearAllTimers();
    hasChosenRef.current = false;
    hasAdvancedRef.current = false;
    setStage('picking');
    setSelectedMealId(null);
    setFlight(null);
    setIsMunching(false);
    setShowSparkles(false);
    setBubbleText(null);
    if (feedingPlayerIndex > 0) {
      setIsSlideLocked(true);
      const lockTimer = window.setTimeout(() => {
        setIsSlideLocked(false);
      }, 220);
      return () => {
        window.clearTimeout(lockTimer);
      };
    }
    setIsSlideLocked(false);
  }, [player.id, feedingPlayerIndex, tournamentCurrentMatch]);

  // Play intro voice once per cat opening (after paw reveal completes)
  const openKey = `${tournamentCurrentMatch}-${feedingPlayerIndex}-${player.id}`;
  useEffect(() => {
    if (!isRevealed) return;
    if (introPlayedKeyRef.current === openKey) return;
    introPlayedKeyRef.current = openKey;

    introTimerRef.current = window.setTimeout(() => {
      introTimerRef.current = null;
      if (hasChosenRef.current || hasAdvancedRef.current) return;
      const clipId = pickFeedingIntroClipId(isFirstCat);
      playVoiceClip(clipId);
    }, 220);
  }, [isRevealed, openKey, isFirstCat]);

  // Cleanup timers and lingering speech on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
      stopLongSpeech();
    };
  }, []);

  // Drive curved meal flight via Web Animations API
  useEffect(() => {
    if (!flight) return;
    const el = flyingElRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const dx = flight.toX - flight.fromX;
    const dy = flight.toY - flight.fromY;

    const anim = prefersReduced
      ? el.animate(
          [
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
            { opacity: 0, transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.35)` },
          ],
          { duration: 220, easing: 'ease-out', fill: 'forwards' }
        )
      : el.animate(
          [
            {
              opacity: 1,
              transform: 'translate3d(0px, 0px, 0) scale(1) rotate(0deg)',
            },
            {
              opacity: 1,
              transform: `translate3d(${dx * 0.48}px, ${dy * 0.56 - 42}px, 0) scale(0.92) rotate(${dx >= 0 ? 18 : -18}deg)`,
              offset: 0.46,
            },
            {
              opacity: 0.92,
              transform: `translate3d(${dx * 0.88}px, ${dy * 0.92}px, 0) scale(0.48) rotate(${dx >= 0 ? -12 : 12}deg)`,
              offset: 0.84,
            },
            {
              opacity: 0,
              transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.2) rotate(0deg)`,
            },
          ],
          {
            duration: 620,
            easing: 'cubic-bezier(0.22, 0.72, 0.32, 1)',
            fill: 'forwards',
          }
        );

    return () => {
      anim.cancel();
    };
  }, [flight]);

  const finishAndAdvance = () => {
    if (hasAdvancedRef.current) return;
    hasAdvancedRef.current = true;
    clearAllTimers();
    stopLongSpeech();
    onAdvanceRef.current();
  };

  const handleSkip = () => {
    if (hasAdvancedRef.current) return;
    hasAdvancedRef.current = true;
    clearAllTimers();
    stopLongSpeech();
    playClick();
    onSkipAll();
  };

  const handlePickMeal = (mealId: MealId) => {
    if (isSlideLocked || hasChosenRef.current || hasAdvancedRef.current) return;
    hasChosenRef.current = true;

    // Immediately interrupt any intro voice line that is still playing
    if (introTimerRef.current !== null) {
      window.clearTimeout(introTimerRef.current);
      introTimerRef.current = null;
    }
    stopLongSpeech();

    const meal = MEAL_BY_ID[mealId];
    setSelectedMealId(mealId);
    setStage('flying');

    // Measure tile center & cat mouth center for precise arc flight
    const tileEl = tileRefs.current[mealId];
    const avatarEl = avatarWrapRef.current;
    if (tileEl && avatarEl) {
      const tileRect = tileEl.getBoundingClientRect();
      const avRect = avatarEl.getBoundingClientRect();
      setFlight({
        mealId,
        fromX: tileRect.left + tileRect.width / 2,
        fromY: tileRect.top + tileRect.height * 0.42,
        toX: avRect.left + avRect.width / 2,
        toY: avRect.top + avRect.height * 0.56,
        key: Date.now(),
      });
    }

    // Play crunch / slurp SFX as food arrives (~520ms)
    eatSfxTimerRef.current = window.setTimeout(() => {
      eatSfxTimerRef.current = null;
      playMealEatSound(meal.soundType);
    }, 520);

    // Avatar happy munch bounce & tiny sparkles on arrival (~580ms)
    munchTimerRef.current = window.setTimeout(() => {
      munchTimerRef.current = null;
      setIsMunching(true);
      setShowSparkles(true);
      setFlight(null);
    }, 580);

    // Reaction speech bubble + Sulafat voice after eating SFX completes (~1050ms)
    reactTimerRef.current = window.setTimeout(() => {
      reactTimerRef.current = null;
      if (hasAdvancedRef.current) return;
      const reaction = pickFeedingReactionClip();
      setBubbleText(reaction.text);
      setStage('reacting');

      // Non-last cats auto-advance after voice ends (+550ms) or 1900ms muted fallback.
      // Last cat (N/N) waits for manual tap on "Zacznij rozgrywkę".
      if (isLastCat) {
        if (!isSoundMuted && voiceEnabled) {
          playVoiceClip(reaction.id);
        }
        return;
      }

      let voiceSettled = false;
      const scheduleAdvanceAfterVoice = (delayMs: number) => {
        if (voiceSettled || hasAdvancedRef.current) return;
        voiceSettled = true;
        cancelReactWaitRef.current = null;
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          autoAdvanceTimerRef.current = null;
          finishAndAdvance();
        }, delayMs);
      };

      if (isSoundMuted || !voiceEnabled) {
        scheduleAdvanceAfterVoice(1900);
        return;
      }

      cancelReactWaitRef.current = playVoiceClipWithCompletion(
        reaction.id,
        () => scheduleAdvanceAfterVoice(550),
        1900
      );
    }, 1050);
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden board-canvas paper-grain flex flex-col">
      {/* Intentionally NO AmbientLifeLayer on FeedingScreen for calm focus on cat & meal */}
      <div className="relative z-10 app-shell flex-1 min-h-0 safe-pt safe-pb flex flex-col justify-between gap-2 overflow-x-hidden">
        {/* Top bar: Progress | Sound toggle | Pomiń */}
        <header className="shrink-0 h-11 flex items-center justify-between gap-2">
          <div className="shrink-0 px-3 h-9 rounded-xl bg-white/90 border-2 border-[#D2C9E8] flex items-center justify-center">
            <span className="text-[12px] sm:text-[13px] font-extrabold text-[#453870] tabular-nums leading-none whitespace-nowrap">
              Karmienie {feedingPlayerIndex + 1}/{players.length}
            </span>
          </div>

          <div className="shrink-0 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                playClick();
                onToggleSound();
              }}
              aria-label={isSoundMuted ? 'Włącz dźwięk' : 'Wycisz dźwięk'}
              aria-pressed={isSoundMuted}
              className="w-9 h-9 rounded-xl token-btn token-secondary flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6]"
            >
              {isSoundMuted ? (
                <VolumeX className="w-4 h-4 text-[#7D7399]" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#453870]" />
              )}
            </button>

            <button
              type="button"
              onClick={handleSkip}
              className="h-9 px-3 rounded-xl border-2 border-[#DCD6E6] border-b-[3px] border-b-[#C5BDD4] bg-white/90 hover:bg-[#F2EEF9] text-[#5B4D80] text-[13px] font-extrabold flex items-center justify-center cursor-pointer active:translate-y-[1px] active:border-b-2 transition-colors whitespace-nowrap"
            >
              Pomiń
            </button>
          </div>
        </header>

        {/* Active player card (reuses Wizard slide-fade-in-fwd transition between cats) */}
        <div
          key={`feed-player-${feedingPlayerIndex}-${player.id}`}
          className={`flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-x-hidden ${
            feedingPlayerIndex > 0 ? 'animate-slide-fade-fwd' : ''
          }`}
        >
        {/* Heading & Center Dressed Cat with Reaction Speech Bubble */}
        <main className="flex-1 min-h-0 flex flex-col items-center justify-center gap-2 text-center">
          <div className="shrink-0 flex flex-col items-center gap-0.5 px-2">
            <h1
              style={{ color: palette.accent }}
              className="font-display font-extrabold text-[26px] sm:text-[30px] leading-tight truncate max-w-[calc(100vw-32px)]"
            >
              {player.name}
            </h1>
            <p className="font-display font-extrabold text-[19px] sm:text-[21px] text-[#263038] leading-snug">
              Nakarm swojego kotka przed partią!
            </p>
          </div>

          {/* Reserved speech-bubble lane above avatar so layout stays rock-steady */}
          <div className="shrink-0 h-[56px] w-full flex items-end justify-center px-3">
            {bubbleText && (
              <div
                role="status"
                aria-live="polite"
                className="relative max-w-[calc(100vw-40px)] px-4 py-2 rounded-2xl bg-white border-2 border-[#6B5AA6] border-b-[4px] border-b-[#4F4085] shadow-[0_10px_24px_-10px_rgba(69,56,112,0.34)] animate-speech-bubble-pop"
              >
                <span className="font-display font-extrabold text-[17px] sm:text-[18px] text-[#263038] leading-tight whitespace-nowrap">
                  {bubbleText}
                </span>
                {/* Speech bubble tail pointing down to cat */}
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 -bottom-[9px] -translate-x-1/2 w-3.5 h-3.5 bg-white border-r-2 border-b-2 border-[#4F4085] rotate-45 rounded-[2px]"
                />
              </div>
            )}
          </div>

          {/* Large dressed cat avatar */}
          <div className="relative shrink-0 flex items-center justify-center my-0.5">
            <div
              ref={avatarWrapRef}
              style={{
                borderColor: palette.accent,
                backgroundColor: palette.soft,
              }}
              className={`w-[172px] h-[172px] sm:w-[186px] sm:h-[186px] rounded-full border-[4px] flex items-center justify-center p-1 shadow-[0_16px_32px_-14px_rgba(69,56,112,0.28)] ${
                isMunching ? 'animate-cat-munch-bounce' : ''
              }`}
            >
              <CatAvatar
                style={player.cat}
                color={player.color}
                equipped={equipped}
                gadgetMode="full"
                className="w-full h-full"
              />
            </div>

            {/* Tiny inline SVG sparkles/crumbs popping near mouth on arrival */}
            {showSparkles && (
              <svg
                viewBox="-50 -50 100 100"
                className="pointer-events-none absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 w-[124px] h-[124px] overflow-visible"
                aria-hidden="true"
              >
                {CRUMB_OFFSETS.map((dot, idx) => (
                  <circle
                    key={idx}
                    cx="0"
                    cy="0"
                    r={dot.r}
                    fill={dot.color}
                    stroke="#2B333C"
                    strokeWidth="1.4"
                    style={
                      {
                        '--msx': dot.x,
                        '--msy': dot.y,
                      } as React.CSSProperties
                    }
                    className="animate-meal-sparkle-pop"
                  />
                ))}
              </svg>
            )}
          </div>
        </main>

        {/* Bottom meal choice tiles (2 large cards) + optional quick-continue CTA while bubble is shown */}
        <footer className="shrink-0 flex flex-col gap-2 pb-1">
          <div className="grid grid-cols-2 gap-3.5 w-full">
            {mealPairIds.map((mealId) => {
              const meal = MEAL_BY_ID[mealId];
              const isSelected = selectedMealId === mealId;
              const isDisabled = stage !== 'picking' || isSlideLocked;
              return (
                <button
                  key={mealId}
                  ref={(node) => {
                    tileRefs.current[mealId] = node;
                  }}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handlePickMeal(mealId)}
                  aria-label={`Nakarm kotka: ${meal.name}`}
                  className={`rounded-3xl border-2 border-b-[5px] px-2 py-3 flex flex-col items-center justify-center gap-1.5 min-h-[144px] sm:min-h-[156px] transition-all cursor-pointer active:translate-y-[2px] active:border-b-[3px] disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6] ${
                    isSelected
                      ? 'bg-[#FFF5CC] border-[#C98A18] border-b-[#9E6E08] opacity-90'
                      : stage !== 'picking'
                      ? 'bg-white/75 border-[#DCD6E6] border-b-[#C5BDD4] opacity-45'
                      : 'bg-white border-[#D6CEE8] border-b-[#B5A8DF] hover:bg-[#FAF7FF] shadow-[0_10px_22px_-12px_rgba(69,56,112,0.24)]'
                  }`}
                >
                  <MealIcon
                    mealId={mealId}
                    className={`w-[90px] h-[90px] sm:w-[100px] sm:h-[100px] shrink-0 transition-opacity ${
                      isSelected && stage !== 'picking' ? 'opacity-25' : 'opacity-100'
                    }`}
                  />
                  <span className="text-[15px] sm:text-[16px] font-semibold text-[#263038] leading-tight text-center">
                    {meal.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Last cat (N/N) shows prominent manual start button after reaction bubble */}
          <div className="min-h-[54px] flex items-center justify-center">
            {stage === 'reacting' && isLastCat && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  finishAndAdvance();
                }}
                className="h-[52px] w-full max-w-[300px] px-6 rounded-2xl token-btn token-primary font-display font-extrabold text-[18px] flex items-center justify-center gap-2 cursor-pointer animate-speech-bubble-pop"
              >
                <Play className="w-4 h-4 fill-current shrink-0" />
                <span className="whitespace-nowrap">Zacznij rozgrywkę</span>
              </button>
            )}
          </div>
        </footer>
        </div>
      </div>

      {/* Floating cloned meal SVG flying along an arc to the cat's mouth */}
      {flight && (
        <div
          key={flight.key}
          ref={flyingElRef}
          style={{
            left: flight.fromX - 48,
            top: flight.fromY - 48,
          }}
          className="fixed z-50 pointer-events-none w-24 h-24 will-change-transform"
          aria-hidden="true"
        >
          <MealIcon mealId={flight.mealId} className="w-24 h-24 drop-shadow-md" />
        </div>
      )}
    </div>
  );
}
