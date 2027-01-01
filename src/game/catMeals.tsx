import type { MealId, MealSoundType } from './types';
import {
  loadPersistentMealsDeck,
  savePersistentMealsDeck,
  type PersistentDeck,
} from './storage';

export interface CatMealMeta {
  id: MealId;
  name: string;
  soundType: MealSoundType;
}

const INK = '#2B333C';
const STROKE = 2.5;
const RECENT_LIMIT = 6;
const MEALS_POOL_MIGRATION_KEY = 'kocie-oczka-meals-pool-v2';

export const CAT_MEALS: readonly CatMealMeta[] = [
  { id: 'meal-fish', name: 'Rybka', soundType: 'crunch' },
  { id: 'meal-sushi', name: 'Sushi', soundType: 'crunch' },
  { id: 'meal-shrimp', name: 'Krewetka', soundType: 'crunch' },
  { id: 'meal-milk', name: 'Mleczko', soundType: 'slurp' },
  { id: 'meal-kibble', name: 'Chrupki', soundType: 'crunch' },
  { id: 'meal-chicken', name: 'Kurczak', soundType: 'crunch' },
  { id: 'meal-tuna', name: 'Tuńczyk', soundType: 'crunch' },
  { id: 'meal-cheese', name: 'Ser', soundType: 'crunch' },
  { id: 'meal-egg', name: 'Jajko', soundType: 'crunch' },
  { id: 'meal-onigiri', name: 'Onigiri', soundType: 'crunch' },
  { id: 'meal-cupcake', name: 'Babeczka', soundType: 'crunch' },
  { id: 'meal-pancakes', name: 'Naleśniki', soundType: 'crunch' },
  { id: 'meal-salmon', name: 'Łosoś', soundType: 'crunch' },
  { id: 'meal-broth', name: 'Rosołek', soundType: 'slurp' },
  { id: 'meal-yogurt', name: 'Jogurt', soundType: 'slurp' },
  { id: 'meal-crab', name: 'Krab', soundType: 'crunch' },
  { id: 'meal-croissant', name: 'Croissant', soundType: 'crunch' },
  { id: 'meal-waffle', name: 'Gofr', soundType: 'crunch' },
  { id: 'meal-dumpling', name: 'Pierożki', soundType: 'crunch' },
  { id: 'meal-smoothie', name: 'Koktajl', soundType: 'slurp' },
];

const NEW_MEAL_IDS: readonly MealId[] = [
  'meal-salmon',
  'meal-broth',
  'meal-yogurt',
  'meal-crab',
  'meal-croissant',
  'meal-waffle',
  'meal-dumpling',
  'meal-smoothie',
];

export const MEAL_BY_ID: Record<MealId, CatMealMeta> = CAT_MEALS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<MealId, CatMealMeta>
);

const ALL_MEAL_IDS: MealId[] = CAT_MEALS.map((m) => m.id);
const VALID_MEAL_SET = new Set<string>(ALL_MEAL_IDS);

function cryptoRandomIndex(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  try {
    const c =
      typeof globalThis !== 'undefined' ? (globalThis as { crypto?: Crypto }).crypto : undefined;
    if (c && typeof c.getRandomValues === 'function') {
      const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
      const buf = new Uint32Array(1);
      let value = 0;
      do {
        c.getRandomValues(buf);
        value = buf[0];
      } while (value >= limit);
      return value % maxExclusive;
    }
  } catch {
    // Fallback below if Web Crypto API is unavailable or restricted
  }
  return Math.floor(Math.random() * maxExclusive);
}

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = cryptoRandomIndex(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Pure Fisher-Yates refill keeping `recentIds` away from the front of the fresh deck
 * so no meal repeats right across a reshuffle boundary.
 */
export function buildFreshMealDeckAvoidingRecent(
  allIds: readonly MealId[],
  recentIds: readonly string[],
  existingBag: readonly string[] = []
): MealId[] {
  const existingSet = new Set(existingBag);
  const recentSet = new Set(recentIds);
  const remainingPool = allIds.filter((id) => !existingSet.has(id));
  const nonRecent = shuffle(remainingPool.filter((id) => !recentSet.has(id)));
  const recent = shuffle(remainingPool.filter((id) => recentSet.has(id)));
  return [...nonRecent, ...recent];
}

function sanitizeMealsDeck(deck: PersistentDeck | null | undefined): PersistentDeck {
  const seen = new Set<string>();
  const bag: string[] = [];
  if (Array.isArray(deck?.bag)) {
    for (const id of deck.bag) {
      if (typeof id === 'string' && VALID_MEAL_SET.has(id) && !seen.has(id)) {
        seen.add(id);
        bag.push(id);
      }
    }
  }
  const seenRecent = new Set<string>();
  const recentIds: string[] = [];
  if (Array.isArray(deck?.recentIds)) {
    for (const id of deck.recentIds) {
      if (typeof id === 'string' && VALID_MEAL_SET.has(id) && !seenRecent.has(id)) {
        seenRecent.add(id);
        recentIds.push(id);
      }
    }
  }
  return { bag, recentIds: recentIds.slice(-RECENT_LIMIT) };
}

/** Pure helper drawing 2 unique meal IDs from a deck state (used by drawMealPair and tests). */
export function drawMealPairFromDeck(
  rawDeck: PersistentDeck | null | undefined
): { pair: [MealId, MealId]; nextDeck: PersistentDeck } {
  const sanitized = sanitizeMealsDeck(rawDeck);
  let bag = [...sanitized.bag];
  let recentIds = [...sanitized.recentIds];

  const drawOne = (avoidId?: MealId): MealId => {
    if (bag.length === 0) {
      bag = buildFreshMealDeckAvoidingRecent(ALL_MEAL_IDS, recentIds);
    }
    let idx = avoidId ? bag.findIndex((id) => id !== avoidId) : 0;
    if (idx === -1) {
      bag = [...bag, ...buildFreshMealDeckAvoidingRecent(ALL_MEAL_IDS, recentIds, bag)];
      idx = avoidId ? bag.findIndex((id) => id !== avoidId) : 0;
      if (idx === -1) idx = 0;
    }
    const picked = bag.splice(idx, 1)[0] as MealId;
    recentIds = [...recentIds.filter((r) => r !== picked), picked].slice(-RECENT_LIMIT);
    return picked;
  };

  const first = drawOne();
  const second = drawOne(first);
  return {
    pair: [first, second],
    nextDeck: { bag, recentIds },
  };
}

/**
 * One-time safe migration topping up a legacy 12-meal saved bag with the 8 newly added meal IDs
 * in shuffled order while preserving existing recentIds and leaving all other decks untouched.
 */
export function migrateLegacyMealsDeck(rawDeck: PersistentDeck | null | undefined): PersistentDeck {
  const sanitized = sanitizeMealsDeck(rawDeck);
  if (sanitized.bag.length === 0 && sanitized.recentIds.length === 0) {
    return sanitized;
  }
  const present = new Set<string>([...sanitized.bag, ...sanitized.recentIds]);
  const missingNew = NEW_MEAL_IDS.filter((id) => !present.has(id));
  if (missingNew.length === 0) {
    return sanitized;
  }
  return {
    bag: shuffle([...sanitized.bag, ...missingNew]),
    recentIds: sanitized.recentIds,
  };
}

function readMealsMigrationFlag(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    return window.localStorage.getItem(MEALS_POOL_MIGRATION_KEY) === '1';
  } catch {
    return true;
  }
}

