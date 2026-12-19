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

  // Save group mini-panel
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
      setMicStatus('Wpisz imię ręcznie.');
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
          setMicStatus(`Jest: ${cleaned}`);
          setMicDucking(false);
          playMicDone();
        } else {
          setMicStatus('Spróbuj jeszcze raz.');
        }
      };

      rec.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicStatus('Włącz mikrofon lub wpisz imię.');
        } else if (event.error === 'no-speech') {
          setMicStatus('Nie było głosu. Spróbuj znów.');
        } else {
          setMicStatus('Wpisz imię ręcznie.');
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
      setMicStatus('Wpisz imię ręcznie.');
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
    const clean = squadNameDraft.trim() || `Grupa (${playerCount})`;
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
    <div className="h-[100dvh] w-full overflow-hidden calm-canvas flex flex-col">
      <div className="flex-1 min-h-0 w-full max-w-xl lg:max-w-3xl mx-auto px-2.5 sm:px-5 safe-pt safe-pb flex flex-col gap-2 sm:gap-2.5 justify-between">
        {/* Top bar */}
        <header className="shrink-0 h-11 sm:h-12 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleStepBack}
            aria-label="Wróć"
            className="h-10 sm:h-11 px-3 rounded-xl bg-white/90 border border-[#E3E0D6] hover:bg-white text-[#263038] text-sm font-extrabold flex items-center gap-1 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A8C82]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Wróć</span>
          </button>

          <span className="text-sm font-extrabold text-[#5A6770] tabular-nums whitespace-nowrap">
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
                s <= step ? 'bg-[#2A8C82]' : 'bg-[#DFE4E2]'
              }`}
            />
          ))}
        </div>

        {/* STEP 1: How many players? + Saved groups */}
        {step === 1 && (
          <main className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 animate-pop-in">
            <div className="shrink-0 text-center pt-0.5">
              <h1 className="font-display font-extrabold text-[26px] sm:text-3xl text-[#263038] leading-tight">
                Ile osób gra?
              </h1>
            </div>

            {/* 1-4 and 5-8 player counts */}
            <section className="shrink-0 bg-white rounded-3xl border-2 border-[#E3E0D6] p-3 flex flex-col gap-2.5 shadow-[0_8px_22px_-14px_rgba(38,48,56,0.14)]">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-base font-extrabold text-[#263038]">1–4 osoby</span>
                <span className="text-base font-extrabold text-[#1B615A] tabular-nums">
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
                      className={`h-13 rounded-2xl font-display font-extrabold text-2xl tabular-nums transition-all active:scale-95 cursor-pointer border-2 ${
                        isActive
                          ? 'bg-[#2A8C82] border-[#2A8C82] text-white shadow-sm'
                          : 'bg-[#F4F8F7] border-[#D5E5E2] text-[#263038] hover:bg-[#E7F2F0]'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>

              <span className="text-sm font-bold text-[#5A6770] px-0.5 mt-0.5">
                Więcej osób (5–8)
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
                      className={`h-12 rounded-2xl font-display font-extrabold text-xl tabular-nums transition-all active:scale-95 cursor-pointer border-2 ${
                        isActive
                          ? 'bg-[#3F568F] border-[#3F568F] text-white shadow-sm'
                          : 'bg-[#F3F5FA] border-[#D7DEEE] text-[#2B3B66] hover:bg-[#E8EDF7]'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>

              {playerCount >= 5 && (
                <p className="text-sm font-bold text-[#805506] bg-[#FFF8E6] border border-[#EFC968] rounded-xl px-3 py-2 leading-snug animate-pop-in">
                  Dużo osób! Wybierz 6 lub 12 rund.
                </p>
              )}
            </section>

            {/* Saved groups */}
            <section className="flex-1 min-h-0 flex flex-col gap-1.5 overflow-hidden">
              <div className="flex items-center justify-between px-0.5 shrink-0">
                <span className="text-base font-extrabold text-[#263038]">Zapisane grupy</span>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setShowSaveSquad((v) => !v);
                  }}
                  className="text-sm font-extrabold text-[#1B615A] flex items-center gap-1 cursor-pointer hover:underline min-h-[36px] px-1"
                >
                  <Bookmark className="w-4 h-4" />
                  <span>Zapisz</span>
                </button>
              </div>

              {showSaveSquad && (
                <div className="shrink-0 flex items-center gap-2 bg-white p-2 rounded-2xl border border-[#E3E0D6] animate-pop-in">
                  <input
                    type="text"
                    maxLength={22}
                    value={squadNameDraft}
                    onChange={(e) => setSquadNameDraft(e.target.value)}
                    placeholder="Np. Rodzina"
                    className="flex-1 min-w-0 h-10 px-3 rounded-xl bg-[#FAF7F0] border border-[#E3E0D6] text-base font-bold text-[#263038] focus:outline-none focus:ring-2 focus:ring-[#2A8C82]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveCurrentSquad}
                    className="h-10 px-3.5 rounded-xl bg-[#2A8C82] text-white text-sm font-extrabold whitespace-nowrap cursor-pointer"
                  >
                    Zapisz
                  </button>
                </div>
              )}

              <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col gap-1.5">
                {savedSquads.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#D3CFC4] bg-white/65 p-3 text-center text-sm font-semibold text-[#5A6770]">
                    Tu pojawią się zapisane grupy.
                  </div>
                ) : (
                  savedSquads.map((squad) => (
                    <div
                      key={squad.id}
                      className="rounded-2xl bg-white border border-[#E3E0D6] px-2.5 py-2 flex items-center justify-between gap-2"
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
                          <p className="text-sm font-semibold text-[#5A6770] tabular-nums leading-tight">
                            {formatPlayersPl(squad.players.length)}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleLoadSquad(squad, true)}
                          className="h-9 px-2.5 rounded-xl bg-[#ECF6F4] text-[#1B615A] text-sm font-bold cursor-pointer"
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
                          className="w-9 h-9 rounded-xl bg-[#F4F2EC] text-[#5A6770] hover:text-[#C45B68] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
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
                setStep(2);
              }}
              className="shrink-0 w-full h-14 rounded-2xl bg-[#2A8C82] hover:bg-[#22736B] active:scale-[0.98] text-white font-display font-extrabold text-xl flex items-center justify-center gap-2 shadow-[0_8px_20px_-8px_rgba(42,140,130,0.55)] transition-all cursor-pointer"
            >
              <span>Dalej: Ile rund?</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </main>
        )}

        {/* STEP 2: How many rounds? */}
        {step === 2 && (
          <main className="flex-1 min-h-0 flex flex-col justify-between gap-3 animate-pop-in">
            <div className="shrink-0 text-center pt-1">
              <h1 className="font-display font-extrabold text-[26px] sm:text-3xl text-[#263038] leading-tight">
                Ile rund?
              </h1>
            </div>

            <div className="flex-1 min-h-0 grid grid-cols-2 gap-3 sm:gap-4 content-center">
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
                    className={`rounded-3xl border-2 p-4 sm:p-5 flex flex-col items-center justify-center gap-2 text-center transition-all active:scale-[0.97] cursor-pointer min-h-[136px] sm:min-h-[156px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A8C82] ${
                      isSelected
                        ? 'bg-[#ECF6F4] border-[#2A8C82] shadow-[0_8px_20px_-10px_rgba(42,140,130,0.45)]'
                        : 'bg-white border-[#E3E0D6] hover:bg-[#FAFBF9]'
                    }`}
                  >
                    <p
                      className={`font-display font-extrabold text-2xl sm:text-3xl leading-none ${
                        isSelected ? 'text-[#1B615A]' : 'text-[#263038]'
                      }`}
                    >
                      {m.label}
                    </p>
                    <p className="text-base sm:text-lg font-extrabold text-[#3D4A54] tabular-nums leading-none">
                      {formatRoundsPl(m.rounds)}
                    </p>
                    <p className="text-sm sm:text-base font-bold text-[#5A6770] flex items-center gap-1 tabular-nums leading-none">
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
                setPlayerIndex(0);
                setStep(3);
              }}
              className="shrink-0 w-full h-14 rounded-2xl bg-[#2A8C82] hover:bg-[#22736B] active:scale-[0.98] text-white font-display font-extrabold text-xl flex items-center justify-center gap-2 shadow-[0_8px_20px_-8px_rgba(42,140,130,0.55)] transition-all cursor-pointer"
            >
              <span>Dalej: Gracze</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </main>
        )}

        {/* STEP 3: Player X of N */}
        {step === 3 && (
          <main className="flex-1 min-h-0 flex flex-col justify-between gap-1.5 sm:gap-2 animate-pop-in">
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
                      backgroundColor: isCur ? pal.softStrong : 'rgba(255,255,255,0.9)',
                      borderColor: isCur ? pal.accent : '#E3E0D6',
                    }}
                    className={`shrink-0 h-10 px-2 rounded-xl border-2 flex items-center gap-1 transition-all cursor-pointer ${
                      isCur ? 'scale-105 shadow-xs' : 'opacity-85'
                    }`}
                  >
                    <CatAvatar style={p.cat} color={p.color} className="w-6 h-6" />
                    <span className="text-sm font-extrabold text-[#263038] tabular-nums">
                      {idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active player card */}
            <section
              style={{ borderColor: activePalette.border }}
              className="flex-1 min-h-0 bg-white rounded-3xl border-2 p-2.5 sm:p-4 flex flex-col justify-between gap-1.5 sm:gap-2 shadow-[0_10px_24px_-14px_rgba(38,48,56,0.16)]"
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
                  <div
                    key={`cat-pop-${catBounceKey}`}
                    className={catBounceKey > 0 ? 'animate-score-bump' : ''}
                  >
                    <CatAvatar
                      style={activePlayer.cat}
                      color={activePlayer.color}
                      className="w-16 h-16 sm:w-[72px] sm:h-[72px]"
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
                      className="flex-1 min-w-0 h-11 px-2.5 rounded-xl border text-base font-extrabold text-[#263038] placeholder:text-[#7D8B94] focus:outline-none focus:ring-2 focus:ring-[#2A8C82]"
                    />

                    {/* Voice button */}
                    <button
                      type="button"
                      onClick={handleVoiceInput}
                      aria-label={isListening ? 'Zatrzymaj nagrywanie' : 'Powiedz imię'}
                      className={`relative shrink-0 h-11 px-2.5 rounded-xl border-2 font-extrabold text-sm flex items-center gap-1 transition-all active:scale-95 cursor-pointer ${
                        isListening
                          ? 'bg-[#2A8C82] border-[#2A8C82] text-white'
                          : speechSupported
                          ? 'bg-[#ECF6F4] border-[#8FC7C0] text-[#1B615A] hover:bg-[#D5ECE8]'
                          : 'bg-[#F4F2EC] border-[#E3E0D6] text-[#6E7B84]'
                      }`}
                    >
                      {isListening && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-xl border-2 border-[#2A8C82] animate-mic-ring pointer-events-none"
                        />
                      )}
                      {isListening ? (
                        <MicOff className="w-4 h-4 shrink-0" />
                      ) : (
                        <Mic className="w-4 h-4 shrink-0" />
                      )}
                      <span className="whitespace-nowrap">
                        {isListening ? 'Słucham...' : 'Mów'}
                      </span>
                    </button>
                  </div>

                  {micStatus && (
                    <p className="text-sm font-bold text-[#3D4A54] leading-tight truncate">
                      {micStatus}
                    </p>
                  )}
                </div>
              </div>

              {/* 8 Unique Cat Avatars (4x2 grid) */}
              <div className="shrink-0">
                <p className="text-sm sm:text-base font-extrabold text-[#263038] mb-1 leading-none">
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
                          backgroundColor: isPicked ? activePalette.softStrong : '#FAF8F4',
                          borderColor: isPicked ? activePalette.accent : '#E3E0D6',
                        }}
                        className="py-1 px-0.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 min-h-[68px] sm:min-h-[78px] transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A8C82]"
                      >
                        <CatAvatar
                          style={cat.id}
                          color={activePlayer.color}
                          className="w-10 h-10 sm:w-12 sm:h-12"
                        />
                        <span
                          style={{ color: isPicked ? activePalette.text : '#3D4A54' }}
                          className="text-sm font-bold leading-none truncate max-w-full px-0.5"
                        >
                          {cat.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 8 Balanced Colors (4x2 vertical tiles so 14px labels never clip) */}
              <div className="shrink-0">
                <p className="text-sm sm:text-base font-extrabold text-[#263038] mb-1 leading-none">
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
                          borderColor: isPicked ? pal.accent : '#E3E0D6',
                        }}
                        className="py-1.5 px-0.5 rounded-xl border-2 flex flex-col items-center justify-center gap-1 min-h-[54px] sm:min-h-[60px] transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A8C82]"
                      >
                        <span
                          style={{ backgroundColor: pal.swatch }}
                          className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                        >
                          {isPicked && <Check className="w-4 h-4 text-white stroke-[3]" />}
                        </span>
                        <span
                          style={{ color: isPicked ? pal.text : '#3D4A54' }}
                          className="text-sm font-bold leading-none truncate max-w-full px-0.5"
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
              style={{
                backgroundColor:
                  playerIndex < playerCount - 1 ? activePalette.accent : '#2A8C82',
              }}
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
