import { ArrowLeft, Crown, RotateCcw, Users } from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import {
  ACCENT_PALETTES,
  COMBO_META,
  type Player,
} from '../game/types';
import { playTapSound } from '../game/sound';

interface SummaryScreenProps {
  players: Player[];
  round: number;
  soundEnabled: boolean;
  onPlayAgain: () => void;
  onResumeGame: () => void;
  onEditPlayers: () => void;
}

export function SummaryScreen({
  players,
  round,
  soundEnabled,
  onPlayAgain,
  onResumeGame,
  onEditPlayers,
}: SummaryScreenProps) {
  const ranked = players
    .map((p, originalIndex) => ({ player: p, originalIndex }))
    .sort((a, b) => b.player.score - a.player.score);

  const topScore = ranked[0]?.player.score ?? 0;
  const winners = ranked.filter((item) => item.player.score === topScore);
  const isTie = winners.length > 1 && topScore > 0;
  const hasAnyPoints = topScore > 0;

  const displayName = (p: Player, idx: number) => p.name.trim() || `Gracz ${idx + 1}`;

  const roundsLabel =
    round === 1 ? '1 runda' : round < 5 ? `${round} rundy` : `${round} rund`;

  const totalTurns = players.reduce((acc, p) => acc + p.turnsPlayed, 0);

  return (
    <div className="h-[100dvh] w-full overflow-hidden pastel-canvas flex flex-col">
      <div className="flex-1 min-h-0 w-full max-w-xl lg:max-w-3xl mx-auto px-4 safe-pt safe-pb flex flex-col gap-2 sm:gap-3.5 justify-between">
        {/* Header */}
        <header className="shrink-0 text-center">
          <p className="text-[11px] sm:text-xs font-bold text-[#8A7480] tabular-nums">
            {roundsLabel} · {totalTurns} {totalTurns === 1 ? 'rzut' : totalTurns < 5 && totalTurns > 0 ? 'rzuty' : 'rzutów'}
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#3A2E35] leading-tight">
            Podsumowanie gry
          </h1>
        </header>

        {/* Winner spotlight */}
        <section className="shrink-0 bg-white rounded-3xl border-2 border-[#F3DCE6] px-4 py-3 sm:p-5 flex flex-col items-center text-center shadow-[0_10px_24px_-12px_rgba(140,86,112,0.16)]">
          <div className="flex items-center justify-center gap-1.5 text-[#D99B26] mb-0.5">
            <Crown className="w-4 h-4 sm:w-5 sm:h-5 fill-[#FFE08A] stroke-[#C98A1A]" />
            <span className="text-xs font-extrabold tracking-wide text-[#9E6E15]">
              {!hasAnyPoints
                ? 'Koniec gry'
                : players.length === 1
                ? 'Twój wynik'
                : isTie
                ? 'Remis na 1. miejscu!'
                : 'Zwycięzca'}
            </span>
          </div>

          <div className="flex items-center justify-center -space-x-2 my-0.5 animate-gentle-bob">
            {winners.slice(0, 4).map((w) => (
              <CatAvatar
                key={w.player.id}
                style={w.player.cat}
                color={w.player.color}
                className={winners.length === 1 ? 'w-16 h-16 sm:w-24 sm:h-24' : 'w-12 h-12 sm:w-16 sm:h-16'}
              />
            ))}
          </div>

          <p className="font-display font-extrabold text-lg sm:text-2xl text-[#3A2E35] leading-tight truncate max-w-full">
            {winners.map((w) => displayName(w.player, w.originalIndex)).join(' & ')}
          </p>
          <p className="font-display font-extrabold text-2xl sm:text-4xl text-[#E05A97] tabular-nums leading-none mt-0.5">
            {topScore} <span className="text-base sm:text-xl text-[#8A7480]">pkt</span>
          </p>
        </section>

        {/* Full ranking list */}
        <section className="flex-1 min-h-0 flex flex-col justify-center gap-1.5 sm:gap-2 overflow-hidden">
          {ranked.map((item, rankIdx) => {
            const { player, originalIndex } = item;
            const pal = ACCENT_PALETTES[player.color];
            const isLeader = player.score === topScore && hasAnyPoints;

            // Compute shared rank number for ties
            const place =
              rankIdx > 0 && ranked[rankIdx - 1].player.score === player.score
                ? ranked.findIndex((x) => x.player.score === player.score) + 1
                : rankIdx + 1;

            return (
              <div
                key={player.id}
                style={{
                  backgroundColor: isLeader ? pal.soft : '#FFFFFF',
                  borderColor: isLeader ? pal.border : '#F0DFE5',
                }}
                className="rounded-2xl border-2 px-3 py-1.5 sm:px-4 sm:py-2.5 flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                  <span
                    style={{ color: isLeader ? pal.text : '#8A7680' }}
                    className="w-5 text-center font-display font-extrabold text-base sm:text-lg tabular-nums shrink-0"
                  >
                    {place}.
                  </span>
                  <CatAvatar
                    style={player.cat}
                    color={player.color}
                    className="w-9 h-9 sm:w-11 sm:h-11 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-extrabold text-[#3A2E35] truncate leading-tight">
                      {displayName(player, originalIndex)}
                    </p>
                    <p className="text-[11px] sm:text-xs font-semibold text-[#8A7680] truncate leading-tight tabular-nums">
                      {player.bestTurn
                        ? `Najlepszy: ${COMBO_META[player.bestTurn.combo].label} (+${player.bestTurn.points} pkt)`
                        : 'Brak zdobytych punktów'}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 flex items-baseline gap-1">
                  <span
                    style={{ color: isLeader ? pal.text : '#3A2E35' }}
                    className="font-display font-extrabold text-xl sm:text-3xl tabular-nums leading-none"
                  >
                    {player.score}
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold text-[#8A7680]">pkt</span>
                </div>
              </div>
            );
          })}
        </section>

        {/* Bottom action buttons */}
        <footer className="shrink-0 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              playTapSound(soundEnabled);
              onPlayAgain();
            }}
            className="w-full h-12 sm:h-14 rounded-2xl bg-[#E05A97] hover:bg-[#C94682] active:scale-[0.98] text-white font-display font-extrabold text-lg sm:text-xl flex items-center justify-center gap-2 shadow-[0_8px_20px_-8px_rgba(224,90,151,0.65)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#E05A97]"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Zagraj ponownie</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                playTapSound(soundEnabled);
                onResumeGame();
              }}
              className="h-11 sm:h-12 rounded-2xl bg-white border-2 border-[#EFE0E5] hover:bg-[#FDF6F9] text-[#5C4953] text-sm font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Wróć do gry</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTapSound(soundEnabled);
                onEditPlayers();
              }}
              className="h-11 sm:h-12 rounded-2xl bg-white border-2 border-[#EFE0E5] hover:bg-[#FDF6F9] text-[#5C4953] text-sm font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97]"
            >
              <Users className="w-4 h-4" />
              <span>Zmień graczy</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
