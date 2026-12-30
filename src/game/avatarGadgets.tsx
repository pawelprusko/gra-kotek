import type { ReactNode } from 'react';
import type { EquippedGadgets, GadgetId, GadgetSlot } from './types';

export interface GadgetMeta {
  id: GadgetId;
  slot: GadgetSlot;
  name: string;
  slotLabel: string;
}

export const GADGET_SLOT_LABELS: Record<GadgetSlot, string> = {
  backdrop: 'Tło',
  frame: 'Ramka',
  wings: 'Skrzydełka',
  companion: 'Towarzysz',
  emblem: 'Talizman',
};

export const AVATAR_GADGETS: readonly GadgetMeta[] = [
  // Backdrop (4 — inside circle behind cat silhouette)
  { id: 'bg-rainbow', slot: 'backdrop', name: 'Pastelowa tęcza', slotLabel: 'Tło' },
  { id: 'bg-sunbeams', slot: 'backdrop', name: 'Promienie słońca', slotLabel: 'Tło' },
  { id: 'bg-clouds', slot: 'backdrop', name: 'Puszyste chmurki', slotLabel: 'Tło' },
  { id: 'bg-starry-night', slot: 'backdrop', name: 'Gwieździsta noc', slotLabel: 'Tło' },

  // Frame (4 — decorative outer rim strictly outside r=34 circle)
  { id: 'frame-laurel', slot: 'frame', name: 'Wieniec laurowy', slotLabel: 'Ramka' },
  { id: 'frame-bunting', slot: 'frame', name: 'Girlanda', slotLabel: 'Ramka' },
  { id: 'frame-flowers', slot: 'frame', name: 'Wianek kwiatów', slotLabel: 'Ramka' },
  { id: 'frame-sparkles', slot: 'frame', name: 'Złota obręcz', slotLabel: 'Ramka' },

  // Wings (4 — outer left & right edges outside circle)
  { id: 'wings-angel', slot: 'wings', name: 'Skrzydła aniołka', slotLabel: 'Skrzydełka' },
  { id: 'wings-butterfly', slot: 'wings', name: 'Skrzydła motyla', slotLabel: 'Skrzydełka' },
  { id: 'wings-ribbons', slot: 'wings', name: 'Wstążki', slotLabel: 'Skrzydełka' },
  { id: 'wings-leaves', slot: 'wings', name: 'Gałązki', slotLabel: 'Skrzydełka' },

  // Companion (4 — floating strictly outside upper corners of rim)
  { id: 'comp-butterfly', slot: 'companion', name: 'Motylek', slotLabel: 'Towarzysz' },
  { id: 'comp-hearts', slot: 'companion', name: 'Serduszka', slotLabel: 'Towarzysz' },
  { id: 'comp-notes', slot: 'companion', name: 'Nutki', slotLabel: 'Towarzysz' },
  { id: 'comp-balloon', slot: 'companion', name: 'Balonik', slotLabel: 'Towarzysz' },

  // Emblem (4 — small talisman hanging strictly below bottom edge y >= 77)
  { id: 'emblem-trophy', slot: 'emblem', name: 'Mini puchar', slotLabel: 'Talizman' },
  { id: 'emblem-yarn', slot: 'emblem', name: 'Kłębek włóczki', slotLabel: 'Talizman' },
  { id: 'emblem-rosette', slot: 'emblem', name: 'Rozeta', slotLabel: 'Talizman' },
  { id: 'emblem-fish', slot: 'emblem', name: 'Złota rybka', slotLabel: 'Talizman' },
];

export const GADGET_BY_ID: Record<GadgetId, GadgetMeta> = AVATAR_GADGETS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<GadgetId, GadgetMeta>
);

export const VALID_GADGET_IDS = new Set<string>(AVATAR_GADGETS.map((g) => g.id));

/**
 * Safe migration map for legacy non-clothing ornaments saved in localStorage.
 * All old hats, glasses, crowns, bows, bells, capes, and medals are intentionally dropped
 * so zero clothing/face items ever survive migration.
 */
const LEGACY_NON_CLOTHING_MAP: Partial<Record<string, GadgetId>> = {
  aura_rainbow: 'bg-rainbow',
  aura_sunrays: 'bg-sunbeams',
  aura_cloud: 'bg-clouds',
  comp_butterfly: 'comp-butterfly',
  comp_hearts: 'comp-hearts',
  comp_notes: 'comp-notes',
};

