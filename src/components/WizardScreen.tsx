import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  HelpCircle,
  Lock,
  Play,
  RefreshCw,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import {
  ACCENT_ORDER,
  ACCENT_PALETTES,
  CAT_STYLES,
  formatCupsPl,
  formatPlayersPl,
  GAME_MODES,
  MAX_NAME_LENGTH,
  TARGET_SCORE,
  type AccentColorId,
  type CatStyleId,
  type GameModeId,
  type PlayerProfile,
  type SavedSquad,
} from '../game/types';
import { TrophyIcon } from '../game/avatarGadgets';
import { playCatSelect, playClick } from '../game/audioEngine';
import {
  playRandomWizardNext,
  playWizardStep,
  stopLongSpeech,
} from '../audio/mascotVoiceEngine';

export const NAME_POOL: readonly string[] = [
  'Gules',
  'Mruczek',
  'Karmel',
  'Łapka',
  'Kropka',
  'Psotek',
  'Figa',
  'Bazyl',
  'Tofik',
  'Iskra',
  'Pixel',
  'Kiwi',
  'Koko',
  'Rudi',
  'Leo',
  'Luna',
];

interface WizardSlot {
  id: string;
  name: string;
  color: AccentColorId | null;
  cat: CatStyleId | null;
  isConfigured: boolean;
}

function createEmptyWizardSlots(count = 8): WizardSlot[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `p-${idx + 1}`,
    name: '',
    color: null,
    cat: null,
    isConfigured: false,
  }));
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

function shuffleNames(pool: readonly string[]): string[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Picks exactly 2 unique suggestion chips for `targetIndex`, excluding ONLY:
 * 1) names of other players that are actually confirmed (`isConfigured === true`),
 * 2) chips already shown to earlier slots in this same wizard session.
 */
function computeSlotChips(
  shuffledPool: string[],
  activeSlots: WizardSlot[],
  targetIndex: number
): string[] {
  const shownEarlier = new Set<string>();

  for (let slot = 0; slot <= targetIndex; slot += 1) {
    const usedByConfiguredOthers = new Set<string>();
    activeSlots.forEach((p, idx) => {
      if (idx !== slot && p.isConfigured) {
        const norm = normalizeName(p.name);
        if (norm) usedByConfiguredOthers.add(norm);
      }
    });

    const picked: string[] = [];
    for (const candidate of shuffledPool) {
      const norm = normalizeName(candidate);
      if (!usedByConfiguredOthers.has(norm) && !shownEarlier.has(norm)) {
        picked.push(candidate);
        if (picked.length === 2) break;
      }
    }

    if (picked.length < 2) {
      for (const candidate of shuffledPool) {
        const norm = normalizeName(candidate);
        if (
          !usedByConfiguredOthers.has(norm) &&
          !picked.some((existing) => normalizeName(existing) === norm)
        ) {
          picked.push(candidate);
          if (picked.length === 2) break;
        }
      }
    }

    if (slot === targetIndex) return picked;
    picked.forEach((p) => shownEarlier.add(normalizeName(p)));
  }

  return shuffledPool.slice(0, 2);
}

/**
 * Draws the next pair of 2 suggested names from NAME_POOL without repeating until
 * the free pool is exhausted, skipping names occupied by other players (case-insensitive),
 * and ensuring the newly returned pair differs from `currentPair` whenever possible.
 */
export function pickNextNamePair(
  pool: readonly string[],
  remainingBag: string[],
  currentPair: readonly string[],
  occupiedNames: ReadonlySet<string>,
  shuffleFn: (arr: readonly string[]) => string[] = shuffleNames
): { pair: string[]; nextBag: string[] } {
  const freeAll = pool.filter((n) => !occupiedNames.has(normalizeName(n)));
  const currentNormSet = new Set(currentPair.map(normalizeName));

  // Filter current bag to valid free names (never emit occupied names)
  let bag = remainingBag.filter((n) => !occupiedNames.has(normalizeName(n)));
  const picked: string[] = [];
  const pickedNorms = new Set<string>();

  const takeFromBag = (skipCurrentPair: boolean) => {
    const keep: string[] = [];
    for (const candidate of bag) {
      const norm = normalizeName(candidate);
      if (
        picked.length < 2 &&
        !pickedNorms.has(norm) &&
        (!skipCurrentPair || !currentNormSet.has(norm))
      ) {
        picked.push(candidate);
        pickedNorms.add(norm);
      } else {
        keep.push(candidate);
      }
    }
    bag = keep;
  };

  takeFromBag(true);

  if (picked.length < Math.min(2, freeAll.length)) {
    // Free pool exhausted — reshuffle free names excluding ones already picked this turn
    const rest = shuffleFn(
      freeAll.filter((n) => !pickedNorms.has(normalizeName(n)))
    );
    // Keep names from the immediately preceding pair at the back so we never repeat the same pair back-to-back
    const nonCurrent = rest.filter((n) => !currentNormSet.has(normalizeName(n)));
    const prevCurrent = rest.filter((n) => currentNormSet.has(normalizeName(n)));
    bag = [...nonCurrent, ...prevCurrent];
    takeFromBag(true);
  }

  // Edge case: <= 3 free names remain so we must reuse one of the previous names to fill 2 chips
  if (picked.length < Math.min(2, freeAll.length)) {
    takeFromBag(false);
    if (picked.length < Math.min(2, freeAll.length)) {
      for (const candidate of shuffleFn(freeAll)) {
        const norm = normalizeName(candidate);
        if (!pickedNorms.has(norm)) {
          picked.push(candidate);
          pickedNorms.add(norm);
          if (picked.length === 2) break;
        }
      }
    }
  }

  return { pair: picked, nextBag: bag };
}

function getUsedCatsByConfiguredOthers(
  activeSlots: WizardSlot[],
  slotIndex: number
): Set<CatStyleId> {
  const used = new Set<CatStyleId>();
  activeSlots.forEach((p, idx) => {
    if (idx !== slotIndex && p.isConfigured && p.cat) {
      used.add(p.cat);
    }
  });
  return used;
}

