import type { AmbientItemId } from '../game/ambientPacks';

/** Visual DNA shared with CatAvatar.tsx: warm charcoal-graphite ink (#2B333C), rounded caps/joins, calm pastels. */
const INK = '#2B333C';
const BLUSH = '#F5C6B8';

interface AmbientArtProps {
  id: AmbientItemId;
  durationMs: number;
  className?: string;
}

export function AmbientArt({ id, durationMs, className = 'w-full h-full' }: AmbientArtProps) {
  switch (id) {
    case 'yarn-ball':
      return (
        <div className="relative w-full h-full overflow-visible">
          {/* Trailing gently waving yarn thread (kept outside spinning ball) */}
          <svg
            viewBox="0 0 42 22"
            className="pointer-events-none absolute right-[86%] bottom-[12%] w-[36px] h-[18px] overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M40 16 C31 20 25 6 16 12 C9 16 5 12 2 14"
              stroke="#7FAFC4"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M40 16 C31 20 25 6 16 12 C9 16 5 12 2 14"
              stroke={INK}
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.7"
            />
          </svg>
          {/* Spinning yarn ball */}
          <svg
            viewBox="0 0 56 56"
            className={`${className} animate-ambient-yarn-spin`}
            style={{ animationDuration: `${Math.max(900, Math.round(durationMs * 0.42))}ms` }}
            fill="none"
            aria-hidden="true"
          >
            <circle cx="28" cy="28" r="21" fill="#A9CFE0" stroke={INK} strokeWidth="2.5" />
            <path d="M12 20 C22 14 35 16 45 24" stroke="#DCEEF5" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M9 31 C20 22 36 25 47 33" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
            <path d="M16 43 C24 31 32 19 41 12" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
            <path d="M15 15 C21 26 29 36 39 44" stroke="#7FAFC4" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M15 15 C21 26 29 36 39 44" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
            <circle cx="21" cy="18" r="3.2" fill="#FFFDF8" opacity="0.75" />
            <circle cx="28" cy="28" r="21" stroke={INK} strokeWidth="2.5" />
          </svg>
        </div>
      );

    case 'toy-mouse':
      return (
        <svg
          viewBox="0 0 76 48"
          className={`${className} animate-ambient-mouse-bob`}
          fill="none"
          aria-hidden="true"
        >
          {/* Curled playful yarn tail */}
          <path
            d="M16 32 C9 34 6 28 9 24 C11 21 8 18 4 19"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Tiny golden wind-up key rotating on the back */}
          <g className="animate-ambient-key-spin" style={{ transformOrigin: '34px 16px' }}>
            <line x1="34" y1="20" x2="34" y2="11" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="29.5" cy="9.5" r="4" fill="#F4C04A" stroke={INK} strokeWidth="2" />
            <circle cx="38.5" cy="9.5" r="4" fill="#F4C04A" stroke={INK} strokeWidth="2" />
          </g>
          {/* Plush gray mouse body */}
          <path
            d="M16 34 C16 21 31 18 45 21 C54 23 62 28 65 34 C65 37 59 38 48 38 L22 38 C17.5 38 16 36.2 16 34 Z"
            fill="#C9D2D9"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Soft cream belly highlight */}
          <path d="M24 36 C32 34 45 34 55 36" stroke="#F3F6F8" strokeWidth="2.6" strokeLinecap="round" />
          {/* Stitched felt seam */}
          <path d="M28 24 L31 28 M36 22.5 L38 27" stroke="#8C99A4" strokeWidth="1.8" strokeLinecap="round" />
          {/* Cute round felt ear */}
          <circle cx="51" cy="21" r="6.8" fill="#C9D2D9" stroke={INK} strokeWidth="2.3" />
          <circle cx="51.2" cy="21.5" r="3.6" fill={BLUSH} />
          {/* Button eye + tiny nose */}
          <circle cx="57" cy="29.5" r="2.2" fill={INK} />
          <circle cx="56.3" cy="28.8" r="0.8" fill="#FFFFFF" />
          <circle cx="66" cy="34" r="2.9" fill={BLUSH} stroke={INK} strokeWidth="2" />
          {/* Tiny whiskers */}
          <path d="M62 33 L72 30.5 M62.5 35.2 L72 36.5" stroke={INK} strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
          {/* Little felt wheels/feet */}
          <circle cx="29" cy="39" r="3.2" fill="#E8DCC8" stroke={INK} strokeWidth="2" />
          <circle cx="49" cy="39" r="3.2" fill="#E8DCC8" stroke={INK} strokeWidth="2" />
        </svg>
      );

    case 'bell-ball':
      return (
        <div
          className="relative w-full h-full animate-ambient-bell-squash"
          style={{
            transformOrigin: 'center bottom',
            animationDuration: `${Math.round(durationMs / 4)}ms`,
          }}
        >
          <svg
            viewBox="0 0 56 56"
            className={`${className} animate-ambient-bell-spin`}
            style={{ animationDuration: `${Math.max(850, Math.round(durationMs * 0.42))}ms` }}
            fill="none"
            aria-hidden="true"
          >
            {/* Warm cream-gold cat bell ball */}
            <circle cx="28" cy="28" r="21" fill="#F6E2AC" stroke={INK} strokeWidth="2.5" />
            {/* Soft sky-blue center band */}
            <path
              d="M7.8 23.5 C17 18.5 39 18.5 48.2 23.5 L48.2 32.5 C39 37.5 17 37.5 7.8 32.5 Z"
              fill="#CBE8EE"
              stroke={INK}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Tiny sound slit & jingle star */}
            <circle cx="28" cy="28" r="5" fill="#F4C04A" stroke={INK} strokeWidth="2" />
            <circle cx="28" cy="28" r="1.8" fill={INK} />
            <line x1="20" y1="28" x2="23.2" y2="28" stroke={INK} strokeWidth="2" strokeLinecap="round" />
            <line x1="32.8" y1="28" x2="36" y2="28" stroke={INK} strokeWidth="2" strokeLinecap="round" />
            {/* Glossy cream highlight */}
            <path d="M16 14.5 C19.5 11.5 24 10.5 28 10.5" stroke="#FFFDF8" strokeWidth="3.2" strokeLinecap="round" opacity="0.88" />
            {/* Crisp outer outline */}
            <circle cx="28" cy="28" r="21" stroke={INK} strokeWidth="2.5" />
          </svg>
        </div>
      );

    case 'paw-trail': {
      const prints = [
        { x: 16, y: 34, rot: -16, delay: 0 },
        { x: 46, y: 18, rot: -4, delay: 320 },
        { x: 78, y: 30, rot: 8, delay: 640 },
        { x: 110, y: 17, rot: 2, delay: 960 },
        { x: 140, y: 29, rot: 14, delay: 1280 },
      ];
      return (
        <svg viewBox="0 0 164 52" className={className} fill="none" aria-hidden="true">
          {prints.map((p, i) => (
            <g
              key={i}
              transform={`translate(${p.x}, ${p.y}) rotate(${p.rot})`}
            >
              <g
                className="animate-ambient-trail-step"
                style={{
                  animationDelay: `${p.delay}ms`,
                  animationDuration: `${Math.max(1500, durationMs - p.delay)}ms`,
                }}
              >
                <ellipse cx="0" cy="4" rx="6.2" ry="5" fill="#B9C4CD" stroke={INK} strokeWidth="1.5" />
                <circle cx="-5.5" cy="-3" r="2.5" fill="#B9C4CD" stroke={INK} strokeWidth="1.4" />
                <circle cx="-1.8" cy="-5.8" r="2.4" fill="#B9C4CD" stroke={INK} strokeWidth="1.4" />
                <circle cx="2.5" cy="-5.5" r="2.4" fill="#B9C4CD" stroke={INK} strokeWidth="1.4" />
                <circle cx="5.8" cy="-2.5" r="2.4" fill="#B9C4CD" stroke={INK} strokeWidth="1.4" />
              </g>
            </g>
          ))}
        </svg>
      );
    }

    case 'butterfly':
      return (
        <svg viewBox="0 0 56 48" className={className} fill="none" aria-hidden="true">
          {/* Left wing */}
          <g className="animate-ambient-wing-flap-left" style={{ transformOrigin: '28px 25px' }}>
            <path
              d="M27 24 C17 10 4 10 6 22 C7 29 18 30 27 26 Z"
              fill="#CBE8EE"
              stroke={INK}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M27 26 C18 28 10 34 14 40 C19 44 26 37 27 29 Z"
              fill="#FFF7EC"
              stroke={INK}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <circle cx="15" cy="20" r="2.5" fill="#94BAC8" />
          </g>
          {/* Right wing */}
          <g className="animate-ambient-wing-flap-right" style={{ transformOrigin: '28px 25px' }}>
            <path
              d="M29 24 C39 10 52 10 50 22 C49 29 38 30 29 26 Z"
              fill="#CBE8EE"
              stroke={INK}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M29 26 C38 28 46 34 42 40 C37 44 30 37 29 29 Z"
              fill="#FFF7EC"
              stroke={INK}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <circle cx="41" cy="20" r="2.5" fill="#94BAC8" />
          </g>
          {/* Little body & antennae */}
          <path d="M26 16 C23 11 21 9 19 9.5 M30 16 C33 11 35 9 37 9.5" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="28" cy="26" rx="2.6" ry="9" fill={INK} />
        </svg>
      );

    case 'feather':
      return (
        <svg
          viewBox="0 0 46 68"
          className={`${className} animate-ambient-feather-sway`}
          fill="none"
          aria-hidden="true"
        >
          {/* Little wooden bell/string loop at base */}
          <path d="M23 61 C23 65 27 65 27 61" stroke="#8C99A4" strokeWidth="1.7" strokeLinecap="round" />
          {/* Soft cream-peach cat wand feather */}
          <path
            d="M23 58 C12 44 10 24 23 6 C36 24 34 44 23 58 Z"
            fill="#FDE2C4"
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Subtle slate-blue tip wash */}
          <path
            d="M17.5 19 C19 13 21 9 23 6 C25 9 27 13 28.5 19 C25 22 21 22 17.5 19 Z"
            fill="#C9D2D9"
          />
          {/* Soft barb notch */}
          <path d="M13 33 L18 35 M33 28 L27 31 M31 41 L26 42" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
          {/* Central quill */}
          <path d="M23 10 C22.4 28 22.8 44 23 61" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path
            d="M23 58 C12 44 10 24 23 6 C36 24 34 44 23 58 Z"
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Tiny wooden wand bead */}
          <circle cx="23" cy="59" r="3" fill="#D9A773" stroke={INK} strokeWidth="1.8" />
        </svg>
      );

    case 'soap-bubbles':
      return (
        <svg viewBox="0 0 96 76" className={className} fill="none" aria-hidden="true">
          {/* Large main bubble */}
          <g className="animate-ambient-bubble-bob-1" style={{ transformOrigin: '38px 42px' }}>
            <circle cx="38" cy="42" r="20" fill="#DCEEF5" fillOpacity="0.62" stroke={INK} strokeWidth="1.8" strokeOpacity="0.7" />
            <path d="M26 35 C28 29 33 26 39 26" stroke="#FFFDF8" strokeWidth="3" strokeLinecap="round" opacity="0.92" />
            <circle cx="48" cy="52" r="3" fill="#FFFDF8" opacity="0.75" />
            <path d="M29 53 C34 57 42 57 47 54" stroke="#B4D6E4" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          </g>
          {/* Medium cream-blue bubble */}
          <g className="animate-ambient-bubble-bob-2" style={{ transformOrigin: '68px 25px' }}>
            <circle cx="68" cy="25" r="13.5" fill="#F2F9FC" fillOpacity="0.68" stroke={INK} strokeWidth="1.6" strokeOpacity="0.65" />
            <path d="M60 20 C62 16 66 14.5 70 15" stroke="#FFFDF8" strokeWidth="2.4" strokeLinecap="round" opacity="0.92" />
            <circle cx="74" cy="31" r="2" fill="#FFFDF8" opacity="0.7" />
          </g>
          {/* Small warm cream bubble */}
          <g className="animate-ambient-bubble-bob-3" style={{ transformOrigin: '72px 54px' }}>
            <circle cx="72" cy="54" r="9" fill="#FFF7EC" fillOpacity="0.7" stroke={INK} strokeWidth="1.5" strokeOpacity="0.62" />
            <path d="M66.8 50.2 C68 48.2 70.4 47.4 72.5 47.8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
          </g>
          {/* Tiny floating sparkle bubble */}
          <g className="animate-ambient-bubble-bob-2" style={{ transformOrigin: '18px 18px' }}>
            <circle cx="18" cy="18" r="5.5" fill="#E3F3F8" fillOpacity="0.7" stroke={INK} strokeWidth="1.4" strokeOpacity="0.58" />
            <circle cx="16.2" cy="16.2" r="1.4" fill="#FFFFFF" opacity="0.9" />
          </g>
        </svg>
      );
  }
}