function normalizeGadgetId(raw: unknown): GadgetId | null {
  if (typeof raw !== 'string') return null;
  if (VALID_GADGET_IDS.has(raw)) return raw as GadgetId;
  const mapped = LEGACY_NON_CLOTHING_MAP[raw];
  return mapped && VALID_GADGET_IDS.has(mapped) ? mapped : null;
}

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Picks up to `count` random unowned gadgets for a player, strongly preferring distinct slots
 * so reward screens feel varied. Guaranteed to return 3 unique unowned items even after 9 wins
 * (20 total - 8 owned = 12 left before 9th pick; 11 left after 9th win).
 */
export function pickRewardChoices(ownedIds: readonly GadgetId[], count = 3): GadgetId[] {
  const ownedSet = new Set(ownedIds);
  const available = shuffle(AVATAR_GADGETS.filter((g) => !ownedSet.has(g.id)));
  if (available.length === 0) return [];

  const picked: GadgetMeta[] = [];
  const usedSlots = new Set<GadgetSlot>();

  for (const item of available) {
    if (picked.length >= count) break;
    if (!usedSlots.has(item.slot)) {
      picked.push(item);
      usedSlots.add(item.slot);
    }
  }

  if (picked.length < count) {
    const pickedSet = new Set(picked.map((p) => p.id));
    for (const item of available) {
      if (picked.length >= count) break;
      if (!pickedSet.has(item.id)) {
        picked.push(item);
        pickedSet.add(item.id);
      }
    }
  }

  return picked.map((p) => p.id);
}

export function equipGadget(
  equipped: EquippedGadgets | undefined,
  gadgetId: GadgetId
): EquippedGadgets {
  const meta = GADGET_BY_ID[gadgetId];
  if (!meta) return { ...(equipped ?? {}) };
  return {
    ...(equipped ?? {}),
    [meta.slot]: gadgetId,
  };
}

