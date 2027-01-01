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
const RECENT_LIMIT = 4;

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

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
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
 * Draws a pair of distinct meals from the persistent global `meals` deck in localStorage.
 * Exhausts all 12 meals across 6 pairs before reshuffling, avoiding the last 4 drawn IDs at the boundary.
 */
export function drawMealPair(): [MealId, MealId] {
  const current = loadPersistentMealsDeck();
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
    </svg>
  );
}
