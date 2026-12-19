import { Play, RotateCcw, Users } from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import { TopAudioControls } from './TopAudioControls';
import { PWAInstallButton } from './PWAInstallButton';
import {
  formatPlayersPl,
  formatRoundsPl,
  GAME_MODES,
  type ActiveMatchState,
} from '../game/types';
import type { LastSquadData } from '../game/storage';
import { playClick } from '../game/audioEngine';

interface HomeScreenProps {
  activeMatch: ActiveMatchState | null;
  lastSquad: LastSquadData | null;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onOpenRules: () => void;
  onResumeMatch: () => void;
  onQuickStartLastSquad: () => void;
  onStartNewWizard: () => void;
}

export function HomeScreen({
  activeMatch,
  lastSquad,
  musicEnabled,
  sfxEnabled,
  onToggleMusic,
  onToggleSfx,
  onOpenRules,
  onResumeMatch,
  onQuickStartLastSquad,
  onStartNewWizard,
}: HomeScreenProps) {
  const mascotCat = lastSquad?.players[0]?.cat ?? 'gules';
  const mascotColor = lastSquad?.players[0]?.color ?? 'teal';

  const lastModeLabel = lastSquad
    ? GAME_MODES.find((m) => m.id === lastSquad.modeId)?.label ?? 'Szybka'
    : '';

  return (
    <div className="h-[100dvh] w-full overflow-hidden calm-canvas flex flex-col">
      <div className="flex-1 min-h-0 w-full max-w-xl mx-auto px-4 safe-pt safe-pb flex flex-col justify-between gap-3">
        {/* Top bar */}
        <header className="shrink-0 h-12 flex items-center justify-between gap-2">
          <div className="flex items-center">
            <PWAInstallButton />
          </div>
          <TopAudioControls
            musicEnabled={musicEnabled}
            sfxEnabled={sfxEnabled}
            onToggleMusic={onToggleMusic}
            onToggleSfx={onToggleSfx}
            onOpenRules={onOpenRules}
          />
        </header>

        {/* Hero mascot */}
        <main className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 text-center">
          <div className="animate-gentle-bob">
            <CatAvatar
              style={mascotCat}
              color={mascotColor}
              className="w-28 h-28 sm:w-32 sm:h-32 drop-shadow-[0_14px_24px_rgba(42,140,130,0.18)]"
            />
          </div>

          <div>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-[#263038] tracking-tight leading-none">
              Kocie Oczka
            </h1>
            <p className="text-base sm:text-lg font-bold text-[#5A6770] mt-2">
              Gra 4 kostkami dla rodzin
            </p>
          </div>

          {/* Saved group preview if exists */}
          {lastSquad && (
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center justify-center -space-x-2">
                {lastSquad.players.slice(0, 8).map((p) => (
                  <CatAvatar
                    key={p.id}
                    style={p.cat}
                    color={p.color}
                    className="w-10 h-10 ring-2 ring-[#FAF7F0] rounded-full"
                  />
                ))}
              </div>
              <p className="text-sm sm:text-base font-bold text-[#5A6770]">
                Ostatnia grupa: {formatPlayersPl(lastSquad.players.length)} · {lastModeLabel}
              </p>
            </div>
          )}
        </main>

        {/* Primary actions */}
        <footer className="shrink-0 flex flex-col gap-2.5 pb-1">
          {activeMatch && (
            <button
              type="button"
              onClick={() => {
                playClick();
                onResumeMatch();
              }}
              className="w-full h-14 rounded-2xl bg-[#E8A828] hover:bg-[#D1941C] active:scale-[0.98] text-white font-display font-extrabold text-lg sm:text-xl flex items-center justify-center gap-2 shadow-[0_8px_20px_-8px_rgba(232,168,40,0.55)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#E8A828]"
            >
              <RotateCcw className="w-5 h-5" />
              <span>
                Wznów grę ({formatRoundsPl(activeMatch.round)}/{activeMatch.totalRounds})
              </span>
            </button>
          )}

          {lastSquad && (
            <button
              type="button"
              onClick={() => {
                playClick();
                onQuickStartLastSquad();
              }}
              className="w-full h-14 rounded-2xl bg-[#2A8C82] hover:bg-[#22736B] active:scale-[0.98] text-white font-display font-extrabold text-lg sm:text-xl flex items-center justify-center gap-2 shadow-[0_8px_20px_-8px_rgba(42,140,130,0.55)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2A8C82]"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Zagraj ostatnią grupą</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              playClick();
              onStartNewWizard();
            }}
            className={`w-full h-14 rounded-2xl active:scale-[0.98] font-display font-extrabold text-lg sm:text-xl flex items-center justify-center gap-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2A8C82] ${
              lastSquad
                ? 'bg-white border-2 border-[#E3E0D6] hover:bg-[#F4F2EC] text-[#263038]'
                : 'bg-[#2A8C82] hover:bg-[#22736B] text-white shadow-[0_8px_20px_-8px_rgba(42,140,130,0.55)]'
            }`}
          >
            <Users className="w-5 h-5" />
            <span>Nowa gra</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
