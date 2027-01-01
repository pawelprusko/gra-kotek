import { useEffect, useRef, useState } from 'react';
import { Home, RotateCcw, Sparkles } from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import { ConfettiCanvas } from './ConfettiCanvas';
import {
  ACCENT_PALETTES,
  formatMatchesPl,
  formatTournamentTargetPl,
  type EquippedGadgets,
  type GadgetId,
  type Player,
  type TargetWins,
} from '../game/types';
import { TrophyIcon } from '../game/avatarGadgets';
import {
  playClick,
  playTournamentChampionFanfare,
  setModalMusicMode,
} from '../game/audioEngine';
import { playVoiceClip, stopLongSpeech } from '../audio/mascotVoiceEngine';

interface SummaryScreenProps {
  players: Player[];
  targetWins: TargetWins;
  matchesPlayed: number;
  tournamentWinsByPlayer: Record<string, number>;
  ownedGadgetsByPlayer: Record<string, GadgetId[]>;
  equippedGadgetsByPlayer: Record<string, EquippedGadgets>;
  onPlayAgain: () => void;
  onGoHome: () => void;
  isRevealed?: boolean;
}

export interface TournamentRankingRow {
  player: Player;
  place: number;
  cups: number;
  gadgetCount: number;
}

/**
 * Dense ranking for the Tournament Winner Screen.
 * Guarantees every `player.id` appears EXACTLY ONCE with zero duplicates.
 */
export function computeTournamentStandings(
  players: Player[],
  tournamentWinsByPlayer: Record<string, number>,
  ownedGadgetsByPlayer: Record<string, GadgetId[]>
): {
  champions: Player[];
  rows: TournamentRankingRow[];
  topCups: number;
} {
  const seen = new Set<string>();
  const uniquePlayers = players.filter((p) => {
    if (seen.has(p.id)) return false;
    seen.add(p.id);
    return true;
  });

  const sorted = [...uniquePlayers].sort((a, b) => {
    const ca = tournamentWinsByPlayer[a.id] ?? 0;
    const cb = tournamentWinsByPlayer[b.id] ?? 0;
    if (cb !== ca) return cb - ca;
    const ga = (ownedGadgetsByPlayer[a.id] ?? []).length;
    const gb = (ownedGadgetsByPlayer[b.id] ?? []).length;
    if (gb !== ga) return gb - ga;
    return b.score - a.score;
  });

  const uniqueCups = Array.from(
    new Set(sorted.map((p) => tournamentWinsByPlayer[p.id] ?? 0))
  ).sort((a, b) => b - a);
  const topCups = uniqueCups[0] ?? 0;
  const champions =
    uniqueCups.length > 0
      ? sorted.filter((p) => (tournamentWinsByPlayer[p.id] ?? 0) === topCups)
      : [];

  const rows: TournamentRankingRow[] = sorted.map((player) => {
    const cups = tournamentWinsByPlayer[player.id] ?? 0;
    const place = uniqueCups.indexOf(cups) + 1;
    const gadgetCount = (ownedGadgetsByPlayer[player.id] ?? []).length;
    return { player, place, cups, gadgetCount };
  });

  return { champions, rows, topCups };
}

function joinNames(group: Player[]): string {
  if (group.length <= 1) return group[0]?.name ?? '';
  if (group.length === 2) return `${group[0].name} & ${group[1].name}`;
  return `${group.slice(0, -1).map((p) => p.name).join(', ')} & ${group[group.length - 1].name}`;
}

