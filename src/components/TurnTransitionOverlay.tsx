import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CatAvatar } from './CatAvatar';
import { ACCENT_PALETTES, type EquippedGadgets, type Player } from '../game/types';

interface TurnTransitionOverlayProps {
  player: Player | null;
  equipped?: EquippedGadgets;
  transitionKey: number;
  reducedMotion: boolean;
}

/**
 * Brief, lively full-screen overlay announcing the next player between turns.
 * Portaled directly onto document.body so it sits above all overflow:hidden containers
 * and blocks board taps while active.
 */
export function TurnTransitionOverlay({
  player,
  equipped,
  transitionKey,
  reducedMotion,
}: TurnTransitionOverlayProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(Boolean(player));
  }, [player, transitionKey]);

  if (!player || !visible || typeof document === 'undefined') {
    return null;
  }

  const pal = ACCENT_PALETTES[player.color];

  return createPortal(
    <div
      key={`turn-ov-${transitionKey}`}
      role="status"
      aria-live="polite"
      aria-label={`Teraz: ${player.name}`}
      className="fixed inset-0 z-[9500] flex items-center justify-center overflow-hidden select-none"
      style={{ pointerEvents: 'auto', touchAction: 'none' }}
    >
      {/* Dynamic tinted wave/curtain in the new player's soft theme color */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${
          reducedMotion ? 'animate-turn-ov-fade' : 'animate-turn-ov-curtain'
        }`}
        style={{
          backgroundColor: `${pal.softStrong}F2`,
          backgroundImage: `radial-gradient(95% 65% at 50% 45%, #FFFFFFEE 0%, ${pal.softStrong}F5 55%, ${pal.border}CC 100%)`,
        }}
      />

      {/* Centered bouncing cat avatar + clear "Teraz: [Imię]!" label */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center gap-3 px-6 text-center ${
          reducedMotion ? 'animate-turn-ov-fade' : 'animate-turn-ov-card'
        }`}
      >
        <div
          style={{
            borderColor: pal.accent,
            boxShadow: `0 18px 34px -12px ${pal.edge}88, 0 0 0 6px #FFFFFFCC`,
          }}
          className="w-[134px] h-[134px] rounded-full bg-white border-[4px] flex items-center justify-center p-0.5"
        >
          <CatAvatar
            style={player.cat}
            color={player.color}
            equipped={equipped}
            gadgetMode="full"
            className="w-[126px] h-[126px]"
          />
        </div>

        <p
          style={{
            color: pal.text,
            textShadow: '0 2px 0 rgba(255,255,255,0.9)',
          }}
          className="font-display font-extrabold text-[32px] leading-none tracking-tight whitespace-nowrap"
        >
          Teraz: {player.name}!
        </p>
      </div>
    </div>,
    document.body
  );
}