export function sanitizeOwnedGadgets(raw: unknown): GadgetId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<GadgetId>();
  const out: GadgetId[] = [];
  for (const item of raw) {
    const id = normalizeGadgetId(item);
    if (id && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

export function sanitizeEquippedGadgets(raw: unknown): EquippedGadgets {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const out: EquippedGadgets = {};
  const slotKeys: Array<{ key: string; targetSlot: GadgetSlot }> = [
    { key: 'backdrop', targetSlot: 'backdrop' },
    { key: 'frame', targetSlot: 'frame' },
    { key: 'wings', targetSlot: 'wings' },
    { key: 'companion', targetSlot: 'companion' },
    { key: 'emblem', targetSlot: 'emblem' },
    // Safe fallback for legacy non-clothing aura slot (rainbow/sunbeams/clouds only)
    { key: 'aura', targetSlot: 'backdrop' },
  ];
  for (const { key, targetSlot } of slotKeys) {
    if (out[targetSlot]) continue;
    const id = normalizeGadgetId(obj[key]);
    if (id && GADGET_BY_ID[id]?.slot === targetSlot) {
      out[targetSlot] = id;
    }
  }
  return out;
}

const INK = '#2B333C';
const SOFT_INK = '#3A434D';

/**
 * Renders an inline SVG layer for a gadget inside CatAvatar's inner coordinate space
 * where the base cat circle is centered at (40, 41) with radius r=34.
 * Outer viewBox (0 0 128 128) with translate(24, 22) exposes inner x:-24..104, y:-22..106.
 */
export function renderGadgetSvgLayer(id: GadgetId, uid = 'pv'): ReactNode {
  switch (id) {
    /* ===== BACKDROP (inside circle r=34, behind cat silhouette) ===== */
    case 'bg-rainbow':
      return (
        <g fill="none" strokeLinecap="round">
          <path d="M2 53 A38 38 0 0 1 78 53" stroke="#F9A8A8" strokeWidth="5.2" opacity="0.88" />
          <path d="M7.5 53 A32.5 32.5 0 0 1 72.5 53" stroke="#FCD38B" strokeWidth="4.8" opacity="0.9" />
          <path d="M12.5 53 A27.5 27.5 0 0 1 67.5 53" stroke="#A7E8B5" strokeWidth="4.6" opacity="0.9" />
          <path d="M17.5 53 A22.5 22.5 0 0 1 62.5 53" stroke="#9BD3F5" strokeWidth="4.4" opacity="0.9" />
          <path d="M22.5 53 A17.5 17.5 0 0 1 57.5 53" stroke="#CBB8F5" strokeWidth="4" opacity="0.9" />
        </g>
      );

    case 'bg-sunbeams':
      return (
        <g>
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = i * 30;
            return (
              <path
                key={i}
                transform={`rotate(${angle} 40 41)`}
                d="M40 41 L32 3 L48 3 Z"
                fill={i % 2 === 0 ? '#FFE694' : '#FFF3C4'}
                opacity={i % 2 === 0 ? '0.78' : '0.45'}
              />
            );
          })}
          <circle cx="40" cy="41" r="21" fill="#FFFDF2" opacity="0.55" />
        </g>
      );

    case 'bg-clouds':
      return (
        <g>
          {/* Soft sky tint */}
          <rect x="4" y="5" width="72" height="72" fill="#DCEFF9" opacity="0.55" />
          {/* Left fluffy cloud */}
          <g fill="#FFFFFF" stroke="#9DC9E0" strokeWidth="1.4" opacity="0.96">
            <circle cx="11" cy="24" r="7.5" />
            <circle cx="18" cy="20" r="6.2" />
            <circle cx="24" cy="25" r="5" />
          </g>
          {/* Right fluffy cloud */}
          <g fill="#FFFFFF" stroke="#9DC9E0" strokeWidth="1.4" opacity="0.96">
            <circle cx="69" cy="28" r="7" />
            <circle cx="62" cy="25" r="5.5" />
            <circle cx="72" cy="34" r="5.5" />
          </g>
          {/* Bottom cloud cushions */}
          <g fill="#FFFDFB" opacity="0.92">
            <circle cx="13" cy="64" r="10.5" />
            <circle cx="27" cy="70" r="9.5" />
            <circle cx="53" cy="70" r="9.5" />
            <circle cx="67" cy="63" r="11" />
            <circle cx="40" cy="73" r="9" />
          </g>
        </g>
      );

    case 'bg-starry-night':
      return (
        <g>
          <defs>
            <linearGradient id={`sn-sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B4B75" />
              <stop offset="65%" stopColor="#536696" />
              <stop offset="100%" stopColor="#7283B0" />
            </linearGradient>
            <radialGradient id={`sn-glow-${uid}`} cx="50%" cy="54%" r="52%">
              <stop offset="0%" stopColor="#FFF7DC" stopOpacity="0.48" />
              <stop offset="70%" stopColor="#DCE6FF" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#3B4B75" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="40" cy="41" r="34.5" fill={`url(#sn-sky-${uid})`} />
          {/* Soft cream halo behind cat head so even dark charcoal cat stays vivid */}
          <circle cx="40" cy="43" r="29" fill={`url(#sn-glow-${uid})`} />
          {/* Tiny warm crescent moon upper-left */}
          <path
            d="M21 15.5 C16.8 16.5 15 20.8 17.2 24.4 C19.2 27.6 23.6 28.4 26.8 26.2 C23.6 26.4 20.6 24.2 19.9 21 C19.4 18.8 19.9 16.9 21 15.5 Z"
            fill="#FFE89C"
            stroke="#FFFDF2"
            strokeWidth="0.6"
          />
          {/* Little twinkling sparkles & stars */}
          <path d="M62 18 L63.2 21.1 L66.3 22.3 L63.2 23.5 L62 26.6 L60.8 23.5 L57.7 22.3 L60.8 21.1 Z" fill="#FFE89C" />
          <path d="M15 39 L15.8 41.2 L18 42 L15.8 42.8 L15 45 L14.2 42.8 L12 42 L14.2 41.2 Z" fill="#FFF7DC" />
          <path d="M66 44 L66.8 46.1 L68.9 46.9 L66.8 47.7 L66 49.8 L65.2 47.7 L63.1 46.9 L65.2 46.1 Z" fill="#FFF7DC" />
          <circle cx="30" cy="14" r="1.2" fill="#FFF7DC" opacity="0.9" />
          <circle cx="51" cy="13" r="1.4" fill="#FFE89C" opacity="0.9" />
          <circle cx="14" cy="54" r="1.1" fill="#FFF7DC" opacity="0.8" />
          <circle cx="66" cy="58" r="1.2" fill="#FFF7DC" opacity="0.85" />
          <circle cx="69" cy="31" r="1" fill="#FFE89C" opacity="0.8" />
        </g>
      );

    /* ===== FRAME (decorative outer rim r=35..43, completely clear of cat) ===== */
    case 'frame-laurel':
      return (
        <g>
          {/* Thin inner golden rim */}
          <circle cx="40" cy="41" r="35.2" fill="none" stroke="#E6BD5A" strokeWidth="1.8" />
          {/* Left & Right golden laurel branches along the outer circle */}
          {[
            { angle: 162, flip: -1 },
            { angle: 184, flip: -1 },
            { angle: 206, flip: -1 },
            { angle: 228, flip: -1 },
            { angle: 250, flip: -1 },
            { angle: 18, flip: 1 },
            { angle: -4, flip: 1 },
            { angle: -26, flip: 1 },
            { angle: -48, flip: 1 },
            { angle: -70, flip: 1 },
          ].map((leaf, idx) => {
            const rad = (leaf.angle * Math.PI) / 180;
            const r = 38.2;
            const lx = 40 + r * Math.cos(rad);
            const ly = 41 + r * Math.sin(rad);
            const rot = leaf.angle + (leaf.flip === 1 ? 66 : -66);
            return (
              <ellipse
                key={idx}
                cx={lx}
                cy={ly}
                rx="5.6"
                ry="2.6"
                transform={`rotate(${rot} ${lx} ${ly})`}
                fill={idx % 2 === 0 ? '#F8CE50' : '#EBC043'}
                stroke="#9E6E08"
                strokeWidth="1.15"
              />
            );
          })}
          {/* Tiny bottom tie bow strictly on the rim bottom */}
          <circle cx="40" cy="76.6" r="2.6" fill="#F4C04A" stroke="#9E6E08" strokeWidth="1.2" />
        </g>
      );

    case 'frame-bunting':
      return (
        <g>
          <circle cx="40" cy="41" r="35.6" fill="none" stroke="#9B89C7" strokeWidth="1.6" />
          {Array.from({ length: 12 }).map((_, i) => {
            const deg = i * 30;
            const colors = ['#F9A8C9', '#FFE082', '#9BD3F5', '#A7E8B5', '#CBB8F5', '#FDBA8C'];
            return (
              <path
                key={i}
                transform={`rotate(${deg} 40 41)`}
                d="M36.3 5.5 L43.7 5.5 L40 -1.5 Z"
                fill={colors[i % colors.length]}
                stroke={SOFT_INK}
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
            );
          })}
        </g>
      );

    case 'frame-flowers':
      return (
        <g>
          <circle cx="40" cy="41" r="36.2" fill="none" stroke="#6BB872" strokeWidth="2.4" />
          {/* Leaves tucked between flowers */}
          {[15, 75, 135, 195, 255, 315].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const x = 40 + 38.2 * Math.cos(rad);
            const y = 41 + 38.2 * Math.sin(rad);
            return (
              <ellipse
                key={`lv-${idx}`}
                cx={x}
                cy={y}
                rx="4.2"
                ry="2.2"
                transform={`rotate(${deg + 90} ${x} ${y})`}
                fill="#7AC982"
                stroke="#2F6E39"
                strokeWidth="1"
              />
            );
          })}
          {/* Tiny pastel flowers strictly along the outer ring (shifted off 12-o'clock crown!) */}
          {[
            { deg: 45, c: '#F9A8C9' },
            { deg: 105, c: '#FFFDF5' },
            { deg: 165, c: '#CBB8F5' },
            { deg: 225, c: '#FDBA8C' },
            { deg: 285, c: '#9BD3F5' },
            { deg: 345, c: '#F9A8C9' },
          ].map((fl, idx) => {
            const rad = (fl.deg * Math.PI) / 180;
            const fx = 40 + 37.8 * Math.cos(rad);
            const fy = 41 + 37.8 * Math.sin(rad);
            return (
              <g key={`fl-${idx}`} transform={`translate(${fx}, ${fy})`}>
                <circle cx="-2.7" cy="0" r="2.4" fill={fl.c} stroke={SOFT_INK} strokeWidth="0.9" />
                <circle cx="2.7" cy="0" r="2.4" fill={fl.c} stroke={SOFT_INK} strokeWidth="0.9" />
                <circle cx="0" cy="-2.7" r="2.4" fill={fl.c} stroke={SOFT_INK} strokeWidth="0.9" />
                <circle cx="0" cy="2.7" r="2.4" fill={fl.c} stroke={SOFT_INK} strokeWidth="0.9" />
                <circle cx="0" cy="0" r="1.9" fill="#F8CE50" stroke="#9E6E08" strokeWidth="0.7" />
              </g>
            );
          })}
        </g>
      );

    case 'frame-sparkles':
      return (
        <g>
          {/* Double golden-pearl ring */}
          <circle cx="40" cy="41" r="35.3" fill="none" stroke="#E5B64C" strokeWidth="2.1" />
          <circle cx="40" cy="41" r="39.2" fill="none" stroke="#F6DF98" strokeWidth="1.4" strokeDasharray="3 3.5" />
          {/* Pearls & crisp four-point stars around the outer rim */}
          {[0, 90, 180, 270].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const x = 40 + 38.6 * Math.cos(rad);
            const y = 41 + 38.6 * Math.sin(rad);
            return (
              <circle
                key={`prl-${idx}`}
                cx={x}
                cy={y}
                r="2.4"
                fill="#FFFDF5"
                stroke="#C99B2E"
                strokeWidth="1.2"
              />
            );
          })}
          {[45, 135, 225, 315].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const x = 40 + 39.2 * Math.cos(rad);
            const y = 41 + 39.2 * Math.sin(rad);
            return (
              <path
                key={`st-${idx}`}
                transform={`translate(${x}, ${y})`}
                d="M0 -5.2 L1.4 -1.4 L5.2 0 L1.4 1.4 L0 5.2 L-1.4 1.4 L-5.2 0 L-1.4 -1.4 Z"
                fill="#FFE89C"
                stroke="#9E6E08"
                strokeWidth="1"
                strokeLinejoin="round"
              />
            );
          })}
        </g>
      );

    /* ===== WINGS (extending past left x<6 & right x>74 outer edges, rendered behind circle) ===== */
    case 'wings-angel':
      return (
        <g>
          {/* Left soft cream wing */}
          <path
            d="M12 36 C-1 20 -20 19 -18 32 C-17 37 -12 39 -7 39 C-16 40 -17 48 -9 50 C-5 51 0 49 2 49 C-6 52 -5 60 4 59 C9 58 14 53 16 48 Z"
            fill="#FFFDF7"
            stroke="#8B7E99"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M5 39 Q-7 35 -13 31 M6 45 Q-4 45 -9 46" stroke="#D5CBE0" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          {/* Right soft cream wing */}
          <g transform="translate(80, 0) scale(-1, 1)">
            <path
              d="M12 36 C-1 20 -20 19 -18 32 C-17 37 -12 39 -7 39 C-16 40 -17 48 -9 50 C-5 51 0 49 2 49 C-6 52 -5 60 4 59 C9 58 14 53 16 48 Z"
              fill="#FFFDF7"
              stroke="#8B7E99"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path d="M5 39 Q-7 35 -13 31 M6 45 Q-4 45 -9 46" stroke="#D5CBE0" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          </g>
        </g>
      );

    case 'wings-butterfly':
      return (
        <g>
          {/* Left pastel butterfly wing */}
          <g>
            <path
              d="M12 39 C-2 17 -22 18 -19 34 C-17 42 -6 45 10 43 Z"
              fill="#D4C2F7"
              stroke={SOFT_INK}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path
              d="M12 43 C-6 44 -17 51 -11 61 C-6 67 6 61 13 49 Z"
              fill="#FBC8DC"
              stroke={SOFT_INK}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <circle cx="-10" cy="31" r="3.6" fill="#FFFFFF" opacity="0.65" />
            <circle cx="-5" cy="54" r="2.6" fill="#FFE89C" opacity="0.82" />
          </g>
          {/* Right pastel butterfly wing */}
          <g transform="translate(80, 0) scale(-1, 1)">
            <path
              d="M12 39 C-2 17 -22 18 -19 34 C-17 42 -6 45 10 43 Z"
              fill="#D4C2F7"
              stroke={SOFT_INK}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path
              d="M12 43 C-6 44 -17 51 -11 61 C-6 67 6 61 13 49 Z"
              fill="#FBC8DC"
              stroke={SOFT_INK}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <circle cx="-10" cy="31" r="3.6" fill="#FFFFFF" opacity="0.65" />
            <circle cx="-5" cy="54" r="2.6" fill="#FFE89C" opacity="0.82" />
          </g>
        </g>
      );

    case 'wings-ribbons':
      return (
        <g>
          {/* Left fluttering tournament ribbons */}
          <path
            d="M12 35 C-2 30 -10 25 -20 27 L-15 33 L-20 39 C-10 38 -2 41 12 41 Z"
            fill="#F9A8C9"
            stroke="#9E4A6D"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M12 46 C-1 49 -9 55 -18 54 L-13 59 L-17 65 C-7 64 2 57 14 51 Z"
            fill="#FFE082"
            stroke="#A87A14"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Right fluttering tournament ribbons */}
          <g transform="translate(80, 0) scale(-1, 1)">
            <path
              d="M12 35 C-2 30 -10 25 -20 27 L-15 33 L-20 39 C-10 38 -2 41 12 41 Z"
              fill="#F9A8C9"
              stroke="#9E4A6D"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M12 46 C-1 49 -9 55 -18 54 L-13 59 L-17 65 C-7 64 2 57 14 51 Z"
              fill="#FFE082"
              stroke="#A87A14"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </g>
        </g>
      );

    case 'wings-leaves':
      return (
        <g>
          {/* Left botanical leaf sprig */}
          <g>
            <path d="M12 52 Q-2 45 -10 27" stroke="#4D8F59" strokeWidth="2.1" strokeLinecap="round" fill="none" />
            <ellipse cx="-8" cy="27" rx="6.8" ry="3.6" transform="rotate(-68 -8 27)" fill="#8FD69A" stroke="#2F6E39" strokeWidth="1.4" />
            <ellipse cx="-9" cy="39" rx="7" ry="3.6" transform="rotate(-18 -9 39)" fill="#6EC27C" stroke="#2F6E39" strokeWidth="1.4" />
            <ellipse cx="0" cy="33" rx="6" ry="3.1" transform="rotate(-48 0 33)" fill="#A9E5B2" stroke="#2F6E39" strokeWidth="1.3" />
            <ellipse cx="-4" cy="51" rx="6.5" ry="3.4" transform="rotate(14 -4 51)" fill="#8FD69A" stroke="#2F6E39" strokeWidth="1.4" />
          </g>
          {/* Right botanical leaf sprig */}
          <g transform="translate(80, 0) scale(-1, 1)">
            <path d="M12 52 Q-2 45 -10 27" stroke="#4D8F59" strokeWidth="2.1" strokeLinecap="round" fill="none" />
            <ellipse cx="-8" cy="27" rx="6.8" ry="3.6" transform="rotate(-68 -8 27)" fill="#8FD69A" stroke="#2F6E39" strokeWidth="1.4" />
            <ellipse cx="-9" cy="39" rx="7" ry="3.6" transform="rotate(-18 -9 39)" fill="#6EC27C" stroke="#2F6E39" strokeWidth="1.4" />
            <ellipse cx="0" cy="33" rx="6" ry="3.1" transform="rotate(-48 0 33)" fill="#A9E5B2" stroke="#2F6E39" strokeWidth="1.3" />
            <ellipse cx="-4" cy="51" rx="6.5" ry="3.4" transform="rotate(14 -4 51)" fill="#8FD69A" stroke="#2F6E39" strokeWidth="1.4" />
          </g>
        </g>
      );

    /* ===== COMPANION (floating strictly outside upper rim corners) ===== */
    case 'comp-butterfly':
      return (
        <g transform="translate(79, 8) rotate(12)">
          <ellipse cx="-6.2" cy="-4.2" rx="6.2" ry="4.3" transform="rotate(-22 -6.2 -4.2)" fill="#CBB8F5" stroke={SOFT_INK} strokeWidth="1.5" />
          <ellipse cx="6.2" cy="-4.2" rx="6.2" ry="4.3" transform="rotate(22 6.2 -4.2)" fill="#CBB8F5" stroke={SOFT_INK} strokeWidth="1.5" />
          <ellipse cx="-4.8" cy="3.2" rx="4.2" ry="3.2" transform="rotate(20 -4.8 3.2)" fill="#F9A8C9" stroke={SOFT_INK} strokeWidth="1.4" />
          <ellipse cx="4.8" cy="3.2" rx="4.2" ry="3.2" transform="rotate(-20 4.8 3.2)" fill="#F9A8C9" stroke={SOFT_INK} strokeWidth="1.4" />
          <ellipse cx="0" cy="-0.4" rx="1.9" ry="5.8" fill="#54448D" stroke={SOFT_INK} strokeWidth="1.2" />
          <path d="M-1 -6 Q-3.8 -10.5 -5.8 -9.5 M1 -6 Q3.8 -10.5 5.8 -9.5" stroke={SOFT_INK} strokeWidth="1.15" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'comp-hearts':
      return (
        <g>
          <path
            d="M0 4.4 C-5.8 -0.2 -7.6 -4 -5.2 -6.7 C-3.1 -9 -0.8 -7.4 0 -5.3 C0.8 -7.4 3.1 -9 5.2 -6.7 C7.6 -4 5.8 -0.2 0 4.4 Z"
            fill="#F48FB1"
            stroke="#8F3559"
            strokeWidth="1.4"
            strokeLinejoin="round"
            transform="translate(79, 9) rotate(-8)"
          />
          <path
            d="M0 3.2 C-4.2 -0.2 -5.5 -2.9 -3.8 -4.9 C-2.2 -6.5 -0.5 -5.3 0 -3.8 C0.5 -5.3 2.2 -6.5 3.8 -4.9 C5.5 -2.9 4.2 -0.2 0 3.2 Z"
            fill="#FDA4AF"
            stroke="#8F3559"
            strokeWidth="1.25"
            strokeLinejoin="round"
            transform="translate(89, -1) rotate(14)"
          />
          <path
            d="M0 2.6 C-3.2 -0.1 -4.2 -2.2 -2.9 -3.7 C-1.7 -4.9 -0.4 -4 0 -2.9 C0.4 -4 1.7 -4.9 2.9 -3.7 C4.2 -2.2 3.2 -0.1 0 2.6 Z"
            fill="#FDBA8C"
            stroke="#9E5631"
            strokeWidth="1.1"
            strokeLinejoin="round"
            transform="translate(91, 18) rotate(16)"
          />
        </g>
      );

    case 'comp-notes':
      return (
        <g transform="translate(82, 9)">
          <path d="M-5 7 L-5 -8 L8 -11 L8 4" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M-5 -4 L8 -7" stroke="#6B5AA6" strokeWidth="2.3" strokeLinecap="round" />
          <ellipse cx="-8" cy="7.5" rx="3.8" ry="2.7" transform="rotate(-18 -8 7.5)" fill="#6B5AA6" stroke={INK} strokeWidth="1.4" />
          <ellipse cx="5" cy="4.5" rx="3.8" ry="2.7" transform="rotate(-18 5 4.5)" fill="#F48FB1" stroke={INK} strokeWidth="1.4" />
        </g>
      );

    case 'comp-balloon':
      return (
        <g>
          {/* Gentle wavy string curving down outside left rim */}
          <path
            d="M-3 15 C-6 23 1 28 -2 36"
            stroke="#8B7E99"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
          {/* Small tie knot */}
          <path d="M-5.5 14 L-0.5 14 L-3 16.8 Z" fill="#E87A9A" stroke="#8F3559" strokeWidth="1.1" strokeLinejoin="round" />
          {/* Pastel coral-pink balloon floating strictly outside upper-left rim */}
          <ellipse cx="-3" cy="2.5" rx="10.5" ry="12" fill="#F9A8C9" stroke="#8F3559" strokeWidth="1.7" />
          <ellipse cx="-6.6" cy="-2.2" rx="2.6" ry="4.5" transform="rotate(20 -6.6 -2.2)" fill="#FFF5F8" opacity="0.82" />
        </g>
      );

    /* ===== EMBLEM (small talisman suspended strictly below bottom edge y >= 77) ===== */
    case 'emblem-trophy':
      return (
        <g transform="translate(40, 88)">
          <circle cx="0" cy="-12.5" r="2.2" fill="#FFE89C" stroke="#8C5D06" strokeWidth="1.2" />
          <path
            d="M-7 -9.5 H7 V-2.2 C7 1.8 4 4.5 0 4.5 C-4 4.5 -7 1.8 -7 -2.2 Z"
            fill="#F8CE50"
            stroke="#8C5D06"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M-7 -7.2 H-10.2 C-11.2 -7.2 -11.5 -5.8 -11 -4.6 C-10.5 -3 -8.8 -1.8 -7 -1.8" stroke="#8C5D06" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <path d="M7 -7.2 H10.2 C11.2 -7.2 11.5 -5.8 11 -4.6 C10.5 -3 8.8 -1.8 7 -1.8" stroke="#8C5D06" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <path d="M0 4.5 V8" stroke="#8C5D06" strokeWidth="2.1" strokeLinecap="round" />
          <rect x="-5.8" y="7.8" width="11.6" height="3.8" rx="1.4" fill="#E5A724" stroke="#8C5D06" strokeWidth="1.5" />
          <path d="M-3.5 -6.5 V-2" stroke="#FFF8D6" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );

    case 'emblem-yarn':
      return (
        <g transform="translate(40, 88)">
          <circle cx="0" cy="-12.2" r="2" fill="#FFFDF5" stroke="#8F3559" strokeWidth="1.2" />
          {/* Little loose curled thread */}
          <path
            d="M7 5 C12 7 15 3 13 0"
            stroke="#E87A9A"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
          {/* Pastel coral yarn ball */}
          <circle cx="0" cy="-0.5" r="9.5" fill="#F9A8C9" stroke="#8F3559" strokeWidth="1.7" />
          <path d="M-7 -4 C-2 -8 4 -7 8 -2" stroke="#FFF0F6" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M-8 2 C-3 -2 4 -1 8 3" stroke="#D15E87" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <path d="M-5 -8 C-1 -2 -1 4 -4 8" stroke="#D15E87" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          <path d="M3 -8 C1 -3 2 3 5 7" stroke="#FFF0F6" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'emblem-rosette':
      return (
        <g transform="translate(40, 86.5)">
          {/* Two little ribbon tails */}
          <path d="M-4 3 L-8.5 14.5 L-3.5 12.2 L0 15.2 L0 5 Z" fill="#8B72C9" stroke="#453870" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M4 3 L8.5 14.5 L3.5 12.2 L0 15.2 L0 5 Z" fill="#6B5AA6" stroke="#453870" strokeWidth="1.4" strokeLinejoin="round" />
          {/* Scalloped golden-lavender rosette */}
          <circle cx="0" cy="-1.5" r="9.2" fill="#F8CE50" stroke="#8C5D06" strokeWidth="1.6" strokeDasharray="3.2 1.8" />
          <circle cx="0" cy="-1.5" r="7.4" fill="#FFE89C" stroke="#8C5D06" strokeWidth="1.5" />
          <circle cx="0" cy="-1.5" r="4.2" fill="#6B5AA6" stroke="#453870" strokeWidth="1.2" />
          <path d="M0 -4 L0.8 -2.1 L2.8 -1.9 L1.3 -0.6 L1.7 1.3 L0 0.3 L-1.7 1.3 L-1.3 -0.6 L-2.8 -1.9 L-0.8 -2.1 Z" fill="#FFFDF2" />
        </g>
      );

    case 'emblem-fish':
      return (
        <g transform="translate(40, 88) rotate(-8)">
          <circle cx="0" cy="-11.5" r="2" fill="#FFE89C" stroke="#8C5D06" strokeWidth="1.2" />
          {/* Tail fin */}
          <path d="M7 0 L14.5 -5.8 L12.8 0 L14.5 5.8 Z" fill="#7DD3FC" stroke="#0C6A94" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Small top fin */}
          <path d="M-2 -6 C0 -10 4 -9.5 5 -5" fill="#F8CE50" stroke="#8C5D06" strokeWidth="1.3" strokeLinejoin="round" />
          {/* Golden-sky fish body */}
          <ellipse cx="-2" cy="0" rx="10.2" ry="6.2" fill="#8CD8FA" stroke="#0C6A94" strokeWidth="1.6" />
          <path d="M-5 -5.5 C-1 -2.5 -1 2.5 -5 5.5" stroke="#F8CE50" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M0.5 -5.8 C3.5 -2.2 3.5 2.2 0.5 5.8" stroke="#FFE89C" strokeWidth="2" strokeLinecap="round" fill="none" />
          {/* Cute eye */}
          <circle cx="-7.5" cy="-1.3" r="1.4" fill={INK} />
          <circle cx="-7.9" cy="-1.7" r="0.5" fill="#FFFFFF" />
        </g>
      );
  }
}

