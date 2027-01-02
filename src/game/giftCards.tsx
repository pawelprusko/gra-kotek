import type { GiftCardId, PlayerGiftPlan } from './types';
import {
  loadPersistentGiftCardsDeck,
  savePersistentGiftCardsDeck,
  type PersistentDeck,
} from './storage';

export const GIFT_CARD_IDS: readonly GiftCardId[] = [
  'golden_roll',
  'double_turn',
  'cat_joker',
];

export interface GiftCardMeta {
  id: GiftCardId;
  title: string;
  description: string;
  pillLabel: string;
  voiceClipId: string;
  accentHex: string;
  borderHex: string;
  edgeHex: string;
  softHex: string;
  textHex: string;
}

export const GIFT_CARD_META: Record<GiftCardId, GiftCardMeta> = {
  golden_roll: {
    id: 'golden_roll',
    title: 'Złoty Rzut!',
    description: 'W tym rzucie wszystkie punkty liczą się podwójnie!',
    pillLabel: 'Złoty Rzut ×2',
    voiceClipId: 'gift_golden_roll',
    accentHex: '#E0A11B',
    borderHex: '#E6BD5A',
    edgeHex: '#B68012',
    softHex: '#FFF6D6',
    textHex: '#6E4500',
  },
  double_turn: {
    id: 'double_turn',
    title: 'Podwójna Kolejka!',
    description: 'Rzucasz aż dwa razy z rzędu! Najpierw ten rzut, potem jeszcze raz!',
    pillLabel: 'Rzut 1 z 2',
    voiceClipId: 'gift_double_turn',
    accentHex: '#7A5CC7',
    borderHex: '#B39FE5',
    edgeHex: '#563D99',
    softHex: '#F3EEFF',
    textHex: '#3C2873',
  },
  cat_joker: {
    id: 'cat_joker',
    title: 'Koci Joker!',
    description: 'Po rzucie przekręć jedną dowolną kostkę i zaznacz lepszy wynik!',
    pillLabel: 'Przekręć 1 kostkę!',
    voiceClipId: 'gift_cat_joker',
    accentHex: '#1F9689',
    borderHex: '#7AD1C6',
    edgeHex: '#146B62',
    softHex: '#E7FAF7',
    textHex: '#114D47',
  },
};

function randomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
      const buf = new Uint32Array(1);
      let val = 0;
      do {
        crypto.getRandomValues(buf);
        val = buf[0];
      } while (val >= limit);
      return val % maxExclusive;
    }
  } catch {
    // Fallback below
  }
  return Math.floor(Math.random() * maxExclusive);
}

function fisherYatesShuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Secretly picks a player's gift round:
 * 35% -> R2, 50% -> R4, 15% -> R5.
 */
export function rollGiftTargetRound(): 2 | 4 | 5 {
  const roll = randomInt(100);
  if (roll < 35) return 2;
  if (roll < 85) return 4;
  return 5;
}

/**
 * Staggers target gift rounds across players to avoid overlapping bursts:
 * - 2 players: always 2 distinct rounds from {2, 4, 5}
 *   (70% (2,4)/(4,2), 20% (2,5)/(5,2), 10% (4,5)/(5,4))
 * - 3 players: shuffled permutation [2, 4, 5]
 * - 4+ players: shuffled [2, 4, 5] chunks so overlap is minimized
 */
export function createInitialGiftPlanByPlayer(
  players: ReadonlyArray<{ id: string }>
): Record<string, PlayerGiftPlan> {
  const plan: Record<string, PlayerGiftPlan> = {};
  const count = players.length;

  let assigned: Array<2 | 4 | 5> = [];
  if (count === 1) {
    assigned = [rollGiftTargetRound()];
  } else if (count === 2) {
    const roll = randomInt(100);
    const pair: [2 | 4 | 5, 2 | 4 | 5] =
      roll < 70 ? [2, 4] : roll < 90 ? [2, 5] : [4, 5];
    assigned = randomInt(2) === 0 ? [pair[0], pair[1]] : [pair[1], pair[0]];
  } else if (count === 3) {
    assigned = fisherYatesShuffle<2 | 4 | 5>([2, 4, 5]);
  } else if (count === 4) {
    const extraOptions: Array<2 | 4 | 5> = [2, 4, 5];
    const extra = extraOptions[randomInt(extraOptions.length)];
    assigned = fisherYatesShuffle<2 | 4 | 5>([2, 4, 5, extra]);
  } else {
    while (assigned.length < count) {
      assigned.push(...fisherYatesShuffle<2 | 4 | 5>([2, 4, 5]));
    }
    assigned = assigned.slice(0, count);
  }

  for (let i = 0; i < count; i += 1) {
    plan[players[i].id] = {
      targetRound: assigned[i],
      usedThisMatch: false,
    };
  }
  return plan;
}

