import { ACCENT_PALETTES, type AccentColorId, type CatStyleId } from '../game/types';

interface CatAvatarProps {
  style: CatStyleId;
  color: AccentColorId;
  className?: string;
}

const INK = '#43353D';
const CHEEK = '#FFB8CE';

export function CatAvatar({ style, color, className = 'w-14 h-14' }: CatAvatarProps) {
  const palette = ACCENT_PALETTES[color];

  return (
    <svg
      viewBox="0 0 80 80"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="40" cy="41" r="34" fill={palette.softStrong} />

      {/* 1. GULES — Signature mascot: cute round glasses + scarf + happy bright eyes */}
      {style === 'gules' && (
        <g>
          <path
            d="M19 37 L15.5 14 C15.2 12.2 17 11.2 18.6 12.2 L32.8 22.8"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M21 31 L19 17.5 L28 24 Z" fill={palette.swatch} opacity="0.7" />
          <path
            d="M61 37 L64.5 14 C64.8 12.2 63 11.2 61.4 12.2 L47.2 22.8"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M59 31 L61 17.5 L52 24 Z" fill={palette.swatch} opacity="0.7" />

          <ellipse cx="40" cy="43" rx="25" ry="21" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />

          {/* Cheeky tuft on forehead */}
          <path
            d="M34 22.8 C36 16.5 40 16 40 22.5 C42 17.5 45.8 18 45.2 23.2"
            fill={palette.swatch}
            stroke={INK}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Cozy accent scarf */}
          <path
            d="M22 59.5 C30 65.5 50 65.5 58 59.5 L56.5 66 C48 70.5 32 70.5 23.5 66 Z"
            fill={palette.accent}
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M48 63 L52 72.5 L44.5 73 L43.5 64 Z" fill={palette.accent} stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />

          {/* Cheeks */}
          <ellipse cx="22.5" cy="48.5" rx="4.2" ry="2.4" fill={CHEEK} opacity="0.72" />
          <ellipse cx="57.5" cy="48.5" rx="4.2" ry="2.4" fill={CHEEK} opacity="0.72" />

          {/* Cute round glasses */}
          <circle cx="29.5" cy="41.5" r="8.8" fill={palette.soft} fillOpacity="0.45" stroke={palette.accent} strokeWidth="2.4" />
          <circle cx="50.5" cy="41.5" r="8.8" fill={palette.soft} fillOpacity="0.45" stroke={palette.accent} strokeWidth="2.4" />
          <path d="M38.3 41.5 C39.3 39.8 40.7 39.8 41.7 41.5" stroke={palette.accent} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M20.7 40.5 L15.5 38.5 M59.3 40.5 L64.5 38.5" stroke={palette.accent} strokeWidth="2" strokeLinecap="round" />

          {/* Happy sparkling eyes inside glasses */}
          <circle cx="29.5" cy="41.5" r="3.8" fill={INK} />
          <circle cx="28.3" cy="40.1" r="1.4" fill="#FFFFFF" />
          <circle cx="50.5" cy="41.5" r="3.8" fill={INK} />
          <circle cx="49.3" cy="40.1" r="1.4" fill="#FFFFFF" />

          {/* Nose & proud grin */}
          <path d="M38.2 47.4 C38.2 46.3 41.8 46.3 41.8 47.4 C41.8 48.6 40 49.5 40 49.5 C40 49.5 38.2 48.6 38.2 47.4 Z" fill={palette.accent} />
          <path d="M35 51.6 C36.8 54 39.2 53.6 40 51.2 C40.8 53.6 43.2 54 45 51.6" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {/* 2. BOW — Kokardka */}
      {style === 'bow' && (
        <g>
          <path d="M19 37 L16 15 C15.8 13.4 17.5 12.4 18.9 13.3 L33 23" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M21 31 L19.5 18.5 L28.5 24.5 Z" fill={palette.swatch} opacity="0.65" />
          <path d="M61 37 L64 15 C64.2 13.4 62.5 12.4 61.1 13.3 L47 23" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M59 31 L60.5 18.5 L51.5 24.5 Z" fill={palette.swatch} opacity="0.65" />
          <ellipse cx="40" cy="44" rx="25" ry="21.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          <path d="M36 23.2 C37.5 18.8 40.2 19 40 23.2 C41.6 19.8 44 20.4 43.2 23.4" fill="#FFFFFF" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <g transform="translate(56, 22) rotate(16)">
            <ellipse cx="-6.5" cy="0" rx="6.2" ry="4.6" fill={palette.accent} stroke={INK} strokeWidth="2" />
            <ellipse cx="6.5" cy="0" rx="6.2" ry="4.6" fill={palette.accent} stroke={INK} strokeWidth="2" />
            <circle cx="0" cy="0" r="3.2" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
          </g>
          <ellipse cx="24" cy="49" rx="4.5" ry="2.6" fill={CHEEK} opacity="0.7" />
          <ellipse cx="56" cy="49" rx="4.5" ry="2.6" fill={CHEEK} opacity="0.7" />
          <circle cx="30" cy="42.5" r="3.8" fill={INK} />
          <circle cx="28.8" cy="41.1" r="1.4" fill="#FFFFFF" />
          <circle cx="50" cy="42.5" r="3.8" fill={INK} />
          <circle cx="48.8" cy="41.1" r="1.4" fill="#FFFFFF" />
          <path d="M38.2 46.8 C38.2 45.7 41.8 45.7 41.8 46.8 C41.8 48 40 49 40 49 C40 49 38.2 48 38.2 46.8 Z" fill={palette.accent} />
          <path d="M35.5 50.8 C36.7 53 39.2 52.8 40 50.5 C40.8 52.8 43.3 53 44.5 50.8" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18 45.5 L12 44 M18 49.5 L12.5 50.5" stroke={INK} strokeWidth="1.7" strokeLinecap="round" opacity="0.55" />
          <path d="M62 45.5 L68 44 M62 49.5 L67.5 50.5" stroke={INK} strokeWidth="1.7" strokeLinecap="round" opacity="0.55" />
        </g>
      )}

      {/* 3. SLEEPY — Śpioszek */}
      {style === 'sleepy' && (
        <g>
          <path d="M19 36 L17 17 C17 15.2 18.8 14.3 20.2 15.3 L32.5 23.5" fill="#FFFDF9" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M22 30.5 L20.5 20 L28.5 25 Z" fill={palette.swatch} opacity="0.58" />
          <path d="M61 36 L63 17 C63 15.2 61.2 14.3 59.8 15.3 L47.5 23.5" fill="#FFFDF9" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M58 30.5 L59.5 20 L51.5 25 Z" fill={palette.swatch} opacity="0.58" />
          <ellipse cx="40" cy="43" rx="25.5" ry="20.5" fill="#FFFDF9" stroke={INK} strokeWidth="2.4" />
          <path d="M34 23.5 L34.8 30" stroke={palette.swatch} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M40 22.5 L40 31.5" stroke={palette.accent} strokeWidth="3.2" strokeLinecap="round" opacity="0.8" />
          <path d="M46 23.5 L45.2 30" stroke={palette.swatch} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M65 13 L66.3 16.2 L69.5 17.5 L66.3 18.8 L65 22 L63.7 18.8 L60.5 17.5 L63.7 16.2 Z" fill={palette.accent} />
          <path d="M24.5 42.5 C26.5 39 32.5 39 34.5 42.5" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M24.5 42.5 L22.5 41" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
          <path d="M45.5 42.5 C47.5 39 53.5 39 55.5 42.5" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M55.5 42.5 L57.5 41" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
          <ellipse cx="23.5" cy="48.5" rx="4.4" ry="2.5" fill={CHEEK} opacity="0.72" />
          <ellipse cx="56.5" cy="48.5" rx="4.4" ry="2.5" fill={CHEEK} opacity="0.72" />
          <circle cx="40" cy="46.2" r="2.2" fill={palette.accent} />
          <path d="M36 50.2 C37.8 52.4 42.2 52.4 44 50.2" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M27 61.5 C32 64.5 48 64.5 53 61.5" stroke={palette.accent} strokeWidth="5" strokeLinecap="round" />
          <circle cx="40" cy="65.5" r="4.6" fill="#FDE08B" stroke={INK} strokeWidth="2" />
          <circle cx="40" cy="65" r="1.2" fill={INK} />
        </g>
      )}

      {/* 4. PATCH — Psotek */}
      {style === 'patch' && (
        <g>
          <path d="M18.5 36.5 L15.5 14 C15.2 12.2 17 11.2 18.6 12.2 L32.8 22.8" fill={palette.swatch} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M21.2 30 L19.4 17.5 L28 24 Z" fill="#FFFFFF" opacity="0.48" />
          <path d="M61.5 36.5 L64.5 14 C64.8 12.2 63 11.2 61.4 12.2 L47.2 22.8" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M58.8 30 L60.6 17.5 L52 24 Z" fill={palette.swatch} opacity="0.6" />
          <ellipse cx="40" cy="44" rx="25" ry="21.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          <clipPath id={`patch-clip-${color}`}>
            <ellipse cx="40" cy="44" rx="23.8" ry="20.3" />
          </clipPath>
          <g clipPath={`url(#patch-clip-${color})`}>
            <ellipse cx="26.5" cy="34" rx="14.5" ry="15" fill={palette.swatch} opacity="0.82" />
            <circle cx="57" cy="56" r="8" fill={palette.softStrong} />
          </g>
          <ellipse cx="40" cy="44" rx="25" ry="21.5" stroke={INK} strokeWidth="2.4" />
          <path d="M25.5 39.5 L33.5 42.5 L25.5 45.5" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50.5" cy="42.5" r="4" fill={INK} />
          <circle cx="49.2" cy="41" r="1.5" fill="#FFFFFF" />
          <ellipse cx="23" cy="50" rx="4.2" ry="2.4" fill={CHEEK} opacity="0.68" />
          <ellipse cx="57" cy="50" rx="4.2" ry="2.4" fill={CHEEK} opacity="0.68" />
          <path d="M38.2 46.8 C38.2 45.7 41.8 45.7 41.8 46.8 C41.8 48 40 49 40 49 C40 49 38.2 48 38.2 46.8 Z" fill={INK} />
          <path d="M37.4 51.5 C37.4 55.2 42.6 55.2 42.6 51.5" fill="#FF8DB2" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M34.8 50.2 C36.2 52.3 39 52.2 40 50 C41 52.2 43.8 52.3 45.2 50.2" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M19 46 L13 44.5 M19 50 L13.5 51.5" stroke={INK} strokeWidth="1.7" strokeLinecap="round" opacity="0.55" />
          <path d="M61 46 L67 44.5 M61 50 L66.5 51.5" stroke={INK} strokeWidth="1.7" strokeLinecap="round" opacity="0.55" />
        </g>
      )}

      {/* 5. CROWN — Księżniczka */}
      {style === 'crown' && (
        <g>
          <path d="M19.5 39 L17 16 C16.8 14.2 18.6 13.3 20 14.4 L33 25" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M22 33 L20.5 19.8 L28.5 26 Z" fill={palette.swatch} opacity="0.65" />
          <path d="M60.5 39 L63 16 C63.2 14.2 61.4 13.3 60 14.4 L47 25" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M58 33 L59.5 19.8 L51.5 26 Z" fill={palette.swatch} opacity="0.65" />
          <ellipse cx="40" cy="46" rx="24.5" ry="20.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          <g transform="translate(40, 20.5)">
            <path d="M-11 7 L-12.5 -4.5 L-5 1 L0 -7.5 L5 1 L12.5 -4.5 L11 7 Z" fill="#FFE49E" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
            <circle cx="-12.5" cy="-5.2" r="2" fill={palette.accent} stroke={INK} strokeWidth="1.5" />
            <circle cx="0" cy="-8.2" r="2.2" fill={palette.accent} stroke={INK} strokeWidth="1.5" />
            <circle cx="12.5" cy="-5.2" r="2" fill={palette.accent} stroke={INK} strokeWidth="1.5" />
            <circle cx="0" cy="3.2" r="2" fill={palette.swatch} />
          </g>
          <path d="M26 42 L23.2 39.2" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M28.2 40.5 L26.8 37.5" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="30" cy="44" r="3.9" fill={INK} />
          <circle cx="28.7" cy="42.5" r="1.4" fill="#FFFFFF" />
          <path d="M54 42 L56.8 39.2" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M51.8 40.5 L53.2 37.5" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="50" cy="44" r="3.9" fill={INK} />
          <circle cx="48.7" cy="42.5" r="1.4" fill="#FFFFFF" />
          <ellipse cx="23.5" cy="50.5" rx="4.6" ry="2.6" fill={CHEEK} opacity="0.72" />
          <ellipse cx="56.5" cy="50.5" rx="4.6" ry="2.6" fill={CHEEK} opacity="0.72" />
          <path d="M38.3 48.2 C38.3 47.1 41.7 47.1 41.7 48.2 C41.7 49.4 40 50.3 40 50.3 C40 50.3 38.3 49.4 38.3 48.2 Z" fill={palette.accent} />
          <path d="M35.5 52.3 C37.2 54.6 42.8 54.6 44.5 52.3" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <circle cx="33.5" cy="66.2" r="2.1" fill={palette.swatch} stroke={INK} strokeWidth="1.4" />
          <circle cx="40" cy="67" r="2.5" fill={palette.accent} stroke={INK} strokeWidth="1.5" />
          <circle cx="46.5" cy="66.2" r="2.1" fill={palette.swatch} stroke={INK} strokeWidth="1.4" />
        </g>
      )}

      {/* 6. PACZEK — Pączek: chubby cheerful kitten with tiny daisy flower on ear */}
      {style === 'paczek' && (
        <g>
          {/* Rounder bear-like cute ears */}
          <circle cx="20" cy="24" r="9.5" fill="#FFF7EC" stroke={INK} strokeWidth="2.4" />
          <circle cx="20.5" cy="24.5" r="5" fill={palette.swatch} opacity="0.7" />
          <circle cx="60" cy="24" r="9.5" fill="#FFF7EC" stroke={INK} strokeWidth="2.4" />
          <circle cx="59.5" cy="24.5" r="5" fill={palette.swatch} opacity="0.7" />

          {/* Chubby wide head */}
          <ellipse cx="40" cy="44" rx="27" ry="22" fill="#FFF7EC" stroke={INK} strokeWidth="2.4" />

          {/* Cute daisy flower on left ear */}
          <g transform="translate(22, 23)">
            <circle cx="0" cy="-5.2" r="3.4" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
            <circle cx="5" cy="-1.6" r="3.4" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
            <circle cx="3" cy="4.2" r="3.4" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
            <circle cx="-3" cy="4.2" r="3.4" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
            <circle cx="-5" cy="-1.6" r="3.4" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
            <circle cx="0" cy="0" r="3.2" fill="#FFE07D" stroke={INK} strokeWidth="1.6" />
          </g>

          {/* Big joyful arched cheeks */}
          <ellipse cx="22.5" cy="49.5" rx="5.5" ry="3.2" fill={CHEEK} opacity="0.78" />
          <ellipse cx="57.5" cy="49.5" rx="5.5" ry="3.2" fill={CHEEK} opacity="0.78" />

          {/* Happy big shiny eyes */}
          <circle cx="29" cy="42" r="4.1" fill={INK} />
          <circle cx="27.7" cy="40.5" r="1.5" fill="#FFFFFF" />
          <circle cx="51" cy="42" r="4.1" fill={INK} />
          <circle cx="49.7" cy="40.5" r="1.5" fill="#FFFFFF" />

          {/* Wide cute open happy mouth */}
          <path d="M36 50.5 C36 56.5 44 56.5 44 50.5 Z" fill="#FF98BA" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
          <circle cx="40" cy="47.2" r="2.2" fill={palette.accent} />

          {/* Short chubby whiskers */}
          <path d="M16 47 L11 46 M16 51 L11.5 52.5" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
          <path d="M64 47 L69 46 M64 51 L68.5 52.5" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
        </g>
      )}

      {/* 7. KARMELKA — Karmelka: fox-like pointy ears, heart forehead mark & bow tie */}
      {style === 'karmelka' && (
        <g>
          <path d="M18 39 L12 11 C11.8 9.2 13.7 8.4 15.2 9.5 L31 23" fill="#FFF3E6" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M19.5 31 L16 15.2 L26.5 23.8 Z" fill={palette.accent} opacity="0.55" />
          <path d="M62 39 L68 11 C68.2 9.2 66.3 8.4 64.8 9.5 L49 23" fill="#FFF3E6" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M60.5 31 L64 15.2 L53.5 23.8 Z" fill={palette.accent} opacity="0.55" />

          <ellipse cx="40" cy="43.5" rx="24.5" ry="20.5" fill="#FFF3E6" stroke={INK} strokeWidth="2.4" />

          {/* Cute little heart mark on forehead */}
          <path
            d="M40 31.8 C36.2 28.4 33.8 25.5 36.2 23.8 C37.8 22.7 39.4 23.8 40 25.1 C40.6 23.8 42.2 22.7 43.8 23.8 C46.2 25.5 43.8 28.4 40 31.8 Z"
            fill={palette.accent}
          />

          {/* Side cheek stripes */}
          <path d="M16.5 42 L22 43 M16.5 46.5 L21.5 47" stroke={palette.swatch} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M63.5 42 L58 43 M63.5 46.5 L58.5 47" stroke={palette.swatch} strokeWidth="2.4" strokeLinecap="round" />

          {/* Bright cheerful eyes */}
          <ellipse cx="30.5" cy="42.5" rx="3.4" ry="4.3" fill={INK} />
          <circle cx="29.3" cy="40.8" r="1.4" fill="#FFFFFF" />
          <ellipse cx="49.5" cy="42.5" rx="3.4" ry="4.3" fill={INK} />
          <circle cx="48.3" cy="40.8" r="1.4" fill="#FFFFFF" />

          {/* Nose & sweet smile */}
          <path d="M38.2 47.4 C38.2 46.4 41.8 46.4 41.8 47.4 C41.8 48.6 40 49.4 40 49.4 C40 49.4 38.2 48.6 38.2 47.4 Z" fill={INK} />
          <path d="M35.5 51.2 C37.2 53.6 39.2 53 40 50.8 C40.8 53 42.8 53.6 44.5 51.2" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

          {/* Dapper mini bow-tie */}
          <g transform="translate(40, 64.5)">
            <path d="M0 0 L-9 -4.5 L-9 4.5 Z" fill={palette.accent} stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M0 0 L9 -4.5 L9 4.5 Z" fill={palette.accent} stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
            <circle cx="0" cy="0" r="2.8" fill="#FFFFFF" stroke={INK} strokeWidth="1.8" />
          </g>
        </g>
      )}

      {/* 8. CHMURKA — Chmurka: fluffy cloud-like head, dreamy crescent moon charm */}
      {style === 'chmurka' && (
        <g>
          {/* Fluffy ears */}
          <path d="M19 36 L16.5 16 C16.3 14.3 18.2 13.4 19.6 14.5 L32 23.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M21.5 30 L19.8 19.2 L28.2 25 Z" fill={palette.swatch} opacity="0.58" />
          <path d="M61 36 L63.5 16 C63.7 14.3 61.8 13.4 60.4 14.5 L48 23.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M58.5 30 L60.2 19.2 L51.8 25 Z" fill={palette.swatch} opacity="0.58" />

          {/* Cloud-fluffy contour head */}
          <path
            d="M40 22 C46 21 51 23 55 26 C62 29 66 36 65 44 C67 51 62 59 54 61 C49 65 43 66 40 65 C37 66 31 65 26 61 C18 59 13 51 15 44 C14 36 18 29 25 26 C29 23 34 21 40 22 Z"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* Little fluffy swirl on forehead */}
          <path d="M35.5 29 C37 25.5 42.5 25.5 43.5 29.2" stroke={palette.accent} strokeWidth="2.6" strokeLinecap="round" />

          {/* Golden crescent moon charm on right ear */}
          <path
            d="M64 13 A6 6 0 1 0 68 23 A4.8 4.8 0 1 1 64 13 Z"
            fill="#FFE082"
            stroke={INK}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />

          {/* Sparkly gentle eyes */}
          <circle cx="30" cy="43.5" r="3.9" fill={INK} />
          <circle cx="28.6" cy="41.9" r="1.5" fill="#FFFFFF" />
          <circle cx="31.5" cy="44.9" r="0.8" fill="#FFFFFF" />

          <circle cx="50" cy="43.5" r="3.9" fill={INK} />
          <circle cx="48.6" cy="41.9" r="1.5" fill="#FFFFFF" />
          <circle cx="51.5" cy="44.9" r="0.8" fill="#FFFFFF" />

          {/* Soft cheeks */}
          <ellipse cx="22.5" cy="49.5" rx="4.5" ry="2.6" fill={CHEEK} opacity="0.65" />
          <ellipse cx="57.5" cy="49.5" rx="4.5" ry="2.6" fill={CHEEK} opacity="0.65" />

          {/* Cute tiny smile */}
          <circle cx="40" cy="47.5" r="2" fill={palette.accent} />
          <path d="M36 51.5 C37.8 53.8 42.2 53.8 44 51.5" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
