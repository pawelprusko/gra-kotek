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

export const MAX_EQUIPPED_COMPANIONS = 4;
export const MAX_EQUIPPED_EMBLEMS = 4;

/** True if equipping `gadgetId` would overwrite an already-occupied single slot (backdrop/frame/wings). */
export function willGadgetReplaceExisting(
  equipped: EquippedGadgets | undefined,
  gadgetId: GadgetId
): boolean {
  const meta = GADGET_BY_ID[gadgetId];
  if (!meta) return false;
  if (meta.slot === 'backdrop') return Boolean(equipped?.backdrop && equipped.backdrop !== gadgetId);
  if (meta.slot === 'frame') return Boolean(equipped?.frame && equipped.frame !== gadgetId);
  if (meta.slot === 'wings') return Boolean(equipped?.wings && equipped.wings !== gadgetId);
  if (meta.slot === 'companion') {
    const list = equipped?.companions ?? [];
    return !list.includes(gadgetId) && list.length >= MAX_EQUIPPED_COMPANIONS;
  }
  if (meta.slot === 'emblem') {
    const list = equipped?.emblems ?? [];
    return !list.includes(gadgetId) && list.length >= MAX_EQUIPPED_EMBLEMS;
  }
  return false;
}

/**
 * Picks up to `count` random unowned gadgets for a player.
 * Strongly prioritizes ADDITIVE gadgets that do not replace any currently equipped item,
 * preferring distinct slots so every win visibly enriches the cat (9 wins in a row without replacing!).
 */
export function pickRewardChoices(
  ownedIds: readonly GadgetId[],
  equipped?: EquippedGadgets,
  count = 3
): GadgetId[] {
  const ownedSet = new Set(ownedIds);
  const available = shuffle(AVATAR_GADGETS.filter((g) => !ownedSet.has(g.id)));
  if (available.length === 0) return [];

  const additive = available.filter((g) => !willGadgetReplaceExisting(equipped, g.id));
  const replacing = available.filter((g) => willGadgetReplaceExisting(equipped, g.id));

  const picked: GadgetMeta[] = [];
  const pickedIds = new Set<GadgetId>();
  const usedSlots = new Set<GadgetSlot>();

  const takePass = (pool: GadgetMeta[], distinctSlotsOnly: boolean) => {
    for (const item of pool) {
      if (picked.length >= count) break;
      if (pickedIds.has(item.id)) continue;
      if (distinctSlotsOnly && usedSlots.has(item.slot)) continue;
      picked.push(item);
      pickedIds.add(item.id);
      usedSlots.add(item.slot);
    }
  };

  // Pass 1 & 2: Additive items first (distinct slots, then any remaining additive)
  takePass(additive, true);
  takePass(additive, false);
  // Pass 3 & 4: Replacing items only if fewer than `count` additive options remain
  takePass(replacing, true);
  takePass(replacing, false);

  return picked.map((p) => p.id);
}

