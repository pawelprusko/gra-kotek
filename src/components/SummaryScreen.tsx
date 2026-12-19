import { useEffect, useState } from 'react';
import { Crown, RotateCcw, Sparkles, Users } from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import { ConfettiCanvas } from './ConfettiCanvas';
import {
  ACCENT_PALETTES,
  formatRollsPl,
  formatRoundsPl,
  type Player,
} from '../game/types';
import { playClick } from '../game/audioEngine';

interface SummaryScreenProps {
  players: Player[];
  roundsPlayed: number;
  onPlayAgain: () => void;
  onNewGame: () => void;
}

export function SummaryScreen({
  players,
  roundsPlayed,
  onPlayAgain,
  onNewGame,
}: SummaryScreenProps) {
  const [confettiKey, setConfettiKey] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setConfettiKey(1), 220);
    return () => window.clearTimeout(t);
  }, []);

  const ranked = [...players].sort((a, b) => b.score - a.score);
  const topScore = ranked[0]?.score ?? 0;
  const hasAnyPoints = topScore > 0;
  const winners = ranked.filter((p) => p.score === topScore);

  const totalRolls = players.reduce((s, p) => s + p.turnsPlayed, 0);
  const totalPairs = players.reduce((s, p) => s + p.stats.pairs, 0);
  const totalTriples = players.reduce((s, p) => s + p.stats.triples, 0);
  const totalQuads = players.reduce((s, p) => s + p.stats.quads, 0);
  const totalTwoPairs = players.reduce((s, p) => s + p.stats.twoPairs, 0);
  const totalBonuses = players.reduce((s, p) => s + p.stats.bonusPoints, 0);

  const getPlace = (score: number) => ranked.findIndex((x) => x.score === score) + 1;

  // Podium slots: 2nd | 1st | 3rd (cascading entrance 3rd -> 2nd -> 1st)
  const first = ranked[0];
  const second = ranked[1];
  const third = ranked[2];

  return (
    <div className="h-[100dvh] w-full overflow-hidden pastel-canvas flex flex-col">
      <ConfettiCanvas activeKey={confettiKey} durationMs={3200} />

      <div className="flex-1 min-h-0 w-full max-w-xl lg:max-w-3xl mx-auto px-3.5 sm:px-5 safe-pt safe-pb flex flex-col gap-2.5 sm:gap-3 justify-between">
        {/* Header */}
        <header className="shrink-0 text-center">
          <p className="text-[11px] sm:text-xs font-bold text-[#8A7480] tabular-nums">
            {formatRoundsPl(roundsPlayed)} · {formatRollsPl(totalRolls)}
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#3A2E35] leading-tight">
            Podium Kocich Oczek
          </h1>
        </header>

        {/* Podium (cascading 3rd -> 2nd -> 1st) */}
        <section className="shrink-0 bg-white rounded-3xl border-2 border-[#F3DCE6] px-3 pt-3.5 pb-3 sm:p-4 shadow-[0_12px_28px_-14px_rgba(140,86,112,0.18)]">
          {ranked.length >= 3 ? (
            <div className="grid grid-cols-3 items-end gap-2">
              {/* 2nd place */}
              {second && (
                <div
                  style={{ animationDelay: '260ms' }}
                  className="flex flex-col items-center text-center animate-podium-rise"
                >
                  <CatAvatar style={second.cat} color={second.color} className="w-12 h-12 sm:w-14 sm:h-14" />
                  <p className="text-xs font-extrabold text-[#3A2E35] truncate max-w-full mt-0.5">
                    {second.name}
                  </p>
                  <div className="w-full h-14 sm:h-16 mt-1 rounded-t-2xl bg-[#F2EEF6] border-t-2 border-x-2 border-[#D7CEE2] flex flex-col items-center justify-center">
                    <span className="font-display font-extrabold text-sm text-[#6E5C82] leading-none">
                      {getPlace(second.score)}.
                    </span>
                    <span className="font-display font-extrabold text-lg text-[#3A2E35] tabular-nums leading-tight">
                      {second.score} pkt
                    </span>
                  </div>
                </div>
              )}

              {/* 1st place */}
              {first && (
                <div
                  style={{ animationDelay: '520ms' }}
                  className="flex flex-col items-center text-center animate-podium-rise"
                >
                  <div className="relative animate-gentle-bob">
                    {hasAnyPoints && (
                      <Crown className="w-6 h-6 fill-[#FFE082] stroke-[#B87D10] mx-auto -mb-1" />
                    )}
                    <CatAvatar style={first.cat} color={first.color} className="w-16 h-16 sm:w-20 sm:h-20" />
                  </div>
                  <p className="text-xs sm:text-sm font-extrabold text-[#3A2E35] truncate max-w-full mt-0.5">
                    {winners.length > 1 && hasAnyPoints
                      ? winners.map((w) => w.name).join(' & ')
                      : first.name}
                  </p>
                  <div className="w-full h-20 sm:h-24 mt-1 rounded-t-2xl bg-gradient-to-b from-[#FFF5CC] to-[#FFE79E] border-t-2 border-x-2 border-[#E6B229] flex flex-col items-center justify-center shadow-xs">
                    <span className="font-display font-extrabold text-sm text-[#9E6E15] leading-none">
                      1.
                    </span>
                    <span className="font-display font-extrabold text-2xl text-[#6E4906] tabular-nums leading-tight">
                      {first.score} pkt
                    </span>
                  </div>
                </div>
              )}

              {/* 3rd place */}
              {third && (
                <div
                  style={{ animationDelay: '60ms' }}
                  className="flex flex-col items-center text-center animate-podium-rise"
                >
                  <CatAvatar style={third.cat} color={third.color} className="w-11 h-11 sm:w-13 sm:h-13" />
                  <p className="text-xs font-extrabold text-[#3A2E35] truncate max-w-full mt-0.5">
                    {third.name}
                  </p>
                  <div className="w-full h-11 sm:h-13 mt-1 rounded-t-2xl bg-[#FFF1E8] border-t-2 border-x-2 border-[#EFCAB2] flex flex-col items-center justify-center">
                    <span className="font-display font-extrabold text-xs text-[#A3643B] leading-none">
                      {getPlace(third.score)}.
                    </span>
                    <span className="font-display font-extrabold text-base text-[#3A2E35] tabular-nums leading-tight">
                      {third.score} pkt
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* 1-2 players winner spotlight */
            <div className="flex flex-col items-center text-center gap-1 py-1 animate-podium-rise">
              {hasAnyPoints && (
                <div className="flex items-center gap-1 text-[#A8740B] text-xs font-extrabold">
                  <Crown className="w-4 h-4 fill-[#FFE082] stroke-[#B87D10]" />
                  <span>{players.length === 1 ? 'Twój wynik' : winners.length > 1 ? 'Remis!' : 'Zwycięzca'}</span>
                </div>
              )}
              <div className="flex items-center justify-center -space-x-2 animate-gentle-bob">
                {winners.map((w) => (
                  <CatAvatar key={w.id} style={w.cat} color={w.color} className="w-16 h-16 sm:w-20 sm:h-20" />
                ))}
              </div>
              <p className="font-display font-extrabold text-xl text-[#3A2E35] leading-tight">
                {winners.map((w) => w.name).join(' & ')}
              </p>
              <p className="font-display font-extrabold text-3xl text-[#E05A97] tabular-nums leading-none">
                {topScore} <span className="text-lg text-[#8A7480]">pkt</span>
              </p>
            </div>
          )}
        </section>

        {/* Compact Game Totals Strip */}
        <section className="shrink-0 grid grid-cols-5 gap-1.5 bg-white/85 border border-[#F0DFE5] rounded-2xl px-2 py-2 text-center">
          <div>
            <p className="font-display font-extrabold text-base text-[#3A2E35] tabular-nums leading-none">
              {totalPairs}
            </p>
            <p className="text-[10px] font-bold text-[#8A7480] mt-0.5 leading-none">Par</p>
          </div>
          <div>
            <p className="font-display font-extrabold text-base text-[#3A2E35] tabular-nums leading-none">
              {totalTriples}
            </p>
            <p className="text-[10px] font-bold text-[#8A7480] mt-0.5 leading-none">Trójek</p>
          </div>
          <div>
            <p className="font-display font-extrabold text-base text-[#3A2E35] tabular-nums leading-none">
              {totalQuads}
            </p>
            <p className="text-[10px] font-bold text-[#8A7480] mt-0.5 leading-none">Czwórek</p>
          </div>
          <div>
            <p className="font-display font-extrabold text-base text-[#3A2E35] tabular-nums leading-none">
              {totalTwoPairs}
            </p>
            <p className="text-[10px] font-bold text-[#8A7480] mt-0.5 leading-none">2 par</p>
          </div>
          <div>
            <p className="font-display font-extrabold text-base text-[#B87D10] tabular-nums leading-none flex items-center justify-center gap-0.5">
              <Sparkles className="w-3 h-3" />+{totalBonuses}
            </p>
            <p className="text-[10px] font-bold text-[#8A7480] mt-0.5 leading-none">Bonusy</p>
          </div>
        </section>

        {/* Detailed player table (scrollable only for 5-8 players) */}
        <section className="flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col gap-1.5">
          {ranked.map((player) => {
            const pal = ACCENT_PALETTES[player.color];
            const place = getPlace(player.score);
            const isLeader = player.score === topScore && hasAnyPoints;
            return (
              <div
                key={player.id}
                style={{
                  backgroundColor: isLeader ? pal.soft : '#FFFFFF',
                  borderColor: isLeader ? '#E6B229' : '#F0DFE5',
                }}
                className="rounded-2xl border-2 px-3 py-1.5 flex items-center justify-between gap-2 shrink-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    style={{ color: isLeader ? '#9E6E15' : '#8A7680' }}
                    className="w-5 text-center font-display font-extrabold text-base tabular-nums shrink-0"
                  >
                    {place}.
                  </span>
                  <CatAvatar style={player.cat} color={player.color} className="w-9 h-9 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-[#3A2E35] truncate leading-tight">
                      {player.name}
                    </p>
                    <p className="text-[10px] font-semibold text-[#8A7680] truncate leading-tight tabular-nums">
                      P:{player.stats.pairs} · T:{player.stats.triples} · C:{player.stats.quads} · 2P:{player.stats.twoPairs} · Bonus:+{player.stats.bonusPoints}
                    </p>
                  </div>
                </div>
                <span
                  style={{ color: isLeader ? '#8A6008' : '#3A2E35' }}
                  className="font-display font-extrabold text-xl tabular-nums shrink-0"
                >
                  {player.score} <span className="text-[11px] font-bold text-[#8A7680]">pkt</span>
                </span>
              </div>
            );
          })}
        </section>

        {/* Bottom CTAs */}
        <footer className="shrink-0 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              playClick();
              onPlayAgain();
            }}
            className="w-full h-13 rounded-2xl bg-[#E05A97] hover:bg-[#C94682] active:scale-[0.98] text-white font-display font-extrabold text-lg flex items-center justify-center gap-2 shadow-[0_8px_20px_-8px_rgba(224,90,151,0.62)] transition-all cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Zagraj ponownie (ta sama ekipa)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              onNewGame();
            }}
            className="w-full h-11 rounded-2xl bg-white border-2 border-[#EFE0E5] hover:bg-[#FDF6F9] text-[#5C4953] text-sm font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Users className="w-4 h-4" />
            <span>Nowa gra / Zmień graczy</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