function getUsedColorsByConfiguredOthers(
  activeSlots: WizardSlot[],
  slotIndex: number
): Set<AccentColorId> {
  const used = new Set<AccentColorId>();
  activeSlots.forEach((p, idx) => {
    if (idx !== slotIndex && p.isConfigured && p.color) {
      used.add(p.color);
    }
  });
  return used;
}

function getPlayerNameError(
  activeSlots: WizardSlot[],
  slotIndex: number
): 'empty' | 'duplicate' | null {
  const norm = normalizeName(activeSlots[slotIndex]?.name ?? '');
  if (!norm) return 'empty';
  const isDup = activeSlots.some(
    (p, idx) => idx !== slotIndex && p.isConfigured && normalizeName(p.name) === norm
  );
  return isDup ? 'duplicate' : null;
}

function getSlotConflicts(activeSlots: WizardSlot[], slotIndex: number) {
  const target = activeSlots[slotIndex];
  const nameError = getPlayerNameError(activeSlots, slotIndex);
  const catDuplicate =
    target?.cat != null
      ? activeSlots.some(
          (p, idx) => idx !== slotIndex && p.isConfigured && p.cat === target.cat
        )
      : false;
  const colorDuplicate =
    target?.color != null
      ? activeSlots.some(
          (p, idx) => idx !== slotIndex && p.isConfigured && p.color === target.color
        )
      : false;
  const catMissing = target?.cat == null;
  const colorMissing = target?.color == null;

  return {
    nameError,
    catDuplicate,
    colorDuplicate,
    catMissing,
    colorMissing,
    hasAny:
      nameError !== null ||
      catDuplicate ||
      colorDuplicate ||
      catMissing ||
      colorMissing,
  };
}

/**
 * Highlights first free avatar & color ONLY for the active slot entering Step 3 / advancing,
 * leaving all later unconfigured slots completely empty (skeleton state).
 */
function ensureActiveSlotHighlight(
  allSlots: WizardSlot[],
  count: number,
  targetIdx: number
): WizardSlot[] {
  const active = allSlots.slice(0, count);
  const target = allSlots[targetIdx];
  if (!target) return allSlots;

  const usedCats = getUsedCatsByConfiguredOthers(active, targetIdx);
  const usedColors = getUsedColorsByConfiguredOthers(active, targetIdx);

  let nextCat = target.cat;
  let nextColor = target.color;

  if (!nextCat || usedCats.has(nextCat)) {
    nextCat = CAT_STYLES.find((c) => !usedCats.has(c.id))?.id ?? CAT_STYLES[0].id;
  }
  if (!nextColor || usedColors.has(nextColor)) {
    nextColor = ACCENT_ORDER.find((c) => !usedColors.has(c)) ?? ACCENT_ORDER[0];
  }

  if (nextCat === target.cat && nextColor === target.color) return allSlots;
  return allSlots.map((p, idx) =>
    idx === targetIdx ? { ...p, cat: nextCat, color: nextColor } : p
  );
}

function finalizeProfiles(slots: WizardSlot[]): PlayerProfile[] {
  return slots.map((s, idx) => ({
    id: s.id || `p-${idx + 1}`,
    name: s.name.trim().slice(0, MAX_NAME_LENGTH),
    color: s.color ?? ACCENT_ORDER[idx % ACCENT_ORDER.length],
    cat: s.cat ?? CAT_STYLES[idx % CAT_STYLES.length].id,
  }));
}

interface WizardScreenProps {
  initialModeId: GameModeId;
  initialCount: number;
  modeSelectOnly?: boolean;
  preloadedSquad?: PlayerProfile[];
  savedSquads: SavedSquad[];
  onOpenRules: () => void;
  onCancelToHome: () => void;
  onSaveSquad: (name: string, players: PlayerProfile[]) => void;
  onDeleteSquad: (id: string) => void;
  onCompleteWizard: (modeId: GameModeId, players: PlayerProfile[]) => void;
}

