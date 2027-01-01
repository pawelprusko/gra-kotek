import { HelpCircle, Play, RotateCcw, Users } from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import { BrandMascotCluster } from './BrandMascotCluster';
import { PWAInstallButton } from './PWAInstallButton';
import {
  formatMatchesPl,
  formatPlayersPl,
  GAME_MODES,
  type ActiveMatchState,
} from '../game/types';
import type { LastSquadData } from '../game/storage';
import { playClick } from '../game/audioEngine';

interface HomeScreenProps {
  activeMatch: ActiveMatchState | null;
  lastSquad: LastSquadData | null;
  onOpenRules: () => void;
  onResumeMatch: () => void;
  onQuickStartLastSquad: () => void;
  onStartNewWizard: () => void;
  enterSlideBack?: boolean;
}

export function HomeScreen({
  activeMatch,
  lastSquad,
  onOpenRules,
  onResumeMatch,
  onQuickStartLastSquad,
  onStartNewWizard,
  enterSlideBack = false,
}: HomeScreenProps) {
  const mascotCat = lastSquad?.players[0]?.cat ?? 'gules';
  const mascotColor = lastSquad?.players[0]?.color ?? 'blekit';

  const lastModeMeta = lastSquad
    ? GAME_MODES.find((m) => m.id === lastSquad.modeId) ?? GAME_MODES[1]
    : null;
  const lastModeLabel = lastModeMeta ? formatMatchesPl(lastModeMeta.matches) : '';

  // Strictly ONE primary button on HomeScreen: Resume > Quick Start > New Game
  const hasActiveMatch = Boolean(activeMatch);
  const hasLastSquad = Boolean(lastSquad);
  const newGameIsPrimary = !hasActiveMatch && !hasLastSquad;

  return (
    <div className="h-[100dvh] w-full overflow-hidden board-canvas paper-grain flex flex-col">
      <div
        className={`app-shell flex-1 min-h-0 safe-pt safe-pb flex flex-col justify-between gap-3 ${
          enterSlideBack ? 'animate-slide-fade-back' : ''
        }`}
      >
        {/* Clean top bar: install (when available) + rules "?" only (no audio icons) */}
        <header className="shrink-0 h-12 flex items-center justify-between gap-2">
          <div className="flex items-center min-w-0">
            <PWAInstallButton />
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              onOpenRules();
            }}
            aria-label="Zasady gry"
            className="w-11 h-11 rounded-2xl token-btn token-secondary flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B5AA6]"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        </header>

        {/* Hero mascot with shared subtle board-game motifs */}
        <main className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 text-center overflow-visible">
          <BrandMascotCluster cat={mascotCat} color={mascotColor} size="home" />

          <div className="relative z-10">
            <h1 className="font-display font-extrabold text-[42px] text-[#263038] tracking-tight leading-none">
              Kocie Oczka
            </h1>
            <p className="text-base font-bold text-[#453870] mt-2">
              Gra 4 kostkami dla rodzin
            </p>
          </div>

          {/* Saved group preview if exists */}
          {lastSquad && (
            <div className="relative z-10 flex flex-col items-center gap-2">
              <div className="flex items-center justify-center -space-x-2">
                {lastSquad.players.slice(0, 8).map((p) => (
                  <CatAvatar
                    key={p.id}
                    style={p.cat}
                    color={p.color}
                    className="w-10 h-10 ring-2 ring-[#F3EFFA] rounded-full"
                  />
                ))}
              </div>
              <p className="text-sm font-bold text-[#453870]">
                Ostatnia grupa: {formatPlayersPl(lastSquad.players.length)} · {lastModeLabel}
              </p>
            </div>
          )}
        </main>

        {/* Primary actions: strictly 1 primary lavender button */}
        <footer className="shrink-0 flex flex-col gap-2.5 pb-1">
          {activeMatch && (
            <button
              type="button"
              onClick={() => {
                playClick();
                onResumeMatch();
              }}
              className="w-full h-14 rounded-2xl token-btn token-primary font-display font-extrabold text-lg flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#6B5AA6]"
            >
              <RotateCcw className="w-5 h-5 shrink-0" />
              <span>
                {activeMatch.matchWinnerPhase
                  ? `Wznów turniej (Po partii ${activeMatch.tournamentCurrentMatch}/${activeMatch.tournamentTotalMatches})`
                  : activeMatch.phase === 'feeding'
                  ? `Wznów karmienie (Partia ${activeMatch.tournamentCurrentMatch}/${activeMatch.tournamentTotalMatches})`
                  : `Wznów turniej (Partia ${activeMatch.tournamentCurrentMatch}/${activeMatch.tournamentTotalMatches} · R${activeMatch.round})`}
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
              className={`w-full h-14 rounded-2xl token-btn font-display font-extrabold text-lg flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#6B5AA6] ${
                hasActiveMatch ? 'token-secondary' : 'token-primary'
              }`}
            >
              <Play className="w-5 h-5 fill-current shrink-0" />
              <span>Zagraj ostatnią grupą</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              playClick();
              onStartNewWizard();
            }}
            className={`w-full h-14 rounded-2xl token-btn font-display font-extrabold text-lg flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#6B5AA6] ${
              newGameIsPrimary ? 'token-primary' : 'token-secondary'
            }`}
          >
            <Users className="w-5 h-5 shrink-0" />
            <span>Nowa gra</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