export function equipGadget(
  equipped: EquippedGadgets | undefined,
  gadgetId: GadgetId
): EquippedGadgets {
  const meta = GADGET_BY_ID[gadgetId];
  const base: EquippedGadgets = {
    ...(equipped?.backdrop ? { backdrop: equipped.backdrop } : {}),
    ...(equipped?.frame ? { frame: equipped.frame } : {}),
    ...(equipped?.wings ? { wings: equipped.wings } : {}),
    ...(equipped?.companions && equipped.companions.length > 0
      ? { companions: [...equipped.companions] }
      : {}),
    ...(equipped?.emblems && equipped.emblems.length > 0
      ? { emblems: [...equipped.emblems] }
      : {}),
  };
  if (!meta) return base;

  if (meta.slot === 'companion') {
    const current = base.companions ?? [];
    if (current.includes(gadgetId)) return base;
    const next = [...current, gadgetId].slice(-MAX_EQUIPPED_COMPANIONS);
    return { ...base, companions: next };
  }

  if (meta.slot === 'emblem') {
    const current = base.emblems ?? [];
    if (current.includes(gadgetId)) return base;
    const next = [...current, gadgetId].slice(-MAX_EQUIPPED_EMBLEMS);
    return { ...base, emblems: next };
  }

  return {
    ...base,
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

  const singleKeys: Array<{ key: string; targetSlot: 'backdrop' | 'frame' | 'wings' }> = [
    { key: 'backdrop', targetSlot: 'backdrop' },
    { key: 'frame', targetSlot: 'frame' },
    { key: 'wings', targetSlot: 'wings' },
    { key: 'aura', targetSlot: 'backdrop' },
  ];
  for (const { key, targetSlot } of singleKeys) {
    if (out[targetSlot]) continue;
    const id = normalizeGadgetId(obj[key]);
    if (id && GADGET_BY_ID[id]?.slot === targetSlot) {
      out[targetSlot] = id;
    }
  }

  // Additive migration for companions: merge array `companions` + legacy single `companion`
  const compSeen = new Set<GadgetId>();
  const compList: GadgetId[] = [];
  const pushComp = (candidate: unknown) => {
    const id = normalizeGadgetId(candidate);
    if (id && GADGET_BY_ID[id]?.slot === 'companion' && !compSeen.has(id) && compList.length < MAX_EQUIPPED_COMPANIONS) {
      compSeen.add(id);
      compList.push(id);
    }
  };
  if (Array.isArray(obj.companions)) {
    for (const item of obj.companions) pushComp(item);
  }
  if (obj.companion !== undefined) {
    pushComp(obj.companion);
  }
  if (compList.length > 0) out.companions = compList;

  // Additive migration for emblems: merge array `emblems` + legacy single `emblem`
  const embSeen = new Set<GadgetId>();
  const embList: GadgetId[] = [];
  const pushEmb = (candidate: unknown) => {
    const id = normalizeGadgetId(candidate);
    if (id && GADGET_BY_ID[id]?.slot === 'emblem' && !embSeen.has(id) && embList.length < MAX_EQUIPPED_EMBLEMS) {
      embSeen.add(id);
      embList.push(id);
    }
  };
  if (Array.isArray(obj.emblems)) {
    for (const item of obj.emblems) pushEmb(item);
  }
  if (obj.emblem !== undefined) {
    pushEmb(obj.emblem);
  }
  if (embList.length > 0) out.emblems = embList;

  return out;
}

const GADGET_STROKE = '#2B333C';
const GADGET_STROKE_GOLD = '#6E4500';
const GADGET_STROKE_GREEN = '#255C2F';
const GADGET_STROKE_BERRY = '#7F294D';
const GADGET_STROKE_PLUM = '#3D3169';
const GADGET_STROKE_OCEAN = '#0A4F70';
const OUTLINE_W = 2.75;
const OUTER_W = 2.9;

/**
 * Renders an inline SVG layer inside CatAvatar's inner coordinate space
 * where the base cat circle sits at center (40, 41), radius r=34.
 * Outer viewBox (0 0 120 120) with translate(20, 19) gives inner visible x:-20..100, y:-19..101.
 * All 20 ornaments share CatAvatar's felt-tip outline palette (#2B333C / warm gold #6E4500)
 * and consistent stroke weight (2.6–3.0) with rounded caps & joins.
 */
export function renderGadgetSvgLayer(id: GadgetId, uid = 'pv'): ReactNode {
  switch (id) {
    /* ===== BACKDROP (inside circle r=34, behind cat silhouette) ===== */
    case 'bg-rainbow':
      return (
        <g fill="none" strokeLinecap="round">
          <path d="M1 54 A39 39 0 0 1 79 54" stroke="#F69292" strokeWidth="6.2" />
          <path d="M7 54 A33 33 0 0 1 73 54" stroke="#FBC56E" strokeWidth="5.8" />
          <path d="M12.5 54 A27.5 27.5 0 0 1 67.5 54" stroke="#8FDEA1" strokeWidth="5.6" />
          <path d="M18 54 A22 22 0 0 1 62 54" stroke="#85C7F2" strokeWidth="5.4" />
          <path d="M23.5 54 A16.5 16.5 0 0 1 56.5 54" stroke="#BEA4F2" strokeWidth="5" />
          <path d="M1 54 A39 39 0 0 1 79 54" stroke={GADGET_STROKE} strokeWidth="2.4" strokeOpacity="0.28" />
        </g>
      );

    case 'bg-sunbeams':
      return (
        <g>
          <rect x="4" y="5" width="72" height="72" fill="#FFF3C4" />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = i * 30;
            return (
              <path
                key={i}
                transform={`rotate(${angle} 40 41)`}
                d="M40 41 L30 1 L50 1 Z"
                fill={i % 2 === 0 ? '#FFD452' : '#FFEFA8'}
                stroke={GADGET_STROKE_GOLD}
                strokeWidth="0.9"
                strokeOpacity="0.22"
                strokeLinejoin="round"
              />
            );
          })}
          <circle cx="40" cy="41" r="22" fill="#FFFDF0" opacity="0.72" />
        </g>
      );

    case 'bg-clouds':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <rect x="4" y="5" width="72" height="72" fill="#BFE2F7" />
          {/* Left fluffy cloud with crisp unified dark outline */}
          <path
            d="M2 29 C1 21 8 15 15 18 C18 12 29 13 30 21 C35 22 35 30 29 31 L5 31 C2 31 2 30 2 29 Z"
            fill="#FFFFFF"
            stroke={GADGET_STROKE}
            strokeWidth={OUTLINE_W}
          />
          {/* Right fluffy cloud */}
          <path
            d="M49 34 C48 27 54 22 60 25 C63 18 74 19 76 27 C80 28 80 35 74 36 L52 36 C49 36 49 35 49 34 Z"
            fill="#FFFFFF"
            stroke={GADGET_STROKE}
            strokeWidth={OUTLINE_W}
          />
          {/* Lower fluffy cloud bank */}
          <path
            d="M2 61 C10 53 20 56 26 62 C33 57 47 57 54 62 C61 55 71 54 78 62 L78 80 L2 80 Z"
            fill="#FFFFFF"
            stroke={GADGET_STROKE}
            strokeWidth={OUTLINE_W}
          />
        </g>
      );

    case 'bg-starry-night':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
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
          <circle cx="40" cy="43" r="30" fill={`url(#sn-glow-${uid})`} />
          {/* Warm bold crescent moon */}
          <path
            d="M22.5 13 C16.2 14.4 13.8 20.6 17.1 25.8 C19.8 30.2 26 31.2 30.4 28 C25.9 28.5 21.8 25.3 21 20.8 C20.4 17.8 21 15 22.5 13 Z"
            fill="#FFE58A"
            stroke={GADGET_STROKE_GOLD}
            strokeWidth="2.4"
          />
          {/* Bold four-point twinkling stars */}
          <path
            d="M62 15 L64 20 L69 22 L64 24 L62 29 L60 24 L55 22 L60 20 Z"
            fill="#FFE58A"
            stroke={GADGET_STROKE_GOLD}
            strokeWidth="2.1"
          />
          <path
            d="M14 38 L15.4 41.4 L18.8 42.8 L15.4 44.2 L14 47.6 L12.6 44.2 L9.2 42.8 L12.6 41.4 Z"
            fill="#FFF7DC"
            stroke={GADGET_STROKE_GOLD}
            strokeWidth="1.9"
          />
          <circle cx="51.5" cy="12.5" r="2.3" fill="#FFE58A" />
          <circle cx="31" cy="14" r="2.1" fill="#FFF7DC" />
          <circle cx="65.5" cy="59" r="2.2" fill="#FFF7DC" />
          <circle cx="14.5" cy="54" r="2" fill="#FFF7DC" />
        </g>
      );

    /* ===== FRAME (bold outer ring r=35.5..46, strictly outside cat) ===== */
    case 'frame-laurel':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="40" cy="41" r="35.8" fill="none" stroke={GADGET_STROKE_GOLD} strokeWidth="3.2" />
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
            const r = 40.8;
            const lx = 40 + r * Math.cos(rad);
            const ly = 41 + r * Math.sin(rad);
            const rot = leaf.angle + (leaf.flip === 1 ? 62 : -62);
            return (
              <ellipse
                key={idx}
                cx={lx}
                cy={ly}
                rx="8.4"
                ry="4.3"
                transform={`rotate(${rot} ${lx} ${ly})`}
                fill={idx % 2 === 0 ? '#F9CE4E' : '#EAB838'}
                stroke={GADGET_STROKE_GOLD}
                strokeWidth={OUTLINE_W}
              />
            );
          })}
          <circle cx="40" cy="76.8" r="4.8" fill="#F4C04A" stroke={GADGET_STROKE_GOLD} strokeWidth={OUTLINE_W} />
        </g>
      );

    case 'frame-bunting':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="40" cy="41" r="35.8" fill="none" stroke={GADGET_STROKE} strokeWidth={OUTLINE_W} />
          {Array.from({ length: 10 }).map((_, i) => {
            const deg = i * 36;
            const colors = ['#F79DC4', '#FFD966', '#85C7F2', '#8FDEA1', '#BEA4F2'];
            return (
              <path
                key={i}
                transform={`rotate(${deg} 40 41)`}
                d="M32.6 5.4 L47.4 5.4 L40 -6.4 Z"
                fill={colors[i % colors.length]}
                stroke={GADGET_STROKE}
                strokeWidth={OUTLINE_W}
              />
            );
          })}
        </g>
      );

    case 'frame-flowers':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Bold green stem base */}
          <circle cx="40" cy="41" r="36.8" fill="none" stroke={GADGET_STROKE_GREEN} strokeWidth="7.4" />
          <circle cx="40" cy="41" r="36.8" fill="none" stroke="#62BE6E" strokeWidth="3.6" />
          {/* 6 chunky simplified leaves */}
          {[15, 75, 135, 195, 255, 315].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const x = 40 + 40.2 * Math.cos(rad);
            const y = 41 + 40.2 * Math.sin(rad);
            return (
              <ellipse
                key={`lv-${idx}`}
                cx={x}
                cy={y}
                rx="6.8"
                ry="4"
                transform={`rotate(${deg + 90} ${x} ${y})`}
                fill="#7CD486"
                stroke={GADGET_STROKE_GREEN}
                strokeWidth={OUTLINE_W}
              />
            );
          })}
          {/* 6 bold chunky flowers with unified stroke */}
          {[
            { deg: 45, c: '#F79DC4' },
            { deg: 105, c: '#FFFDF5' },
            { deg: 165, c: '#C4B0F5' },
            { deg: 225, c: '#FDB17E' },
            { deg: 285, c: '#85C7F2' },
            { deg: 345, c: '#F79DC4' },
          ].map((fl, idx) => {
            const rad = (fl.deg * Math.PI) / 180;
            const fx = 40 + 39.8 * Math.cos(rad);
            const fy = 41 + 39.8 * Math.sin(rad);
            return (
              <g key={`fl-${idx}`} transform={`translate(${fx}, ${fy})`}>
                <path
                  d="M0 -8.2 C3.8 -8.2 4.6 -4.6 4.6 -4.6 C4.6 -4.6 8.2 -3.8 8.2 0 C8.2 3.8 4.6 4.6 4.6 4.6 C4.6 4.6 3.8 8.2 0 8.2 C-3.8 8.2 -4.6 4.6 -4.6 4.6 C-4.6 4.6 -8.2 3.8 -8.2 0 C-8.2 -3.8 -4.6 -4.6 -4.6 -4.6 C-4.6 -4.6 -3.8 -8.2 0 -8.2 Z"
                  fill={fl.c}
                  stroke={GADGET_STROKE}
                  strokeWidth={OUTLINE_W}
                />
                <circle cx="0" cy="0" r="3.4" fill="#F8CE50" stroke={GADGET_STROKE_GOLD} strokeWidth="2.2" />
              </g>
            );
          })}
        </g>
      );

    case 'frame-sparkles':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Solid double-layered gold rim (no faint dashed lines) */}
          <circle cx="40" cy="41" r="36.8" fill="none" stroke={GADGET_STROKE_GOLD} strokeWidth="7.4" />
          <circle cx="40" cy="41" r="36.8" fill="none" stroke="#F8CE50" strokeWidth="3.4" />
          {/* 4 bold pearls */}
          {[0, 90, 180, 270].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const x = 40 + 39.2 * Math.cos(rad);
            const y = 41 + 39.2 * Math.sin(rad);
            return (
              <circle
                key={`prl-${idx}`}
                cx={x}
                cy={y}
                r="4.6"
                fill="#FFFDF5"
                stroke={GADGET_STROKE_GOLD}
                strokeWidth={OUTLINE_W}
              />
            );
          })}
          {/* 4 chunky four-point stars */}
          {[45, 135, 225, 315].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const x = 40 + 40.5 * Math.cos(rad);
            const y = 41 + 40.5 * Math.sin(rad);
            return (
              <path
                key={`st-${idx}`}
                transform={`translate(${x}, ${y})`}
                d="M0 -9.5 L2.8 -2.8 L9.5 0 L2.8 2.8 L0 9.5 L-2.8 2.8 L-9.5 0 L-2.8 -2.8 Z"
                fill="#FFE58A"
                stroke={GADGET_STROKE_GOLD}
                strokeWidth={OUTLINE_W}
              />
            );
          })}
        </g>
      );

    /* ===== WINGS (bold unified silhouettes actively filling left/right 26-unit margins) ===== */
    case 'wings-angel':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M12 34 C-2 14 -22 14 -18 30 C-17 36 -11 39 -6 39 C-17 40 -18 50 -9 52 C-4 53 1 51 3 51 C-6 54 -5 64 5 63 C11 62 15 55 18 49 Z"
            fill="#FFFDF5"
            stroke={GADGET_STROKE}
            strokeWidth={OUTER_W}
          />
          <path
            d="M6 39 Q-6 34 -13 29 M6 47 Q-4 47 -10 48"
            stroke={GADGET_STROKE}
            strokeWidth="2.4"
            strokeOpacity="0.65"
            fill="none"
          />
          <g transform="translate(80, 0) scale(-1, 1)">
            <path
              d="M12 34 C-2 14 -22 14 -18 30 C-17 36 -11 39 -6 39 C-17 40 -18 50 -9 52 C-4 53 1 51 3 51 C-6 54 -5 64 5 63 C11 62 15 55 18 49 Z"
              fill="#FFFDF5"
              stroke={GADGET_STROKE}
              strokeWidth={OUTER_W}
            />
            <path
              d="M6 39 Q-6 34 -13 29 M6 47 Q-4 47 -10 48"
              stroke={GADGET_STROKE}
              strokeWidth="2.4"
              strokeOpacity="0.65"
              fill="none"
            />
          </g>
        </g>
      );

    case 'wings-butterfly':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <g>
            <path
              d="M12 39 C-3 12 -23 14 -19 34 C-17 44 -5 47 11 45 Z"
              fill="#CBB4F5"
              stroke={GADGET_STROKE}
              strokeWidth={OUTER_W}
            />
            <path
              d="M12 44 C-7 45 -19 54 -11 65 C-5 72 7 64 14 50 Z"
              fill="#F9B5CE"
              stroke={GADGET_STROKE}
              strokeWidth={OUTER_W}
            />
            <circle cx="-10" cy="30" r="4.6" fill="#FFFFFF" opacity="0.78" />
            <circle cx="-5" cy="56" r="3.6" fill="#FFE58A" />
          </g>
          <g transform="translate(80, 0) scale(-1, 1)">
            <path
              d="M12 39 C-3 12 -23 14 -19 34 C-17 44 -5 47 11 45 Z"
              fill="#CBB4F5"
              stroke={GADGET_STROKE}
              strokeWidth={OUTER_W}
            />
            <path
              d="M12 44 C-7 45 -19 54 -11 65 C-5 72 7 64 14 50 Z"
              fill="#F9B5CE"
              stroke={GADGET_STROKE}
              strokeWidth={OUTER_W}
            />
            <circle cx="-10" cy="30" r="4.6" fill="#FFFFFF" opacity="0.78" />
            <circle cx="-5" cy="56" r="3.6" fill="#FFE58A" />
          </g>
        </g>
      );

    case 'wings-ribbons':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M12 33 C-3 27 -10 21 -19 24 L-13 32 L-19 40 C-10 38 -3 42 12 42 Z"
            fill="#F79DC4"
            stroke={GADGET_STROKE_BERRY}
            strokeWidth={OUTER_W}
          />
          <path
            d="M13 46 C-2 50 -9 56 -18 54 L-12 62 L-17 69 C-6 67 3 59 15 52 Z"
            fill="#FFD966"
            stroke={GADGET_STROKE_GOLD}
            strokeWidth={OUTER_W}
          />
          <g transform="translate(80, 0) scale(-1, 1)">
            <path
              d="M12 33 C-3 27 -10 21 -19 24 L-13 32 L-19 40 C-10 38 -3 42 12 42 Z"
              fill="#F79DC4"
              stroke={GADGET_STROKE_BERRY}
              strokeWidth={OUTER_W}
            />
            <path
              d="M13 46 C-2 50 -9 56 -18 54 L-12 62 L-17 69 C-6 67 3 59 15 52 Z"
              fill="#FFD966"
              stroke={GADGET_STROKE_GOLD}
              strokeWidth={OUTER_W}
            />
          </g>
        </g>
      );

    case 'wings-leaves':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <g>
            <path d="M12 56 Q-3 46 -11 23" stroke={GADGET_STROKE_GREEN} strokeWidth="3.2" fill="none" />
            <ellipse cx="-9" cy="24" rx="8.8" ry="4.8" transform="rotate(-66 -9 24)" fill="#84D490" stroke={GADGET_STROKE_GREEN} strokeWidth={OUTER_W} />
            <ellipse cx="-9" cy="39" rx="9" ry="4.8" transform="rotate(-14 -9 39)" fill="#5FB86E" stroke={GADGET_STROKE_GREEN} strokeWidth={OUTER_W} />
            <ellipse cx="1" cy="31" rx="7.6" ry="4.2" transform="rotate(-48 1 31)" fill="#A5E6AF" stroke={GADGET_STROKE_GREEN} strokeWidth={OUTER_W} />
            <ellipse cx="-4" cy="54" rx="8.4" ry="4.6" transform="rotate(18 -4 54)" fill="#84D490" stroke={GADGET_STROKE_GREEN} strokeWidth={OUTER_W} />
          </g>
          <g transform="translate(80, 0) scale(-1, 1)">
            <path d="M12 56 Q-3 46 -11 23" stroke={GADGET_STROKE_GREEN} strokeWidth="3.2" fill="none" />
            <ellipse cx="-9" cy="24" rx="8.8" ry="4.8" transform="rotate(-66 -9 24)" fill="#84D490" stroke={GADGET_STROKE_GREEN} strokeWidth={OUTER_W} />
            <ellipse cx="-9" cy="39" rx="9" ry="4.8" transform="rotate(-14 -9 39)" fill="#5FB86E" stroke={GADGET_STROKE_GREEN} strokeWidth={OUTER_W} />
            <ellipse cx="1" cy="31" rx="7.6" ry="4.2" transform="rotate(-48 1 31)" fill="#A5E6AF" stroke={GADGET_STROKE_GREEN} strokeWidth={OUTER_W} />
            <ellipse cx="-4" cy="54" rx="8.4" ry="4.6" transform="rotate(18 -4 54)" fill="#84D490" stroke={GADGET_STROKE_GREEN} strokeWidth={OUTER_W} />
          </g>
        </g>
      );

    /* ===== COMPANION (normalized around local 0,0 for 4 collision-free corner anchors) ===== */
    case 'comp-butterfly':
      return (
        <g transform="rotate(-8)" strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="-8.5" cy="-5.2" rx="8.2" ry="5.6" transform="rotate(-22 -8.5 -5.2)" fill="#CBB4F5" stroke={GADGET_STROKE} strokeWidth={OUTLINE_W} />
          <ellipse cx="8.5" cy="-5.2" rx="8.2" ry="5.6" transform="rotate(22 8.5 -5.2)" fill="#CBB4F5" stroke={GADGET_STROKE} strokeWidth={OUTLINE_W} />
          <ellipse cx="-6.2" cy="4.2" rx="5.6" ry="4.2" transform="rotate(20 -6.2 4.2)" fill="#F79DC4" stroke={GADGET_STROKE} strokeWidth={OUTLINE_W} />
          <ellipse cx="6.2" cy="4.2" rx="5.6" ry="4.2" transform="rotate(-20 6.2 4.2)" fill="#F79DC4" stroke={GADGET_STROKE} strokeWidth={OUTLINE_W} />
          <ellipse cx="0" cy="-0.4" rx="2.7" ry="7.4" fill="#4F4085" stroke={GADGET_STROKE} strokeWidth="2.4" />
          <path d="M-1.5 -7.8 Q-5 -13 -8 -12 M1.5 -7.8 Q5 -13 8 -12" stroke={GADGET_STROKE} strokeWidth="2.3" fill="none" />
        </g>
      );

    case 'comp-hearts':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M0 6.4 C-8.2 -0.2 -10.8 -5.5 -7.4 -9.3 C-4.3 -12.6 -1.1 -10.3 0 -7.3 C1.1 -10.3 4.3 -12.6 7.4 -9.3 C10.8 -5.5 8.2 -0.2 0 6.4 Z"
            fill="#F482AD"
            stroke={GADGET_STROKE_BERRY}
            strokeWidth={OUTLINE_W}
            transform="translate(-3, 2) rotate(-10)"
          />
          <path
            d="M0 4.5 C-5.8 -0.2 -7.7 -3.9 -5.3 -6.6 C-3.1 -8.9 -0.8 -7.3 0 -5.2 C0.8 -7.3 3.1 -8.9 5.3 -6.6 C7.7 -3.9 5.8 -0.2 0 4.5 Z"
            fill="#FFB2C1"
            stroke={GADGET_STROKE_BERRY}
            strokeWidth="2.6"
            transform="translate(8.5, -8) rotate(14)"
          />
          <path
            d="M0 3.7 C-4.6 -0.1 -6.1 -3.1 -4.2 -5.3 C-2.4 -7.1 -0.6 -5.8 0 -4.2 C0.6 -5.8 2.4 -7.1 4.2 -5.3 C6.1 -3.1 4.6 -0.1 0 3.7 Z"
            fill="#FDB17E"
            stroke="#8F4B24"
            strokeWidth="2.5"
            transform="translate(9.5, 11) rotate(16)"
          />
        </g>
      );

    case 'comp-notes':
      return (
        <g transform="translate(-1, 1)" strokeLinejoin="round" strokeLinecap="round">
          <path d="M-5.5 9.5 L-5.5 -10.5 L10.5 -14 L10.5 5.5" stroke={GADGET_STROKE} strokeWidth="3.2" fill="none" />
          <path d="M-5.5 -4.8 L10.5 -8.2" stroke="#6B5AA6" strokeWidth="3.8" />
          <ellipse cx="-10" cy="10" rx="5.6" ry="4.1" transform="rotate(-18 -10 10)" fill="#6B5AA6" stroke={GADGET_STROKE} strokeWidth={OUTLINE_W} />
          <ellipse cx="6" cy="6" rx="5.6" ry="4.1" transform="rotate(-18 6 6)" fill="#F482AD" stroke={GADGET_STROKE} strokeWidth={OUTLINE_W} />
        </g>
      );

    case 'comp-balloon':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M0 10 C-4 17 4 21 0 27" stroke={GADGET_STROKE} strokeWidth="2.6" fill="none" />
          <path d="M-3.6 7.8 L3.6 7.8 L0 12.2 Z" fill="#EC6F9A" stroke={GADGET_STROKE_BERRY} strokeWidth="2.5" />
          <ellipse cx="0" cy="-4.5" rx="11.8" ry="13.2" fill="#F9A1C3" stroke={GADGET_STROKE_BERRY} strokeWidth={OUTLINE_W} />
          <ellipse cx="-4.2" cy="-9.5" rx="3" ry="5" transform="rotate(20 -4.2 -9.5)" fill="#FFF5F8" opacity="0.88" />
        </g>
      );

    /* ===== EMBLEM (normalized around local 0,0 for symmetrical bottom-arc fan) ===== */
    case 'emblem-clover':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="0" cy="-10.2" r="2.8" fill="#FFE58A" stroke={GADGET_STROKE_GREEN} strokeWidth="2.4" />
          <path d="M0 1 C0 7 3 11 7 12" stroke={GADGET_STROKE_GREEN} strokeWidth="3.6" fill="none" />
          <path d="M0 -1 C-4 -6 -6 -10 0 -10.5 C6 -10 4 -6 0 -1 Z" fill="#5EC46D" stroke={GADGET_STROKE_GREEN} strokeWidth={OUTLINE_W} />
          <path d="M0 -1 C-4 4 -6 8 0 8.5 C6 8 4 4 0 -1 Z" fill="#4BAE5A" stroke={GADGET_STROKE_GREEN} strokeWidth={OUTLINE_W} />
          <path d="M0 -1 C-5 -5 -10 -7 -10.5 -1 C-10 5 -5 3 0 -1 Z" fill="#70D47E" stroke={GADGET_STROKE_GREEN} strokeWidth={OUTLINE_W} />
          <path d="M0 -1 C5 -5 10 -7 10.5 -1 C10 5 5 3 0 -1 Z" fill="#70D47E" stroke={GADGET_STROKE_GREEN} strokeWidth={OUTLINE_W} />
          <circle cx="0" cy="-1" r="2.4" fill="#E8FFCC" stroke={GADGET_STROKE_GREEN} strokeWidth="2" />
        </g>
      );

    case 'emblem-yarn':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="0" cy="-11" r="2.7" fill="#FFFDF5" stroke={GADGET_STROKE_BERRY} strokeWidth="2.4" />
          <path d="M8.5 6 C15 9 18 3 15 -2" stroke="#EC6F9A" strokeWidth="3" fill="none" />
          <circle cx="0" cy="0" r="11.5" fill="#F9A1C3" stroke={GADGET_STROKE_BERRY} strokeWidth={OUTLINE_W} />
          <path d="M-8.5 -5 C-2.5 -10 5 -8.5 9.5 -2.5" stroke="#FFF0F6" strokeWidth="2.3" fill="none" />
          <path d="M-9.5 2.5 C-3.5 -2.5 5 -1.5 9.5 3.5" stroke="#C44E78" strokeWidth="2.3" fill="none" />
          <path d="M-6 -9.5 C-1 -2.5 -1 5 -5 9.5" stroke="#C44E78" strokeWidth="2.2" fill="none" />
          <path d="M3.5 -9.5 C1 -3.5 2.5 3.5 6 8.5" stroke="#FFF0F6" strokeWidth="2.2" fill="none" />
        </g>
      );

    case 'emblem-rosette':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M-5 3.5 L-10.5 16.5 L-4 13.5 L0 16.8 L0 5 Z" fill="#8B72C9" stroke={GADGET_STROKE_PLUM} strokeWidth={OUTLINE_W} />
          <path d="M5 3.5 L10.5 16.5 L4 13.5 L0 16.8 L0 5 Z" fill="#6B5AA6" stroke={GADGET_STROKE_PLUM} strokeWidth={OUTLINE_W} />
          <circle cx="0" cy="-1.2" r="11" fill="#F9CE4E" stroke={GADGET_STROKE_GOLD} strokeWidth={OUTLINE_W} />
          <circle cx="0" cy="-1.2" r="6.4" fill="#6B5AA6" stroke={GADGET_STROKE_PLUM} strokeWidth="2.4" />
          <path d="M0 -4.8 L1.2 -2.2 L3.9 -1.9 L1.8 -0.1 L2.4 2.6 L0 1.2 L-2.4 2.6 L-1.8 -0.1 L-3.9 -1.9 L-1.2 -2.2 Z" fill="#FFFDF2" />
        </g>
      );

    case 'emblem-fish':
      return (
        <g transform="rotate(-6)" strokeLinejoin="round" strokeLinecap="round">
          <circle cx="0" cy="-10.8" r="2.6" fill="#FFE58A" stroke={GADGET_STROKE_OCEAN} strokeWidth="2.3" />
          <path d="M8.5 0 L17.5 -7.2 L15 0 L17.5 7.2 Z" fill="#78D0FA" stroke={GADGET_STROKE_OCEAN} strokeWidth={OUTLINE_W} />
          <path d="M-2.5 -7 C0 -12 5 -11 6 -5.5" fill="#F9CE4E" stroke={GADGET_STROKE_GOLD} strokeWidth="2.5" />
          <ellipse cx="-2.5" cy="0" rx="12.5" ry="7.6" fill="#8CD8FA" stroke={GADGET_STROKE_OCEAN} strokeWidth={OUTLINE_W} />
          <path d="M-5.5 -6.8 C-1 -3 -1 3 -5.5 6.8" stroke="#F9CE4E" strokeWidth="3.2" fill="none" />
          <path d="M1 -7 C4.5 -2.5 4.5 2.5 1 7" stroke="#FFE89C" strokeWidth="2.4" fill="none" />
          <circle cx="-9" cy="-1.6" r="1.9" fill={GADGET_STROKE} />
          <circle cx="-9.5" cy="-2.2" r="0.7" fill="#FFFFFF" />
        </g>
      );
  }
}

