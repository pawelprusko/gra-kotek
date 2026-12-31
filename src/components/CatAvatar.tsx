import { useId } from 'react';
import {
  ACCENT_PALETTES,
  type AccentColorId,
  type CatStyleId,
  type EquippedGadgets,
} from '../game/types';
import {
  renderCompanionAtAnchor,
  renderEmblemAtArc,
  renderGadgetSvgLayer,
} from '../game/avatarGadgets';

interface CatAvatarProps {
  style: CatStyleId;
  color: AccentColorId;
  className?: string;
  equipped?: EquippedGadgets;
  gadgetMode?: 'full' | 'compact' | 'none';
}

const INK = '#2B333C';
const CHEEK = '#F5C6B8';

export function CatAvatar({
  style,
  color,
  className = 'w-14 h-14',
  equipped,
  gadgetMode = 'none',
}: CatAvatarProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const palette = ACCENT_PALETTES[color];
  const active = gadgetMode === 'none' ? undefined : equipped;
  const showFull = gadgetMode === 'full' && Boolean(active);
  const showBackdrop =
    (gadgetMode === 'full' || gadgetMode === 'compact') && Boolean(active?.backdrop);
  const showFrame =
    (gadgetMode === 'full' || gadgetMode === 'compact') && Boolean(active?.frame);

  // Tight, balanced viewBox: circle (center 40,41, r=34, dia 68) shifted by (20,19) -> outer center (60,60).
  // full: -10 -6 140 136 (room for wings, frame, 4 corner companions, and 4 bottom-arc emblems with zero clipping)
  // compact: 10 9 100 100 (backdrop + frame crisp even at 32-36px)
  // none: 20 19 80 80 (tight framing for undecorated cats)
  const viewBox =
    gadgetMode === 'full'
      ? '-10 -6 140 136'
      : gadgetMode === 'compact'
      ? '10 9 100 100'
      : '20 19 80 80';

  const bgClipId = `cat-bg-clip-${uid}`;

  return (
    <svg
      viewBox={viewBox}
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g transform="translate(20, 19)">
        {/* 1. Wings strictly behind the cat circle on left & right edges */}
        {showFull && active?.wings && renderGadgetSvgLayer(active.wings, uid)}

        {/* Base circle */}
        <circle cx="40" cy="41" r="34" fill={palette.softStrong} />

        {/* 2. Backdrop clipped neatly inside the circle, strictly behind cat silhouette */}
        {showBackdrop && active?.backdrop && (
          <g>
            <defs>
              <clipPath id={bgClipId}>
                <circle cx="40" cy="41" r="34" />
              </clipPath>
            </defs>
            <g clipPath={`url(#${bgClipId})`}>
              {renderGadgetSvgLayer(active.backdrop, uid)}
            </g>
          </g>
        )}

      {/* 1. GULES — Ginger cat with round dark glasses */}
      {style === 'gules' && (
        <g>
          <path d="M19 37 L15.5 14 C15.2 12.2 17 11.2 18.6 12.2 L32.8 22.8" fill="#F6B97A" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M21 31 L19.2 17.5 L28 24 Z" fill="#FDE2C4" />
          <path d="M61 37 L64.5 14 C64.8 12.2 63 11.2 61.4 12.2 L47.2 22.8" fill="#F6B97A" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M59 31 L60.8 17.5 L52 24 Z" fill="#FDE2C4" />
          <ellipse cx="40" cy="43.5" rx="25" ry="21" fill="#F6B97A" stroke={INK} strokeWidth="2.5" />
          {/* Cream muzzle */}
          <ellipse cx="40" cy="50.5" rx="12" ry="9" fill="#FFF7EC" />
          {/* Soft tabby stripes */}
          <path d="M35 23.5 L35.8 29 M40 22.5 L40 30 M45 23.5 L44.2 29" stroke="#C97C3A" strokeWidth="2.6" strokeLinecap="round" />
          {/* Dark round glasses */}
          <circle cx="29.5" cy="41" r="8.8" fill="#FFFFFF" fillOpacity="0.45" stroke="#2B333C" strokeWidth="2.6" />
          <circle cx="50.5" cy="41" r="8.8" fill="#FFFFFF" fillOpacity="0.45" stroke="#2B333C" strokeWidth="2.6" />
          <path d="M38.3 41 C39.3 39.2 40.7 39.2 41.7 41" stroke="#2B333C" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M20.7 40 L15.5 38 M59.3 40 L64.5 38" stroke="#2B333C" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="29.5" cy="41" r="3.6" fill={INK} />
          <circle cx="28.3" cy="39.6" r="1.4" fill="#FFFFFF" />
          <circle cx="50.5" cy="41" r="3.6" fill={INK} />
          <circle cx="49.3" cy="39.6" r="1.4" fill="#FFFFFF" />
          {/* Nose & happy smile */}
          <path d="M38.2 47.4 C38.2 46.2 41.8 46.2 41.8 47.4 C41.8 48.6 40 49.5 40 49.5 C40 49.5 38.2 48.6 38.2 47.4 Z" fill="#C96442" />
          <path d="M35.5 51.5 C37 53.8 39.2 53.4 40 51.2 C40.8 53.4 43 53.8 44.5 51.5" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Accent collar dot */}
          <path d="M25 62 C32 66.5 48 66.5 55 62" stroke={palette.accent} strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}

      {/* 2. SCARF — Cream cat in cozy yellow scarf */}
      {style === 'scarf' && (
        <g>
          <path d="M19 36 L16 14.5 C15.8 12.8 17.5 12 19 13 L33 23" fill="#FFFDF8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M21.5 30.5 L19.8 18 L28.5 24 Z" fill="#E8DCC8" />
          <path d="M61 36 L64 14.5 C64.2 12.8 62.5 12 61 13 L47 23" fill="#FFFDF8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M58.5 30.5 L60.2 18 L51.5 24 Z" fill="#E8DCC8" />
          <ellipse cx="40" cy="42.5" rx="25" ry="20.5" fill="#FFFDF8" stroke={INK} strokeWidth="2.5" />
          {/* Little fur tuft */}
          <path d="M36 22.2 C37.8 17.5 40.4 17.8 40 22.2 C41.6 18.6 44 19.2 43.2 22.5" fill="#FFFDF8" stroke={INK} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          {/* Cheeks */}
          <ellipse cx="23.5" cy="47.5" rx="4.2" ry="2.4" fill={CHEEK} opacity="0.65" />
          <ellipse cx="56.5" cy="47.5" rx="4.2" ry="2.4" fill={CHEEK} opacity="0.65" />
          {/* Eyes */}
          <circle cx="30" cy="41.5" r="3.9" fill={INK} />
          <circle cx="28.7" cy="40" r="1.4" fill="#FFFFFF" />
          <circle cx="50" cy="41.5" r="3.9" fill={INK} />
          <circle cx="48.7" cy="40" r="1.4" fill="#FFFFFF" />
          {/* Nose & smile */}
          <circle cx="40" cy="46.2" r="2.2" fill={palette.accent} />
          <path d="M35.5 49.8 C36.8 52 39.2 51.8 40 49.6 C40.8 51.8 43.2 52 44.5 49.8" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Whiskers */}
          <path d="M18 44 L12 42.5 M18 48 L12.5 49" stroke={INK} strokeWidth="1.7" strokeLinecap="round" opacity="0.55" />
          <path d="M62 44 L68 42.5 M62 48 L67.5 49" stroke={INK} strokeWidth="1.7" strokeLinecap="round" opacity="0.55" />
          {/* Cozy yellow scarf */}
          <path d="M20 57.5 C28 63.5 52 63.5 60 57.5 L58.5 65.5 C50 69.5 30 69.5 21.5 65.5 Z" fill="#F4C04A" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M47 61 L53 72 L44.5 72.5 L42.5 62 Z" fill="#E8A828" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M28 61.5 L30 65.5 M38 62.5 L38 66.5" stroke="#FFF4CC" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {/* 3. BANDANA — Sandy cat with green bandana */}
      {style === 'bandana' && (
        <g>
          <path d="M18.5 38 L13.5 12 C13.2 10.2 15.2 9.4 16.6 10.5 L31.5 23" fill="#EFE0C6" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M20.5 31 L17 16 L27 24 Z" fill="#D5BE9A" />
          <path d="M61.5 38 L66.5 12 C66.8 10.2 64.8 9.4 63.4 10.5 L48.5 23" fill="#EFE0C6" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M59.5 31 L63 16 L53 24 Z" fill="#D5BE9A" />
          <ellipse cx="40" cy="42.5" rx="24.5" ry="20" fill="#EFE0C6" stroke={INK} strokeWidth="2.5" />
          {/* Side cheek stripes */}
          <path d="M16.5 41 L22 42 M16.5 45.5 L21.5 46" stroke="#C7AC84" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M63.5 41 L58 42 M63.5 45.5 L58.5 46" stroke="#C7AC84" strokeWidth="2.4" strokeLinecap="round" />
          {/* Playful wink & eye */}
          <path d="M25.5 38.5 L33 41.2 L25.5 44" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50" cy="41.2" r="3.9" fill={INK} />
          <circle cx="48.8" cy="39.7" r="1.4" fill="#FFFFFF" />
          <path d="M38.2 46.2 C38.2 45.1 41.8 45.1 41.8 46.2 C41.8 47.4 40 48.3 40 48.3 C40 48.3 38.2 47.4 38.2 46.2 Z" fill={INK} />
          <path d="M35.2 50 C37 52.4 39.2 52 40 49.8 C40.8 52 43 52.4 44.8 50" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Green bandana */}
          <path d="M19 57.5 L61 57.5 L40 73 Z" fill="#3D9A6B" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M26 60.5 L54 60.5" stroke="#A7DEC0" strokeWidth="2" strokeLinecap="round" />
          <circle cx="40" cy="64.5" r="2.1" fill="#F4C04A" />
        </g>
      )}

      {/* 4. SLEEPY — Soft gray cat with peaceful closed eyes */}
      {style === 'sleepy' && (
        <g>
          <path d="M19 37 L17 16.5 C17 14.8 18.8 14 20.2 15 L32.5 23.5" fill="#C9D2D9" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M22 31 L20.5 20 L28.5 25 Z" fill="#E3E8EC" />
          <path d="M61 37 L63 16.5 C63 14.8 61.2 14 59.8 15 L47.5 23.5" fill="#C9D2D9" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M58 31 L59.5 20 L51.5 25 Z" fill="#E3E8EC" />
          <ellipse cx="40" cy="43.5" rx="25.5" ry="20.5" fill="#C9D2D9" stroke={INK} strokeWidth="2.5" />
          {/* Darker gray stripes */}
          <path d="M34 24 L34.8 30.5 M40 23 L40 31.5 M46 24 L45.2 30.5" stroke="#8C99A4" strokeWidth="3" strokeLinecap="round" />
          {/* Soft cream belly-muzzle */}
          <ellipse cx="40" cy="51.5" rx="11.5" ry="8.2" fill="#F3F6F8" />
          {/* Closed peaceful eyes */}
          <path d="M24.5 42.5 C26.8 38.8 32.2 38.8 34.5 42.5" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M45.5 42.5 C47.8 38.8 53.2 38.8 55.5 42.5" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          {/* Nose & calm smile */}
          <circle cx="40" cy="47.2" r="2.2" fill={INK} />
          <path d="M36 51.2 C37.8 53.4 42.2 53.4 44 51.2" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          {/* Simple collar */}
          <path d="M27 62 C33 65.5 47 65.5 53 62" stroke={palette.accent} strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}

      {/* 5. LEAF — Gentle light cat with cute green leaf sprout on head */}
      {style === 'leaf' && (
        <g>
          <path d="M19 36.5 L16 15.5 C15.8 13.8 17.6 13 19 14 L33 23.5" fill="#F5F3EC" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M21.5 31 L20 19 L28.5 25 Z" fill={palette.swatch} opacity="0.55" />
          <path d="M61 36.5 L64 15.5 C64.2 13.8 62.4 13 61 14 L47 23.5" fill="#F5F3EC" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M58.5 31 L60 19 L51.5 25 Z" fill={palette.swatch} opacity="0.55" />
          <ellipse cx="40" cy="44" rx="25" ry="21" fill="#F5F3EC" stroke={INK} strokeWidth="2.5" />
          {/* Cute green leaf sprout */}
          <g transform="translate(40, 22)">
            <path d="M0 2 C0 -5 1 -10 1 -10" stroke="#3D8A4E" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M1 -8 C-7 -12 -11 -7 -8 -3 C-5 -1 0 -4 1 -8 Z" fill="#6BB872" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M1 -9 C7 -14 13 -11 10 -6 C8 -3 2 -5 1 -9 Z" fill="#4DA15A" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
          </g>
          {/* Eyes */}
          <circle cx="29.5" cy="43" r="4" fill={INK} />
          <circle cx="28.2" cy="41.4" r="1.5" fill="#FFFFFF" />
          <circle cx="50.5" cy="43" r="4" fill={INK} />
          <circle cx="49.2" cy="41.4" r="1.5" fill="#FFFFFF" />
          {/* Cheeks */}
          <ellipse cx="22.5" cy="49.5" rx="4.4" ry="2.5" fill={CHEEK} opacity="0.62" />
          <ellipse cx="57.5" cy="49.5" rx="4.4" ry="2.5" fill={CHEEK} opacity="0.62" />
          {/* Nose & happy smile */}
          <circle cx="40" cy="47.5" r="2.2" fill="#6D7D71" />
          <path d="M35.5 51.4 C37.2 53.8 39.2 53.3 40 51 C40.8 53.3 42.8 53.8 44.5 51.4" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {/* 6. BELL — Spotted cat with a golden collar bell */}
      {style === 'bell' && (
        <g>
          <path d="M18.5 36.5 L15.5 14 C15.2 12.2 17 11.2 18.6 12.2 L32.8 22.8" fill="#5A6670" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M21 30 L19.4 17.5 L28 24 Z" fill="#8C99A3" />
          <path d="M61.5 36.5 L64.5 14 C64.8 12.2 63 11.2 61.4 12.2 L47.2 22.8" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M59 30 L60.6 17.5 L52 24 Z" fill="#E3D7C5" />
          <ellipse cx="40" cy="43" rx="25" ry="21" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
          <clipPath id={`bell-clip-${color}`}>
            <ellipse cx="40" cy="43" rx="23.8" ry="19.8" />
          </clipPath>
          <g clipPath={`url(#bell-clip-${color})`}>
            <ellipse cx="26" cy="33" rx="14.5" ry="15" fill="#5A6670" />
            <circle cx="57" cy="52" r="9.5" fill="#D9A773" opacity="0.85" />
          </g>
          <ellipse cx="40" cy="43" rx="25" ry="21" stroke={INK} strokeWidth="2.5" />
          {/* Eyes */}
          <circle cx="29.5" cy="41.5" r="3.9" fill={INK} />
          <circle cx="28.3" cy="40.1" r="1.4" fill="#FFFFFF" />
          <circle cx="50.5" cy="41.5" r="3.9" fill={INK} />
          <circle cx="49.3" cy="40.1" r="1.4" fill="#FFFFFF" />
          {/* Nose & smile */}
          <circle cx="40" cy="46.2" r="2.2" fill={INK} />
          <path d="M35.2 50 C37 52.3 39.2 52 40 49.8 C40.8 52 43 52.3 44.8 50" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Collar with bell */}
          <path d="M25 60.5 C32 64.5 48 64.5 55 60.5" stroke={palette.accent} strokeWidth="5" strokeLinecap="round" />
          <circle cx="40" cy="65.5" r="5" fill="#F4C04A" stroke={INK} strokeWidth="2.1" />
          <circle cx="40" cy="64.8" r="1.3" fill={INK} />
          <path d="M40 66.1 L40 68.8" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}

      {/* 7. EXPLORER — White cat wearing a cute explorer cap */}
      {style === 'explorer' && (
        <g>
          <path d="M19 39 L16.5 18 C16.3 16.3 18.2 15.4 19.6 16.5 L32 25" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M61 39 L63.5 18 C63.7 16.3 61.8 15.4 60.4 16.5 L48 25" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="40" cy="45.5" rx="24.5" ry="20.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
          {/* Cute explorer cap */}
          <path d="M22 30 C23 16 57 16 58 30 Z" fill="#3B828E" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M18 30.5 C26 26.5 54 26.5 62 30.5 C64 31.8 62.5 34.5 58 34 L22 34 C17.5 34.5 16 31.8 18 30.5 Z" fill="#2B6770" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="40" cy="23.5" r="3" fill="#F4C04A" stroke={INK} strokeWidth="1.6" />
          {/* Eyes */}
          <circle cx="30" cy="44.5" r="3.9" fill={INK} />
          <circle cx="28.7" cy="43" r="1.4" fill="#FFFFFF" />
          <circle cx="50" cy="44.5" r="3.9" fill={INK} />
          <circle cx="48.7" cy="43" r="1.4" fill="#FFFFFF" />
          {/* Cheeks */}
          <ellipse cx="23" cy="50.5" rx="4.2" ry="2.4" fill={CHEEK} opacity="0.58" />
          <ellipse cx="57" cy="50.5" rx="4.2" ry="2.4" fill={CHEEK} opacity="0.58" />
          {/* Nose & happy smile */}
          <circle cx="40" cy="48.8" r="2.1" fill="#3B828E" />
          <path d="M35.5 52.8 C37.2 55 42.8 55 44.5 52.8" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          {/* Whiskers */}
          <path d="M18 47 L12 45.5 M18 51 L12.5 52" stroke={INK} strokeWidth="1.7" strokeLinecap="round" opacity="0.55" />
          <path d="M62 47 L68 45.5 M62 51 L67.5 52" stroke={INK} strokeWidth="1.7" strokeLinecap="round" opacity="0.55" />
        </g>
      )}

      {/* 8. STAR — Charcoal-black cat with bright amber eyes and golden star */}
      {style === 'star' && (
        <g>
          <path d="M19 37 L15.5 14 C15.2 12.2 17 11.2 18.6 12.2 L32.8 22.8" fill="#343D46" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M21 31 L19.4 17.5 L28 24 Z" fill="#5D6B78" />
          <path d="M61 37 L64.5 14 C64.8 12.2 63 11.2 61.4 12.2 L47.2 22.8" fill="#343D46" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M59 31 L60.6 17.5 L52 24 Z" fill="#5D6B78" />
          <ellipse cx="40" cy="44" rx="25" ry="21" fill="#343D46" stroke={INK} strokeWidth="2.5" />
          {/* Golden star charm on forehead */}
          <path
            d="M40 24 L42.1 28.4 L47 29.1 L43.5 32.5 L44.3 37.3 L40 35 L35.7 37.3 L36.5 32.5 L33 29.1 L37.9 28.4 Z"
            fill="#F4C04A"
            stroke="#2B333C"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Bright friendly eyes */}
          <circle cx="29.5" cy="45" r="4.8" fill="#FFE082" />
          <circle cx="29.5" cy="45" r="2.7" fill={INK} />
          <circle cx="28.3" cy="43.5" r="1.2" fill="#FFFFFF" />
          <circle cx="50.5" cy="45" r="4.8" fill="#FFE082" />
          <circle cx="50.5" cy="45" r="2.7" fill={INK} />
          <circle cx="49.3" cy="43.5" r="1.2" fill="#FFFFFF" />
          {/* Tiny light nose & smile */}
          <circle cx="40" cy="49.8" r="2" fill="#F5F3EC" />
          <path d="M35.8 53.5 C37.5 55.6 42.5 55.6 44.2 53.5" stroke="#F5F3EC" strokeWidth="2" strokeLinecap="round" />
          {/* Whiskers */}
          <path d="M19 48.5 L12.5 47 M19 52.5 L13 53.5" stroke="#CBD4DC" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
          <path d="M61 48.5 L67.5 47 M61 52.5 L67 53.5" stroke="#CBD4DC" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        </g>
      )}

        {/* 3. Outer decorative frame ring (strictly outside r=34) */}
        {showFrame && active?.frame && renderGadgetSvgLayer(active.frame, uid)}

        {/* 4. Floating corner companions (up to 4 simultaneous, mirrored except notes) */}
        {showFull &&
          active?.companions?.map((cid, idx) =>
            renderCompanionAtAnchor(cid, idx, uid)
          )}

        {/* 5. Hanging talismans arranged on a symmetrical bottom arc (1–4 simultaneous) */}
        {showFull &&
          active?.emblems?.map((eid, idx, list) =>
            renderEmblemAtArc(eid, idx, list.length, uid)
          )}
      </g>
    </svg>
  );
}