export function cloneGiftPlanByPlayer(
  plan?: Record<string, PlayerGiftPlan> | null
): Record<string, PlayerGiftPlan> {
  if (!plan) return {};
  const copy: Record<string, PlayerGiftPlan> = {};
  for (const key of Object.keys(plan)) {
    const entry = plan[key];
    if (entry) {
      copy[key] = {
        targetRound: entry.targetRound,
        usedThisMatch: Boolean(entry.usedThisMatch),
      };
    }
  }
  return copy;
}

export function ensureGiftPlanForPlayers(
  existing: Record<string, PlayerGiftPlan> | undefined,
  players: ReadonlyArray<{ id: string }>
): Record<string, PlayerGiftPlan> {
  const result: Record<string, PlayerGiftPlan> = {};
  for (let i = 0; i < players.length; i += 1) {
    const id = players[i].id;
    const entry = existing?.[id];
    if (entry && (entry.targetRound === 2 || entry.targetRound === 4 || entry.targetRound === 5)) {
      result[id] = {
        targetRound: entry.targetRound,
        usedThisMatch: Boolean(entry.usedThisMatch),
      };
    } else {
      result[id] = {
        targetRound: rollGiftTargetRound(),
        usedThisMatch: false,
      };
    }
  }
  return result;
}

export interface GiftReadyCheckParams {
  plan?: PlayerGiftPlan | null;
  round: number;
  score: number;
  targetScore: number;
  isDoubleTurnSecondRoll?: boolean;
  hasActiveGiftForPlayer?: boolean;
  hasPendingGiftForPlayer?: boolean;
  lastTurnOpenedGift?: boolean;
}

/**
 * Exact activation rule: once per player per match, start of their turn.
 * Ready iff:
 * - !usedThisMatch
 * - round >= 2 (never R1)
 * - round % 3 !== 0 (never special rounds R3, R6, R9...)
 * - score < targetScore (not already in Final Mission)
 * - not on the 2nd roll of double_turn
 * - round >= targetRound || score >= 6 (safety fuse for fast runners)
 * - soft anti-consecutive brake: if immediately previous turn opened a gift,
 *   defer one turn unless score >= 7 (so fast runners don't miss their gift).
 */
export function isGiftReadyForPlayer({
  plan,
  round,
  score,
  targetScore,
  isDoubleTurnSecondRoll = false,
  hasActiveGiftForPlayer = false,
  hasPendingGiftForPlayer = false,
  lastTurnOpenedGift = false,
}: GiftReadyCheckParams): boolean {
  if (!plan) return false;
  if (plan.usedThisMatch) return false;
  if (hasActiveGiftForPlayer || hasPendingGiftForPlayer) return false;
  if (isDoubleTurnSecondRoll) return false;
  if (round < 2) return false;
  if (round % 3 === 0) return false;
  if (score >= targetScore) return false;
  const eligible = round >= plan.targetRound || score >= 6;
  if (!eligible) return false;
  if (lastTurnOpenedGift && score < 7) return false;
  return true;
}

export function buildFreshGiftDeckAvoidingLast(lastDrawnId?: string | null): GiftCardId[] {
  let bag = fisherYatesShuffle(GIFT_CARD_IDS);
  if (lastDrawnId && bag.length > 1 && bag[0] === lastDrawnId) {
    const swapIdx = 1 + randomInt(bag.length - 1);
    const tmp = bag[0];
    bag[0] = bag[swapIdx];
    bag[swapIdx] = tmp;
  }
  return bag;
}

/**
 * Draws one gift card from the persistent 3-card deck without replacement.
 * When empty, reshuffles all 3 cards guaranteeing nextBag[0] !== lastDrawnCard.
 */