/**
 * 4 collision-free outer corner anchors for `companion` buddies:
 * - 0: top-left (~10:30), normal orientation
 * - 1: top-right (~1:30), mirrored horizontally (except `comp-notes` which is NEVER flipped!)
 * - 2: bottom-left (~7:30), below left wing and clear of bottom-arc emblems
 * - 3: bottom-right (~4:30), mirrored horizontally (except `comp-notes`)
 */
export const COMPANION_ANCHORS: ReadonlyArray<{ x: number; y: number; flipX: boolean }> = [
  { x: -2, y: 2, flipX: false },
  { x: 82, y: 2, flipX: true },
  { x: -7, y: 81, flipX: false },
  { x: 87, y: 81, flipX: true },
];

export function renderCompanionAtAnchor(
  id: GadgetId,
  slotIndex: number,
  uid = 'av'
): ReactNode {
  const anchor = COMPANION_ANCHORS[slotIndex % COMPANION_ANCHORS.length];
  // Musical notes must never be mirrored horizontally so they remain readable.
  const shouldFlip = anchor.flipX && id !== 'comp-notes';
  const transform = shouldFlip
    ? `translate(${anchor.x}, ${anchor.y}) scale(-1, 1)`
    : `translate(${anchor.x}, ${anchor.y})`;
  return (
    <g key={`comp-${slotIndex}-${id}`} transform={transform}>
      {renderGadgetSvgLayer(id, `${uid}-c${slotIndex}`)}
    </g>
  );
}