function markMealsMigrationDone(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(MEALS_POOL_MIGRATION_KEY, '1');
  } catch {
    // Ignore storage write errors on restricted WebViews
  }
}

/**
 * Draws a pair of distinct meals from the persistent global `meals` deck in localStorage.
 * Exhausts all 20 meals across 10 pairs before reshuffling, avoiding the last 6 drawn IDs at the boundary.
 */
export function drawMealPair(): [MealId, MealId] {
  let current = loadPersistentMealsDeck();
  if (!readMealsMigrationFlag()) {
    current = migrateLegacyMealsDeck(current);
    markMealsMigrationDone();
  }
  const { pair, nextDeck } = drawMealPairFromDeck(current);
  savePersistentMealsDeck(nextDeck);
  return pair;
}

/** Shared inline SVG meal illustrations matching CatAvatar/avatarGadgets stroke language (#2B333C). */
export function MealIcon({
  mealId,
  className = 'w-24 h-24',
}: {
  mealId: MealId;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {mealId === 'meal-fish' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Tail fin */}
          <path
            d="M28 50 L12 34 C10 39 10 61 12 66 Z"
            fill="#8FC5E8"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Dorsal fin */}
          <path
            d="M44 31 C48 18 62 18 64 31 Z"
            fill="#8FC5E8"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Bottom fin */}
          <path
            d="M46 69 C49 79 59 79 61 68 Z"
            fill="#76B2DA"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Plump body */}
          <path
            d="M25 50 C34 27 68 25 88 50 C68 75 34 73 25 50 Z"
            fill="#B7DDF5"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Soft silver belly */}
          <path
            d="M32 54 C44 68 68 67 82 52 C67 57 46 57 32 54 Z"
            fill="#EDF7FE"
          />
          {/* Golden crispy grill lines */}
          <path d="M44 39 L40 52 M54 37 L50 53 M63 39 L59 51" stroke="#5A8FB8" strokeWidth="2.2" />
          {/* Gill curve */}
          <path d="M68 38 C64 46 64 54 68 62" stroke={INK} strokeWidth="2.1" />
          {/* Cute eye */}
          <circle cx="75.5" cy="46.5" r="3.4" fill={INK} />
          <circle cx="76.5" cy="45.3" r="1.3" fill="#FFFFFF" />
          {/* Gloss highlight */}
          <path d="M42 36 C51 32 61 32 69 36" stroke="#FFFFFF" strokeWidth="2.3" opacity="0.85" />
          {/* Happy mouth */}
          <path d="M84 52 C81.5 54 79.5 54 78 52.5" stroke={INK} strokeWidth="1.9" />
        </g>
      )}

      {mealId === 'meal-sushi' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Soft shadow base */}
          <ellipse cx="50" cy="73" rx="34" ry="7" fill="#E3DDF0" />
          {/* White rice pillow */}
          <rect
            x="18"
            y="45"
            width="64"
            height="27"
            rx="13.5"
            fill="#FFFDF8"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Gentle rice texture dots */}
          <path d="M31 61 H33 M44 64 H46 M58 61 H60 M69 63 H71" stroke="#D7D0C4" strokeWidth="2.2" />
          {/* Salmon nigiri drape */}
          <path
            d="M14 48 C14 31 32 23 50 23 C68 23 86 31 86 48 C86 55 78 57 70 53 C60 49 40 49 30 53 C22 57 14 55 14 48 Z"
            fill="#F99567"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Classic creamy salmon stripes */}
          <path d="M27 33 L35 50" stroke="#FFE3D4" strokeWidth="3.2" />
          <path d="M43 27 L50 48" stroke="#FFE3D4" strokeWidth="3.2" />
          <path d="M59 27 L66 49" stroke="#FFE3D4" strokeWidth="3.2" />
          <path d="M74 34 L77 48" stroke="#FFE3D4" strokeWidth="2.6" />
          {/* Nori belly band */}
          <rect
            x="43"
            y="24"
            width="14"
            height="48"
            rx="3"
            fill="#2E4E3E"
            stroke={INK}
            strokeWidth="2.2"
          />
          {/* Highlight */}
          <path d="M25 32 C34 27 42 26 42 26" stroke="#FFFFFF" strokeWidth="2" opacity="0.65" />
        </g>
      )}

      {mealId === 'meal-shrimp' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Little tail fan */}
          <path
            d="M52 74 C44 82 33 84 26 78 C31 73 36 69 44 68 Z"
            fill="#F07358"
            stroke={INK}
            strokeWidth={STROKE}
          />
          <path
            d="M53 71 C51 82 44 88 35 87 C38 80 42 74 48 69 Z"
            fill="#F58D70"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Curved shrimp body */}
          <path
            d="M66 24 C86 34 86 64 60 76 L46 66 C64 58 64 42 52 38 C42 40 34 45 27 43 C20 40 19 29 27 23 C36 16 53 16 66 24 Z"
            fill="#FF9B7E"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Soft cream inner belly */}
          <path
            d="M51 37 C63 42 64 56 48 65"
            stroke="#FFE5DA"
            strokeWidth="4.2"
          />
          {/* Shell segments */}
          <path d="M53 20 L48 36" stroke={INK} strokeWidth="2" />
          <path d="M68 29 L56 42" stroke={INK} strokeWidth="2" />
          <path d="M77 45 L60 51" stroke={INK} strokeWidth="2" />
          <path d="M72 62 L57 59" stroke={INK} strokeWidth="2" />
          {/* Cute antennae */}
          <path d="M24 31 C15 33 13 42 18 48" stroke="#D96249" strokeWidth="2" />
          <path d="M26 36 C21 41 21 49 27 54" stroke="#D96249" strokeWidth="1.8" />
          {/* Tiny eye */}
          <circle cx="33" cy="29.5" r="2.8" fill={INK} />
          <circle cx="33.9" cy="28.6" r="1" fill="#FFFFFF" />
          {/* Gloss */}
          <path d="M40 22 C50 20 60 22 68 28" stroke="#FFFFFF" strokeWidth="2.2" opacity="0.7" />
        </g>
      )}

      {mealId === 'meal-milk' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Playful milk drop above rim */}
          <path
            d="M66 15 C66 15 72 22 72 26 C72 29.4 69.3 32 66 32 C62.7 32 60 29.4 60 26 C60 22 66 15 66 15 Z"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth="2.2"
          />
          {/* Soft shadow */}
          <ellipse cx="50" cy="80" rx="34" ry="6.5" fill="#E3DDF0" />
          {/* Bowl outer base */}
          <path
            d="M15 44 C16 69 29 79 50 79 C71 79 84 69 85 44 Z"
            fill="#8FC5E8"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Bowl stripe accent */}
          <path d="M20 60 C34 66 66 66 80 60" stroke="#BCE0F8" strokeWidth="4" />
          {/* Bowl little heart/paw motif */}
          <circle cx="50" cy="65" r="4" fill="#FFFDF8" opacity="0.9" />
          <circle cx="44" cy="61" r="2" fill="#FFFDF8" opacity="0.9" />
          <circle cx="56" cy="61" r="2" fill="#FFFDF8" opacity="0.9" />
          {/* Bowl top rim */}
          <ellipse
            cx="50"
            cy="44"
            rx="35"
            ry="12.5"
            fill="#D8EEFC"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Creamy milk surface */}
          <ellipse
            cx="50"
            cy="44.5"
            rx="29"
            ry="9"
            fill="#FFFFFF"
            stroke="#C7D7E8"
            strokeWidth="1.5"
          />
          {/* Gentle shine arc */}
          <path d="M31 44 C36 40.5 46 39.5 54 40" stroke="#DCEBF9" strokeWidth="2.2" />
          {/* Little ripple */}
          <ellipse cx="54" cy="45.5" rx="7" ry="2.2" stroke="#D5E5F5" strokeWidth="1.6" />
        </g>
      )}

      {mealId === 'meal-kibble' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Soft shadow */}
          <ellipse cx="50" cy="80" rx="34" ry="6.5" fill="#E3DDF0" />
          {/* Crunchy kibble mound peeking above rim */}
          <path
            d="M22 44 C26 24 74 24 78 44 Z"
            fill="#B77943"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Individual chunky kibbles */}
          <circle cx="36" cy="39" r="5" fill="#C98A52" stroke={INK} strokeWidth="1.8" />
          <circle cx="50" cy="32" r="5.3" fill="#D59A62" stroke={INK} strokeWidth="1.8" />
          <circle cx="64" cy="39" r="4.9" fill="#B5733E" stroke={INK} strokeWidth="1.8" />
          <circle cx="44" cy="41" r="4.4" fill="#9E6231" stroke={INK} strokeWidth="1.7" />
          <circle cx="57" cy="40" r="4.6" fill="#C98A52" stroke={INK} strokeWidth="1.7" />
          {/* Cute stray kibble on the side */}
          <circle cx="83" cy="75" r="4.2" fill="#C98A52" stroke={INK} strokeWidth="1.9" />
          {/* Warm coral-lavender food bowl */}
          <path
            d="M15 46 C16 70 29 79 50 79 C71 79 84 70 85 46 Z"
            fill="#9E8BD6"
            stroke={INK}
            strokeWidth={STROKE}
          />
          <path d="M19 60 C34 66 66 66 81 60" stroke="#BFB0EA" strokeWidth="4" />
          {/* Tiny bone/star dot on bowl */}
          <path
            d="M50 61 L51.8 64.6 L55.8 65.1 L52.9 67.8 L53.6 71.7 L50 69.8 L46.4 71.7 L47.1 67.8 L44.2 65.1 L48.2 64.6 Z"
            fill="#FFE89C"
            stroke={INK}
            strokeWidth="1.4"
          />
          {/* Rim */}
          <ellipse
            cx="50"
            cy="46"
            rx="35"
            ry="8.5"
            fill="none"
            stroke={INK}
            strokeWidth={STROKE}
          />
        </g>
      )}

      {mealId === 'meal-chicken' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Bone shaft & knobs */}
          <path
            d="M56 52 L73 69 C78 66 85 69 85 75 C85 79 81 82 77 81 C78 85 75 89 70 89 C65 89 62 84 64 78 L47 61 Z"
            fill="#FFFDF8"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Plump roasted drumstick meat */}
          <path
            d="M22 24 C34 12 56 17 61 36 C64 46 61 55 55 60 C49 65 40 65 31 58 C16 48 11 35 22 24 Z"
            fill="#E0944C"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Warm golden highlight side */}
          <path
            d="M26 26 C35 19 49 22 54 34"
            stroke="#F7C383"
            strokeWidth="5"
          />
          <path d="M29 29 C35 24 44 25 49 32" stroke="#FFF1D8" strokeWidth="2.2" />
          {/* Little crisp speckles */}
          <circle cx="34" cy="44" r="1.8" fill="#B56E2C" />
          <circle cx="44" cy="49" r="2" fill="#B56E2C" />
          <circle cx="49" cy="40" r="1.5" fill="#B56E2C" />
        </g>
      )}

      {mealId === 'meal-tuna' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Curled open tin lid */}
          <path
            d="M22 36 C16 20 34 12 50 14 C65 16 74 23 68 33 C56 31 35 31 22 36 Z"
            fill="#D8DEE6"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Can body */}
          <path
            d="M17 44 L17 72 C17 79 32 84 50 84 C68 84 83 79 83 72 L83 44 Z"
            fill="#C7D2DE"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Cute teal label band */}
          <path
            d="M17 54 C28 60 72 60 83 54 L83 70 C72 76 28 76 17 70 Z"
            fill="#66B2B8"
            stroke={INK}
            strokeWidth="2.1"
          />
          {/* Mini fish icon on label */}
          <path
            d="M42 64 C46 59 54 59 59 64 C54 69 46 69 42 64 Z"
            fill="#FFFDF8"
          />
          <path d="M42 64 L36 60 L36 68 Z" fill="#FFFDF8" />
          <circle cx="54.5" cy="63.3" r="1.1" fill={INK} />
          {/* Open top rim */}
          <ellipse
            cx="50"
            cy="44"
            rx="33"
            ry="11"
            fill="#E8EEF4"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Pink flaky tuna inside */}
          <ellipse
            cx="50"
            cy="44.5"
            rx="27"
            ry="7.8"
            fill="#F4A39D"
            stroke="#C9746E"
            strokeWidth="1.6"
          />
          {/* Tuna flake strokes */}
          <path d="M32 45 C37 42 42 42 46 45 M51 43 C56 41 62 42 66 45 M41 47 C47 46 53 46 57 48" stroke="#FFD6D2" strokeWidth="2.2" />
        </g>
      )}

      {mealId === 'meal-cheese' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Soft shadow */}
          <ellipse cx="50" cy="79" rx="35" ry="6.5" fill="#E3DDF0" />
          {/* Top triangular wedge face */}
          <path
            d="M15 49 L68 22 C77 27 83 35 85 45 L15 49 Z"
            fill="#FDE06B"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Front golden face */}
          <path
            d="M15 49 L85 45 L85 73 C85 76 82 78 79 78 L21 78 C17 78 15 75 15 71 Z"
            fill="#F5C33B"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Classic Swiss holes */}
          <circle cx="34" cy="64" r="6.5" fill="#E0A11B" stroke={INK} strokeWidth="2" />
          <circle cx="58" cy="58" r="5" fill="#E0A11B" stroke={INK} strokeWidth="1.9" />
          <circle cx="71" cy="68" r="4.2" fill="#E0A11B" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="55" cy="39" rx="5.2" ry="3.2" fill="#E8B42A" stroke={INK} strokeWidth="1.6" />
          {/* Gloss highlight along wedge edge */}
          <path d="M25 45 L64 26" stroke="#FFF8CC" strokeWidth="2.5" opacity="0.85" />
        </g>
      )}

      {mealId === 'meal-egg' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Ceramic plate outer */}
          <circle cx="50" cy="52" r="37" fill="#E9E4F2" stroke={INK} strokeWidth={STROKE} />
          <circle cx="50" cy="52" r="30" fill="#FCFBF9" stroke="#CFC7DE" strokeWidth="1.8" />
          {/* Organic fluffy fried egg white */}
          <path
            d="M30 34 C38 25 58 26 67 34 C76 41 78 58 67 68 C58 76 39 74 29 66 C20 58 22 42 30 34 Z"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Soft egg edge shadow */}
          <path d="M31 64 C40 70 57 71 65 65" stroke="#EDEAE2" strokeWidth="3" />
          {/* Sunny glossy amber yolk */}
          <circle cx="50" cy="50" r="14" fill="#F9BA32" stroke={INK} strokeWidth={STROKE} />
          <circle cx="46" cy="45" r="4.5" fill="#FFE68C" />
          <circle cx="43.5" cy="42.5" r="1.8" fill="#FFFFFF" />
        </g>
      )}

      {mealId === 'meal-onigiri' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Soft shadow */}
          <ellipse cx="50" cy="81" rx="31" ry="6" fill="#E3DDF0" />
          {/* Plump rounded rice triangle */}
          <path
            d="M50 18 C57 18 82 54 82 68 C82 77 73 80 50 80 C27 80 18 77 18 68 C18 54 43 18 50 18 Z"
            fill="#FFFDF8"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Soft side shading */}
          <path
            d="M25 69 C28 75 40 76 50 76 C60 76 72 75 75 69"
            stroke="#EAE3D5"
            strokeWidth="3.2"
          />
          {/* Crisp nori band at base */}
          <path
            d="M35 55 L65 55 L65 79.5 C55 80.2 45 80.2 35 79.5 Z"
            fill="#2E4E3E"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Subtle nori sheen */}
          <path d="M40 60 V73" stroke="#4D7762" strokeWidth="2.2" />
          {/* Cute sesame seeds */}
          <ellipse cx="44" cy="39" rx="1.6" ry="2.2" transform="rotate(-18 44 39)" fill={INK} />
          <ellipse cx="55" cy="36" rx="1.5" ry="2.1" transform="rotate(20 55 36)" fill={INK} />
          <ellipse cx="50" cy="46" rx="1.6" ry="2.2" transform="rotate(-6 50 46)" fill={INK} />
        </g>
      )}

      {mealId === 'meal-cupcake' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Pleated pastel cup wrapper */}
          <path
            d="M25 54 L31 82 C32 85 68 85 69 82 L75 54 Z"
            fill="#B7A3E3"
            stroke={INK}
            strokeWidth={STROKE}
          />
          <path d="M37 56 L40 82 M50 56 V83 M63 56 L60 82" stroke="#7E69B5" strokeWidth="2.1" />
          {/* Fluffy strawberry-vanilla frosting swirl */}
          <path
            d="M21 54 C16 46 22 36 31 36 C32 25 46 21 56 26 C64 26 70 31 69 37 C79 37 84 47 78 55 C72 59 28 59 21 54 Z"
            fill="#FDBAD0"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Inner cream swirl line */}
          <path d="M32 45 C42 40 58 40 68 45" stroke="#FFF2F6" strokeWidth="3.6" />
          {/* Tiny golden sprinkles */}
          <path d="M35 37 L38 35" stroke="#F5C33B" strokeWidth="2.5" />
          <path d="M62 39 L65 42" stroke="#6EC5E9" strokeWidth="2.5" />
          <path d="M44 50 L48 49" stroke="#FFF8D1" strokeWidth="2.5" />
          {/* Plump strawberry/cherry on top */}
          <circle cx="50" cy="21" r="8.2" fill="#E8586B" stroke={INK} strokeWidth={STROKE} />
          <circle cx="47.2" cy="18.3" r="2.1" fill="#FFCBD1" />
          <path d="M50 13 C51 9 56 8 58 10" stroke="#4F9162" strokeWidth="2.4" />
        </g>
      )}

      {mealId === 'meal-pancakes' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Bottom plate */}
          <ellipse cx="50" cy="78" rx="38" ry="8" fill="#FCFBF9" stroke={INK} strokeWidth={STROKE} />
          {/* Pancake 1 (bottom) */}
          <path
            d="M20 63 L20 71 C20 77 33 80 50 80 C67 80 80 77 80 71 L80 63 Z"
            fill="#E09B4B"
            stroke={INK}
            strokeWidth={STROKE}
          />
          <ellipse cx="50" cy="63" rx="30" ry="8.5" fill="#F2BE6B" stroke={INK} strokeWidth={STROKE} />
          {/* Pancake 2 (middle) */}
          <path
            d="M21 51 L21 59 C21 65 34 68 50 68 C66 68 79 65 79 59 L79 51 Z"
            fill="#E09B4B"
            stroke={INK}
            strokeWidth={STROKE}
          />
          <ellipse cx="50" cy="51" rx="29" ry="8.5" fill="#F5C778" stroke={INK} strokeWidth={STROKE} />
          {/* Pancake 3 (top) */}
          <path
            d="M22 39 L22 47 C22 53 35 56 50 56 C65 56 78 53 78 47 L78 39 Z"
            fill="#E09B4B"
            stroke={INK}
            strokeWidth={STROKE}
          />
          <ellipse cx="50" cy="39" rx="28" ry="8.5" fill="#F8D28C" stroke={INK} strokeWidth={STROKE} />
          {/* Golden honey glaze drip */}
          <path
            d="M34 39 C38 34 62 34 66 39 C68 44 64 51 61 51 C58 51 58 44 53 44 C48 44 48 53 44 53 C40 53 40 44 36 44 C33 44 32 41 34 39 Z"
            fill="#E8A225"
            stroke={INK}
            strokeWidth="1.9"
          />
          {/* Melting butter pat */}
          <rect
            x="43"
            y="29"
            width="14"
            height="10"
            rx="3"
            transform="rotate(-7 50 34)"
            fill="#FFF2A6"
            stroke={INK}
            strokeWidth="2.1"
          />
        </g>
      )}

      {mealId === 'meal-salmon' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Soft shadow */}
          <ellipse cx="50" cy="78" rx="34" ry="6.5" fill="#E3DDF0" />
          {/* Dark slate-blue outer salmon skin rim */}
          <path
            d="M17 50 C17 31 32 22 50 22 C68 22 83 31 83 50 C83 68 69 78 50 78 C31 78 17 68 17 50 Z"
            fill="#5C768D"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Plump coral-salmon fillet face */}
          <path
            d="M22 49 C22 34 35 27 50 27 C65 27 78 34 78 49 C78 63 66 71 50 71 C34 71 22 63 22 49 Z"
            fill="#FA8C67"
            stroke={INK}
            strokeWidth="2.2"
          />
          {/* Creamy salmon marbling curves */}
          <path
            d="M27 42 C36 39 45 36 53 31 M29 53 C41 49 54 44 68 36 M34 63 C46 59 59 53 73 45 M48 68 C58 65 67 60 74 54"
            stroke="#FFE3D6"
            strokeWidth="3.2"
          />
          {/* Center steak bone notch */}
          <ellipse cx="50" cy="52" rx="7.5" ry="6.2" fill="#FFFDF8" stroke={INK} strokeWidth="2.1" />
          <circle cx="50" cy="52" r="2.6" fill="#E9DFD4" />
          {/* Fresh herb garnish leaf */}
          <path
            d="M64 26 C67 16 79 16 80 25 C73 29 67 29 64 26 Z"
            fill="#7CC58B"
            stroke={INK}
            strokeWidth="2"
          />
          <path d="M66 25 C70 22 74 21 77 22" stroke="#4D8E5A" strokeWidth="1.6" />
        </g>
      )}

      {mealId === 'meal-broth' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Gentle warm steam curls */}
          <path d="M36 27 C33 21 39 17 36 12" stroke="#B9ACD9" strokeWidth="2.4" />
          <path d="M50 24 C47 18 53 14 50 9" stroke="#B9ACD9" strokeWidth="2.4" />
          <path d="M64 27 C61 21 67 17 64 12" stroke="#B9ACD9" strokeWidth="2.4" />
          {/* Soft shadow */}
          <ellipse cx="50" cy="82" rx="33" ry="6" fill="#E3DDF0" />
          {/* Warm terracotta-cream ceramic bowl */}
          <path
            d="M15 44 C17 70 30 81 50 81 C70 81 83 70 85 44 Z"
            fill="#E79C6D"
            stroke={INK}
            strokeWidth={STROKE}
          />
          <path d="M20 60 C34 66 66 66 80 60" stroke="#F6C5A2" strokeWidth="4" />
          {/* Bowl rim */}
          <ellipse
            cx="50"
            cy="44"
            rx="35"
            ry="13"
            fill="#FFF7EB"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Golden broth liquid */}
          <ellipse
            cx="50"
            cy="44.5"
            rx="29"
            ry="9.4"
            fill="#F6C95E"
            stroke="#D69E2E"
            strokeWidth="1.6"
          />
          {/* Floating carrot medallion */}
          <circle cx="38" cy="45" r="5.6" fill="#F27D3D" stroke={INK} strokeWidth="1.8" />
          <circle cx="38" cy="45" r="2" fill="#FBB380" />
          {/* Floating tender noodle wave */}
          <path d="M47 47 C52 43 57 49 62 45" stroke="#FFF1C2" strokeWidth="2.6" />
          {/* Little herb dots */}
          <circle cx="56" cy="41" r="2.2" fill="#63B375" stroke={INK} strokeWidth="1.3" />
          <circle cx="66" cy="46" r="2" fill="#63B375" stroke={INK} strokeWidth="1.3" />
          <circle cx="48" cy="41" r="1.6" fill="#63B375" />
        </g>
      )}

      {mealId === 'meal-yogurt' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Soft shadow */}
          <ellipse cx="50" cy="82" rx="31" ry="6" fill="#E3DDF0" />
          {/* Cute pastel spoon peeking out */}
          <path
            d="M66 43 L77 16 C78.5 13 83.5 15 82 18.5 L71 45 Z"
            fill="#D8E0EB"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Yogurt bowl base */}
          <path
            d="M19 46 C20 71 31 81 50 81 C69 81 80 71 81 46 Z"
            fill="#F4A8C4"
            stroke={INK}
            strokeWidth={STROKE}
          />
          <path d="M24 62 C36 67 64 67 76 62" stroke="#FCD3E2" strokeWidth="4" />
          {/* Bowl rim */}
          <ellipse
            cx="50"
            cy="46"
            rx="31"
            ry="11.5"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Creamy yogurt swirl peak */}
          <path
            d="M27 46 C28 36 41 32 50 32 C61 32 72 36 73 46 C64 52 36 52 27 46 Z"
            fill="#FFFDFB"
            stroke="#DFD6E8"
            strokeWidth="1.8"
          />
          {/* Plump raspberry on top */}
          <circle cx="47" cy="34" r="5" fill="#E04F76" stroke={INK} strokeWidth="2" />
          <circle cx="54" cy="35" r="4.6" fill="#EC688B" stroke={INK} strokeWidth="2" />
          <circle cx="50.5" cy="29" r="4.6" fill="#E04F76" stroke={INK} strokeWidth="2" />
          <circle cx="49" cy="27.5" r="1.4" fill="#FFC9D8" />
          {/* Tiny mint leaf */}
          <path d="M40 31 C36 25 42 20 46 25 Z" fill="#76C488" stroke={INK} strokeWidth="1.7" />
        </g>
      )}

      {mealId === 'meal-crab' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Fresh lettuce leaf cushion */}
          <path
            d="M15 62 C18 48 34 45 50 48 C66 45 82 48 85 62 C82 77 66 83 50 80 C34 83 18 77 15 62 Z"
            fill="#9BD89E"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Lower crab stick / claw stem */}
          <path
            d="M54 58 L71 72 C75 75 72 82 65 79 L47 64 Z"
            fill="#FFF6EF"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Cute chunky coral-red crab claw */}
          <path
            d="M28 57 C19 42 28 21 50 20 C59 20 68 23 73 29 C65 30 57 34 53 40 C58 37 67 37 76 41 C77 56 64 68 48 68 C39 68 32 64 28 57 Z"
            fill="#F46B5C"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Soft cream inner claw bevel */}
          <path
            d="M35 55 C32 45 36 33 49 28"
            stroke="#FFD4CB"
            strokeWidth="4.2"
          />
          <path d="M39 50 C37 43 40 36 47 32" stroke="#FFFFFF" strokeWidth="2.1" opacity="0.85" />
          {/* Little shell ridge lines */}
          <path d="M47 61 C54 61 60 58 64 53" stroke="#C9483B" strokeWidth="2.1" />
          {/* Friendly little sparkles */}
          <circle cx="24" cy="27" r="2.6" fill="#FFE89C" stroke={INK} strokeWidth="1.4" />
          <circle cx="80" cy="26" r="2.2" fill="#FFE89C" stroke={INK} strokeWidth="1.3" />
        </g>
      )}

      {mealId === 'meal-croissant' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Soft shadow */}
          <ellipse cx="50" cy="77" rx="35" ry="6.5" fill="#E3DDF0" />
          {/* Left golden tip */}
          <path
            d="M12 63 C14 48 24 38 35 37 L37 66 C26 70 15 70 12 63 Z"
            fill="#E39A46"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Right golden tip */}
          <path
            d="M88 63 C86 48 76 38 65 37 L63 66 C74 70 85 70 88 63 Z"
            fill="#E39A46"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Left flaky roll */}
          <path
            d="M25 56 C24 34 36 25 46 28 L44 63 C35 64 26 63 25 56 Z"
            fill="#EEAB56"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Right flaky roll */}
          <path
            d="M75 56 C76 34 64 25 54 28 L56 63 C65 64 74 63 75 56 Z"
            fill="#EEAB56"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Center plump flaky crown */}
          <path
            d="M36 48 C35 23 65 23 64 48 C63 59 57 65 50 65 C43 65 37 59 36 48 Z"
            fill="#F6BF6C"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Warm buttery highlights */}
          <path d="M43 32 C47 29 53 29 57 32" stroke="#FFF0C8" strokeWidth="3.2" />
          <path d="M31 39 C33 35 35 33 38 32" stroke="#FFF0C8" strokeWidth="2.4" />
          <path d="M62 32 C65 33 67 35 69 39" stroke="#FFF0C8" strokeWidth="2.4" />
        </g>
      )}

      {mealId === 'meal-waffle' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Soft plate shadow */}
          <ellipse cx="50" cy="81" rx="34" ry="6.2" fill="#E3DDF0" />
          {/* Thick golden waffle body */}
          <rect
            x="16"
            y="30"
            width="68"
            height="48"
            rx="14"
            fill="#D9903A"
            stroke={INK}
            strokeWidth={STROKE}
          />
          <rect
            x="16"
            y="24"
            width="68"
            height="46"
            rx="14"
            fill="#F6BE65"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Classic chunky waffle pockets (3 x 2 grid) */}
          <rect x="25" y="32" width="13" height="12" rx="3" fill="#D78E38" stroke={INK} strokeWidth="1.8" />
          <rect x="43.5" y="32" width="13" height="12" rx="3" fill="#D78E38" stroke={INK} strokeWidth="1.8" />
          <rect x="62" y="32" width="13" height="12" rx="3" fill="#D78E38" stroke={INK} strokeWidth="1.8" />
          <rect x="25" y="49" width="13" height="12" rx="3" fill="#D78E38" stroke={INK} strokeWidth="1.8" />
          <rect x="43.5" y="49" width="13" height="12" rx="3" fill="#D78E38" stroke={INK} strokeWidth="1.8" />
          <rect x="62" y="49" width="13" height="12" rx="3" fill="#D78E38" stroke={INK} strokeWidth="1.8" />
          {/* Whipped cream puff */}
          <path
            d="M34 32 C34 22 44 20 50 20 C56 20 66 22 66 32 C66 38 34 38 34 32 Z"
            fill="#FFFDFB"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Sweet strawberry on top */}
          <path
            d="M50 11 C57 11 60 19 54 25 C52 27 48 27 46 25 C40 19 43 11 50 11 Z"
            fill="#EA5A6E"
            stroke={INK}
            strokeWidth="2.1"
          />
          <circle cx="47.5" cy="17.5" r="1.1" fill="#FFE3A3" />
          <circle cx="52.5" cy="19.5" r="1.1" fill="#FFE3A3" />
          <path d="M45 11 C48 14 52 14 55 11" stroke="#5EA96E" strokeWidth="2.4" />
        </g>
      )}

      {mealId === 'meal-dumpling' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Soft shadow */}
          <ellipse cx="50" cy="79" rx="36" ry="7" fill="#E3DDF0" />
          {/* Green bamboo leaf mat */}
          <path
            d="M14 68 C19 53 40 50 50 53 C60 50 81 53 86 68 C78 78 22 78 14 68 Z"
            fill="#88CE92"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Back dumpling */}
          <path
            d="M38 56 C38 36 49 26 62 26 C75 26 85 37 85 55 C85 63 75 66 62 66 C48 66 38 63 38 56 Z"
            fill="#FFF7EB"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Pleats on back dumpling */}
          <path d="M51 30 L56 42 M62 27 L62 41 M73 30 L68 42" stroke="#D9CEBF" strokeWidth="2.1" />
          {/* Front plump dumpling */}
          <path
            d="M16 60 C16 41 27 32 40 32 C53 32 64 42 64 60 C64 68 54 72 40 72 C26 72 16 68 16 60 Z"
            fill="#FFFDF9"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Soft bottom shading */}
          <path d="M23 64 C32 68 48 68 57 64" stroke="#EFE6DA" strokeWidth="3.2" />
          {/* Pleats on front dumpling */}
          <path d="M29 36 L34 48 M40 33 L40 47 M51 36 L46 48" stroke="#D4C7B7" strokeWidth="2.2" />
          {/* Cute rosy cheeks on front dumpling */}
          <ellipse cx="30" cy="59" rx="3.4" ry="2.1" fill="#F8C0CD" opacity="0.85" />
          <ellipse cx="50" cy="59" rx="3.4" ry="2.1" fill="#F8C0CD" opacity="0.85" />
          {/* Happy tiny eyes */}
          <circle cx="34.5" cy="55.5" r="2.2" fill={INK} />
          <circle cx="45.5" cy="55.5" r="2.2" fill={INK} />
          <path d="M37.5 59.5 C39 61.3 41 61.3 42.5 59.5" stroke={INK} strokeWidth="1.8" />
        </g>
      )}

      {mealId === 'meal-smoothie' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Cute striped straw */}
          <path
            d="M55 42 L67 13 C68 10 73 12 72 15 L60 44 Z"
            fill="#FFFDFB"
            stroke={INK}
            strokeWidth={STROKE}
          />
          <path d="M63 23 L68 25 M59 32 L64 34" stroke="#E86D8F" strokeWidth="2.6" />
          {/* Soft shadow */}
          <ellipse cx="50" cy="84" rx="26" ry="5.5" fill="#E3DDF0" />
          {/* Glass body */}
          <path
            d="M27 39 L33 78 C34 83 66 83 67 78 L73 39 Z"
            fill="#F9A8C6"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Layered peach-berry gradient stripe */}
          <path
            d="M30 58 C40 62 60 62 70 58 L67 78 C66 82 34 82 33 78 Z"
            fill="#FCC29E"
            stroke="none"
          />
          {/* Re-stroke glass outline crisply */}
          <path
            d="M27 39 L33 78 C34 83 66 83 67 78 L73 39 Z"
            fill="none"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Cute vertical glass sheen */}
          <path d="M34 45 L38 73" stroke="#FFFFFF" strokeWidth="3.2" opacity="0.7" />
          {/* Fluffy domed cream lid / foam */}
          <path
            d="M24 41 C24 27 36 22 50 22 C64 22 76 27 76 41 Z"
            fill="#FFFDFB"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Cute rim */}
          <rect
            x="22"
            y="37"
            width="56"
            height="7"
            rx="3.5"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={STROKE}
          />
          {/* Berry garnish resting on rim */}
          <circle cx="34" cy="30" r="6.2" fill="#E45778" stroke={INK} strokeWidth="2.1" />
          <circle cx="32" cy="28" r="1.7" fill="#FFCCD8" />
          <path d="M31 24 C34 22 36 22 38 24" stroke="#5DA96E" strokeWidth="2.2" />
        </g>
      )}
    </svg>
  );
}