export function WizardScreen({
  initialModeId,
  initialCount,
  modeSelectOnly = false,
  preloadedSquad,
  savedSquads,
  onOpenRules,
  onCancelToHome,
  onSaveSquad,
  onDeleteSquad,
  onCompleteWizard,
}: WizardScreenProps) {
  const hasPreloaded = Boolean(modeSelectOnly && preloadedSquad && preloadedSquad.length > 0);
  const [isQuickModeOnly, setIsQuickModeOnly] = useState<boolean>(hasPreloaded);
  const [step, setStep] = useState<1 | 2 | 3>(hasPreloaded ? 2 : 1);
  const [navDir, setNavDir] = useState<'fwd' | 'back'>('fwd');
  const [modeId, setModeId] = useState<GameModeId>(initialModeId);
  const [playerCount, setPlayerCount] = useState<number>(
    hasPreloaded && preloadedSquad ? Math.min(Math.max(1, preloadedSquad.length), 8) : initialCount
  );

  // Fresh new game: ALL slots start unconfigured. Preloaded last-squad mode initializes slots ready for optional edit.
  const [slots, setSlots] = useState<WizardSlot[]>(() => {
    const fresh = createEmptyWizardSlots(8);
    if (hasPreloaded && preloadedSquad) {
      const count = Math.min(Math.max(1, preloadedSquad.length), 8);
      for (let i = 0; i < count; i += 1) {
        const p = preloadedSquad[i];
        fresh[i] = {
          id: p.id || `p-${i + 1}`,
          name: p.name.slice(0, MAX_NAME_LENGTH),
          color: p.color,
          cat: p.cat,
          isConfigured: true,
        };
      }
    }
    return fresh;
  });
  const [playerIndex, setPlayerIndex] = useState<number>(0);

  // Cat bounce animation trigger
  const [catBounceKey, setCatBounceKey] = useState<number>(0);

  // Save group mini-panel
  const [showSaveSquad, setShowSaveSquad] = useState(false);
  const [squadNameDraft, setSquadNameDraft] = useState('');

  // Shuffled copy of the 16-name pool (created once per wizard session, never mutates constant)
  const [shuffledPool] = useState<string[]>(() => shuffleNames(NAME_POOL));
  // Per-slot manual suggestion overrides + exhausted bag so clicking "Inne" cycles without repeats
  const [customSuggestionsBySlot, setCustomSuggestionsBySlot] = useState<Record<number, string[]>>({});
  const suggestionBagRef = useRef<string[]>([]);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const lastVoiceTriggerKeyRef = useRef<string>('');

  useEffect(() => {
    const triggerKey = step === 3 ? `3-${playerIndex}` : `${step}`;
    if (lastVoiceTriggerKeyRef.current === triggerKey) return;
    lastVoiceTriggerKeyRef.current = triggerKey;

    if (step === 1) {
      playWizardStep('wizard_players');
    } else if (step === 2) {
      playWizardStep('wizard_length');
    } else if (step === 3 && playerIndex === 0) {
      playWizardStep('wizard_first_player');
    } else if (step === 3 && playerIndex >= 1) {
      playRandomWizardNext();
    }
  }, [step, playerIndex]);

  const activeSlots = slots.slice(0, playerCount);
  const activeSlot = slots[playerIndex];

  // Visual fallback palette for the currently edited slot card only (never reserves in slots state!)
  const displayedColor: AccentColorId = activeSlot.color ?? ACCENT_ORDER[0];
  const displayedCat: CatStyleId = activeSlot.cat ?? CAT_STYLES[0].id;
  const activePalette = ACCENT_PALETTES[displayedColor];

  // Strict uniqueness & non-empty validation against CONFIRMED others (isConfigured === true)
  const currentConflicts = getSlotConflicts(activeSlots, playerIndex);
  const currentNameError = currentConflicts.nameError;
  const usedCatsByOthers = getUsedCatsByConfiguredOthers(activeSlots, playerIndex);
  const usedColorsByOthers = getUsedColorsByConfiguredOthers(activeSlots, playerIndex);

  const allSlotsReady = activeSlots.every((s, idx) => {
    if (idx === playerIndex) return !getSlotConflicts(activeSlots, idx).hasAny;
    return s.isConfigured && !getSlotConflicts(activeSlots, idx).hasAny;
  });

  const canSaveSquad = activeSlots.every(
    (s, idx) => s.isConfigured && !getSlotConflicts(activeSlots, idx).hasAny
  );

  const canProceedCurrentStep =
    playerIndex < playerCount - 1 ? !currentConflicts.hasAny : allSlotsReady;

  const updateCurrentSlot = (patch: Partial<WizardSlot>) => {
    setSlots((prev) =>
      prev.map((p, idx) => (idx === playerIndex ? { ...p, ...patch } : p))
    );
  };

  const occupiedNamesByOthers = new Set<string>();
  activeSlots.forEach((p, idx) => {
    if (idx !== playerIndex) {
      const norm = normalizeName(p.name);
      if (norm) occupiedNamesByOthers.add(norm);
    }
  });

  const baseSuggestions = computeSlotChips(shuffledPool, activeSlots, playerIndex);
  const customSuggestions = customSuggestionsBySlot[playerIndex];
  const nameSuggestions =
    customSuggestions &&
    customSuggestions.length > 0 &&
    customSuggestions.every((n) => !occupiedNamesByOthers.has(normalizeName(n)))
      ? customSuggestions
      : baseSuggestions;

  const handleLoadSquad = (squad: SavedSquad, editImmediately: boolean) => {
    playClick();
    const count = Math.min(Math.max(1, squad.players.length), 8);
    setPlayerCount(count);
    setSlots(() => {
      const fresh = createEmptyWizardSlots(8);
      for (let i = 0; i < count; i += 1) {
        if (squad.players[i]) {
          fresh[i] = {
            id: squad.players[i].id || `p-${i + 1}`,
            name: squad.players[i].name.slice(0, MAX_NAME_LENGTH),
            color: squad.players[i].color,
            cat: squad.players[i].cat,
            isConfigured: true,
          };
        }
      }
      return fresh;
    });
    if (editImmediately) {
      setNavDir('fwd');
      setPlayerIndex(0);
      setStep(3);
    } else {
      stopLongSpeech();
      onCompleteWizard(modeId, squad.players.slice(0, count));
    }
  };

  const handleSaveCurrentSquad = () => {
    if (!canSaveSquad) return;
    const clean = squadNameDraft.trim() || `Grupa (${playerCount})`;
    onSaveSquad(clean, finalizeProfiles(slots.slice(0, playerCount)));
    setSquadNameDraft('');
    setShowSaveSquad(false);
    playCatSelect();
  };

  const handleStepBack = () => {
    playClick();
    setNavDir('back');
    if (step === 1) {
      stopLongSpeech();
      onCancelToHome();
    } else if (step === 2) {
      if (isQuickModeOnly) {
        stopLongSpeech();
        onCancelToHome();
      } else {
        setStep(1);
      }
    } else {
      if (playerIndex > 0) {
        setPlayerIndex(playerIndex - 1);
      } else {
        setStep(2);
      }
    }
  };

  const handleCatPick = (cat: CatStyleId) => {
    if (usedCatsByOthers.has(cat)) return;
    playCatSelect();
    setCatBounceKey((k) => k + 1);
    updateCurrentSlot({ cat });
  };

  const handleColorPick = (color: AccentColorId) => {
    if (usedColorsByOthers.has(color)) return;
    playClick();
    updateCurrentSlot({ color });
  };

  const handleClearName = () => {
    playClick();
    updateCurrentSlot({ name: '' });
    nameInputRef.current?.focus();
  };

  const handlePickSuggestion = (suggestion: string) => {
    playClick();
    updateCurrentSlot({ name: suggestion.slice(0, MAX_NAME_LENGTH) });
  };

  const handleShuffleSuggestions = () => {
    playClick();
    const { pair, nextBag } = pickNextNamePair(
      NAME_POOL,
      suggestionBagRef.current,
      nameSuggestions,
      occupiedNamesByOthers
    );
    suggestionBagRef.current = nextBag;
    setCustomSuggestionsBySlot((prev) => ({
      ...prev,
      [playerIndex]: pair,
    }));
  };

  const handleJumpToSlot = (targetIdx: number) => {
    if (targetIdx === playerIndex) return;
    playClick();
    setNavDir(targetIdx > playerIndex ? 'fwd' : 'back');
    // Only auto-highlight first free avatar & color for the newly active slot — never reserve later slots!
    setSlots((prev) => ensureActiveSlotHighlight(prev, playerCount, targetIdx));
    setPlayerIndex(targetIdx);
  };

  const handleFinishPlayerStep = () => {
    if (currentConflicts.hasAny) return;

    // Mark current player as confirmed with their chosen name, cat & color
    const confirmedList = slots.map((s, idx) =>
      idx === playerIndex
        ? {
            ...s,
            name: s.name.trim().slice(0, MAX_NAME_LENGTH),
            cat: displayedCat,
            color: displayedColor,
            isConfigured: true,
          }
        : s
    );

    if (playerIndex < playerCount - 1) {
      playClick();
      const nextIdx = playerIndex + 1;
      // Only auto-highlight first free option for the NEXT active player (do NOT touch further slots)
      setSlots(ensureActiveSlotHighlight(confirmedList, playerCount, nextIdx));
      setNavDir('fwd');
      setPlayerIndex(nextIdx);
    } else {
      const nextActive = confirmedList.slice(0, playerCount);
      const firstBadIdx = nextActive.findIndex(
        (s, idx) => !s.isConfigured || getSlotConflicts(nextActive, idx).hasAny
      );
      if (firstBadIdx >= 0) {
        setSlots(ensureActiveSlotHighlight(confirmedList, playerCount, firstBadIdx));
        setNavDir(firstBadIdx > playerIndex ? 'fwd' : 'back');
        setPlayerIndex(firstBadIdx);
        return;
      }
      setSlots(confirmedList);
      playClick();
      stopLongSpeech();
      onCompleteWizard(modeId, finalizeProfiles(nextActive));
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden board-canvas paper-grain flex flex-col">
      <div className="app-shell flex-1 min-h-0 safe-pt safe-pb flex flex-col gap-2 justify-between">
        {/* Clean Top bar: Wróć | Krok X z 3 | ? (no audio icons) */}
        <header className="shrink-0 h-10 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleStepBack}
            aria-label="Wróć"
            className="h-9 px-3 rounded-xl token-btn token-secondary text-sm font-extrabold flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Wróć</span>
          </button>

          <span className="text-sm font-extrabold text-[#453870] tabular-nums whitespace-nowrap">
            {isQuickModeOnly ? 'Wybór trybu' : `Krok ${step} z 3`}
          </span>

          <button
            type="button"
            onClick={() => {
              playClick();
              onOpenRules();
            }}
            aria-label="Zasady gry"
            className="w-9 h-9 rounded-xl token-btn token-secondary flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6]"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        </header>

        {/* Step progress bars (hidden in quick last-squad mode select) */}
        {!isQuickModeOnly && (
          <div className="shrink-0 grid grid-cols-3 gap-1.5" aria-hidden="true">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-colors ${
                  s <= step ? 'bg-[#6B5AA6]' : 'bg-[#D9D1EB]'
                }`}
              />
            ))}
          </div>
        )}

        {/* STEP 1: Ile osób gra? */}
        {step === 1 && (
          <main
            className={`flex-1 min-h-0 flex flex-col justify-between gap-3 w-full ${
              navDir === 'fwd' ? 'animate-slide-fade-fwd' : 'animate-slide-fade-back'
            }`}
          >
            <div className="shrink-0 text-center pt-1">
              <h1 className="font-display font-extrabold text-[28px] text-[#263038] leading-tight">
                Ile osób gra?
              </h1>
            </div>

            {/* Unified 1-8 player selector */}
            <section className="shrink-0 bg-white rounded-3xl border-2 border-[#D2C9E8] border-b-[5px] border-b-[#B9ACD9] p-3.5 flex flex-col gap-2.5 shadow-[0_8px_22px_-14px_rgba(69,56,112,0.18)] w-full box-border">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-base font-extrabold text-[#263038]">Liczba graczy</span>
                <span className="text-base font-extrabold text-[#453870] tabular-nums">
                  {formatPlayersPl(playerCount)}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 w-full">
                {[1, 2, 3, 4].map((num) => {
                  const isActive = playerCount === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => {
                        playClick();
                        setPlayerCount(num);
                        if (playerIndex >= num) setPlayerIndex(0);
                      }}
                      className={`h-14 rounded-2xl token-btn font-display font-extrabold text-2xl tabular-nums cursor-pointer ${
                        isActive
                          ? 'token-primary'
                          : 'bg-[#F8F6FC] border-[#D6CEE8] border-b-[#BDB2D8] text-[#263038] hover:bg-[#EFEAF8]'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>

              <span className="text-sm font-bold text-[#52606A] px-0.5 mt-0.5">
                Więcej osób (5–8)
              </span>
              <div className="grid grid-cols-4 gap-2 w-full">
                {[5, 6, 7, 8].map((num) => {
                  const isActive = playerCount === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => {
                        playClick();
                        setPlayerCount(num);
                        if (playerIndex >= num) setPlayerIndex(0);
                      }}
                      className={`h-13 rounded-2xl token-btn font-display font-extrabold text-xl tabular-nums cursor-pointer ${
                        isActive
                          ? 'token-primary'
                          : 'bg-[#F8F6FC] border-[#D6CEE8] border-b-[#BDB2D8] text-[#263038] hover:bg-[#EFEAF8]'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>

              {playerCount >= 5 && (
                <p className="text-sm font-bold text-[#453870] bg-[#F2EEF9] border border-[#D2C9E8] rounded-xl px-3 py-2 leading-snug animate-pop-in">
                  Dużo osób! Polecamy 2 lub 3 puchary.
                </p>
              )}
            </section>

            {/* Saved groups */}
            <section className="flex-1 min-h-0 flex flex-col gap-1.5 overflow-hidden w-full">
              {savedSquads.length > 0 && (
                <div className="flex items-center justify-between px-0.5 shrink-0">
                  <span className="text-base font-extrabold text-[#263038]">Zapisane grupy</span>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setShowSaveSquad((v) => !v);
                    }}
                    className="text-sm font-extrabold text-[#453870] flex items-center gap-1 cursor-pointer hover:underline min-h-[36px] px-1"
                  >
                    <Bookmark className="w-4 h-4" />
                    <span>Zapisz</span>
                  </button>
                </div>
              )}

              {savedSquads.length === 0 && (
                <div className="flex items-center justify-end px-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setShowSaveSquad((v) => !v);
                    }}
                    className="text-sm font-extrabold text-[#453870] flex items-center gap-1 cursor-pointer hover:underline min-h-[36px] px-1"
                  >
                    <Bookmark className="w-4 h-4" />
                    <span>Zapisz grupę</span>
                  </button>
                </div>
              )}

              {showSaveSquad && (
                <div className="shrink-0 flex flex-col gap-1 bg-white p-2 rounded-2xl border-2 border-[#D2C9E8] animate-pop-in">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={22}
                      value={squadNameDraft}
                      onChange={(e) => setSquadNameDraft(e.target.value)}
                      placeholder="Np. Rodzina"
                      className="flex-1 min-w-0 h-10 px-3 rounded-xl bg-[#F8F6FC] border border-[#D2C9E8] text-base font-bold text-[#263038] focus:outline-none focus:ring-2 focus:ring-[#6B5AA6]"
                    />
                    <button
                      type="button"
                      disabled={!canSaveSquad}
                      onClick={handleSaveCurrentSquad}
                      className="h-10 px-3.5 rounded-xl token-btn token-primary text-sm font-extrabold whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      Zapisz
                    </button>
                  </div>
                  {!canSaveSquad && (
                    <p className="text-[12px] font-bold text-[#B33F2F] px-1 leading-tight">
                      Ustaw wszystkich graczy w Kroku 3 przed zapisem grupy.
                    </p>
                  )}
                </div>
              )}

              {savedSquads.length > 0 && (
                <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col gap-1.5">
                  {savedSquads.map((squad) => (
                    <div
                      key={squad.id}
                      className="rounded-2xl bg-white border-2 border-[#D2C9E8] px-2.5 py-2 flex items-center justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => handleLoadSquad(squad, false)}
                        className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="flex -space-x-2 shrink-0">
                          {squad.players.slice(0, 4).map((p) => (
                            <CatAvatar
                              key={p.id}
                              style={p.cat}
                              color={p.color}
                              className="w-8 h-8 ring-1 ring-white rounded-full"
                            />
                          ))}
                        </div>
                        <div className="min-w-0">
                          <p className="text-base font-extrabold text-[#263038] truncate leading-tight">
                            {squad.name}
                          </p>
                          <p className="text-sm font-semibold text-[#52606A] tabular-nums leading-tight">
                            {formatPlayersPl(squad.players.length)}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleLoadSquad(squad, true)}
                          className="h-9 px-2.5 rounded-xl bg-[#F2EEF9] text-[#453870] text-sm font-bold cursor-pointer"
                        >
                          Edytuj
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playClick();
                            onDeleteSquad(squad.id);
                          }}
                          aria-label={`Usuń grupę ${squad.name}`}
                          className="w-9 h-9 rounded-xl bg-[#F5F3F8] text-[#52606A] hover:text-[#B82532] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <button
              type="button"
              onClick={() => {
                playClick();
                setNavDir('fwd');
                setStep(2);
              }}
              className="shrink-0 w-full h-14 rounded-2xl token-btn token-primary font-display font-extrabold text-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Dalej: Do ilu pucharów?</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </main>
        )}

        {/* STEP 2: Ile rund? (also used as modified mode-select view for "Zagraj ostatnią grupą") */}
        {step === 2 && (
          <main
            className={`flex-1 min-h-0 flex flex-col justify-between gap-3 w-full ${
              navDir === 'fwd' ? 'animate-slide-fade-fwd' : 'animate-slide-fade-back'
            }`}
          >
            {/* Highlighted active squad summary card when arriving from "Zagraj ostatnią grupą" */}
            {isQuickModeOnly && preloadedSquad && preloadedSquad.length > 0 && (
              <section
                aria-label="Ostatnia grupa"
                className="shrink-0 rounded-3xl bg-[#F2EEF9] border-2 border-[#6B5AA6]/55 border-b-[4px] border-b-[#4F4085]/55 px-3.5 py-2.5 shadow-[0_8px_20px_-14px_rgba(69,56,112,0.3)] flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-[#6B5AA6] text-white flex items-center justify-center shrink-0">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-extrabold text-[#453870] leading-none whitespace-nowrap">
                      Ostatnia grupa
                    </span>
                    <span className="text-xs font-bold text-[#6B5AA6] tabular-nums leading-none whitespace-nowrap">
                      · {formatPlayersPl(playerCount)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setIsQuickModeOnly(false);
                      setNavDir('fwd');
                      setPlayerIndex(0);
                      setStep(3);
                    }}
                    className="text-xs font-extrabold text-[#453870] hover:text-[#263038] underline decoration-[#6B5AA6]/50 underline-offset-2 px-1.5 py-1 rounded-lg cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6]"
                  >
                    Zmień grupę
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {preloadedSquad.slice(0, playerCount).map((p) => {
                    const pal = ACCENT_PALETTES[p.color];
                    return (
                      <div
                        key={p.id}
                        style={{
                          backgroundColor: pal.soft,
                          borderColor: pal.border,
                        }}
                        className="pl-1 pr-2.5 py-0.5 rounded-full border-[1.5px] flex items-center gap-1.5 max-w-full"
                      >
                        <CatAvatar
                          style={p.cat}
                          color={p.color}
                          className="w-6 h-6 shrink-0"
                        />
                        <span
                          style={{ color: pal.text }}
                          className="text-xs font-extrabold leading-none whitespace-nowrap truncate max-w-[96px]"
                        >
                          {p.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            <div className="shrink-0 text-center pt-1">
              <h1 className="font-display font-extrabold text-[28px] text-[#263038] leading-tight">
                Do ilu pucharów gramy?
              </h1>
              <p className="text-sm font-bold text-[#453870] mt-0.5 leading-tight">
                Wyścig do {TARGET_SCORE} pkt + Misja Finałowa
              </p>
            </div>

            <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-3 content-center py-2 max-h-[360px] my-auto">
              {GAME_MODES.map((m) => {
                const isSelected = modeId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      playClick();
                      setModeId(m.id);
                    }}
                    className={`rounded-3xl token-btn p-3.5 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer h-full min-h-[140px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6] ${
                      isSelected
                        ? 'bg-[#EAE4F8] border-[#6B5AA6] border-b-[#4F4085] shadow-[0_8px_18px_-10px_rgba(107,90,166,0.45)]'
                        : 'bg-white border-[#D6CEE8] border-b-[#BDB2D8] hover:bg-[#FAF8FD]'
                    }`}
                  >
                    <div
                      className="flex items-center justify-center gap-0.5 min-h-[20px]"
                      aria-hidden="true"
                    >
                      {Array.from({ length: m.targetWins }).map((_, idx) => (
                        <TrophyIcon key={idx} className="w-4 h-4 shrink-0" />
                      ))}
                    </div>
                    <p
                      className={`font-display font-extrabold text-[24px] sm:text-[26px] leading-none whitespace-nowrap ${
                        isSelected ? 'text-[#453870]' : 'text-[#263038]'
                      }`}
                    >
                      {formatCupsPl(m.targetWins)}
                    </p>
                    <p className="text-[15px] font-extrabold text-[#3D4A54] leading-none">
                      {m.label}
                    </p>
                    <p className="text-[13px] font-bold text-[#52606A] flex items-center gap-1 tabular-nums leading-none whitespace-nowrap">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>{m.estLabel}</span>
                    </p>
                  </button>
                );
              })}
            </div>

            {isQuickModeOnly && preloadedSquad ? (
              <button
                type="button"
                onClick={() => {
                  playCatSelect();
                  stopLongSpeech();
                  onCompleteWizard(modeId, preloadedSquad.slice(0, playerCount));
                }}
                className="shrink-0 w-full h-14 rounded-2xl token-btn token-primary font-display font-extrabold text-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Zaczynamy!</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setNavDir('fwd');
                  // Highlight first free avatar & color ONLY for Gracz 1; keep 2..N strictly empty skeletons
                  setSlots((prev) => ensureActiveSlotHighlight(prev, playerCount, 0));
                  setPlayerIndex(0);
                  setStep(3);
                }}
                className="shrink-0 w-full h-14 rounded-2xl token-btn token-primary font-display font-extrabold text-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Dalej: Gracze</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </main>
        )}

        {/* STEP 3: Player X of N */}
        {step === 3 && (
          <main
            className={`flex-1 min-h-0 flex flex-col justify-between gap-1.5 w-full ${
              navDir === 'fwd' ? 'animate-slide-fade-fwd' : 'animate-slide-fade-back'
            }`}
          >
            {/* Top player tabs bar: configured players show avatar/name/color; unconfigured show neutral gray skeleton */}
            <div className="shrink-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 px-0.5 w-full">
              {slots.slice(0, playerCount).map((p, idx) => {
                const isCur = idx === playerIndex;
                const isSkeleton = !p.isConfigured && !isCur;

                if (isSkeleton) {
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleJumpToSlot(idx)}
                      style={{
                        backgroundColor: '#F5F6F8',
                        borderColor: '#D5D9E0',
                        borderBottomColor: '#C2C7D0',
                      }}
                      className="relative shrink-0 h-10 pl-1.5 pr-2.5 rounded-2xl border-2 border-b-[3px] flex items-center gap-1.5 cursor-pointer hover:bg-[#ECEEF2] transition-colors"
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          backgroundColor: '#ECEEF2',
                          borderColor: '#C9CED6',
                        }}
                        className="w-6 h-6 rounded-full border border-dashed flex items-center justify-center text-[13px] font-extrabold text-[#8A93A1] shrink-0"
                      >
                        ?
                      </span>
                      <span className="flex flex-col items-start min-w-0 leading-none">
                        <span className="text-[12px] font-bold text-[#7A8391] whitespace-nowrap">
                          Gracz {idx + 1}
                        </span>
                        <span className="text-[10px] font-semibold text-[#9AA2AE] tabular-nums mt-0.5">
                          #{idx + 1}
                        </span>
                      </span>
                    </button>
                  );
                }

                const slotColor = p.color ?? ACCENT_ORDER[0];
                const slotCat = p.cat ?? CAT_STYLES[0].id;
                const pal = ACCENT_PALETTES[slotColor];
                const hasSlotError =
                  p.isConfigured && getSlotConflicts(activeSlots, idx).hasAny;
                const shortName = p.name.trim() || `Gracz ${idx + 1}`;

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleJumpToSlot(idx)}
                    style={{
                      backgroundColor: isCur ? pal.softStrong : pal.soft,
                      borderColor: hasSlotError ? '#B82532' : isCur ? pal.accent : pal.border,
                      borderBottomColor: hasSlotError ? '#8A1923' : pal.edge,
                      boxShadow: isCur ? `0 0 0 2px ${pal.accent}38` : undefined,
                    }}
                    className={`relative shrink-0 h-10 pl-1.5 pr-2.5 rounded-2xl border-2 border-b-[3px] flex items-center gap-1.5 transition-all cursor-pointer ${
                      isCur ? 'scale-[1.03] z-10' : 'opacity-92 hover:opacity-100'
                    }`}
                  >
                    {hasSlotError && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#B82532] ring-2 ring-white"
                      />
                    )}
                    <span
                      style={{ backgroundColor: pal.swatch }}
                      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 p-[1px]"
                    >
                      <CatAvatar style={slotCat} color={slotColor} className="w-full h-full" />
                    </span>
                    <span className="flex flex-col items-start min-w-0 leading-none">
                      <span
                        style={{ color: isCur ? pal.text : '#263038' }}
                        className="text-[12px] font-extrabold whitespace-nowrap max-w-[68px] truncate"
                      >
                        {shortName}
                      </span>
                      <span
                        style={{ color: pal.text }}
                        className="text-[10px] font-bold opacity-80 tabular-nums mt-0.5"
                      >
                        #{idx + 1}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active player editor card — tuned so ALL 8 avatars AND ALL 8 color tiles (4x2) fit without clipping */}
            <section
              key={`player-editor-${playerIndex}`}
              style={{ borderColor: activePalette.border, borderBottomColor: activePalette.edge }}
              className={`flex-1 min-h-0 overflow-y-auto no-scrollbar bg-white rounded-3xl border-2 border-b-[5px] p-2 flex flex-col justify-between gap-1.5 shadow-[0_10px_24px_-14px_rgba(38,48,56,0.16)] w-full box-border ${
                navDir === 'fwd' ? 'animate-slide-fade-fwd' : 'animate-slide-fade-back'
              }`}
            >
              {/* Header: avatar + comfortable text input with clear "×" button + 2 big chips */}
              <div className="shrink-0 flex flex-col gap-1.5">
                <div className="flex items-center gap-2.5">
                  <div className="relative shrink-0">
                    <div
                      key={`cat-ring-${catBounceKey}`}
                      style={{ borderColor: activePalette.accent }}
                      className={`absolute -inset-1 rounded-full border-2 pointer-events-none ${
                        catBounceKey > 0 ? 'animate-sparkle-ring' : 'opacity-0'
                      }`}
                    />
                    <div
                      key={`cat-pop-${catBounceKey}`}
                      className={catBounceKey > 0 ? 'animate-score-bump' : ''}
                    >
                      <CatAvatar
                        style={displayedCat}
                        color={displayedColor}
                        className="w-14 h-14 sm:w-16 sm:h-16"
                      />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                    <div className="flex items-center justify-between">
                      <span
                        style={{ color: activePalette.text }}
                        className="text-sm font-extrabold tabular-nums leading-none"
                      >
                        Gracz {playerIndex + 1} z {playerCount}
                      </span>
                      {catBounceKey > 0 && (
                        <Sparkles className="w-4 h-4 text-[#E8A828]" aria-hidden="true" />
                      )}
                    </div>

                    <div className="relative flex items-center mt-0.5">
                      <input
                        ref={nameInputRef}
                        type="text"
                        maxLength={MAX_NAME_LENGTH}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="words"
                        spellCheck={false}
                        enterKeyHint="done"
                        value={activeSlot.name}
                        onChange={(e) =>
                          updateCurrentSlot({ name: e.target.value.slice(0, MAX_NAME_LENGTH) })
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.currentTarget.blur();
                          }
                        }}
                        placeholder={`Gracz ${playerIndex + 1}`}
                        aria-label={`Imię gracza ${playerIndex + 1}`}
                        aria-invalid={currentNameError !== null}
                        style={{
                          backgroundColor: currentNameError ? '#FFF3F1' : activePalette.soft,
                          borderColor: currentNameError ? '#B82532' : activePalette.border,
                        }}
                        className="w-full h-[48px] sm:h-[52px] pl-3.5 pr-11 rounded-2xl border-2 text-[19px] font-extrabold text-[#263038] placeholder:text-[#7D8B94] focus:outline-none focus:ring-2 focus:ring-[#6B5AA6] transition-colors"
                      />

                      {activeSlot.name.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearName}
                          aria-label="Wyczyść imię"
                          className="absolute right-1.5 w-9 h-9 rounded-xl bg-white/80 hover:bg-white text-[#52606A] hover:text-[#263038] flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      )}
                    </div>

                    {currentNameError === 'empty' ? (
                      <p role="alert" className="text-[12px] font-bold text-[#9E1E2A] leading-tight">
                        Wpisz imię.
                      </p>
                    ) : currentNameError === 'duplicate' ? (
                      <p role="alert" className="text-[12px] font-bold text-[#9E1E2A] leading-tight">
                        To imię już jest. Wybierz inne.
                      </p>
                    ) : (
                      <p className="text-[12px] font-semibold text-[#5E6B75] leading-tight">
                        Maks. {MAX_NAME_LENGTH} liter
                      </p>
                    )}
                  </div>
                </div>

                {/* Labeled pair of big 3D-token name suggestion chips */}
                <div className="flex flex-col gap-1 px-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[14px] font-bold text-[#453870] leading-none">
                      Gotowe imię:
                    </p>
                    <button
                      type="button"
                      onClick={handleShuffleSuggestions}
                      aria-label="Inne podpowiedzi imion"
                      className="min-h-[34px] px-2.5 rounded-xl bg-[#F8F6FC] border-2 border-[#D2C9E8] border-b-[3px] border-b-[#B5A8D4] text-[#453870] text-[13px] font-extrabold leading-none inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#EFEAF8] active:translate-y-[1px] active:border-b-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6] shrink-0"
                    >
                      <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Inne</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2" aria-label="Podpowiedzi imion">
                    {nameSuggestions.map((suggestion) => {
                      const isPicked =
                        normalizeName(activeSlot.name) === normalizeName(suggestion);
                      return (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => handlePickSuggestion(suggestion)}
                          style={
                            isPicked
                              ? {
                                  backgroundColor: activePalette.softStrong,
                                  borderColor: activePalette.accent,
                                  borderBottomColor: activePalette.edge,
                                  color: activePalette.text,
                                }
                              : undefined
                          }
                          className={`min-h-[46px] px-3 rounded-2xl token-btn text-[18px] font-extrabold leading-none whitespace-nowrap cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6] ${
                            isPicked
                              ? ''
                              : 'bg-[#F8F6FC] border-[#D2C9E8] border-b-[#B5A8D4] text-[#453870] hover:bg-[#EFEAF8]'
                          }`}
                        >
                          {suggestion}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 8 Unique Cat Avatars (4x2 grid, big label-free illustrations, ONLY confirmed others disabled) */}
              <div className="shrink-0">
                <div className="flex items-center justify-between px-0.5 mb-1">
                  <p className="text-sm font-extrabold text-[#263038] leading-none">
                    Wybierz kotka
                  </p>
                  {currentConflicts.catDuplicate && (
                    <span role="alert" className="text-[12px] font-bold text-[#9E1E2A] leading-none">
                      Ten kotek jest zajęty.
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {CAT_STYLES.map((cat) => {
                    const isPicked = activeSlot.cat === cat.id;
                    const isTaken = usedCatsByOthers.has(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        disabled={isTaken}
                        onClick={() => handleCatPick(cat.id)}
                        aria-label={isTaken ? `${cat.label} — zajęty` : cat.label}
                        aria-pressed={isPicked}
                        style={{
                          backgroundColor: isPicked && !isTaken ? activePalette.softStrong : '#F8F6FC',
                          borderColor: isTaken
                            ? '#DED9E8'
                            : isPicked
                            ? activePalette.accent
                            : '#DCD6EA',
                          borderBottomColor: isTaken
                            ? '#CFC9DB'
                            : isPicked
                            ? activePalette.edge
                            : '#C6BEDB',
                        }}
                        className={`relative aspect-square h-[clamp(62px,9.2dvh,80px)] w-full p-0.5 rounded-2xl border-2 border-b-[3px] flex items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6] ${
                          isTaken
                            ? 'opacity-[0.42] grayscale-[35%] cursor-not-allowed'
                            : 'cursor-pointer active:translate-y-[1px] active:border-b-2'
                        }`}
                      >
                        <CatAvatar
                          style={cat.id}
                          color={displayedColor}
                          className="w-full h-full max-w-[74px] max-h-[74px]"
                        />
                        {isTaken && (
                          <span
                            aria-hidden="true"
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-white/95 border border-[#B5AEBF] flex items-center justify-center text-[#52606A] shadow-xs"
                          >
                            <Lock className="w-3 h-3" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 8 Distinct High-Contrast Colors (COMPLETE 4x2 grid always visible!) */}
              <div className="shrink-0">
                <div className="flex items-center justify-between px-0.5 mb-1">
                  <p className="text-sm font-extrabold text-[#263038] leading-none">
                    Kolor
                  </p>
                  {currentConflicts.colorDuplicate && (
                    <span role="alert" className="text-[12px] font-bold text-[#9E1E2A] leading-none">
                      Ten kolor jest zajęty.
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-1.5 px-0.5">
                  {ACCENT_ORDER.map((colorId) => {
                    const pal = ACCENT_PALETTES[colorId];
                    const isPicked = activeSlot.color === colorId;
                    const isTaken = usedColorsByOthers.has(colorId);
                    return (
                      <button
                        key={colorId}
                        type="button"
                        disabled={isTaken}
                        onClick={() => handleColorPick(colorId)}
                        aria-label={isTaken ? `${pal.label} — zajęty` : pal.label}
                        aria-pressed={isPicked}
                        style={{
                          backgroundColor: isPicked && !isTaken ? pal.softStrong : pal.soft,
                          borderColor: isTaken ? '#DED9E8' : isPicked ? pal.accent : '#DCD6EA',
                          borderBottomColor: isTaken ? '#CFC9DB' : isPicked ? pal.edge : '#C6BEDB',
                        }}
                        className={`relative py-1 px-0.5 rounded-xl border-2 border-b-[3px] flex flex-col items-center justify-center gap-0.5 min-h-[46px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6] ${
                          isTaken
                            ? 'opacity-[0.42] cursor-not-allowed'
                            : 'cursor-pointer active:translate-y-[1px] active:border-b-2'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: pal.swatch, color: pal.swatchText }}
                          className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                        >
                          {isTaken ? (
                            <Lock className="w-3 h-3 stroke-[2.6]" />
                          ) : (
                            isPicked && <Check className="w-3.5 h-3.5 stroke-[3]" />
                          )}
                        </span>
                        <span
                          style={{ color: '#1E293B' }}
                          className="text-[11px] font-bold leading-none truncate max-w-full px-0.5"
                        >
                          {pal.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <button
              type="button"
              disabled={!canProceedCurrentStep}
              onClick={handleFinishPlayerStep}
              style={
                canProceedCurrentStep && playerIndex < playerCount - 1
                  ? {
                      backgroundColor: activePalette.accent,
                      borderColor: activePalette.edge,
                      borderBottomColor: activePalette.edge,
                      color: activePalette.buttonText,
                    }
                  : undefined
              }
              className={`shrink-0 w-full h-13 rounded-2xl token-btn font-display font-extrabold text-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:bg-[#DDD8E6] disabled:border-[#C6C0D2] disabled:border-b-[#B5AEBF] disabled:text-[#666173] ${
                playerIndex < playerCount - 1 ? '' : 'token-primary'
              }`}
            >
              {playerIndex < playerCount - 1 ? (
                <>
                  <span>Następny gracz ({playerIndex + 2}/{playerCount})</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current" />
                  <span>Dalej: karmienie!</span>
                </>
              )}
            </button>
          </main>
        )}
      </div>
    </div>
  );
}
