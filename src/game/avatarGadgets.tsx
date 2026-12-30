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

  // Frame (4 — bold decorative outer rim outside r=34 circle)
  { id: 'frame-laurel', slot: 'frame', name: 'Wieniec laurowy', slotLabel: 'Ramka' },
  { id: 'frame-bunting', slot: 'frame', name: 'Girlanda', slotLabel: 'Ramka' },
  { id: 'frame-flowers', slot: 'frame', name: 'Wianek kwiatów', slotLabel: 'Ramka' },
  { id: 'frame-sparkles', slot: 'frame', name: 'Złota obręcz', slotLabel: 'Ramka' },

  // Wings (4 — bold side ornaments actively filling left/right outer margins)
  { id: 'wings-angel', slot: 'wings', name: 'Skrzydła aniołka', slotLabel: 'Skrzydełka' },
  { id: 'wings-butterfly', slot: 'wings', name: 'Skrzydła motyla', slotLabel: 'Skrzydełka' },
  { id: 'wings-ribbons', slot: 'wings', name: 'Wstążki', slotLabel: 'Skrzydełka' },
  { id: 'wings-leaves', slot: 'wings', name: 'Gałązki', slotLabel: 'Skrzydełka' },

  // Companion (4 — large readable buddy at upper rim corner)
  { id: 'comp-butterfly', slot: 'companion', name: 'Motylek', slotLabel: 'Towarzysz' },
  { id: 'comp-hearts', slot: 'companion', name: 'Serduszka', slotLabel: 'Towarzysz' },
  { id: 'comp-notes', slot: 'companion', name: 'Nutki', slotLabel: 'Towarzysz' },
  { id: 'comp-balloon', slot: 'companion', name: 'Balonik', slotLabel: 'Towarzysz' },

  // Emblem (4 — prominent talisman strictly below bottom edge y >= 76, NO trophy!)
  { id: 'emblem-clover', slot: 'emblem', name: 'Koniczynka', slotLabel: 'Talizman' },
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
 * All old clothing, hats, glasses, crowns, bows, bells, capes, medals, and emblem-trophy
 * are intentionally dropped so zero forbidden items ever survive migration.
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
 * Picks up to `count` random unowned gadgets for a player, strongly preferring distinct slots.
 * Guaranteed to return 3 unique unowned items even after 9 wins (20 total - 9 owned = 11 left).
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

/**
 * Renders an inline SVG layer inside CatAvatar's inner coordinate space
 * where the base cat circle sits at center (40, 41), radius r=34.
 * Outer viewBox (0 0 120 120) with translate(20, 19) gives inner visible x:-20..100, y:-19..101.
 * All outer ornaments are drawn BOLD with 2.0-2.5px strokes to actively fill the 26-unit margins.
 */