export function drawGiftCardFromDeck(deck?: PersistentDeck | null): {
  cardId: GiftCardId;
  nextDeck: PersistentDeck;
} {
  const validSet = new Set<string>(GIFT_CARD_IDS);
  const existingBag = Array.isArray(deck?.bag)
    ? deck.bag.filter((id): id is GiftCardId => validSet.has(id))
    : [];
  const existingRecent = Array.isArray(deck?.recentIds)
    ? deck.recentIds.filter((id): id is GiftCardId => validSet.has(id))
    : [];
  const lastDrawn = existingRecent[0] ?? null;

  let workingBag = existingBag;
  if (workingBag.length === 0) {
    workingBag = buildFreshGiftDeckAvoidingLast(lastDrawn);
  }

  const cardId = workingBag[0];
  const remaining = workingBag.slice(1);
  const nextRecent = [cardId, ...existingRecent.filter((id) => id !== cardId)].slice(0, 3);

  return {
    cardId,
    nextDeck: {
      bag: remaining,
      recentIds: nextRecent,
    },
  };
}

export function drawGiftCard(): GiftCardId {
  const current = loadPersistentGiftCardsDeck();
  const { cardId, nextDeck } = drawGiftCardFromDeck(current);
  savePersistentGiftCardsDeck(nextDeck);
  return cardId;
}

export function getActiveGiftPillLabel(
  cardId: GiftCardId,
  doubleTurnStep?: 1 | 2 | null
): string {
  if (cardId === 'double_turn') {
    return doubleTurnStep === 2 ? 'Rzut 2 z 2' : 'Rzut 1 z 2';
  }
  return GIFT_CARD_META[cardId].pillLabel;
}

/* ============================================================================
 * Crisp inline SVG illustrations (#2B333C outline, round caps/joins, no blur)
 * ============================================================================ */

interface GiftBoxSvgProps {
  variant: 'sleeping' | 'ready' | 'used';
  className?: string;
}

/** Rotating golden sunburst rays behind the active gift box */
export function GiftSunburstSvg({ className = 'w-14 h-14' }: { className?: string }) {
  const rays = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
  return (
    <svg
      viewBox="0 0 80 80"
      className={className}
      shapeRendering="geometricPrecision"
      aria-hidden="true"
    >
      <circle cx="40" cy="40" r="20" fill="#FFF1A8" fillOpacity="0.82" />
      {rays.map((deg, idx) => (
        <polygon
          key={deg}
          points={idx % 2 === 0 ? '40,2 45,30 35,30' : '40,10 43.5,31 36.5,31'}
          fill={idx % 2 === 0 ? '#FFD43B' : '#FFE88A'}
          fillOpacity={idx % 2 === 0 ? '0.92' : '0.78'}
          transform={`rotate(${deg} 40 40)`}
        />
      ))}
    </svg>
  );
}