/** Symmetrical bottom-arc fan coordinates for 1–4 simultaneous talisman emblems (strictly below y >= 75). */
export const EMBLEM_ARC_LAYOUTS: Record<
  1 | 2 | 3 | 4,
  ReadonlyArray<{ x: number; y: number; scale: number; rot: number }>
> = {
  1: [{ x: 40, y: 88, scale: 1.0, rot: 0 }],
  2: [
    { x: 25, y: 86, scale: 0.9, rot: -10 },
    { x: 55, y: 86, scale: 0.9, rot: 10 },
  ],
  3: [
    { x: 18, y: 85, scale: 0.82, rot: -14 },
    { x: 40, y: 90, scale: 0.84, rot: 0 },
    { x: 62, y: 85, scale: 0.82, rot: 14 },
  ],
  4: [
    { x: 17, y: 86, scale: 0.7, rot: -16 },
    { x: 32, y: 91, scale: 0.72, rot: -5 },
    { x: 48, y: 91, scale: 0.72, rot: 5 },
    { x: 63, y: 86, scale: 0.7, rot: 16 },
  ],
};

export function renderEmblemAtArc(
  id: GadgetId,
  index: number,
  total: number,
  uid = 'av'
): ReactNode {
  const clampedTotal = Math.min(Math.max(1, total), 4) as 1 | 2 | 3 | 4;
  const slots = EMBLEM_ARC_LAYOUTS[clampedTotal];
  const slot = slots[Math.min(Math.max(0, index), slots.length - 1)];
  return (
    <g
      key={`emb-${index}-${id}`}
      transform={`translate(${slot.x}, ${slot.y}) rotate(${slot.rot}) scale(${slot.scale})`}
    >
      {renderGadgetSvgLayer(id, `${uid}-e${index}`)}
    </g>
  );
}

