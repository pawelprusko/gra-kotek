import { useState } from 'react';
import { Check, HelpCircle, Play, Volume2, VolumeX } from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import {
  ACCENT_ORDER,
  ACCENT_PALETTES,
  CAT_STYLES,
  type AccentColorId,
  type CatStyleId,
  type Player,
} from '../game/types';
import { playSelectSound, playTapSound } from '../game/sound';

interface SetupScreenProps {
  playerCount: number;
  players: Player[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenRules: () => void;
  onChangeCount: (count: number) => void;
  onUpdatePlayer: (index: number, patch: Partial<Pick<Player, 'name' | 'color' | 'cat'>>) => void;
  onStartGame: () => void;
}

export function SetupScreen({
  playerCount,
  players,
  soundEnabled,
  onToggleSound,
  onOpenRules,
  onChangeCount,
  onUpdatePlayer,
  onStartGame,
}: SetupScreenProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const safeIndex = Math.min(selectedIndex, playerCount - 1);
  const activePlayer = players[safeIndex];
  const activePalette = ACCENT_PALETTES[activePlayer.color];

  const handleCountClick = (count: number) => {
    playTapSound(soundEnabled);
    onChangeCount(count);
    if (selectedIndex >= count) {
      setSelectedIndex(count - 1);
    }
  };

  const handleCatSelect = (cat: CatStyleId) => {
    playTapSound(soundEnabled);
    onUpdatePlayer(safeIndex, { cat });
  };

  const handleColorSelect = (color: AccentColorId) => {
    playTapSound(soundEnabled);
    onUpdatePlayer(safeIndex, { color });
  };

  const handleStart = () => {
    playSelectSound(soundEnabled);
    onStartGame();
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden pastel-canvas flex flex-col">
      <div className="flex-1 min-h-0 w-full max-w-xl lg:max-w-3xl mx-auto px-4 safe-pt safe-pb flex flex-col gap-2.5 sm:gap-4 justify-between">
        {/* Top bar */}
        <header className="flex items-center justify-between shrink-0 h-12 sm:h-14">
          <button
            type="button"
            onClick={() => {
              playTapSound(soundEnabled);
              onOpenRules();
            }}
            aria-label="Instrukcja gry"
            className="w-11 h-11 rounded-2xl bg-white/80 border border-[#F0DFE5] flex items-center justify-center text-[#6B5761] hover:bg-white active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97]"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <CatAvatar style="bow" color="rose" className="w-9 h-9 sm:w-10 sm:h-10 shrink-0" />
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[#3A2E35] whitespace-nowrap">
              Kotek Gules
            </h1>
          </div>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Wycisz dźwięk' : 'Włącz dźwięk'}
            className="w-11 h-11 rounded-2xl bg-white/80 border border-[#F0DFE5] flex items-center justify-center text-[#6B5761] hover:bg-white active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97]"
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </header>

        {/* Main setup stack */}
        <main className="flex-1 min-h-0 flex flex-col gap-2.5 sm:gap-3.5 justify-center">
          {/* Player count selector */}
          <section className="shrink-0">
            <div className="flex items-center justify-between mb-1.5 px-0.5">
              <span className="text-xs sm:text-sm font-bold text-[#6E5B64]">Liczba graczy</span>
              <span className="text-xs font-semibold text-[#8A7680] tabular-nums">
                {playerCount === 1 ? '1 gracz' : `${playerCount} graczy`}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2 p-1.5 bg-white/85 rounded-2xl border border-[#F0DFE5]">
              {[1, 2, 3, 4].map((num) => {
                const isActive = playerCount === num;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleCountClick(num)}
                    className={`min-h-[44px] sm:min-h-[48px] rounded-xl font-display font-bold text-xl tabular-nums transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97] ${
                      isActive
                        ? 'bg-[#E05A97] text-white shadow-sm'
                        : 'text-[#5C4A53] hover:bg-[#FDF2F7]'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Player tabs strip */}
          <section className="shrink-0">
            <div
              className={`grid gap-2 ${
                playerCount === 1
                  ? 'grid-cols-1'
                  : playerCount === 2
                  ? 'grid-cols-2'
                  : playerCount === 3
                  ? 'grid-cols-3'
                  : 'grid-cols-4'
              }`}
            >
              {players.slice(0, playerCount).map((player, idx) => {
                const pal = ACCENT_PALETTES[player.color];
                const isSelected = idx === safeIndex;
                return (
                  <button
                    key={player.id}
                    type="button"
                    onClick={() => {
                      playTapSound(soundEnabled);
                      setSelectedIndex(idx);
                    }}
                    style={{
                      backgroundColor: isSelected ? pal.soft : 'rgba(255,255,255,0.82)',
                      borderColor: isSelected ? pal.accent : '#F0DFE5',
                    }}
                    className={`min-h-[70px] sm:min-h-[82px] px-1.5 py-2 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97] ${
                      isSelected ? 'shadow-sm' : 'hover:bg-white'
                    }`}
                  >
                    <CatAvatar style={player.cat} color={player.color} className="w-10 h-10 sm:w-12 sm:h-12" />
                    <span
                      style={{ color: isSelected ? pal.text : '#5A4851' }}
                      className="text-xs font-extrabold truncate max-w-full px-1 leading-none"
                    >
                      {player.name.trim() || `Gracz ${idx + 1}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Active player customization card */}
          <section
            style={{ borderColor: activePalette.border }}
            className="flex-1 min-h-0 max-h-[380px] bg-white rounded-3xl border-2 p-3.5 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-4 shadow-[0_8px_24px_-12px_rgba(140,86,112,0.16)]"
          >
            {/* Name & preview header */}
            <div className="flex items-center gap-3 shrink-0">
              <CatAvatar
                style={activePlayer.cat}
                color={activePlayer.color}
                className="w-14 h-14 sm:w-16 sm:h-16 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-bold mb-1" style={{ color: activePalette.text }}>
                  <span>Gracz {safeIndex + 1}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#8A7680] font-semibold">Imię kotka</span>
                </div>
                <input
                  type="text"
                  maxLength={14}
                  value={activePlayer.name}
                  onChange={(e) => onUpdatePlayer(safeIndex, { name: e.target.value })}
                  placeholder={`Gracz ${safeIndex + 1}`}
                  aria-label={`Imię gracza ${safeIndex + 1}`}
                  style={{
                    backgroundColor: activePalette.soft,
                    borderColor: activePalette.border,
                  }}
                  className="w-full h-11 px-3.5 rounded-xl border text-base font-bold text-[#3A2E35] placeholder:text-[#A8949E] focus:outline-none focus:ring-2 focus:ring-offset-0"
                />
              </div>
            </div>

            {/* 4 Cat faces picker */}
            <div className="shrink-0">
              <p className="text-xs font-bold text-[#6E5B64] mb-1.5">Wybierz kotka</p>
              <div className="grid grid-cols-4 gap-2">
                {CAT_STYLES.map((cat) => {
                  const isPicked = activePlayer.cat === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCatSelect(cat.id)}
                      style={{
                        backgroundColor: isPicked ? activePalette.softStrong : '#FAF7F8',
                        borderColor: isPicked ? activePalette.accent : '#EDE2E6',
                      }}
                      className={`py-2 px-1 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 min-h-[76px] sm:min-h-[88px] transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97]`}
                    >
                      <CatAvatar
                        style={cat.id}
                        color={activePlayer.color}
                        className="w-11 h-11 sm:w-14 sm:h-14"
                      />
                      <span
                        style={{ color: isPicked ? activePalette.text : '#6E5B64' }}
                        className="text-[11px] sm:text-xs font-bold leading-none truncate max-w-full"
                      >
                        {cat.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4 Accent colors picker */}
            <div className="shrink-0">
              <p className="text-xs font-bold text-[#6E5B64] mb-1.5">Kolor akcentowy</p>
              <div className="grid grid-cols-4 gap-2">
                {ACCENT_ORDER.map((colorId) => {
                  const pal = ACCENT_PALETTES[colorId];
                  const isPicked = activePlayer.color === colorId;
                  return (
                    <button
                      key={colorId}
                      type="button"
                      onClick={() => handleColorSelect(colorId)}
                      aria-label={pal.label}
                      aria-pressed={isPicked}
                      style={{
                        backgroundColor: pal.soft,
                        borderColor: isPicked ? pal.accent : '#EDE2E6',
                      }}
                      className="min-h-[48px] sm:min-h-[54px] px-1 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A97]"
                    >
                      <span
                        style={{ backgroundColor: pal.swatch }}
                        className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center"
                      >
                        {isPicked && <Check className="w-4 h-4 text-white stroke-[3]" />}
                      </span>
                      <span
                        style={{ color: isPicked ? pal.text : '#6E5B64' }}
                        className="text-[10px] sm:text-[11px] font-bold leading-none truncate max-w-full"
                      >
                        {pal.label === 'Brzoskwiniowy' ? 'Brzoskw.' : pal.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </main>

        {/* Bottom primary start CTA */}
        <footer className="shrink-0 pt-1">
          <button
            type="button"
            onClick={handleStart}
            className="w-full h-14 rounded-2xl bg-[#E05A97] hover:bg-[#C94682] active:scale-[0.98] text-white font-display font-extrabold text-xl tracking-wide flex items-center justify-center gap-2.5 shadow-[0_8px_20px_-8px_rgba(224,90,151,0.65)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#E05A97]"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Zacznij grę</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
