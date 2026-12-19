import { CatAvatar } from './CatAvatar';
import type { AccentColorId, CatStyleId } from '../game/types';

interface BrandMascotClusterProps {
  cat: CatStyleId;
  color: AccentColorId;
  /** 'splash' uses a slightly larger hero scale; 'home' fits comfortably with saved group preview */
  size?: 'splash' | 'home';
}

/**
 * Shared brand mascot + subtle board-game doodles (dice, paw print, tiny stars).
 * Single SVG viewBox includes generous safety margins (≥15% on every side) and
 * overflow="visible" so rotated dice never clip on 320–430px or short 100dvh screens.
 */
export function BrandMascotCluster({
  cat,
  color,
  size = 'home',
}: BrandMascotClusterProps) {
  const containerClass =
    size === 'splash'
      ? 'w-[clamp(240px,74vw,310px)] aspect-[300/228]'
      : 'w-[clamp(216px,66vw,276px)] aspect-[300/228]';

  const catSizeClass =
    size === 'splash'
      ? 'w-[50%] h-auto aspect-square drop-shadow-[0_14px_26px_rgba(69,56,112,0.18)]'
      : 'w-[49%] h-auto aspect-square drop-shadow-[0_12px_22px_rgba(69,56,112,0.17)]';

  return (
    <div
      className={`relative mx-auto flex items-center justify-center shrink-0 overflow-visible select-none ${containerClass}`}
    >
      {/* Unified padded SVG layer for all 4+ subtle background elements (10–14% opacity) */}
      <svg
        viewBox="0 0 300 228"
        className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Top-left tilted die (3) — safely inside viewBox (min x/y >= 26) */}
        <g transform="translate(56 54) rotate(-13)" opacity="0.12" className="text-[#453870]">
          <rect
            x="-21"
            y="-21"
            width="42"
            height="42"
            rx="10"
            stroke="currentColor"
            strokeWidth="3.6"
          />
          <circle cx="-10" cy="-10" r="3.4" fill="currentColor" />
          <circle cx="0" cy="0" r="3.4" fill="currentColor" />
          <circle cx="10" cy="10" r="3.4" fill="currentColor" />
        </g>

        {/* Top-right tilted die (5) — safely inside viewBox */}
        <g transform="translate(248 64) rotate(14)" opacity="0.11" className="text-[#453870]">
          <rect
            x="-19"
            y="-19"
            width="38"
            height="38"
            rx="9"
            stroke="currentColor"
            strokeWidth="3.4"
          />
          <circle cx="-9" cy="-9" r="2.9" fill="currentColor" />
          <circle cx="9" cy="-9" r="2.9" fill="currentColor" />
          <circle cx="0" cy="0" r="2.9" fill="currentColor" />
          <circle cx="-9" cy="9" r="2.9" fill="currentColor" />
          <circle cx="9" cy="9" r="2.9" fill="currentColor" />
        </g>

        {/* Bottom-left paw print — safely inside viewBox */}
        <g transform="translate(64 176) rotate(-18)" opacity="0.11" className="text-[#453870]">
          <ellipse cx="0" cy="5" rx="10" ry="7.8" fill="currentColor" />
          <circle cx="-9.5" cy="-6.5" r="3.9" fill="currentColor" />
          <circle cx="0" cy="-10.8" r="4.1" fill="currentColor" />
          <circle cx="9.5" cy="-6.5" r="3.9" fill="currentColor" />
        </g>

        {/* Bottom-right tilted die (2) — safely inside viewBox */}
        <g transform="translate(242 174) rotate(18)" opacity="0.105" className="text-[#453870]">
          <rect
            x="-17.5"
            y="-17.5"
            width="35"
            height="35"
            rx="8.5"
            stroke="currentColor"
            strokeWidth="3.4"
          />
          <circle cx="-7.5" cy="-7.5" r="3.1" fill="currentColor" />
          <circle cx="7.5" cy="7.5" r="3.1" fill="currentColor" />
        </g>

        {/* Tiny subtle stars — safely inside viewBox */}
        <path
          d="M210 30 L212.3 37 L219 39.3 L212.3 41.6 L210 48.5 L207.7 41.6 L201 39.3 L207.7 37 Z"
          fill="#6B5AA6"
          opacity="0.14"
        />
        <path
          d="M42 122 L43.8 127.6 L49.5 129.5 L43.8 131.4 L42 137 L40.2 131.4 L34.5 129.5 L40.2 127.6 Z"
          fill="#6B5AA6"
          opacity="0.12"
        />
      </svg>

      {/* Main cat mascot centered in the cluster */}
      <div className="relative z-10 flex items-center justify-center w-full h-full animate-gentle-bob">
        <CatAvatar style={cat} color={color} className={catSizeClass} />
      </div>
    </div>
  );
}