export function SummaryScreen({
  players,
  targetWins,
  matchesPlayed,
  tournamentWinsByPlayer,
  ownedGadgetsByPlayer,
  equippedGadgetsByPlayer,
  onPlayAgain,
  onGoHome,
  isRevealed = true,
}: SummaryScreenProps) {
  const [confettiKey, setConfettiKey] = useState(0);
  const fanfarePlayedRef = useRef(false);
  const voicePlayedRef = useRef(false);

  const { champions, rows, topCups } = computeTournamentStandings(
    players,
    tournamentWinsByPlayer,
    ownedGadgetsByPlayer
  );
  const isTie = champions.length > 1;

  useEffect(() => {
    if (!isRevealed) return;
    setModalMusicMode('victory');
    const fanfareTimer = window.setTimeout(() => {
      if (fanfarePlayedRef.current) return;
      fanfarePlayedRef.current = true;
      setConfettiKey(1);
      playTournamentChampionFanfare();
    }, 120);
    const voiceTimer = window.setTimeout(() => {
      if (voicePlayedRef.current) return;
      voicePlayedRef.current = true;
      playVoiceClip(isTie ? 'tournament_tie' : 'tournament_champion');
    }, 870);
    return () => {
      window.clearTimeout(fanfareTimer);
      window.clearTimeout(voiceTimer);
    };
  }, [isRevealed, isTie]);

  useEffect(() => {
    return () => {
      stopLongSpeech();
      setModalMusicMode('none');
    };
  }, []);
  const headline =
    players.length === 1
      ? 'Koniec turnieju!'
      : isTie
      ? `Remis na szczycie: ${joinNames(champions)}!`
      : `Mistrz Turnieju: ${champions[0]?.name ?? ''}!`;

  return (
    <div className="h-[100dvh] w-full overflow-hidden board-canvas paper-grain flex flex-col">
      <ConfettiCanvas activeKey={confettiKey} durationMs={4000} variant="victory" />

      {/* Ambient rotating golden sunburst behind the hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 flex items-start justify-center overflow-hidden pt-[36px]"
      >
        <div
          className={`w-[540px] h-[540px] rounded-full opacity-55 shrink-0 ${
            isRevealed ? 'animate-victory-sunburst-spin' : ''
          }`}
          style={{
            backgroundImage:
              'repeating-conic-gradient(from 0deg, rgba(245, 199, 79, 0.24) 0deg 14deg, rgba(245, 199, 79, 0) 14deg 30deg)',
            maskImage: 'radial-gradient(circle, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 68%)',
            WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 68%)',
          }}
        />
      </div>

      <div className="app-shell flex-1 min-h-0 safe-pt safe-pb flex flex-col gap-3 justify-between">
        {/* Header */}
        <header className="shrink-0 text-center">
          <p className="text-sm font-extrabold text-[#453870] tabular-nums">
            {targetWins === 1
              ? formatTournamentTargetPl(targetWins)
              : `${formatTournamentTargetPl(targetWins)} · ${formatMatchesPl(matchesPlayed)}`}
          </p>
          <h1 className="font-display font-extrabold text-[26px] sm:text-[29px] text-[#263038] leading-tight drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
            {headline}
          </h1>
        </header>

        <div className="flex-1 min-h-0 flex flex-col justify-center gap-3 overflow-y-auto no-scrollbar">
          {/* Hero section (NO 1-2-3 podium! Champions side-by-side in full outfits) */}
          <section
            aria-label="Zwycięzca turnieju"
            className={`shrink-0 bg-white rounded-3xl border-2 border-[#E6BD5A] border-b-[5px] border-b-[#C99B2E] px-3 py-4 flex flex-col items-center text-center gap-2 ${
              isRevealed ? 'animate-victory-card-glow' : 'shadow-[0_12px_28px_-14px_rgba(69,56,112,0.2)]'
            }`}
          >
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF4C9] border border-[#E6BD5A] text-[#6E4500] text-sm font-extrabold leading-none">
              <TrophyIcon className="w-5 h-5" />
              <span>
                {isTie ? 'Wspólny triumf!' : 'Wielki puchar'}
                {' · '}
                {topCups} {topCups === 1 ? 'wygrana' : topCups >= 2 && topCups <= 4 ? 'wygrane' : 'wygranych'}
              </span>
            </div>

            <div className="flex items-center justify-center gap-2.5 flex-wrap mt-0.5">
              {champions.map((champ) => (
                <div key={champ.id} className="flex flex-col items-center gap-1">
                  <div
                    style={{
                      borderColor: ACCENT_PALETTES[champ.color].accent,
                      backgroundColor: ACCENT_PALETTES[champ.color].soft,
                    }}
                    className={`${
                      champions.length === 1
                        ? 'w-[156px] h-[156px] sm:w-[172px] sm:h-[172px]'
                        : champions.length === 2
                        ? 'w-[116px] h-[116px] sm:w-[124px] sm:h-[124px]'
                        : 'w-[96px] h-[96px]'
                    } rounded-full border-[4px] flex items-center justify-center p-0.5 shadow-md`}
                  >
                    <CatAvatar
                      style={champ.cat}
                      color={champ.color}
                      equipped={equippedGadgetsByPlayer[champ.id]}
                      gadgetMode="full"
                      className={`w-full h-full ${isRevealed ? 'animate-gentle-bob' : ''}`}
                    />
                  </div>
                  <p className="font-display font-extrabold text-xl text-[#263038] leading-tight">
                    {champ.name}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Compact Tournament Standings List (strictly every player.id exactly ONCE) */}
          <section
            aria-label="Klasyfikacja turnieju"
            className="flex-1 min-h-0 overflow-y-auto no-scrollbar bg-white/95 rounded-2xl border-2 border-[#D2C9E8] p-2.5 flex flex-col gap-1.5"
          >
            <p className="text-xs font-extrabold text-[#453870] uppercase tracking-wide px-1 leading-none">
              Tabela końcowa
            </p>
            {rows.map(({ player, place, cups, gadgetCount }) => {
              const isChamp = place === 1;
              return (
                <div
                  key={player.id}
                  className={`rounded-2xl border-2 px-2.5 py-1.5 flex items-center justify-between gap-2 shrink-0 ${
                    isChamp
                      ? 'bg-[#FFF8DF] border-[#E6BD5A]'
                      : 'bg-white border-[#DCD6EA]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 text-center font-display font-extrabold text-base text-[#453870] tabular-nums shrink-0">
                      {place}.
                    </span>
                    <CatAvatar
                      style={player.cat}
                      color={player.color}
                      equipped={equippedGadgetsByPlayer[player.id]}
                      gadgetMode="compact"
                      className="w-11 h-11 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-base font-extrabold text-[#263038] leading-tight truncate">
                        {player.name}
                      </p>
                      <p className="text-xs font-bold text-[#52606A] leading-tight inline-flex items-center gap-1 tabular-nums">
                        <Sparkles className="w-3 h-3 text-[#6B5AA6] shrink-0" />
                        <span>
                          {gadgetCount}{' '}
                          {gadgetCount === 1
                            ? 'gadżet'
                            : gadgetCount >= 2 && gadgetCount <= 4
                            ? 'gadżety'
                            : 'gadżetów'}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 font-display font-extrabold text-xl text-[#6E4500] tabular-nums shrink-0">
                    <TrophyIcon className="w-5 h-5" />
                    <span>{cups}</span>
                  </div>
                </div>
              );
            })}
          </section>
        </div>

        {/* Bottom CTAs */}
        <footer className="shrink-0 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              playClick();
              onPlayAgain();
            }}
            className="w-full h-14 rounded-2xl token-btn token-primary font-display font-extrabold text-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Nowy turniej (ta sama grupa)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              onGoHome();
            }}
            className="w-full h-12 rounded-2xl token-btn token-secondary text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-5 h-5" />
            <span>Zakończ rozgrywkę</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