export function renderGadgetSvgLayer(id: GadgetId, uid = 'pv'): ReactNode {
  switch (id) {
    /* ===== BACKDROP (inside circle r=34, behind cat silhouette) ===== */
    case 'bg-rainbow':
      return (
        <g fill="none" strokeLinecap="round">
          <path d="M1 54 A39 39 0 0 1 79 54" stroke="#F69292" strokeWidth="6" />
          <path d="M7 54 A33 33 0 0 1 73 54" stroke="#FBC56E" strokeWidth="5.6" />
          <path d="M12.5 54 A27.5 27.5 0 0 1 67.5 54" stroke="#8FDEA1" strokeWidth="5.4" />
          <path d="M18 54 A22 22 0 0 1 62 54" stroke="#85C7F2" strokeWidth="5.2" />
          <path d="M23.5 54 A16.5 16.5 0 0 1 56.5 54" stroke="#BEA4F2" strokeWidth="4.8" />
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
                d="M40 41 L30 1 L50 1 Z"
                fill={i % 2 === 0 ? '#FFD966' : '#FFF1B8'}
                opacity={i % 2 === 0 ? '0.9' : '0.58'}
              />
            );
          })}
          <circle cx="40" cy="41" r="22" fill="#FFFDF0" opacity="0.6" />
        </g>
      );

    case 'bg-clouds':
      return (
        <g>
          <rect x="4" y="5" width="72" height="72" fill="#CDE9F8" opacity="0.82" />
          {/* Left fluffy cloud */}
          <g fill="#FFFFFF" stroke="#6FAED1" strokeWidth="2">
            <circle cx="10" cy="24" r="8.5" />
            <circle cx="18.5" cy="19" r="7" />
            <circle cx="25" cy="25" r="5.5" />
          </g>
          {/* Right fluffy cloud */}
          <g fill="#FFFFFF" stroke="#6FAED1" strokeWidth="2">
            <circle cx="70" cy="28" r="8" />
            <circle cx="62" cy="24" r="6" />
            <circle cx="73" cy="35" r="6" />
          </g>
          {/* Lower cloud cushions */}
          <g fill="#FFFFFF" stroke="#9ACBE6" strokeWidth="1.6">
            <circle cx="12" cy="64" r="11" />
            <circle cx="27" cy="70" r="10" />
            <circle cx="53" cy="70" r="10" />
            <circle cx="68" cy="63" r="11.5" />
            <circle cx="40" cy="73" r="9.5" />
          </g>
        </g>
      );

    case 'bg-starry-night':
      return (
        <g>
          <defs>
            <linearGradient id={`sn-sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#354673" />
              <stop offset="65%" stopColor="#4E6294" />
              <stop offset="100%" stopColor="#6D80B0" />
            </linearGradient>
            <radialGradient id={`sn-glow-${uid}`} cx="50%" cy="54%" r="54%">
              <stop offset="0%" stopColor="#FFF7DC" stopOpacity="0.6" />
              <stop offset="68%" stopColor="#DCE6FF" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#354673" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="40" cy="41" r="34.5" fill={`url(#sn-sky-${uid})`} />
          {/* Soft cream halo so dark charcoal cat stays vivid */}
          <circle cx="40" cy="43" r="30" fill={`url(#sn-glow-${uid})`} />
          {/* Warm bold crescent moon */}
          <path
            d="M22.5 14 C16.8 15.2 14.5 21 17.5 25.8 C20 29.8 25.8 30.8 29.8 28 C25.6 28.4 21.8 25.4 21 21.2 C20.4 18.4 21 15.8 22.5 14 Z"
            fill="#FFE58A"
            stroke="#FFFDF2"
            strokeWidth="1"
          />
          {/* Twinkling bold stars */}
          <path d="M62 15.5 L63.8 20.1 L68.4 21.9 L63.8 23.7 L62 28.3 L60.2 23.7 L55.6 21.9 L60.2 20.1 Z" fill="#FFE58A" />
          <path d="M14 38 L15.2 41.2 L18.4 42.4 L15.2 43.6 L14 46.8 L12.8 43.6 L9.6 42.4 L12.8 41.2 Z" fill="#FFF7DC" />
          <path d="M66.5 43 L67.6 45.8 L70.4 46.9 L67.6 48 L66.5 50.8 L65.4 48 L62.6 46.9 L65.4 45.8 Z" fill="#FFF7DC" />
          <circle cx="31" cy="14" r="1.9" fill="#FFF7DC" />
          <circle cx="51.5" cy="12.5" r="2.1" fill="#FFE58A" />
          <circle cx="14.5" cy="54" r="1.7" fill="#FFF7DC" />
          <circle cx="65.5" cy="59" r="1.9" fill="#FFF7DC" />
        </g>
      );

    /* ===== FRAME (bold outer ring r=35.5..46, strictly outside cat) ===== */
    case 'frame-laurel':
      return (
        <g>
          <circle cx="40" cy="41" r="35.6" fill="none" stroke="#E0B145" strokeWidth="2.6" />
          {[
            { angle: 158, flip: -1 },
            { angle: 184, flip: -1 },
            { angle: 210, flip: -1 },
            { angle: 236, flip: -1 },
            { angle: 22, flip: 1 },
            { angle: -4, flip: 1 },
            { angle: -30, flip: 1 },
            { angle: -56, flip: 1 },
          ].map((leaf, idx) => {
            const rad = (leaf.angle * Math.PI) / 180;
            const r = 40.5;
            const lx = 40 + r * Math.cos(rad);
            const ly = 41 + r * Math.sin(rad);
            const rot = leaf.angle + (leaf.flip === 1 ? 62 : -62);
            return (
              <ellipse
                key={idx}
                cx={lx}
                cy={ly}
                rx="8.2"
                ry="4"
                transform={`rotate(${rot} ${lx} ${ly})`}
                fill={idx % 2 === 0 ? '#F9CE4E' : '#EAB838'}
                stroke="#8A5C06"
                strokeWidth="2.1"
              />
            );
          })}
          {/* Bold bottom tie */}
          <circle cx="40" cy="76.5" r="4.2" fill="#F4C04A" stroke="#8A5C06" strokeWidth="2" />
        </g>
      );

    case 'frame-bunting':
      return (
        <g>
          <circle cx="40" cy="41" r="35.8" fill="none" stroke="#7E6AB5" strokeWidth="2.4" />
          {Array.from({ length: 10 }).map((_, i) => {
            const deg = i * 36;
            const colors = ['#F79DC4', '#FFD966', '#85C7F2', '#8FDEA1', '#BEA4F2'];
            return (
              <path
                key={i}
                transform={`rotate(${deg} 40 41)`}
                d="M33.2 5.4 L46.8 5.4 L40 -5.6 Z"
                fill={colors[i % colors.length]}
                stroke={INK}
                strokeWidth="2"
                strokeLinejoin="round"
              />
            );
          })}
        </g>
      );

    case 'frame-flowers':
      return (
        <g>
          <circle cx="40" cy="41" r="36.8" fill="none" stroke="#4FA65B" strokeWidth="3.6" />
          {[15, 75, 135, 195, 255, 315].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const x = 40 + 39.8 * Math.cos(rad);
            const y = 41 + 39.8 * Math.sin(rad);
            return (
              <ellipse
                key={`lv-${idx}`}
                cx={x}
                cy={y}
                rx="6.2"
                ry="3.4"
                transform={`rotate(${deg + 90} ${x} ${y})`}
                fill="#73C97D"
                stroke="#296333"
                strokeWidth="1.9"
              />
            );
          })}
          {[
            { deg: 45, c: '#F79DC4' },
            { deg: 105, c: '#FFFDF5' },
            { deg: 165, c: '#C4B0F5' },
            { deg: 225, c: '#FDB17E' },
            { deg: 285, c: '#85C7F2' },
            { deg: 345, c: '#F79DC4' },
          ].map((fl, idx) => {
            const rad = (fl.deg * Math.PI) / 180;
            const fx = 40 + 39.5 * Math.cos(rad);
            const fy = 41 + 39.5 * Math.sin(rad);
            return (
              <g key={`fl-${idx}`} transform={`translate(${fx}, ${fy})`}>
                <circle cx="-4" cy="0" r="3.6" fill={fl.c} stroke={INK} strokeWidth="1.7" />
                <circle cx="4" cy="0" r="3.6" fill={fl.c} stroke={INK} strokeWidth="1.7" />
                <circle cx="0" cy="-4" r="3.6" fill={fl.c} stroke={INK} strokeWidth="1.7" />
                <circle cx="0" cy="4" r="3.6" fill={fl.c} stroke={INK} strokeWidth="1.7" />
                <circle cx="0" cy="0" r="2.8" fill="#F8CE50" stroke="#8A5C06" strokeWidth="1.4" />
              </g>
            );
          })}
        </g>
      );

    case 'frame-sparkles':
      return (
        <g>
          <circle cx="40" cy="41" r="35.6" fill="none" stroke="#DFAC3F" strokeWidth="3" />
          <circle cx="40" cy="41" r="41" fill="none" stroke="#F4D77B" strokeWidth="2.2" strokeDasharray="4 4" />
          {[0, 90, 180, 270].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const x = 40 + 40.5 * Math.cos(rad);
            const y = 41 + 40.5 * Math.sin(rad);
            return (
              <circle
                key={`prl-${idx}`}
                cx={x}
                cy={y}
                r="4"
                fill="#FFFDF5"
                stroke="#B5841B"
                strokeWidth="2.1"
              />
            );
          })}
          {[45, 135, 225, 315].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const x = 40 + 41 * Math.cos(rad);
            const y = 41 + 41 * Math.sin(rad);
            return (
              <path
                key={`st-${idx}`}
                transform={`translate(${x}, ${y})`}
                d="M0 -8 L2.2 -2.2 L8 0 L2.2 2.2 L0 8 L-2.2 2.2 L-8 0 L-2.2 -2.2 Z"
                fill="#FFE58A"
                stroke="#8A5C06"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
            );
          })}
        </g>
      );

    /* ===== WINGS (bold silhouettes actively filling left/right 26-unit margins) ===== */
    case 'wings-angel':
      return (
        <g>
          <path
            d="M12 34 C-2 15 -22 14 -18 30 C-17 36 -11 39 -6 39 C-17 40 -18 50 -9 52 C-4 53 1 51 3 51 C-6 54 -5 64 5 63 C11 62 15 55 18 49 Z"
            fill="#FFFDF5"
            stroke="#6C5F7D"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M6 39 Q-6 34 -13 29 M6 46 Q-4 46 -10 47" stroke="#C6BBD4" strokeWidth="2" strokeLinecap="round" fill="none" />
          <g transform="translate(80, 0) scale(-1, 1)">
            <path
              d="M12 34 C-2 15 -22 14 -18 30 C-17 36 -11 39 -6 39 C-17 40 -18 50 -9 52 C-4 53 1 51 3 51 C-6 54 -5 64 5 63 C11 62 15 55 18 49 Z"
              fill="#FFFDF5"
              stroke="#6C5F7D"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M6 39 Q-6 34 -13 29 M6 46 Q-4 46 -10 47" stroke="#C6BBD4" strokeWidth="2" strokeLinecap="round" fill="none" />
          </g>
        </g>
      );

    case 'wings-butterfly':
      return (
        <g>
          <g>
            <path
              d="M12 39 C-3 12 -23 14 -19 34 C-17 44 -5 47 11 45 Z"
              fill="#CBB4F5"
              stroke={INK}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <path
              d="M12 44 C-7 45 -19 54 -11 65 C-5 72 7 64 14 50 Z"
              fill="#F9B5CE"
              stroke={INK}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <circle cx="-10" cy="30" r="4.6" fill="#FFFFFF" opacity="0.72" />
            <circle cx="-5" cy="56" r="3.4" fill="#FFE58A" />
          </g>
          <g transform="translate(80, 0) scale(-1, 1)">
            <path
              d="M12 39 C-3 12 -23 14 -19 34 C-17 44 -5 47 11 45 Z"
              fill="#CBB4F5"
              stroke={INK}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <path
              d="M12 44 C-7 45 -19 54 -11 65 C-5 72 7 64 14 50 Z"
              fill="#F9B5CE"
              stroke={INK}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <circle cx="-10" cy="30" r="4.6" fill="#FFFFFF" opacity="0.72" />
            <circle cx="-5" cy="56" r="3.4" fill="#FFE58A" />
          </g>
        </g>
      );

    case 'wings-ribbons':
      return (
        <g>
          <path
            d="M12 33 C-3 27 -10 21 -19 24 L-13 32 L-19 40 C-10 38 -3 42 12 42 Z"
            fill="#F79DC4"
            stroke="#8A3B5D"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M13 46 C-2 50 -9 56 -18 54 L-12 62 L-17 69 C-6 67 3 59 15 52 Z"
            fill="#FFD966"
            stroke="#8A5C06"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <g transform="translate(80, 0) scale(-1, 1)">
            <path
              d="M12 33 C-3 27 -10 21 -19 24 L-13 32 L-19 40 C-10 38 -3 42 12 42 Z"
              fill="#F79DC4"
              stroke="#8A3B5D"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M13 46 C-2 50 -9 56 -18 54 L-12 62 L-17 69 C-6 67 3 59 15 52 Z"
              fill="#FFD966"
              stroke="#8A5C06"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </g>
        </g>
      );

    case 'wings-leaves':
      return (
        <g>
          <g>
            <path d="M12 56 Q-3 46 -11 23" stroke="#3F7E4A" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <ellipse cx="-9" cy="24" rx="8.8" ry="4.6" transform="rotate(-66 -9 24)" fill="#84D490" stroke="#255C2F" strokeWidth="2.1" />
            <ellipse cx="-9" cy="39" rx="9" ry="4.7" transform="rotate(-14 -9 39)" fill="#5FB86E" stroke="#255C2F" strokeWidth="2.1" />
            <ellipse cx="1" cy="31" rx="7.6" ry="4" transform="rotate(-48 1 31)" fill="#A5E6AF" stroke="#255C2F" strokeWidth="2" />
            <ellipse cx="-4" cy="54" rx="8.4" ry="4.5" transform="rotate(18 -4 54)" fill="#84D490" stroke="#255C2F" strokeWidth="2.1" />
          </g>
          <g transform="translate(80, 0) scale(-1, 1)">
            <path d="M12 56 Q-3 46 -11 23" stroke="#3F7E4A" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <ellipse cx="-9" cy="24" rx="8.8" ry="4.6" transform="rotate(-66 -9 24)" fill="#84D490" stroke="#255C2F" strokeWidth="2.1" />
            <ellipse cx="-9" cy="39" rx="9" ry="4.7" transform="rotate(-14 -9 39)" fill="#5FB86E" stroke="#255C2F" strokeWidth="2.1" />
            <ellipse cx="1" cy="31" rx="7.6" ry="4" transform="rotate(-48 1 31)" fill="#A5E6AF" stroke="#255C2F" strokeWidth="2" />
            <ellipse cx="-4" cy="54" rx="8.4" ry="4.5" transform="rotate(18 -4 54)" fill="#84D490" stroke="#255C2F" strokeWidth="2.1" />
          </g>
        </g>
      );

    /* ===== COMPANION (large readable buddy at outer upper rim corner) ===== */
    case 'comp-butterfly':
      return (
        <g transform="translate(78, 7) rotate(10)">
          <ellipse cx="-8.5" cy="-5.5" rx="8.5" ry="5.8" transform="rotate(-22 -8.5 -5.5)" fill="#CBB4F5" stroke={INK} strokeWidth="2.1" />
          <ellipse cx="8.5" cy="-5.5" rx="8.5" ry="5.8" transform="rotate(22 8.5 -5.5)" fill="#CBB4F5" stroke={INK} strokeWidth="2.1" />
          <ellipse cx="-6.5" cy="4.2" rx="5.8" ry="4.4" transform="rotate(20 -6.5 4.2)" fill="#F79DC4" stroke={INK} strokeWidth="2" />
          <ellipse cx="6.5" cy="4.2" rx="5.8" ry="4.4" transform="rotate(-20 6.5 4.2)" fill="#F79DC4" stroke={INK} strokeWidth="2" />
          <ellipse cx="0" cy="-0.5" rx="2.6" ry="7.6" fill="#4F4085" stroke={INK} strokeWidth="1.9" />
          <path d="M-1.5 -8 Q-5 -13.5 -8 -12.5 M1.5 -8 Q5 -13.5 8 -12.5" stroke={INK} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'comp-hearts':
      return (
        <g>
          <path
            d="M0 6.6 C-8.6 -0.2 -11.4 -5.8 -7.8 -9.8 C-4.6 -13.2 -1.2 -10.9 0 -7.7 C1.2 -10.9 4.6 -13.2 7.8 -9.8 C11.4 -5.8 8.6 -0.2 0 6.6 Z"
            fill="#F482AD"
            stroke="#7F294D"
            strokeWidth="2.1"
            strokeLinejoin="round"
            transform="translate(76, 10) rotate(-10)"
          />
          <path
            d="M0 4.6 C-6 -0.2 -8 -4.1 -5.5 -6.9 C-3.2 -9.3 -0.8 -7.6 0 -5.4 C0.8 -7.6 3.2 -9.3 5.5 -6.9 C8 -4.1 6 -0.2 0 4.6 Z"
            fill="#FFB2C1"
            stroke="#7F294D"
            strokeWidth="1.9"
            strokeLinejoin="round"
            transform="translate(89, -3) rotate(14)"
          />
          <path
            d="M0 3.8 C-4.8 -0.1 -6.4 -3.2 -4.4 -5.5 C-2.6 -7.4 -0.6 -6.1 0 -4.4 C0.6 -6.1 2.6 -7.4 4.4 -5.5 C6.4 -3.2 4.8 -0.1 0 3.8 Z"
            fill="#FDB17E"
            stroke="#8F4B24"
            strokeWidth="1.8"
            strokeLinejoin="round"
            transform="translate(90, 22) rotate(16)"
          />
        </g>
      );

    case 'comp-notes':
      return (
        <g transform="translate(78, 8)">
          <path d="M-6 10 L-6 -11 L11 -15 L11 6" stroke={INK} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M-6 -5 L11 -9" stroke="#6B5AA6" strokeWidth="3.4" strokeLinecap="round" />
          <ellipse cx="-10.5" cy="10.5" rx="5.6" ry="4" transform="rotate(-18 -10.5 10.5)" fill="#6B5AA6" stroke={INK} strokeWidth="2.1" />
          <ellipse cx="6.5" cy="6.5" rx="5.6" ry="4" transform="rotate(-18 6.5 6.5)" fill="#F482AD" stroke={INK} strokeWidth="2.1" />
        </g>
      );

    case 'comp-balloon':
      return (
        <g>
          <path
            d="M-3 17 C-8 26 2 32 -2 42"
            stroke="#6C5F7D"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M-6.8 14.5 L0.8 14.5 L-3 18.8 Z" fill="#EC6F9A" stroke="#7F294D" strokeWidth="1.9" strokeLinejoin="round" />
          <ellipse cx="-3" cy="1" rx="13.5" ry="15" fill="#F9A1C3" stroke="#7F294D" strokeWidth="2.3" />
          <ellipse cx="-7.8" cy="-4.8" rx="3.4" ry="5.8" transform="rotate(20 -7.8 -4.8)" fill="#FFF5F8" opacity="0.88" />
        </g>
      );

    /* ===== EMBLEM (prominent talisman below bottom edge y >= 76, zero trophy!) ===== */
    case 'emblem-clover':
      return (
        <g transform="translate(40, 86)">
          {/* Tiny attachment dot at rim bottom */}
          <circle cx="0" cy="-10.2" r="2.6" fill="#FFE58A" stroke="#255C2F" strokeWidth="1.6" />
          {/* Curved lucky stem */}
          <path d="M0 1 C0 7 3 11 7 12" stroke="#2D7538" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          {/* Four plump heart-shaped clover leaves */}
          <path d="M0 -1 C-4 -6 -6 -10 0 -10.5 C6 -10 4 -6 0 -1 Z" fill="#5EC46D" stroke="#255C2F" strokeWidth="2" strokeLinejoin="round" />
          <path d="M0 -1 C-4 4 -6 8 0 8.5 C6 8 4 4 0 -1 Z" fill="#4BAE5A" stroke="#255C2F" strokeWidth="2" strokeLinejoin="round" />
          <path d="M0 -1 C-5 -5 -10 -7 -10.5 -1 C-10 5 -5 3 0 -1 Z" fill="#70D47E" stroke="#255C2F" strokeWidth="2" strokeLinejoin="round" />
          <path d="M0 -1 C5 -5 10 -7 10.5 -1 C10 5 5 3 0 -1 Z" fill="#70D47E" stroke="#255C2F" strokeWidth="2" strokeLinejoin="round" />
          {/* Bright center dot */}
          <circle cx="0" cy="-1" r="2.4" fill="#E8FFCC" stroke="#255C2F" strokeWidth="1.4" />
        </g>
      );

    case 'emblem-yarn':
      return (
        <g transform="translate(40, 86.5)">
          <circle cx="0" cy="-11" r="2.5" fill="#FFFDF5" stroke="#7F294D" strokeWidth="1.6" />
          <path
            d="M8.5 6 C15 9 18 3 15 -2"
            stroke="#EC6F9A"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="0" cy="0" r="11.5" fill="#F9A1C3" stroke="#7F294D" strokeWidth="2.3" />
          <path d="M-8.5 -5 C-2.5 -10 5 -8.5 9.5 -2.5" stroke="#FFF0F6" strokeWidth="2.1" strokeLinecap="round" fill="none" />
          <path d="M-9.5 2.5 C-3.5 -2.5 5 -1.5 9.5 3.5" stroke="#C44E78" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M-6 -9.5 C-1 -2.5 -1 5 -5 9.5" stroke="#C44E78" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M3.5 -9.5 C1 -3.5 2.5 3.5 6 8.5" stroke="#FFF0F6" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );

    case 'emblem-rosette':
      return (
        <g transform="translate(40, 84.5)">
          <path d="M-5 3.5 L-10.5 16.5 L-4 13.5 L0 16.8 L0 5 Z" fill="#8B72C9" stroke="#3D3169" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M5 3.5 L10.5 16.5 L4 13.5 L0 16.8 L0 5 Z" fill="#6B5AA6" stroke="#3D3169" strokeWidth="1.9" strokeLinejoin="round" />
          <circle cx="0" cy="-1.2" r="11" fill="#F9CE4E" stroke="#8A5C06" strokeWidth="2.2" strokeDasharray="3.8 2" />
          <circle cx="0" cy="-1.2" r="8.6" fill="#FFE89C" stroke="#8A5C06" strokeWidth="1.9" />
          <circle cx="0" cy="-1.2" r="5" fill="#6B5AA6" stroke="#3D3169" strokeWidth="1.7" />
          <path d="M0 -4.6 L1.1 -2.1 L3.7 -1.9 L1.7 -0.2 L2.3 2.4 L0 1.1 L-2.3 2.4 L-1.7 -0.2 L-3.7 -1.9 L-1.1 -2.1 Z" fill="#FFFDF2" />
        </g>
      );

    case 'emblem-fish':
      return (
        <g transform="translate(40, 86.5) rotate(-6)">
          <circle cx="0" cy="-10.8" r="2.4" fill="#FFE58A" stroke="#0C6A94" strokeWidth="1.6" />
          <path d="M8.5 0 L17.5 -7.2 L15 0 L17.5 7.2 Z" fill="#78D0FA" stroke="#0A5C82" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M-2.5 -7 C0 -12 5 -11 6 -5.5" fill="#F9CE4E" stroke="#8A5C06" strokeWidth="1.9" strokeLinejoin="round" />
          <ellipse cx="-2.5" cy="0" rx="12.5" ry="7.6" fill="#8CD8FA" stroke="#0A5C82" strokeWidth="2.2" />
          <path d="M-5.5 -6.8 C-1 -3 -1 3 -5.5 6.8" stroke="#F9CE4E" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M1 -7 C4.5 -2.5 4.5 2.5 1 7" stroke="#FFE89C" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx="-9" cy="-1.6" r="1.8" fill={INK} />
          <circle cx="-9.5" cy="-2.2" r="0.65" fill="#FFFFFF" />
        </g>
      );
  }
}

