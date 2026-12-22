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
import { playClick, setModalMusicMode } from '../game/audioEngine';
import { playVoiceClip, stopLongSpeech } from '../audio/mascotVoiceEngine';

interface SummaryScreenProps {
  players: Player[];
  roundsPlayed: number;
  onPlayAgain: () => void;
  onNewGame: () => void;
  isRevealed?: boolean;
}

export function SummaryScreen({
  players,
  roundsPlayed,
  onPlayAgain,
  onNewGame,
  isRevealed = true,
}: SummaryScreenProps) {
  const [confettiKey, setConfettiKey] = useState(0);

  useEffect(() => {
    if (!isRevealed) return;
    setModalMusicMode('victory');
    const confettiTimer = window.setTimeout(() => setConfettiKey(1), 160);
    const voiceTimer = window.setTimeout(() => {
      playVoiceClip('victory_1');
    }, 320);
    return () => {
      window.clearTimeout(confettiTimer);
      window.clearTimeout(voiceTimer);
    };
  }, [isRevealed]);

  // Cleanly stop victory music and speech when leaving SummaryScreen
  useEffect(() => {
    return () => {
      stopLongSpeech();
      setModalMusicMode('none');
    };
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

  const first = ranked[0];
  const second = ranked[1];
  const third = ranked[2];

  return (
    <div className="h-[100dvh] w-full overflow-hidden board-canvas paper-grain flex flex-col">
      <ConfettiCanvas activeKey={confettiKey} durationMs={3800} variant="victory" />

      {/* Ambient rotating golden sunburst behind the podium (reduced-motion safe) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 flex items-start justify-center overflow-hidden pt-[48px]"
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

      <div className="app-shell flex-1 min-h-0 safe-pt safe-pb flex flex-col gap-2.5 justify-between">
        {/* Header */}
        <header className="shrink-0 text-center">
          <p className="text-sm font-bold text-[#453870] tabular-nums">
            {formatRoundsPl(roundsPlayed)} · {formatRollsPl(totalRolls)}
          </p>
          <h1 className="font-display font-extrabold text-[30px] text-[#263038] leading-tight drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
            Koniec gry!
          </h1>
        </header>

        {/* Podium (cascading 3rd -> 2nd -> 1st) with celebratory golden glow */}
        <section
          className={`shrink-0 bg-white rounded-3xl border-2 border-[#E6BD5A] border-b-[5px] border-b-[#C99B2E] px-2.5 pt-3 pb-2.5 ${
            isRevealed ? 'animate-victory-card-glow' : 'shadow-[0_12px_28px_-14px_rgba(69,56,112,0.2)]'
          }`}
        >
          {ranked.length >= 3 ? (
            <div className="grid grid-cols-3 items-end gap-2">
              {/* 2nd place */}
              {second && (
                <div
                  style={{ animationDelay: '260ms' }}
                  className={`flex flex-col items-center text-center ${
                    isRevealed ? 'animate-podium-rise' : 'opacity-0'
                  }`}
                >
                  <CatAvatar style={second.cat} color={second.color} className="w-12 h-12" />
                  <p className="text-sm font-extrabold text-[#263038] max-w-full mt-0.5 leading-tight">
                    {second.name}
                  </p>
                  <div className="w-full h-14 mt-1 rounded-t-2xl bg-[#F0EEF5] border-t-2 border-x-2 border-[#CBC4DC] flex flex-col items-center justify-center">
                    <span className="font-display font-extrabold text-sm text-[#453870] leading-none">
                      {getPlace(second.score)}.
                    </span>
                    <span className="font-display font-extrabold text-lg text-[#263038] tabular-nums leading-tight">
                      {second.score} pkt
                    </span>
                  </div>
                </div>
              )}

              {/* 1st place */}
              {first && (
                <div
                  style={{ animationDelay: '520ms' }}
                  className={`flex flex-col items-center text-center ${
                    isRevealed ? 'animate-podium-rise' : 'opacity-0'
                  }`}
                >
                  <div className={`relative ${isRevealed ? 'animate-gentle-bob' : ''}`}>
                    {hasAnyPoints && (
                      <Crown className="w-6 h-6 fill-[#F5C74F] stroke-[#9E6E08] mx-auto -mb-1" />
                    )}
                    <CatAvatar style={first.cat} color={first.color} className="w-16 h-16" />
                  </div>
                  <p className="text-sm font-extrabold text-[#263038] max-w-full mt-0.5 leading-tight">
                    {winners.length > 1 && hasAnyPoints
                      ? winners.map((w) => w.name).join(' & ')
                      : first.name}
                  </p>
                  <div className="w-full h-20 mt-1 rounded-t-2xl bg-gradient-to-b from-[#FFF5CC] to-[#FFE79E] border-t-2 border-x-2 border-[#E8A828] flex flex-col items-center justify-center shadow-xs">
                    <span className="font-display font-extrabold text-sm text-[#6E4500] leading-none">
                      1.
                    </span>
                    <span className="font-display font-extrabold text-2xl text-[#6E4500] tabular-nums leading-tight">
                      {first.score} pkt
                    </span>
                  </div>
                </div>
              )}

              {/* 3rd place */}
              {third && (
                <div
                  style={{ animationDelay: '60ms' }}
                  className={`flex flex-col items-center text-center ${
                    isRevealed ? 'animate-podium-rise' : 'opacity-0'
                  }`}
                >
                  <CatAvatar style={third.cat} color={third.color} className="w-11 h-11" />
                  <p className="text-sm font-extrabold text-[#263038] max-w-full mt-0.5 leading-tight">
                    {third.name}
                  </p>
                  <div className="w-full h-12 mt-1 rounded-t-2xl bg-[#FBF2EB] border-t-2 border-x-2 border-[#E5C9B4] flex flex-col items-center justify-center">
                    <span className="font-display font-extrabold text-sm text-[#7A3F1A] leading-none">
                      {getPlace(third.score)}.
                    </span>
                    <span className="font-display font-extrabold text-base text-[#263038] tabular-nums leading-tight">
                      {third.score} pkt
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* 1-2 players spotlight */
            <div
              className={`flex flex-col items-center text-center gap-1 py-1 ${
                isRevealed ? 'animate-podium-rise' : 'opacity-0'
              }`}
            >
              {hasAnyPoints && (
                <div className="flex items-center gap-1 text-[#6E4500] text-base font-extrabold">
                  <Crown className="w-5 h-5 fill-[#F5C74F] stroke-[#9E6E08]" />
                  <span>{players.length === 1 ? 'Twój wynik' : winners.length > 1 ? 'Remis!' : '1. miejsce'}</span>
                </div>
              )}
              <div className={`flex items-center justify-center -space-x-2 ${isRevealed ? 'animate-gentle-bob' : ''}`}>
                {winners.map((w) => (
                  <CatAvatar key={w.id} style={w.cat} color={w.color} className="w-16 h-16" />
                ))}
              </div>
              <p className="font-display font-extrabold text-2xl text-[#263038] leading-tight">
                {winners.map((w) => w.name).join(' & ')}
              </p>
              <p className="font-display font-extrabold text-3xl text-[#6B5AA6] tabular-nums leading-none">
                {topScore} <span className="text-lg text-[#453870]">pkt</span>
              </p>
            </div>
          )}
        </section>

        {/* Compact Game Totals Strip */}
        <section className="shrink-0 grid grid-cols-5 gap-1 bg-white/95 border-2 border-[#D2C9E8] rounded-2xl px-1.5 py-2 text-center">
          <div>
            <p className="font-display font-extrabold text-lg text-[#263038] tabular-nums leading-none">
              {totalPairs}
            </p>
            <p className="text-xs font-bold text-[#453870] mt-0.5 leading-none">Pary</p>
          </div>
          <div>
            <p className="font-display font-extrabold text-lg text-[#263038] tabular-nums leading-none">
              {totalTriples}
            </p>
            <p className="text-xs font-bold text-[#453870] mt-0.5 leading-none">Trójki</p>
          </div>
          <div>
            <p className="font-display font-extrabold text-lg text-[#263038] tabular-nums leading-none">
              {totalQuads}
            </p>
            <p className="text-xs font-bold text-[#453870] mt-0.5 leading-none">4-ki</p>
          </div>
          <div>
            <p className="font-display font-extrabold text-lg text-[#263038] tabular-nums leading-none">
              {totalTwoPairs}
            </p>
            <p className="text-xs font-bold text-[#453870] mt-0.5 leading-none">2 pary</p>
          </div>
          <div>
            <p className="font-display font-extrabold text-lg text-[#1E5A40] tabular-nums leading-none flex items-center justify-center gap-0.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#2E8B63]" />+{totalBonuses}
            </p>
            <p className="text-xs font-bold text-[#1E5A40] mt-0.5 leading-none">Bonus</p>
          </div>
        </section>

        {/* Detailed player table */}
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
                  borderColor: isLeader ? pal.border : '#DCD6EA',
                }}
                className="rounded-2xl border-2 px-3 py-1.5 flex items-center justify-between gap-2 shrink-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    style={{ color: isLeader ? '#6E4500' : '#453870' }}
                    className="w-6 text-center font-display font-extrabold text-lg tabular-nums shrink-0"
                  >
                    {place}.
                  </span>
                  <CatAvatar style={player.cat} color={player.color} className="w-10 h-10 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-base font-extrabold text-[#263038] leading-tight">
                      {player.name}
                    </p>
                    <p className="text-xs font-bold text-[#52606A] leading-tight tabular-nums">
                      P:{player.stats.pairs} · T:{player.stats.triples} · C:{player.stats.quads} · +{player.stats.bonusPoints}
                    </p>
                  </div>
                </div>
                <span className="font-display font-extrabold text-2xl text-[#263038] tabular-nums shrink-0">
                  {player.score} <span className="text-sm font-bold text-[#52606A]">pkt</span>
                </span>
              </div>
            );
          })}
        </section>

        {/* Bottom CTAs: 1 primary + 1 secondary in lavender */}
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
            <span>Zagraj ponownie</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              onNewGame();
            }}
            className="w-full h-12 rounded-2xl token-btn token-secondary text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Users className="w-5 h-5" />
            <span>Nowa gra</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
