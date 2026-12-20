import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  HelpCircle,
  Play,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import {
  ACCENT_ORDER,
  ACCENT_PALETTES,
  CAT_STYLES,
  estimateMinutes,
  formatPlayersPl,
  formatRoundsPl,
  GAME_MODES,
  MAX_NAME_LENGTH,
  type AccentColorId,
  type CatStyleId,
  type GameModeId,
  type PlayerProfile,
  type SavedSquad,
} from '../game/types';
import { playCatSelect, playClick } from '../game/audioEngine';

const NAME_POOL: readonly string[] = [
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
 * Picks exactly 2 unique suggestion chips for `targetIndex`, excluding:
 * 1) names currently used by any other active player (normalized),
 * 2) chips already shown to earlier players in this same wizard session.
 * Falls back to names unused by others if fewer than 2 remain.
 */
function computeSlotChips(
  shuffledPool: string[],
  activeProfiles: PlayerProfile[],
  targetIndex: number
): string[] {
  const shownEarlier = new Set<string>();

  for (let slot = 0; slot <= targetIndex; slot += 1) {
    const usedByOthers = new Set<string>();
    activeProfiles.forEach((p, idx) => {
      if (idx !== slot) {
        const norm = normalizeName(p.name);
        if (norm) usedByOthers.add(norm);
      }
    });

    const picked: string[] = [];
    for (const candidate of shuffledPool) {
      const norm = normalizeName(candidate);
      if (!usedByOthers.has(norm) && !shownEarlier.has(norm)) {
        picked.push(candidate);
        if (picked.length === 2) break;
      }
    }

    if (picked.length < 2) {
      for (const candidate of shuffledPool) {
        const norm = normalizeName(candidate);
        if (
          !usedByOthers.has(norm) &&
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

function getPlayerNameError(
  activeProfiles: PlayerProfile[],
  slotIndex: number
): 'empty' | 'duplicate' | null {
  const norm = normalizeName(activeProfiles[slotIndex]?.name ?? '');
  if (!norm) return 'empty';
  const isDup = activeProfiles.some(
    (p, idx) => idx !== slotIndex && normalizeName(p.name) === norm
  );
  return isDup ? 'duplicate' : null;
}

interface WizardScreenProps {
  initialModeId: GameModeId;
  initialProfiles: PlayerProfile[];
  initialCount: number;
  savedSquads: SavedSquad[];
  onOpenRules: () => void;
  onCancelToHome: () => void;
  onSaveSquad: (name: string, players: PlayerProfile[]) => void;
  onDeleteSquad: (id: string) => void;
  onCompleteWizard: (modeId: GameModeId, players: PlayerProfile[]) => void;
}

export function WizardScreen({
  initialModeId,
  initialProfiles,
  initialCount,
  savedSquads,
  onOpenRules,
  onCancelToHome,
  onSaveSquad,
  onDeleteSquad,
  onCompleteWizard,
}: WizardScreenProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [navDir, setNavDir] = useState<'fwd' | 'back'>('fwd');
  const [modeId, setModeId] = useState<GameModeId>(initialModeId);
  const [playerCount, setPlayerCount] = useState<number>(initialCount);
  const [profiles, setProfiles] = useState<PlayerProfile[]>(initialProfiles);
  const [playerIndex, setPlayerIndex] = useState<number>(0);

  // Cat bounce animation trigger
  const [catBounceKey, setCatBounceKey] = useState<number>(0);

  // Save group mini-panel
  const [showSaveSquad, setShowSaveSquad] = useState(false);
  const [squadNameDraft, setSquadNameDraft] = useState('');

  // Shuffled copy of the 16-name pool (created once per wizard session, never mutates constant)
  const [shuffledPool] = useState<string[]>(() => shuffleNames(NAME_POOL));

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const activeProfiles = profiles.slice(0, playerCount);
  const activePlayer = profiles[playerIndex];
  const activePalette = ACCENT_PALETTES[activePlayer.color];

  // Strict uniqueness & non-empty validation across the active group
  const currentNameError = getPlayerNameError(activeProfiles, playerIndex);
  const hasAnyGroupConflict = activeProfiles.some(
    (_, idx) => getPlayerNameError(activeProfiles, idx) !== null
  );
  const canProceedCurrentStep =
    playerIndex < playerCount - 1
      ? currentNameError === null
      : currentNameError === null && !hasAnyGroupConflict;

  const updateCurrentPlayer = (patch: Partial<PlayerProfile>) => {
    setProfiles((prev) =>
      prev.map((p, idx) => (idx === playerIndex ? { ...p, ...patch } : p))
    );
  };

  const nameSuggestions = computeSlotChips(shuffledPool, activeProfiles, playerIndex);

  const handleLoadSquad = (squad: SavedSquad, editImmediately: boolean) => {
    playClick();
    const count = Math.min(Math.max(1, squad.players.length), 8);
    setPlayerCount(count);
    setProfiles((prev) => {
      const next = [...prev];
      for (let i = 0; i < count; i += 1) {
        if (squad.players[i]) {
          next[i] = {
            ...squad.players[i],
            name: squad.players[i].name.slice(0, MAX_NAME_LENGTH),
          };
        }
      }
      return next;
    });
    if (editImmediately) {
      setNavDir('fwd');
      setPlayerIndex(0);
      setStep(3);
    } else {
      onCompleteWizard(modeId, squad.players.slice(0, count));
    }
  };

  const handleSaveCurrentSquad = () => {
    if (hasAnyGroupConflict) return;
    const clean = squadNameDraft.trim() || `Grupa (${playerCount})`;
    onSaveSquad(clean, profiles.slice(0, playerCount));
    setSquadNameDraft('');
    setShowSaveSquad(false);
    playCatSelect();
  };

  const handleStepBack = () => {
    playClick();
    setNavDir('back');
    if (step === 1) {
      onCancelToHome();
    } else if (step === 2) {
      setStep(1);
    } else {
      if (playerIndex > 0) {
        setPlayerIndex(playerIndex - 1);
      } else {
        setStep(2);
      }
    }
  };

  const handleCatPick = (cat: CatStyleId) => {
    playCatSelect();
    setCatBounceKey((k) => k + 1);
    updateCurrentPlayer({ cat });
  };

  const handleColorPick = (color: AccentColorId) => {
    playClick();
    updateCurrentPlayer({ color });
  };

  const handleClearName = () => {
    playClick();
    updateCurrentPlayer({ name: '' });
    nameInputRef.current?.focus();
  };

  const handlePickSuggestion = (suggestion: string) => {
    playClick();
    updateCurrentPlayer({ name: suggestion.slice(0, MAX_NAME_LENGTH) });
  };

  const handleFinishPlayerStep = () => {
    if (currentNameError !== null) return;
    if (playerIndex < playerCount - 1) {
      playClick();
      setNavDir('fwd');
      setPlayerIndex(playerIndex + 1);
    } else {
      if (hasAnyGroupConflict) {
        const firstBadIdx = activeProfiles.findIndex(
          (_, idx) => getPlayerNameError(activeProfiles, idx) !== null
        );
        if (firstBadIdx >= 0) {
          setNavDir(firstBadIdx > playerIndex ? 'fwd' : 'back');
          setPlayerIndex(firstBadIdx);
        }
        return;
      }
      playCatSelect();
      onCompleteWizard(modeId, profiles.slice(0, playerCount));
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden board-canvas paper-grain flex flex-col">
      <div className="app-shell flex-1 min-h-0 safe-pt safe-pb flex flex-col gap-2.5 justify-between">
        {/* Clean Top bar: Wróć | Krok X z 3 | ? (no audio icons) */}
        <header className="shrink-0 h-11 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleStepBack}
            aria-label="Wróć"
            className="h-10 px-3 rounded-xl token-btn token-secondary text-sm font-extrabold flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Wróć</span>
          </button>

          <span className="text-sm font-extrabold text-[#453870] tabular-nums whitespace-nowrap">
            Krok {step} z 3
          </span>

          <button
            type="button"
            onClick={() => {
              playClick();
              onOpenRules();
            }}
            aria-label="Zasady gry"
            className="w-10 h-10 rounded-xl token-btn token-secondary flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6]"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        </header>

        {/* Step progress bars */}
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

            {/* Unified 1-8 player selector (same calm cream style for all inactive tiles) */}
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
                  Dużo osób! Wybierz 6 lub 12 rund.
                </p>
              )}
            </section>

            {/* Saved groups — completely hidden empty dashed box when savedSquads.length === 0 */}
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
                      disabled={hasAnyGroupConflict}
                      onClick={handleSaveCurrentSquad}
                      className="h-10 px-3.5 rounded-xl token-btn token-primary text-sm font-extrabold whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      Zapisz
                    </button>
                  </div>
                  {hasAnyGroupConflict && (
                    <p className="text-[12px] font-bold text-[#B33F2F] px-1 leading-tight">
                      Popraw puste lub powtórzone imiona graczy przed zapisem.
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
                          className="w-9 h-9 rounded-xl bg-[#F5F3F8] text-[#52606A] hover:text-[#BD5360] flex items-center justify-center cursor-pointer"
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
              <span>Dalej: Ile rund?</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </main>
        )}

        {/* STEP 2: Ile rund? */}
        {step === 2 && (
          <main
            className={`flex-1 min-h-0 flex flex-col justify-between gap-3 w-full ${
              navDir === 'fwd' ? 'animate-slide-fade-fwd' : 'animate-slide-fade-back'
            }`}
          >
            <div className="shrink-0 text-center pt-1">
              <h1 className="font-display font-extrabold text-[28px] text-[#263038] leading-tight">
                Ile rund?
              </h1>
            </div>

            <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-3 content-center py-4 max-h-[380px] my-auto">
              {GAME_MODES.map((m) => {
                const isSelected = modeId === m.id;
                const mins = estimateMinutes(m.rounds, playerCount);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      playClick();
                      setModeId(m.id);
                    }}
                    className={`rounded-3xl token-btn p-4 flex flex-col items-center justify-center gap-2 text-center cursor-pointer h-full min-h-[148px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6] ${
                      isSelected
                        ? 'bg-[#EAE4F8] border-[#6B5AA6] border-b-[#4F4085] shadow-[0_8px_18px_-10px_rgba(107,90,166,0.45)]'
                        : 'bg-white border-[#D6CEE8] border-b-[#BDB2D8] hover:bg-[#FAF8FD]'
                    }`}
                  >
                    <p
                      className={`font-display font-extrabold text-[26px] leading-none ${
                        isSelected ? 'text-[#453870]' : 'text-[#263038]'
                      }`}
                    >
                      {m.label}
                    </p>
                    <p className="text-base font-extrabold text-[#3D4A54] tabular-nums leading-none">
                      {formatRoundsPl(m.rounds)}
                    </p>
                    <p className="text-sm font-bold text-[#52606A] flex items-center gap-1 tabular-nums leading-none">
                      <Clock className="w-4 h-4" />
                      ok. {mins} min
                    </p>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                playClick();
                setNavDir('fwd');
                setPlayerIndex(0);
                setStep(3);
              }}
              className="shrink-0 w-full h-14 rounded-2xl token-btn token-primary font-display font-extrabold text-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Dalej: Gracze</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </main>
        )}

        {/* STEP 3: Player X of N */}
        {step === 3 && (
          <main
            className={`flex-1 min-h-0 flex flex-col justify-between gap-2 w-full ${
              navDir === 'fwd' ? 'animate-slide-fade-fwd' : 'animate-slide-fade-back'
            }`}
          >
            {/* Compact player jump pills */}
            <div className="shrink-0 flex items-center justify-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 w-full">
              {profiles.slice(0, playerCount).map((p, idx) => {
                const pal = ACCENT_PALETTES[p.color];
                const isCur = idx === playerIndex;
                const hasSlotError = getPlayerNameError(activeProfiles, idx) !== null;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      playClick();
                      if (idx !== playerIndex) {
                        setNavDir(idx > playerIndex ? 'fwd' : 'back');
                        setPlayerIndex(idx);
                      }
                    }}
                    style={{
                      backgroundColor: isCur ? pal.softStrong : 'rgba(255,255,255,0.9)',
                      borderColor: hasSlotError ? '#C94A38' : isCur ? pal.accent : '#D6CEE8',
                      borderBottomColor: hasSlotError ? '#A53828' : isCur ? pal.edge : '#C1B7D8',
                    }}
                    className={`relative shrink-0 h-10 px-2 rounded-xl border-2 border-b-[3px] flex items-center gap-1 transition-all cursor-pointer ${
                      isCur ? 'scale-105' : 'opacity-85'
                    }`}
                  >
                    {hasSlotError && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#C94A38] ring-2 ring-white"
                      />
                    )}
                    <CatAvatar style={p.cat} color={p.color} className="w-6 h-6" />
                    <span className="text-sm font-extrabold text-[#263038] tabular-nums">
                      {idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active player editor card (scrolls safely when mobile keyboard opens) */}
            <section
              key={`player-editor-${playerIndex}`}
              style={{ borderColor: activePalette.border, borderBottomColor: activePalette.edge }}
              className={`flex-1 min-h-0 overflow-y-auto no-scrollbar bg-white rounded-3xl border-2 border-b-[5px] p-2.5 flex flex-col justify-between gap-2 shadow-[0_10px_24px_-14px_rgba(38,48,56,0.16)] w-full box-border ${
                navDir === 'fwd' ? 'animate-slide-fade-fwd' : 'animate-slide-fade-back'
              }`}
            >
              {/* Header: avatar + comfortable text input with clear "×" button */}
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
                        style={activePlayer.cat}
                        color={activePlayer.color}
                        className="w-16 h-16"
                      />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span
                        style={{ color: activePalette.text }}
                        className="text-base font-extrabold tabular-nums leading-none"
                      >
                        Gracz {playerIndex + 1} z {playerCount}
                      </span>
                      {catBounceKey > 0 && (
                        <Sparkles className="w-4 h-4 text-[#E8A828]" aria-hidden="true" />
                      )}
                    </div>

                    <div className="relative flex items-center">
                      <input
                        ref={nameInputRef}
                        type="text"
                        maxLength={MAX_NAME_LENGTH}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="words"
                        spellCheck={false}
                        enterKeyHint="done"
                        value={activePlayer.name}
                        onChange={(e) =>
                          updateCurrentPlayer({ name: e.target.value.slice(0, MAX_NAME_LENGTH) })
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
                          borderColor: currentNameError ? '#C94A38' : activePalette.border,
                        }}
                        className="w-full h-[54px] pl-3.5 pr-11 rounded-2xl border-2 text-[19px] font-extrabold text-[#263038] placeholder:text-[#7D8B94] focus:outline-none focus:ring-2 focus:ring-[#6B5AA6] transition-colors"
                      />

                      {activePlayer.name.length > 0 && (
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

                    {/* Hard validation error or short helper */}
                    {currentNameError === 'empty' ? (
                      <p role="alert" className="text-[13px] font-bold text-[#B33F2F] leading-tight">
                        Wpisz imię.
                      </p>
                    ) : currentNameError === 'duplicate' ? (
                      <p role="alert" className="text-[13px] font-bold text-[#B33F2F] leading-tight">
                        To imię już jest. Wybierz inne.
                      </p>
                    ) : (
                      <p className="text-[13px] font-semibold text-[#5E6B75] leading-tight">
                        Maks. {MAX_NAME_LENGTH} liter
                      </p>
                    )}
                  </div>
                </div>

                {/* Exactly 2 unique quick-pick suggestion chips */}
                <div className="flex items-center gap-2 pt-0.5" aria-label="Podpowiedzi imion">
                  {nameSuggestions.map((suggestion) => {
                    const isPicked =
                      normalizeName(activePlayer.name) === normalizeName(suggestion);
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
                                color: activePalette.text,
                              }
                            : undefined
                        }
                        className={`min-h-[34px] px-3.5 py-1 rounded-full border-2 text-[14px] font-extrabold leading-none whitespace-nowrap cursor-pointer transition-colors ${
                          isPicked
                            ? ''
                            : 'bg-[#F8F6FC] border-[#DCD6EA] text-[#453870] hover:bg-[#EFEAF8]'
                        }`}
                      >
                        {suggestion}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 8 Unique Cat Avatars (4x2 grid) */}
              <div className="shrink-0">
                <p className="text-sm font-extrabold text-[#263038] mb-1 leading-none">
                  Wybierz kotka
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {CAT_STYLES.map((cat) => {
                    const isPicked = activePlayer.cat === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleCatPick(cat.id)}
                        style={{
                          backgroundColor: isPicked ? activePalette.softStrong : '#F8F6FC',
                          borderColor: isPicked ? activePalette.accent : '#DCD6EA',
                          borderBottomColor: isPicked ? activePalette.edge : '#C6BEDB',
                        }}
                        className="py-1 px-0.5 rounded-2xl border-2 border-b-[3px] flex flex-col items-center justify-center gap-0.5 min-h-[60px] transition-all cursor-pointer active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6]"
                      >
                        <CatAvatar
                          style={cat.id}
                          color={activePlayer.color}
                          className="w-9 h-9"
                        />
                        <span
                          style={{ color: isPicked ? activePalette.text : '#263038' }}
                          className="text-[12px] font-bold leading-none truncate max-w-full px-0.5"
                        >
                          {cat.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 8 Balanced Colors (4x2 vertical tiles) */}
              <div className="shrink-0">
                <p className="text-sm font-extrabold text-[#263038] mb-1 leading-none">
                  Kolor
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {ACCENT_ORDER.map((colorId) => {
                    const pal = ACCENT_PALETTES[colorId];
                    const isPicked = activePlayer.color === colorId;
                    return (
                      <button
                        key={colorId}
                        type="button"
                        onClick={() => handleColorPick(colorId)}
                        aria-label={pal.label}
                        aria-pressed={isPicked}
                        style={{
                          backgroundColor: pal.soft,
                          borderColor: isPicked ? pal.accent : '#DCD6EA',
                          borderBottomColor: isPicked ? pal.edge : '#C6BEDB',
                        }}
                        className="py-1 px-0.5 rounded-xl border-2 border-b-[3px] flex flex-col items-center justify-center gap-1 min-h-[48px] transition-all cursor-pointer active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6]"
                      >
                        <span
                          style={{ backgroundColor: pal.swatch }}
                          className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                        >
                          {isPicked && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                        </span>
                        <span
                          style={{ color: isPicked ? pal.text : '#263038' }}
                          className="text-[12px] font-bold leading-none truncate max-w-full px-0.5"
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
                    }
                  : undefined
              }
              className={`shrink-0 w-full h-14 rounded-2xl token-btn font-display font-extrabold text-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:bg-[#DDD8E6] disabled:border-[#C6C0D2] disabled:border-b-[#B5AEBF] disabled:text-[#666173] ${
                playerIndex < playerCount - 1 ? 'text-white' : 'token-primary'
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
                  <span>Zacznij grę!</span>
                </>
              )}
            </button>
          </main>
        )}
      </div>
    </div>
  );
}
