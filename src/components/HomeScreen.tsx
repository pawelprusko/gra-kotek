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
  const mascotColor = lastSquad?.players[0]?.color ?? 'rose';

  const lastModeLabel = lastSquad
    ? GAME_MODES.find((m) => m.id === lastSquad.modeId)?.label ?? 'Szybka'
    : '';

  return (
    <div className="h-[100dvh] w-full overflow-hidden pastel-canvas flex flex-col">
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
        <main className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 sm:gap-5 text-center">
          <div className="animate-gentle-bob">
            <CatAvatar
              style={mascotCat}
              color={mascotColor}
              className="w-32 h-32 sm:w-40 sm:h-40 drop-shadow-[0_14px_26px_rgba(224,90,151,0.18)]"
            />
          </div>

          <div>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-[#3A2E35] tracking-tight leading-none">
              Kocie Oczka
            </h1>
            <p className="text-sm sm:text-base font-bold text-[#8A7480] mt-2">
              Rodzinna gra z 4 kostkami
            </p>
          </div>

          {/* Squad preview if exists */}
          {lastSquad && (
            <div className="flex flex-col items-center gap-1.5">
              <div className="flex items-center justify-center -space-x-2">
                {lastSquad.players.slice(0, 8).map((p) => (
                  <CatAvatar
                    key={p.id}
                    style={p.cat}
                    color={p.color}
                    className="w-9 h-9 sm:w-10 sm:h-10 ring-2 ring-[#FFF7F9] rounded-full"
                  />
                ))}
              </div>
              <p className="text-xs font-bold text-[#8A7480]">
                Ostatnia ekipa: {formatPlayersPl(lastSquad.players.length)} · {lastModeLabel}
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
              className="w-full h-14 rounded-2xl bg-[#8562E8] hover:bg-[#6F4AD4] active:scale-[0.98] text-white font-display font-extrabold text-lg sm:text-xl flex items-center justify-center gap-2 shadow-[0_8px_20px_-8px_rgba(133,98,232,0.6)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8562E8]"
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
              className="w-full h-14 rounded-2xl bg-[#E05A97] hover:bg-[#C94682] active:scale-[0.98] text-white font-display font-extrabold text-lg sm:text-xl flex items-center justify-center gap-2 shadow-[0_8px_20px_-8px_rgba(224,90,151,0.62)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#E05A97]"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Zagraj ostatnią ekipą</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              playClick();
              onStartNewWizard();
            }}
            className={`w-full h-13 sm:h-14 rounded-2xl active:scale-[0.98] font-display font-extrabold text-lg flex items-center justify-center gap-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#E05A97] ${
              lastSquad
                ? 'bg-white border-2 border-[#F0DCE5] hover:bg-[#FDF4F8] text-[#4C3A44]'
                : 'bg-[#E05A97] hover:bg-[#C94682] text-white shadow-[0_8px_20px_-8px_rgba(224,90,151,0.62)]'
            }`}
          >
            <Users className="w-5 h-5" />
            <span>Nowa gra / Zmień graczy</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