/**
 * Focused zoomed-in standalone preview SVG for gadget reward tiles (64-76px).
 * Each viewBox frames the isolated gadget tightly so kids immediately recognize every shape.
 */
export function GadgetPreviewIcon({
  gadgetId,
  className = 'w-16 h-16',
}: {
  gadgetId: GadgetId;
  className?: string;
}) {
  const meta = GADGET_BY_ID[gadgetId];
  const viewBox =
    meta.slot === 'backdrop'
      ? '4 5 72 72'
      : meta.slot === 'frame'
      ? '-10 -9 100 100'
      : meta.slot === 'wings'
      ? '-23 12 126 60'
      : meta.slot === 'emblem'
      ? '20 71 40 34'
      : gadgetId === 'comp-balloon'
      ? '-20 -17 34 62'
      : '61 -14 42 42';

  return (
    <svg
      viewBox={viewBox}
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {meta.slot === 'backdrop' && (
        <circle cx="40" cy="41" r="34" fill="#F2EEF9" stroke="#D2C9E8" strokeWidth="2" />
      )}
      {meta.slot === 'wings' && (
        <circle cx="40" cy="41" r="30" fill="#F2EEF9" stroke="#C5B9DE" strokeWidth="2.2" strokeDasharray="4 3.5" />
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

/** Crisp inline SVG tournament cup icon (used strictly for victory / cups, never as a gadget). */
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