export function GiftBoxSvg({ variant, className = 'w-12 h-12' }: GiftBoxSvgProps) {
  if (variant === 'used') {
    return (
      <svg
        viewBox="0 0 72 72"
        className={className}
        shapeRendering="geometricPrecision"
        aria-hidden="true"
      >
        {/* Subtle ground shadow */}
        <ellipse cx="36" cy="64" rx="18" ry="3.2" fill="#2B333C" fillOpacity="0.1" />

        {/* Tilted open lid resting behind/left */}
        <g transform="translate(8 16) rotate(-28 20 18)">
          <rect
            x="4"
            y="14"
            width="38"
            height="10"
            rx="3.2"
            fill="#C7CFDA"
            stroke="#5C6673"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect
            x="19"
            y="14"
            width="8"
            height="10"
            fill="#AEB8C7"
            stroke="#5C6673"
            strokeWidth="2"
          />
          <path
            d="M23 14 C17 6, 10 9, 13 13 C15 15, 20 14, 23 14 Z"
            fill="#AEB8C7"
            stroke="#5C6673"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>

        {/* Open box body (muted slate) */}
        <rect
          x="17"
          y="36"
          width="38"
          height="26"
          rx="4.5"
          fill="#CBD2DC"
          stroke="#5C6673"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M18.5 51 H53.5 V57 C53.5 59.2 51.8 60.8 49.5 60.8 H22.5 C20.2 60.8 18.5 59.2 18.5 57 Z"
          fill="#B3BCC9"
        />
        {/* Empty interior opening */}
        <rect x="20" y="37" width="32" height="7.5" rx="2.5" fill="#8A95A5" />
        {/* Faded vertical ribbon */}
        <rect
          x="32"
          y="43"
          width="8"
          height="19"
          fill="#AEB8C7"
          stroke="#5C6673"
          strokeWidth="2.1"
        />

        {/* Crisp check badge floating above open box */}
        <circle
          cx="50"
          cy="24"
          r="11"
          fill="#E5F4EE"
          stroke="#3E6E5D"
          strokeWidth="2.6"
        />
        <path
          d="M44.5 24.3 L48.4 28.1 L55.8 20.2"
          fill="none"
          stroke="#2E6B55"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (variant === 'sleeping') {
    return (
      <svg
        viewBox="0 0 72 72"
        className={className}
        shapeRendering="geometricPrecision"
        aria-hidden="true"
      >
        {/* Subtle ground shadow */}
        <ellipse cx="36" cy="64" rx="19" ry="3.4" fill="#2B333C" fillOpacity="0.11" />

        {/* Muted faded bow */}
        <path
          d="M36 22 C29 11, 18 13, 21 20 C23 24, 31 23, 36 22 Z"
          fill="#A8B1BE"
          stroke="#4E5866"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M36 22 C43 11, 54 13, 51 20 C49 24, 41 23, 36 22 Z"
          fill="#A8B1BE"
          stroke="#4E5866"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />

        {/* Cool slate-lavender grayed body */}
        <rect
          x="15"
          y="31"
          width="42"
          height="31"
          rx="5.5"
          fill="#CBD2DC"
          stroke="#4E5866"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Lower shading band */}
        <path
          d="M16.6 50 H55.4 V56.5 C55.4 58.8 53.6 60.5 51.3 60.5 H20.7 C18.4 60.5 16.6 58.8 16.6 56.5 Z"
          fill="#B3BCC9"
        />
        {/* Muted vertical ribbon behind large ? */}
        <rect
          x="32"
          y="31"
          width="8"
          height="31"
          fill="#94A0B2"
          stroke="#4E5866"
          strokeWidth="2"
          strokeOpacity="0.55"
        />

        {/* Grayed lid */}
        <rect
          x="11"
          y="21"
          width="50"
          height="12"
          rx="4"
          fill="#DCE2EA"
          stroke="#4E5866"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <rect
          x="32"
          y="21"
          width="8"
          height="12"
          fill="#94A0B2"
          stroke="#4E5866"
          strokeWidth="2.2"
        />
        <circle
          cx="36"
          cy="21"
          r="4.5"
          fill="#A8B1BE"
          stroke="#4E5866"
          strokeWidth="2.4"
        />

        {/* BIG, unmistakable ? filling almost the whole front face */}
        <text
          x="36"
          y="55.5"
          textAnchor="middle"
          fill="#FFFFFF"
          stroke="#3E4754"
          strokeWidth="5.2"
          strokeLinejoin="round"
          paintOrder="stroke fill"
          fontSize="26"
          fontWeight="900"
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          ?
        </text>
      </svg>
    );
  }

  /* State B: vivid rich purple + bright gold ready box */
  return (
    <svg
      viewBox="0 0 72 72"
      className={className}
      shapeRendering="geometricPrecision"
      aria-hidden="true"
    >
      {/* Sparkles around ready box */}
      <path
        d="M9 16 L11.2 20.5 L16 22.5 L11.2 24.5 L9 29 L6.8 24.5 L2 22.5 L6.8 20.5 Z"
        fill="#FFE45E"
        stroke="#2B333C"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M62 12 L64 16 L68 17.8 L64 19.6 L62 23.6 L60 19.6 L56 17.8 L60 16 Z"
        fill="#FFF5B8"
        stroke="#2B333C"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="36" r="2.8" fill="#FF79B0" stroke="#2B333C" strokeWidth="1.4" />
      <circle cx="12" cy="40" r="2.6" fill="#5CE6D6" stroke="#2B333C" strokeWidth="1.4" />

      {/* Ground contact shadow */}
      <ellipse cx="36" cy="63.5" rx="20" ry="3.8" fill="#2B333C" fillOpacity="0.18" />

      {/* Ribbon bow loops */}
      <path
        d="M36 22 C28 9, 15 11, 19 20 C21 25, 31 24, 36 22 Z"
        fill="#FFD43B"
        stroke="#2B333C"
        strokeWidth="2.9"
        strokeLinejoin="round"
      />
      <path
        d="M36 22 C44 9, 57 11, 53 20 C51 25, 41 24, 36 22 Z"
        fill="#FFD43B"
        stroke="#2B333C"
        strokeWidth="2.9"
        strokeLinejoin="round"
      />
      <path
        d="M23 18 C27 15.5, 31 18, 33 20"
        fill="none"
        stroke="#FFFBE0"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M49 18 C45 15.5, 41 18, 39 20"
        fill="none"
        stroke="#FFFBE0"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Rich purple box body */}
      <rect
        x="15"
        y="32"
        width="42"
        height="30"
        rx="5.5"
        fill="#8B5CF6"
        stroke="#2B333C"
        strokeWidth="3.1"
        strokeLinejoin="round"
      />
      <path
        d="M16.8 49 H55.2 V56 C55.2 58.6 53.2 60.4 50.6 60.4 H21.4 C18.8 60.4 16.8 58.6 16.8 56 Z"
        fill="#6D28D9"
      />
      {/* Bright gold vertical ribbon */}
      <rect
        x="31"
        y="32"
        width="10"
        height="30"
        fill="#FFD43B"
        stroke="#2B333C"
        strokeWidth="2.7"
      />
      <line x1="36" y1="33" x2="36" y2="61" stroke="#E09F15" strokeWidth="1.6" />

      {/* Vivid lid */}
      <rect
        x="11"
        y="21"
        width="50"
        height="13"
        rx="4.2"
        fill="#A78BFA"
        stroke="#2B333C"
        strokeWidth="3.1"
        strokeLinejoin="round"
      />
      <path d="M16 25 H27" stroke="#F1EBFF" strokeWidth="2.5" strokeLinecap="round" />
      <rect
        x="31"
        y="21"
        width="10"
        height="13"
        fill="#FFD43B"
        stroke="#2B333C"
        strokeWidth="2.7"
      />
      <circle
        cx="36"
        cy="21"
        r="5.1"
        fill="#FFD43B"
        stroke="#2B333C"
        strokeWidth="2.7"
      />
      <circle cx="34.6" cy="19.6" r="1.5" fill="#FFFBE0" />

      {/* Bright front star emblem */}
      <path
        d="M36 39 L38.6 44.8 L45 45.4 L40.2 49.5 L41.6 55.8 L36 52.5 L30.4 55.8 L31.8 49.5 L27 45.4 L33.4 44.8 Z"
        fill="#FFF9CC"
        stroke="#2B333C"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Separated base for the explosion sequence */
export function GiftBoxBaseSvg({ className = 'w-28 h-28' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      shapeRendering="geometricPrecision"
      aria-hidden="true"
    >
      <ellipse cx="60" cy="107" rx="34" ry="6.5" fill="#2B333C" fillOpacity="0.16" />
      <rect
        x="24"
        y="50"
        width="72"
        height="54"
        rx="8"
        fill="#8B62D6"
        stroke="#2B333C"
        strokeWidth="4.2"
        strokeLinejoin="round"
      />
      <path
        d="M26 79 H94 V94 C94 98.4 90.4 102 86 102 H34 C29.6 102 26 98.4 26 94 Z"
        fill="#6D44B8"
      />
      {/* Dark interior cavity visible once lid flies away */}
      <rect x="28" y="52" width="64" height="10" rx="3" fill="#46287D" />
      <rect
        x="51"
        y="50"
        width="18"
        height="54"
        fill="#FFD44D"
        stroke="#2B333C"
        strokeWidth="3.8"
      />
      <line x1="60" y1="53" x2="60" y2="101" stroke="#E5A21A" strokeWidth="2.4" />
      {/* Tiny corner stars */}
      <circle cx="38" cy="70" r="3" fill="#FFE68C" />
      <circle cx="82" cy="86" r="3" fill="#FFE68C" />
      <circle cx="83" cy="68" r="2.2" fill="#82E8DA" />
      <circle cx="37" cy="90" r="2.2" fill="#FF9DC1" />
    </svg>
  );
}

/** Separated lid with bow for the explosion sequence */
export function GiftBoxLidSvg({ className = 'w-28 h-28' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      shapeRendering="geometricPrecision"
      aria-hidden="true"
    >
      <path
        d="M60 35 C47 12, 26 16, 32 30 C35 38, 51 37, 60 35 Z"
        fill="#FFD44D"
        stroke="#2B333C"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M60 35 C73 12, 94 16, 88 30 C85 38, 69 37, 60 35 Z"
        fill="#FFD44D"
        stroke="#2B333C"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M39 27 C44 23, 51 26, 55 31"
        fill="none"
        stroke="#FFF8CF"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M81 27 C76 23, 69 26, 65 31"
        fill="none"
        stroke="#FFF8CF"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect
        x="18"
        y="34"
        width="84"
        height="20"
        rx="6"
        fill="#A47EE8"
        stroke="#2B333C"
        strokeWidth="4.2"
        strokeLinejoin="round"
      />
      <path d="M25 40 H44" stroke="#E8DDFF" strokeWidth="3.5" strokeLinecap="round" />
      <rect
        x="51"
        y="34"
        width="18"
        height="20"
        fill="#FFD44D"
        stroke="#2B333C"
        strokeWidth="3.8"
      />
      <circle
        cx="60"
        cy="34"
        r="8.2"
        fill="#FFD44D"
        stroke="#2B333C"
        strokeWidth="3.8"
      />
      <circle cx="57.6" cy="31.5" r="2.2" fill="#FFF9D6" />
    </svg>
  );
}

/** 96–112 px unique inline SVG illustration per gift card */
export function GiftCardArt({
  cardId,
  className = 'w-[104px] h-[104px]',
}: {
  cardId: GiftCardId;
  className?: string;
}) {
  if (cardId === 'golden_roll') {
    return (
      <svg
        viewBox="0 0 112 112"
        className={className}
        shapeRendering="geometricPrecision"
        aria-hidden="true"
      >
        {/* Warm golden aura disc */}
        <circle cx="56" cy="56" r="46" fill="#FFF3C2" stroke="#E6BD5A" strokeWidth="3" />
        {/* Sunburst rays */}
        <g stroke="#F0B529" strokeWidth="3.2" strokeLinecap="round">
          <line x1="56" y1="5" x2="56" y2="14" />
          <line x1="95" y1="20" x2="88" y2="27" />
          <line x1="17" y1="20" x2="24" y2="27" />
          <line x1="104" y1="56" x2="96" y2="56" />
          <line x1="8" y1="56" x2="16" y2="56" />
        </g>

        {/* Left tilted golden die */}
        <g transform="translate(17 28) rotate(-12 20 20)">
          <rect
            x="0"
            y="4"
            width="38"
            height="38"
            rx="9"
            fill="#C98A18"
            stroke="#2B333C"
            strokeWidth="3"
          />
          <rect
            x="0"
            y="0"
            width="38"
            height="38"
            rx="9"
            fill="#FFD65A"
            stroke="#2B333C"
            strokeWidth="3"
          />
          <path d="M8 7 H21" stroke="#FFF8D1" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="11" cy="12" r="3.4" fill="#2B333C" />
          <circle cx="27" cy="26" r="3.4" fill="#2B333C" />
          <circle cx="19" cy="19" r="3.4" fill="#2B333C" />
        </g>

        {/* Right tilted ivory-gold die */}
        <g transform="translate(54 22) rotate(11 20 20)">
          <rect
            x="0"
            y="4"
            width="40"
            height="40"
            rx="9"
            fill="#D4A438"
            stroke="#2B333C"
            strokeWidth="3"
          />
          <rect
            x="0"
            y="0"
            width="40"
            height="40"
            rx="9"
            fill="#FFF7D6"
            stroke="#2B333C"
            strokeWidth="3"
          />
          <circle cx="11.5" cy="11.5" r="3.3" fill="#2B333C" />
          <circle cx="28.5" cy="11.5" r="3.3" fill="#2B333C" />
          <circle cx="20" cy="20" r="3.3" fill="#2B333C" />
          <circle cx="11.5" cy="28.5" r="3.3" fill="#2B333C" />
          <circle cx="28.5" cy="28.5" r="3.3" fill="#2B333C" />
        </g>

        {/* Crisp x2 badge ribbon */}
        <rect
          x="26"
          y="71"
          width="60"
          height="30"
          rx="15"
          fill="#F5A623"
          stroke="#2B333C"
          strokeWidth="3.2"
        />
        <text
          x="56"
          y="92.5"
          textAnchor="middle"
          fill="#2B333C"
          fontSize="21"
          fontWeight="900"
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          ×2
        </text>

        {/* Sparkle stars */}
        <path
          d="M19 72 L21.3 76.5 L26 78.5 L21.3 80.5 L19 85 L16.7 80.5 L12 78.5 L16.7 76.5 Z"
          fill="#FFFFFF"
          stroke="#2B333C"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M93 66 L95 70 L99 71.8 L95 73.6 L93 77.6 L91 73.6 L87 71.8 L91 70 Z"
          fill="#FFE169"
          stroke="#2B333C"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (cardId === 'double_turn') {
    return (
      <svg
        viewBox="0 0 112 112"
        className={className}
        shapeRendering="geometricPrecision"
        aria-hidden="true"
      >
        <circle cx="56" cy="56" r="46" fill="#F0E9FF" stroke="#B39FE5" strokeWidth="3" />

        {/* Circular golden double-arrow loop behind the dice */}
        <path
          d="M24 49 A33 33 0 0 1 83 34"
          fill="none"
          stroke="#E0A11B"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M84 22 L87 36 L72 35 Z"
          fill="#FFD44D"
          stroke="#2B333C"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M88 63 A33 33 0 0 1 29 78"
          fill="none"
          stroke="#7A5CC7"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M28 90 L25 76 L40 77 Z"
          fill="#9E82E8"
          stroke="#2B333C"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Die 1 (left, turquoise) */}
        <g transform="translate(18 38) rotate(-8 18 18)">
          <rect
            x="0"
            y="4"
            width="36"
            height="36"
            rx="8"
            fill="#19786D"
            stroke="#2B333C"
            strokeWidth="3"
          />
          <rect
            x="0"
            y="0"
            width="36"
            height="36"
            rx="8"
            fill="#86E3D7"
            stroke="#2B333C"
            strokeWidth="3"
          />
          <circle cx="18" cy="18" r="4.2" fill="#2B333C" />
        </g>

        {/* Die 2 (right, purple/gold) */}
        <g transform="translate(56 32) rotate(9 19 19)">
          <rect
            x="0"
            y="4"
            width="38"
            height="38"
            rx="8"
            fill="#563D99"
            stroke="#2B333C"
            strokeWidth="3"
          />
          <rect
            x="0"
            y="0"
            width="38"
            height="38"
            rx="8"
            fill="#BFA7F7"
            stroke="#2B333C"
            strokeWidth="3"
          />
          <circle cx="12" cy="12" r="3.4" fill="#2B333C" />
          <circle cx="26" cy="26" r="3.4" fill="#2B333C" />
        </g>

        {/* Bottom pill 1 -> 2 */}
        <rect
          x="26"
          y="74"
          width="60"
          height="26"
          rx="13"
          fill="#FFD44D"
          stroke="#2B333C"
          strokeWidth="3"
        />
        <text
          x="56"
          y="92"
          textAnchor="middle"
          fill="#2B333C"
          fontSize="16"
          fontWeight="900"
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          1 → 2
        </text>
      </svg>
    );
  }

  // cat_joker
  return (
    <svg
      viewBox="0 0 112 112"
      className={className}
      shapeRendering="geometricPrecision"
      aria-hidden="true"
    >
      <circle cx="56" cy="56" r="46" fill="#E3FAF6" stroke="#7AD1C6" strokeWidth="3" />

      {/* Rotating arrow arc around the cat joker hat & die */}
      <path
        d="M22 44 A36 36 0 0 1 82 28"
        fill="none"
        stroke="#27A091"
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <path
        d="M84 18 L86 31 L73 30 Z"
        fill="#FFD44D"
        stroke="#2B333C"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />

      {/* Playful jester cat ears / hat */}
      <path
        d="M25 56 L19 26 L44 42 Z"
        fill="#9C82E5"
        stroke="#2B333C"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M65 42 L89 26 L83 56 Z"
        fill="#59C9BB"
        stroke="#2B333C"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Inner ears */}
      <path d="M27 48 L24 34 L38 43 Z" fill="#F9B5CC" />
      <path d="M71 43 L84 34 L81 48 Z" fill="#FFF0AE" />
      {/* Gold bells on tips */}
      <circle cx="19" cy="25" r="5" fill="#FFD44D" stroke="#2B333C" strokeWidth="2.6" />
      <circle cx="89" cy="25" r="5" fill="#FFD44D" stroke="#2B333C" strokeWidth="2.6" />

      {/* Cute cat head */}
      <ellipse
        cx="54"
        cy="61"
        rx="28"
        ry="24"
        fill="#FFFDF6"
        stroke="#2B333C"
        strokeWidth="3.2"
      />
      {/* Happy blinking/smiling eyes */}
      <circle cx="44" cy="57" r="3.4" fill="#2B333C" />
      <circle cx="64" cy="57" r="3.4" fill="#2B333C" />
      <circle cx="45" cy="55.8" r="1.1" fill="#FFFFFF" />
      <circle cx="65" cy="55.8" r="1.1" fill="#FFFFFF" />
      {/* Pink nose + cheerful cat smile */}
      <path d="M51 63 L57 63 L54 67 Z" fill="#EF7FA2" stroke="#2B333C" strokeWidth="1.6" strokeLinejoin="round" />
      <path
        d="M47 69 Q51 73 54 68 Q57 73 61 69"
        fill="none"
        stroke="#2B333C"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Whiskers */}
      <line x1="25" y1="62" x2="35" y2="63" stroke="#2B333C" strokeWidth="2" strokeLinecap="round" />
      <line x1="26" y1="68" x2="35" y2="67" stroke="#2B333C" strokeWidth="2" strokeLinecap="round" />
      <line x1="73" y1="63" x2="83" y2="62" stroke="#2B333C" strokeWidth="2" strokeLinecap="round" />
      <line x1="73" y1="67" x2="82" y2="68" stroke="#2B333C" strokeWidth="2" strokeLinecap="round" />

      {/* Small turning die badge on bottom-right */}
      <g transform="translate(69 68) rotate(-8 15 15)">
        <rect
          x="0"
          y="0"
          width="28"
          height="28"
          rx="6"
          fill="#FFD44D"
          stroke="#2B333C"
          strokeWidth="2.8"
        />
        <circle cx="8" cy="8" r="2.4" fill="#2B333C" />
        <circle cx="20" cy="8" r="2.4" fill="#2B333C" />
        <circle cx="14" cy="14" r="2.4" fill="#2B333C" />
        <circle cx="8" cy="20" r="2.4" fill="#2B333C" />
        <circle cx="20" cy="20" r="2.4" fill="#2B333C" />
      </g>
    </svg>
  );
}

export type GiftParticleShape = 'star' | 'sparkle' | 'circle' | 'ribbon';

export function GiftParticleSvg({
  shape,
  color,
  size,
}: {
  shape: GiftParticleShape;
  color: string;
  size: number;
}) {
  if (shape === 'star') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        shapeRendering="geometricPrecision"
        aria-hidden="true"
      >
        <path
          d="M12 2 L14.9 8.7 L22 9.4 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.4 L9.1 8.7 Z"
          fill={color}
          stroke="#2B333C"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (shape === 'sparkle') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        shapeRendering="geometricPrecision"
        aria-hidden="true"
      >
        <path
          d="M12 2 L14.6 9.4 L22 12 L14.6 14.6 L12 22 L9.4 14.6 L2 12 L9.4 9.4 Z"
          fill={color}
          stroke="#2B333C"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (shape === 'ribbon') {
    return (
      <svg
        width={size}
        height={Math.round(size * 0.55)}
        viewBox="0 0 24 12"
        shapeRendering="geometricPrecision"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="22"
          height="10"
          rx="4"
          fill={color}
          stroke="#2B333C"
          strokeWidth="1.8"
        />
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      shapeRendering="geometricPrecision"
      aria-hidden="true"
    >
      <circle cx="9" cy="9" r="7" fill={color} stroke="#2B333C" strokeWidth="2" />
    </svg>
  );
}
