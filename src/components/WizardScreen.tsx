import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Mic,
  MicOff,
  Play,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import { TopAudioControls } from './TopAudioControls';
import {
  ACCENT_ORDER,
  ACCENT_PALETTES,
  CAT_STYLES,
  estimateMinutes,
  formatPlayersPl,
  formatRoundsPl,
  GAME_MODES,
  sanitizeSpokenName,
  type AccentColorId,
  type CatStyleId,
  type GameModeId,
  type PlayerProfile,
  type SavedSquad,
} from '../game/types';
import {
  playCatSelect,
  playClick,
  playMicDone,
  setMicDucking,
} from '../game/audioEngine';

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

interface WizardScreenProps {
  initialModeId: GameModeId;
  initialProfiles: PlayerProfile[];
  initialCount: number;
  savedSquads: SavedSquad[];
  musicEnabled: boolean;
  sfxEnabled: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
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
  musicEnabled,
  sfxEnabled,
  onToggleMusic,
  onToggleSfx,
  onOpenRules,
  onCancelToHome,
  onSaveSquad,
  onDeleteSquad,
  onCompleteWizard,
}: WizardScreenProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [modeId, setModeId] = useState<GameModeId>(initialModeId);
  const [playerCount, setPlayerCount] = useState<number>(initialCount);
  const [profiles, setProfiles] = useState<PlayerProfile[]>(initialProfiles);
  const [playerIndex, setPlayerIndex] = useState<number>(0);

  // Cat bounce animation trigger
  const [catBounceKey, setCatBounceKey] = useState<number>(0);

  // Voice input state
  const [isListening, setIsListening] = useState(false);
  const [micStatus, setMicStatus] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const speechSupported = Boolean(getSpeechRecognitionCtor());

  // Save squad mini-panel
  const [showSaveSquad, setShowSaveSquad] = useState(false);
  const [squadNameDraft, setSquadNameDraft] = useState('');

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
      setMicDucking(false);
    };
  }, []);

  const stopListeningCleanly = () => {
    setIsListening(false);
    setMicDucking(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }
  };

  const activePlayer = profiles[playerIndex];
  const activePalette = ACCENT_PALETTES[activePlayer.color];

  const updateCurrentPlayer = (patch: Partial<PlayerProfile>) => {
    setProfiles((prev) =>
      prev.map((p, idx) => (idx === playerIndex ? { ...p, ...patch } : p))
    );
  };

  const handleVoiceInput = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicStatus('Twoja przeglądarka nie obsługuje mikrofonu. Wpisz imię poniżej.');
      return;
    }

    if (isListening) {
      stopListeningCleanly();
      return;
    }

    setMicStatus(null);
    setMicDucking(true);

    try {
      const rec = new Ctor();
      rec.lang = 'pl-PL';
      rec.continuous = false;
      rec.interimResults = false;
      recognitionRef.current = rec;

      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        const cleaned = sanitizeSpokenName(transcript);
        if (cleaned) {
          updateCurrentPlayer({ name: cleaned });
          setMicStatus(`Zapisano: ${cleaned}`);
          setMicDucking(false);
          playMicDone();
        } else {
          setMicStatus('Nie usłyszałem imienia. Spróbuj ponownie lub wpisz ręcznie.');
        }
      };

      rec.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicStatus('Brak zgody na mikrofon. Wpisz imię ręcznie.');
        } else if (event.error === 'no-speech') {
          setMicStatus('Nie wykryto głosu. Spróbuj jeszcze raz.');
        } else {
          setMicStatus('Problem z mikrofonem (np. Safari). Wpisz imię poniżej.');
        }
        setIsListening(false);
        setMicDucking(false);
      };

      rec.onend = () => {
        setIsListening(false);
        setMicDucking(false);
        recognitionRef.current = null;
      };

      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
      setMicDucking(false);
      setMicStatus('Nie udało się uruchomić mikrofonu. Wpisz imię ręcznie.');
    }
  };

  const handleLoadSquad = (squad: SavedSquad, editImmediately: boolean) => {
    playClick();
    const count = Math.min(Math.max(1, squad.players.length), 8);
    setPlayerCount(count);
    setProfiles((prev) => {
      const next = [...prev];
      for (let i = 0; i < count; i += 1) {
        if (squad.players[i]) {
          next[i] = { ...squad.players[i] };
        }
      }
      return next;
    });
    if (editImmediately) {
      setPlayerIndex(0);
      setStep(3);
    } else {
      onCompleteWizard(modeId, squad.players.slice(0, count));
    }
  };

  const handleSaveCurrentSquad = () => {
    const clean = squadNameDraft.trim() || `Ekipa (${playerCount})`;
    onSaveSquad(clean, profiles.slice(0, playerCount));
    setSquadNameDraft('');
    setShowSaveSquad(false);
    playMicDone();
  };

  const handleStepBack = () => {
    stopListeningCleanly();
    playClick();
    setMicStatus(null);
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

  const handleFinishPlayerStep = () => {
    stopListeningCleanly();
    setMicStatus(null);
    if (playerIndex < playerCount - 1) {
      playClick();
      setPlayerIndex(playerIndex + 1);
    } else {
      playCatSelect();
      onCompleteWizard(modeId, profiles.slice(0, playerCount));
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden pastel-canvas flex flex-col">
      <div className="flex-1 min-h-0 w-full max-w-xl lg:max-w-3xl mx-auto px-3.5 sm:px-5 safe-pt safe-pb flex flex-col gap-2.5 sm:gap-3 justify-between">
        {/* Top bar */}
        <header className="shrink-0 h-11 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleStepBack}
            aria-label="Wróć"
            className="h-10 px-3 rounded-xl bg-white/85 border border-[#EFE0E5] hover:bg-white text-[#5C4A53] text-xs sm:text-sm font-extrabold flex items-center gap-1 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Wróć</span>
          </button>

          <span className="text-xs sm:text-sm font-extrabold text-[#7D6873] tabular-nums whitespace-nowrap">
            Krok {step} z 3
          </span>

          <TopAudioControls
            compact
            musicEnabled={musicEnabled}
            sfxEnabled={sfxEnabled}
            onToggleMusic={onToggleMusic}
            onToggleSfx={onToggleSfx}
            onOpenRules={onOpenRules}
          />
        </header>

        {/* Step progress bars */}
        <div className="shrink-0 grid grid-cols-3 gap-1.5" aria-hidden="true">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-colors ${
                s <= step ? 'bg-[#E05A97]' : 'bg-[#EFE0E6]'
              }`}
            />
          ))}
        </div>

        {/* STEP 1: Game Length */}
        {step === 1 && (
          <main className="flex-1 min-h-0 flex flex-col justify-between gap-3 animate-pop-in">
            <div className="shrink-0 text-center pt-1">
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#3A2E35] leading-tight">
                Długość gry
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-[#8A7480] mt-0.5 tabular-nums">
                1 runda = kolejka wszystkich graczy · szacunek dla {formatPlayersPl(playerCount)}
              </p>
            </div>

            <div className="flex-1 min-h-0 grid grid-cols-2 gap-2.5 sm:gap-3.5 content-center">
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
                    className={`rounded-3xl border-2 p-3.5 sm:p-5 flex flex-col items-center justify-center gap-1.5 text-center transition-all active:scale-[0.97] cursor-pointer min-h-[118px] sm:min-h-[138px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97] ${
                      isSelected
                        ? 'bg-[#FDF2F7] border-[#E05A97] shadow-[0_8px_20px_-10px_rgba(224,90,151,0.45)]'
                        : 'bg-white border-[#F0DFE5] hover:bg-[#FFFAFC]'
                    }`}
                  >
                    <p
                      className={`font-display font-extrabold text-2xl sm:text-3xl leading-none ${
                        isSelected ? 'text-[#A82E67]' : 'text-[#3A2E35]'
                      }`}
                    >
                      {m.label}
                    </p>
                    <p className="text-sm sm:text-base font-extrabold text-[#5E4C55] tabular-nums leading-none">
                      {formatRoundsPl(m.rounds)}
                    </p>
                    <p className="text-xs font-bold text-[#8E7A84] flex items-center gap-1 tabular-nums mt-0.5">
                      <Clock className="w-3.5 h-3.5" />~{mins} min
                    </p>
                    <p className="text-[11px] font-semibold text-[#9A8690] leading-tight">
                      {m.note}
                    </p>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                playClick();
                setStep(2);
              }}
              className="shrink-0 w-full h-14 rounded-2xl bg-[#E05A97] hover:bg-[#C94682] active:scale-[0.98] text-white font-display font-extrabold text-xl flex items-center justify-center gap-2 shadow-[0_8px_20px_-8px_rgba(224,90,151,0.62)] transition-all cursor-pointer"
            >
              <span>Dalej: Gracze</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </main>
        )}

        {/* STEP 2: Player Count & Saved Squads */}
        {step === 2 && (
          <main className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 animate-pop-in">
            <div className="shrink-0 text-center">
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#3A2E35] leading-tight">
                Liczba graczy
              </h1>
              <p className="text-xs font-semibold text-[#8A7480] mt-0.5 tabular-nums">
                Wybrany tryb: {GAME_MODES.find((m) => m.id === modeId)?.label} · ok.{' '}
                {estimateMinutes(
                  GAME_MODES.find((m) => m.id === modeId)?.rounds ?? 12,
                  playerCount
                )}{' '}
                min
              </p>
            </div>

            {/* 1-4 optimal row + 5-8 expanded row */}
            <section className="shrink-0 bg-white rounded-3xl border-2 border-[#F0DFE5] p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-xs font-extrabold text-[#5C4A53]">Optymalne tempo (1–4)</span>
                <span className="text-xs font-bold text-[#A82E67] tabular-nums">
                  {formatPlayersPl(playerCount)}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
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
                      className={`h-12 rounded-2xl font-display font-extrabold text-2xl tabular-nums transition-all active:scale-95 cursor-pointer border-2 ${
                        isActive
                          ? 'bg-[#E05A97] border-[#E05A97] text-white shadow-sm'
                          : 'bg-[#FDF6F9] border-[#F2DFE7] text-[#4E3C46] hover:bg-[#FCEBF3]'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>

              <span className="text-[11px] font-bold text-[#8A7480] px-0.5 mt-0.5">
                Duża ekipa (5–8)
              </span>
              <div className="grid grid-cols-4 gap-2">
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
                      className={`h-11 rounded-2xl font-display font-extrabold text-xl tabular-nums transition-all active:scale-95 cursor-pointer border-2 ${
                        isActive
                          ? 'bg-[#8562E8] border-[#8562E8] text-white shadow-sm'
                          : 'bg-[#F8F6FC] border-[#E6E0F5] text-[#58496E] hover:bg-[#EFEAFE]'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>

              {playerCount >= 5 && (
                <p className="text-xs font-bold text-[#5837B8] bg-[#F5F2FF] border border-[#D4C7FA] rounded-xl px-3 py-2 leading-snug animate-pop-in">
                  Duża ekipa! Dla szybkiej zabawy polecamy tryb <strong>Ekspres (6 rund)</strong> lub <strong>Szybka (12 rund)</strong>.
                </p>
              )}
            </section>

            {/* Saved family squads */}
            <section className="flex-1 min-h-0 flex flex-col gap-1.5 overflow-hidden">
              <div className="flex items-center justify-between px-0.5 shrink-0">
                <span className="text-xs font-extrabold text-[#6E5B64]">Zapisane składy</span>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setShowSaveSquad((v) => !v);
                  }}
                  className="text-xs font-extrabold text-[#C94682] flex items-center gap-1 cursor-pointer hover:underline"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Zapisz obecny</span>
                </button>
              </div>

              {showSaveSquad && (
                <div className="shrink-0 flex items-center gap-2 bg-white p-2 rounded-2xl border border-[#F0DFE5] animate-pop-in">
                  <input
                    type="text"
                    maxLength={22}
                    value={squadNameDraft}
                    onChange={(e) => setSquadNameDraft(e.target.value)}
                    placeholder="Np. Rodzina, Wakacje..."
                    className="flex-1 min-w-0 h-9 px-3 rounded-xl bg-[#FDF7FA] border border-[#F0DFE5] text-sm font-bold text-[#3A2E35] focus:outline-none focus:ring-2 focus:ring-[#E05A97]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveCurrentSquad}
                    className="h-9 px-3 rounded-xl bg-[#E05A97] text-white text-xs font-extrabold whitespace-nowrap cursor-pointer"
                  >
                    Zapisz
                  </button>
                </div>
              )}

              <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col gap-1.5">
                {savedSquads.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#E6D5DC] bg-white/55 p-3 text-center text-xs font-semibold text-[#96828C]">
                    Po pierwszej grze Twoje składy zapiszą się tutaj do szybkiego wyboru.
                  </div>
                ) : (
                  savedSquads.map((squad) => (
                    <div
                      key={squad.id}
                      className="rounded-2xl bg-white border border-[#F0DFE5] px-2.5 py-2 flex items-center justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => handleLoadSquad(squad, false)}
                        className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="flex -space-x-2 shrink-0">
                          {squad.players.slice(0, 4).map((p) => (
                            <CatAvatar key={p.id} style={p.cat} color={p.color} className="w-7 h-7 ring-1 ring-white rounded-full" />
                          ))}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-extrabold text-[#3A2E35] truncate leading-tight">
                            {squad.name}
                          </p>
                          <p className="text-[11px] font-semibold text-[#8A7680] tabular-nums leading-tight">
                            {formatPlayersPl(squad.players.length)} · dotknij, aby zagrać
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleLoadSquad(squad, true)}
                          className="h-8 px-2.5 rounded-lg bg-[#FDF2F7] text-[#A82E67] text-xs font-bold cursor-pointer"
                        >
                          Edytuj
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playClick();
                            onDeleteSquad(squad.id);
                          }}
                          aria-label={`Usuń skład ${squad.name}`}
                          className="w-8 h-8 rounded-lg bg-[#FAF6F8] text-[#9A858F] hover:text-[#DF5A4B] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            <button
              type="button"
              onClick={() => {
                playClick();
                setPlayerIndex(0);
                setStep(3);
              }}
              className="shrink-0 w-full h-14 rounded-2xl bg-[#E05A97] hover:bg-[#C94682] active:scale-[0.98] text-white font-display font-extrabold text-xl flex items-center justify-center gap-2 shadow-[0_8px_20px_-8px_rgba(224,90,151,0.62)] transition-all cursor-pointer"
            >
              <span>Dalej: Kotki i imiona</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </main>
        )}

        {/* STEP 3: Player X of N Configuration */}
        {step === 3 && (
          <main className="flex-1 min-h-0 flex flex-col justify-between gap-2 animate-pop-in">
            {/* Compact player jump pills */}
            <div className="shrink-0 flex items-center justify-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {profiles.slice(0, playerCount).map((p, idx) => {
                const pal = ACCENT_PALETTES[p.color];
                const isCur = idx === playerIndex;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      stopListeningCleanly();
                      playClick();
                      setMicStatus(null);
                      setPlayerIndex(idx);
                    }}
                    style={{
                      backgroundColor: isCur ? pal.softStrong : 'rgba(255,255,255,0.8)',
                      borderColor: isCur ? pal.accent : '#EDE0E6',
                    }}
                    className={`shrink-0 h-9 px-2 rounded-xl border-2 flex items-center gap-1 transition-all cursor-pointer ${
                      isCur ? 'scale-105 shadow-xs' : 'opacity-80'
                    }`}
                  >
                    <CatAvatar style={p.cat} color={p.color} className="w-6 h-6" />
                    <span className="text-[11px] font-extrabold text-[#3A2E35] tabular-nums">
                      {idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active player editor card */}
            <section
              style={{ borderColor: activePalette.border }}
              className="flex-1 min-h-0 bg-white rounded-3xl border-2 p-3 sm:p-4 flex flex-col justify-between gap-2 shadow-[0_10px_26px_-14px_rgba(140,86,112,0.18)]"
            >
              {/* Header: avatar + voice button + text input */}
              <div className="shrink-0 flex items-center gap-2.5">
                <div className="relative shrink-0">
                  <div
                    key={`cat-ring-${catBounceKey}`}
                    style={{ borderColor: activePalette.accent }}
                    className={`absolute -inset-1 rounded-full border-2 pointer-events-none ${
                      catBounceKey > 0 ? 'animate-sparkle-ring' : 'opacity-0'
                    }`}
                  />
                  <div key={`cat-pop-${catBounceKey}`} className={catBounceKey > 0 ? 'animate-score-bump' : ''}>
                    <CatAvatar
                      style={activePlayer.cat}
                      color={activePlayer.color}
                      className="w-16 h-16 sm:w-20 sm:h-20"
                    />
                  </div>
                </div>

                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span
                      style={{ color: activePalette.text }}
                      className="text-xs font-extrabold tabular-nums"
                    >
                      Gracz {playerIndex + 1} z {playerCount}
                    </span>
                    {catBounceKey > 0 && (
                      <Sparkles className="w-3.5 h-3.5 text-[#E0A92A]" aria-hidden="true" />
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      maxLength={14}
                      value={activePlayer.name}
                      onChange={(e) => updateCurrentPlayer({ name: e.target.value })}
                      placeholder={`Gracz ${playerIndex + 1}`}
                      aria-label={`Imię gracza ${playerIndex + 1}`}
                      style={{
                        backgroundColor: activePalette.soft,
                        borderColor: activePalette.border,
                      }}
                      className="flex-1 min-w-0 h-11 px-3 rounded-xl border text-base font-extrabold text-[#3A2E35] placeholder:text-[#A8949E] focus:outline-none focus:ring-2 focus:ring-[#E05A97]"
                    />

                    {/* Voice button */}
                    <button
                      type="button"
                      onClick={handleVoiceInput}
                      aria-label={isListening ? 'Zatrzymaj nagrywanie' : 'Powiedz imię'}
                      className={`relative shrink-0 h-11 px-2.5 sm:px-3 rounded-xl border-2 font-extrabold text-[11px] sm:text-xs flex items-center gap-1 transition-all active:scale-95 cursor-pointer ${
                        isListening
                          ? 'bg-[#E05A97] border-[#E05A97] text-white'
                          : speechSupported
                          ? 'bg-[#FDF2F7] border-[#F5B5D2] text-[#A82E67] hover:bg-[#FCE2EE]'
                          : 'bg-[#F5F2F3] border-[#E5DADF] text-[#9B8992]'
                      }`}
                    >
                      {isListening && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-xl border-2 border-[#E05A97] animate-mic-ring pointer-events-none"
                        />
                      )}
                      {isListening ? <MicOff className="w-4 h-4 shrink-0" /> : <Mic className="w-4 h-4 shrink-0" />}
                      <span className="whitespace-nowrap">
                        {isListening ? 'Słucham...' : 'Powiedz imię'}
                      </span>
                    </button>
                  </div>

                  {micStatus && (
                    <p className="text-[11px] font-bold text-[#7A6470] leading-tight truncate">
                      {micStatus}
                    </p>
                  )}
                </div>
              </div>

              {/* 8 Unique Cat Avatars (4x2 grid) */}
              <div className="shrink-0">
                <p className="text-[11px] sm:text-xs font-extrabold text-[#6E5B64] mb-1">
                  Wybierz kotka (8 wzorów)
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
                          backgroundColor: isPicked ? activePalette.softStrong : '#FAF7F8',
                          borderColor: isPicked ? activePalette.accent : '#EDE2E6',
                        }}
                        className="py-1.5 px-0.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 min-h-[62px] sm:min-h-[72px] transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97]"
                      >
                        <CatAvatar
                          style={cat.id}
                          color={activePlayer.color}
                          className="w-10 h-10 sm:w-12 sm:h-12"
                        />
                        <span
                          style={{ color: isPicked ? activePalette.text : '#6E5B64' }}
                          className="text-[10px] sm:text-[11px] font-extrabold leading-none truncate max-w-full px-0.5"
                        >
                          {cat.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 8 Pastel Accent Colors (4x2 grid) */}
              <div className="shrink-0">
                <p className="text-[11px] sm:text-xs font-extrabold text-[#6E5B64] mb-1">
                  Kolor akcentowy (8 kolorów)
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
                          borderColor: isPicked ? pal.accent : '#EDE2E6',
                        }}
                        className="min-h-[42px] sm:min-h-[46px] px-1 rounded-xl border-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97]"
                      >
                        <span
                          style={{ backgroundColor: pal.swatch }}
                          className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                        >
                          {isPicked && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                        </span>
                        <span
                          style={{ color: isPicked ? pal.text : '#6E5B64' }}
                          className="text-[10px] sm:text-[11px] font-extrabold leading-none truncate"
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
              onClick={handleFinishPlayerStep}
              style={{ backgroundColor: activePalette.accent }}
              className="shrink-0 w-full h-14 rounded-2xl text-white font-display font-extrabold text-xl flex items-center justify-center gap-2 shadow-sm hover:brightness-95 active:scale-[0.98] transition-all cursor-pointer"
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