/** Focused standalone preview SVG for gadget reward cards (zero emojis). */
export function GadgetPreviewIcon({
  gadgetId,
  className = 'w-14 h-14',
}: {
  gadgetId: GadgetId;
  className?: string;
}) {
  const meta = GADGET_BY_ID[gadgetId];
  const viewBox =
    meta.slot === 'backdrop'
      ? '4 5 72 72'
      : meta.slot === 'frame'
      ? '-5 -4 90 90'
      : meta.slot === 'wings'
      ? '-24 14 128 56'
      : meta.slot === 'emblem'
      ? '21 72 38 34'
      : gadgetId === 'comp-balloon'
      ? '-18 -13 32 54'
      : '64 -10 38 38';

  return (
    <svg
      viewBox={viewBox}
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {meta.slot === 'backdrop' && (
        <circle cx="40" cy="41" r="34" fill="#F2EEF9" stroke="#D2C9E8" strokeWidth="1.6" />
      )}
      {meta.slot === 'wings' && (
        <circle cx="40" cy="41" r="31" fill="#F2EEF9" stroke="#D2C9E8" strokeWidth="1.8" strokeDasharray="3 3" />
      )}
      {meta.slot === 'backdrop' ? (
        <g>
          <defs>
            <clipPath id={`gp-clip-${gadgetId}`}>
              <circle cx="40" cy="41" r="33.5" />
            </clipPath>
          </defs>
          <g clipPath={`url(#gp-clip-${gadgetId})`}>
            {renderGadgetSvgLayer(gadgetId, `gp-${gadgetId}`)}
          </g>
        </g>
      ) : (
        renderGadgetSvgLayer(gadgetId, `gp-${gadgetId}`)
      )}
    </svg>
  );
}

/** Crisp inline SVG tournament cup icon (replaces emojis everywhere). */
export function TrophyIcon({
  className = 'w-5 h-5',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M7 4 H17 V10 C17 13 14.8 15.2 12 15.2 C9.2 15.2 7 13 7 10 Z"
        fill="#F8CE50"
        stroke="#8C5D06"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M7 6 H4.5 C3.7 6 3 6.8 3 7.8 C3 10 4.5 11.5 7 11.5"
        stroke="#8C5D06"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17 6 H19.5 C20.3 6 21 6.8 21 7.8 C21 10 19.5 11.5 17 11.5"
        stroke="#8C5D06"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 15.2 V18.5" stroke="#8C5D06" strokeWidth="2.1" strokeLinecap="round" />
      <rect x="8" y="18.2" width="8" height="3.2" rx="1.2" fill="#E5A724" stroke="#8C5D06" strokeWidth="1.7" />
      <path d="M10.2 6.8 V10.2" stroke="#FFF8D6" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