/**
 * Focused zoomed-in standalone preview SVG for gadget reward tiles (68–72px).
 * Harmonized viewBox widths keep felt-tip stroke weights visually balanced across all 5 zones.
 */
export function GadgetPreviewIcon({
  gadgetId,
  className = 'w-[68px] h-[68px]',
}: {
  gadgetId: GadgetId;
  className?: string;
}) {
  const meta = GADGET_BY_ID[gadgetId];
  const viewBox =
    meta.slot === 'backdrop'
      ? '4 5 72 72'
      : meta.slot === 'frame'
      ? '-11 -10 102 102'
      : meta.slot === 'wings'
      ? '-24 12 128 60'
      : meta.slot === 'emblem'
      ? '-22 -20 44 42'
      : gadgetId === 'comp-balloon'
      ? '-22 -22 44 54'
      : '-22 -22 44 44';

  return (
    <svg
      viewBox={viewBox}
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {meta.slot === 'backdrop' && (
        <circle cx="40" cy="41" r="34" fill="#F2EEF9" stroke={GADGET_STROKE} strokeWidth="2.4" strokeOpacity="0.35" />
      )}
      {meta.slot === 'wings' && (
        <circle cx="40" cy="41" r="30" fill="#F2EEF9" stroke="#B9ACD9" strokeWidth="2.6" strokeDasharray="4 4" />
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
          <circle cx="40" cy="41" r="33.5" fill="none" stroke={GADGET_STROKE} strokeWidth="2.6" strokeOpacity="0.82" />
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
