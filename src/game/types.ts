export type AccentColorId =
  | 'blekit'
  | 'kobalt'
  | 'granat'
  | 'orchidea'
  | 'malina'
  | 'roz'
  | 'wisnia'
  | 'kakao';

export type CatStyleId =
  | 'scarf'
  | 'bandana'
  | 'sleepy'
  | 'gules'
  | 'leaf'
  | 'bell'
  | 'explorer'
  | 'star';

export type ComboType = 'pair' | 'triple' | 'quad' | 'none';

export type GameModeId = 'express' | 'quick' | 'classic' | 'long';

export type AppScreen =
  | 'HOME'
  | 'WIZARD'
  | 'FEEDING'
  | 'PLAYING'
  | 'MATCH_WINNER'
  | 'SUMMARY';

export type MealSoundType = 'slurp' | 'crunch';

export type MealId =
  | 'meal-fish'
  | 'meal-sushi'
  | 'meal-shrimp'
  | 'meal-milk'
  | 'meal-kibble'
  | 'meal-chicken'
  | 'meal-tuna'
  | 'meal-cheese'
  | 'meal-egg'
  | 'meal-onigiri'
  | 'meal-cupcake'
  | 'meal-pancakes'
  | 'meal-salmon'
  | 'meal-broth'
  | 'meal-yogurt'
  | 'meal-crab'
  | 'meal-croissant'
  | 'meal-waffle'
  | 'meal-dumpling'
  | 'meal-smoothie';

export type MatchThemeId =
  | 'forest'
  | 'magic'
  | 'space'
  | 'robots'
  | 'pirates'
  | 'ocean'
  | 'winter'
  | 'sweets'
  | 'dragons'
  | 'meadow'
  | 'music'
  | 'circus';

export type AudioMood = 'menu' | 'game' | 'summary';

export const TARGET_SCORE = 10;

export type TargetWins = 1 | 2 | 3 | 4;

export const TARGET_WINS_OPTIONS: readonly TargetWins[] = [1, 2, 3, 4];

export const DEFAULT_TARGET_WINS: TargetWins = 2;

export type GadgetSlot = 'backdrop' | 'frame' | 'wings' | 'companion' | 'emblem';

export type GadgetId =
  // backdrop (4)
  | 'bg-rainbow'
  | 'bg-sunbeams'
  | 'bg-clouds'
  | 'bg-starry-night'
  // frame (4)
  | 'frame-laurel'
  | 'frame-bunting'
  | 'frame-flowers'
  | 'frame-sparkles'
  // wings (4)
  | 'wings-angel'
  | 'wings-butterfly'
  | 'wings-ribbons'
  | 'wings-leaves'
  // companion (4)
  | 'comp-butterfly'
  | 'comp-hearts'
  | 'comp-notes'
  | 'comp-balloon'
  // emblem (4)
  | 'emblem-clover'
  | 'emblem-yarn'
  | 'emblem-rosette'
  | 'emblem-fish';

export interface EquippedGadgets {
  backdrop?: GadgetId;
  frame?: GadgetId;
  wings?: GadgetId;
  /** Up to 4 simultaneous corner buddies (10:30, 1:30 mirrored, 7:30, 4:30 mirrored; notes never flipped). */
  companions?: GadgetId[];
  /** Up to 4 simultaneous bottom-arc talismans. */
  emblems?: GadgetId[];
}

export interface AccentPalette {
  id: AccentColorId;
  label: string;
  shortLabel: string;
  soft: string;
  softStrong: string;
  border: string;
  edge: string;
  accent: string;
  accentHover: string;
  text: string;
  buttonText: string;
  swatch: string;
  swatchText: string;
}

export const ACCENT_PALETTES: Record<AccentColorId, AccentPalette> = {
  blekit: {
    id: 'blekit',
    label: 'Morski',
    shortLabel: 'Morski',
    soft: '#E4F4F8',
    softStrong: '#C5E7F0',
    border: '#0A627A',
    edge: '#074759',
    accent: '#0A627A',
    accentHover: '#085469',
    text: '#0A627A',
    buttonText: '#FFFFFF',
    swatch: '#0D7794',
    swatchText: '#FFFFFF',
  },
  wisnia: {
    id: 'wisnia',
    label: 'Błękit',
    shortLabel: 'Błękit',
    soft: '#E0F2FE',
    softStrong: '#BFE5FD',
    border: '#0284C7',
    edge: '#0369A1',
    accent: '#0284C7',
    accentHover: '#0373AE',
    text: '#0369A1',
    buttonText: '#FFFFFF',
    swatch: '#38BDF8',
    swatchText: '#1E293B',
  },
  kobalt: {
    id: 'kobalt',
    label: 'Szafir',
    shortLabel: 'Szafir',
    soft: '#E8EEFC',
    softStrong: '#CDD9F8',
    border: '#1D4ED8',
    edge: '#173DA8',
    accent: '#1D4ED8',
    accentHover: '#1943BC',
    text: '#1D4ED8',
    buttonText: '#FFFFFF',
    swatch: '#1D4ED8',
    swatchText: '#FFFFFF',
  },
  orchidea: {
    id: 'orchidea',
    label: 'Orchidea',
    shortLabel: 'Orchidea',
    soft: '#FAE8FF',
    softStrong: '#F1CCFB',
    border: '#931D9E',
    edge: '#6F1578',
    accent: '#931D9E',
    accentHover: '#7E1988',
    text: '#931D9E',
    buttonText: '#FFFFFF',
    swatch: '#C026D3',
    swatchText: '#FFFFFF',
  },
  malina: {
    id: 'malina',
    label: 'Malina',
    shortLabel: 'Malina',
    soft: '#FCE4EE',
    softStrong: '#F7C6DA',
    border: '#9A0E47',
    edge: '#730A35',
    accent: '#9A0E47',
    accentHover: '#840C3D',
    text: '#9A0E47',
    buttonText: '#FFFFFF',
    swatch: '#BE1259',
    swatchText: '#FFFFFF',
  },
  roz: {
    id: 'roz',
    label: 'Róż',
    shortLabel: 'Róż',
    soft: '#FDF1F5',
    softStrong: '#F9DCE6',
    border: '#BA4E79',
    edge: '#8F3559',
    accent: '#BA4E79',
    accentHover: '#A7426B',
    text: '#B44170',
    buttonText: '#FFFFFF',
    swatch: '#F48FB1',
    swatchText: '#1E293B',
  },
  kakao: {
    id: 'kakao',
    label: 'Kakao',
    shortLabel: 'Kakao',
    soft: '#F5ECE6',
    softStrong: '#E7D5C9',
    border: '#5C351B',
    edge: '#422512',
    accent: '#5C351B',
    accentHover: '#4E2D16',
    text: '#5C351B',
    buttonText: '#FFFFFF',
    swatch: '#7A4B2A',
    swatchText: '#FFFFFF',
  },
  granat: {
    id: 'granat',
    label: 'Grafit',
    shortLabel: 'Grafit',
    soft: '#ECEFF3',
    softStrong: '#D7DEE7',
    border: '#334155',
    edge: '#1E293B',
    accent: '#334155',
    accentHover: '#283546',
    text: '#334155',
    buttonText: '#FFFFFF',
    swatch: '#475569',
    swatchText: '#FFFFFF',
  },
};

export const ACCENT_ORDER: AccentColorId[] = [
  'blekit',
  'wisnia',
  'kobalt',
  'orchidea',
  'malina',
  'roz',
  'kakao',
  'granat',
];

export interface CatStyleMeta {
  id: CatStyleId;
  label: string;
}

export const CAT_STYLES: CatStyleMeta[] = [
  { id: 'gules', label: 'Gules' },
  { id: 'scarf', label: 'Szalik' },
  { id: 'bandana', label: 'Bandama' },
  { id: 'sleepy', label: 'Szary' },
  { id: 'leaf', label: 'Listek' },
  { id: 'bell', label: 'Łatek' },
  { id: 'explorer', label: 'Odkrywca' },
  { id: 'star', label: 'Gwiazdka' },
];

export interface GameModeMeta {
  id: GameModeId;
  label: string;
  targetWins: TargetWins;
  estLabel: string;
}

export const GAME_MODES: GameModeMeta[] = [
  { id: 'express', label: 'Szybki', targetWins: 1, estLabel: '~4 min' },
  { id: 'quick', label: 'Krótki', targetWins: 2, estLabel: '~10–12 min' },
  { id: 'classic', label: 'Klasyczny', targetWins: 3, estLabel: '~16–20 min' },
  { id: 'long', label: 'Długi', targetWins: 4, estLabel: '~24–30 min' },
];

export const COMBO_META: Record<
  Exclude<ComboType, 'none'>,
  { label: string; sublabel: string; points: number; diceCount: number; sampleDie: number }
> = {
  pair: { label: 'Para', sublabel: '2 takie same', points: 2, diceCount: 2, sampleDie: 3 },
  triple: { label: 'Trójka', sublabel: '3 takie same', points: 3, diceCount: 3, sampleDie: 5 },
  quad: { label: 'Czwórka', sublabel: '4 takie same', points: 4, diceCount: 4, sampleDie: 6 },
};

export const JACKPOT_BONUS = 2;
export const MAX_NAME_LENGTH = 10;

export interface PlayerStats {
  pairs: number;
  triples: number;
  quads: number;
  twoPairs: number;
  misses: number;
  bonusPoints: number;
  challengesCompleted: number;
}

export interface Player {
  id: string;
  name: string;
  color: AccentColorId;
  cat: CatStyleId;
  score: number;
  turnsPlayed: number;
  stats: PlayerStats;
}

export interface PlayerProfile {
  id: string;
  name: string;
  color: AccentColorId;
  cat: CatStyleId;
}

export interface SavedSquad {
  id: string;
  name: string;
  players: PlayerProfile[];
  updatedAt: number;
}

export interface ChallengeCard {
  id: string;
  text: string;
}

export type SurpriseTier = 'small' | 'medium' | 'large' | 'consolation';

export type SurpriseEffect =
  | { kind: 'flat'; points: number }
  | { kind: 'all'; pointsEach: number }
  | { kind: 'double' };

export interface SurpriseStory {
  id: string;
  title: string;
  text: string;
  tier: SurpriseTier;
  effect: SurpriseEffect;
  badgeText: string;
}

export interface EventBagState {
  challengeBag: string[];
  challengeLastPlayerId: string | null;
  challengeGlobalCooldown: boolean;
  turnsSinceChallenge: number;
  turnsSinceLastBonus: number;
  turnsSinceLastTask: number;
  eligibleTurnsSinceLastTask: number;
  turnsSinceLastBonusByPlayer?: Record<string, number>;
  turnsSinceLastTaskByPlayer?: Record<string, number>;
  eligibleTurnsSinceLastTaskByPlayer?: Record<string, number>;
  hadTaskThisTurn: boolean;
  bonusCountByPlayer: Record<string, number>;
  largeBonusCountByPlayer?: Record<string, number>;
  taskCountByPlayer: Record<string, number>;
  smallStoryBag: string[];
  mediumStoryBag: string[];
  largeStoryBag: string[];
  consolationStoryBag: string[];
}

export type SpecialRoundEffectType =
  | 'all_plus_1'
  | 'all_plus_2'
  | 'all_plus_3'
  | 'lowest_plus_2'
  | 'non_leaders_plus_1'
  | 'all_minus_1'
  | 'all_minus_2';

export type SpecialRoundTone = 'positive' | 'negative';

export type SpecialRoundIconId =
  | 'sun'
  | 'yarn'
  | 'box'
  | 'music'
  | 'milk'
  | 'butterfly'
  | 'scratch'
  | 'paw'
  | 'paper'
  | 'blanket'
  | 'fish'
  | 'fridge'
  | 'party'
  | 'treat'
  | 'parade'
  | 'target'
  | 'tuna'
  | 'treasure'
  | 'star'
  | 'wind'
  | 'tail'
  | 'shortcut'
  | 'water'
  | 'bed'
  | 'bowl'
  | 'bath'
  | 'vacuum'
  | 'plant'
  | 'vet'
  | 'vase';

export interface SpecialRoundCard {
  id: string;
  title: string;
  story: string;
  effectType: SpecialRoundEffectType;
  tone: SpecialRoundTone;
  shortLabel: string;
  icon: SpecialRoundIconId;
}

export interface ActiveRoundEvent {
  round: number;
  card: SpecialRoundCard;
  /** Exact applied score change per player ID (e.g. 0 instead of -1 if already at 0) */
  appliedDeltas: Record<string, number>;
  resolvedLabel: string;
}

export interface MatchWinnerRewardEntry {
  playerId: string;
  choices: GadgetId[];
  claimedGadgetId: GadgetId | null;
}

export interface MatchWinnerPhaseState {
  matchNumber: number;
  winnerIds: string[];
  finalScoresByPlayer: Record<string, number>;
  rewards: MatchWinnerRewardEntry[];
  pendingRewardPlayerIds: string[];
  currentRewardIndex: number;
  matchWinsAwarded: boolean;
  isTournamentFinal: boolean;
}

export type GiftCardId = 'golden_roll' | 'double_turn' | 'cat_joker';

export interface PlayerGiftPlan {
  targetRound: 2 | 4 | 5;
  usedThisMatch: boolean;
}

export interface TurnSnapshot {
  playerId: string;
  playerIndex: number;
  round: number;
  combo: ComboType;
  fromTwoPairs: boolean;
  basePoints: number;
  jackpotPoints: number;
  goldenChallengePoints: number;
  surprisePointsForPlayer: number;
  surpriseAllPlayersPoints: number;
  previousPlayers: Player[];
  previousRound: number;
  previousPlayerIndex: number;
  previousEventState: EventBagState;
  previousLeaderIds: string[];
  previousTriggeredSpecialRounds?: number[];
  previousActiveRoundEvent?: ActiveRoundEvent | null;
  previousLastSpecialRoundWasNegative?: boolean;
  previousFinalRoundTriggered?: boolean;
  previousCompletedFinalPlayerIds?: string[];
  previousPendingFinalMissionPlayerId?: string | null;
  previousFinalMissionFailedOnceByPlayer?: Record<string, boolean>;
  previousGiftPlanByPlayer?: Record<string, PlayerGiftPlan>;
  previousPendingGiftCardId?: GiftCardId | null;
  previousPendingGiftPlayerId?: string | null;
  previousActiveGiftCardId?: GiftCardId | null;
  previousActiveGiftPlayerId?: string | null;
  previousDoubleTurnRemaining?: number;
  previousDoubleTurnStep?: 1 | 2 | null;
  previousSuppressEventsThisTurn?: boolean;
  previousLastTurnOpenedGift?: boolean;
}

export interface ActiveMatchState {
  modeId: GameModeId;
  targetScore: number;
  lastTargetScore: number;
  targetWins: TargetWins;
  tournamentCurrentMatch: number;
  tournamentWinsByPlayer: Record<string, number>;
  ownedGadgetsByPlayer: Record<string, GadgetId[]>;
  equippedGadgetsByPlayer: Record<string, EquippedGadgets>;
  finalRoundTriggered: boolean;
  completedFinalPlayerIds: string[];
  pendingFinalMissionPlayerId?: string | null;
  finalMissionFailedOnceByPlayer?: Record<string, boolean>;
  matchWinnerPhase?: MatchWinnerPhaseState | null;
  phase?: 'feeding' | 'playing';
  feedingPlayerIndex?: number;
  currentMealPairIds?: [MealId, MealId] | null;
  matchThemeId?: MatchThemeId;
  matchThemeIntroShown?: boolean;
  giftPlanByPlayer?: Record<string, PlayerGiftPlan>;
  pendingGiftCardId?: GiftCardId | null;
  pendingGiftPlayerId?: string | null;
  activeGiftCardId?: GiftCardId | null;
  activeGiftPlayerId?: string | null;
  doubleTurnRemaining?: number;
  doubleTurnStep?: 1 | 2 | null;
  suppressEventsThisTurn?: boolean;
  lastTurnOpenedGift?: boolean;
  players: Player[];
  currentPlayerIndex: number;
  startingPlayerIndex?: number;
  round: number;
  history: TurnSnapshot[];
  eventState: EventBagState;
  leaderIds: string[];
  triggeredSpecialRounds?: number[];
  activeRoundEvent?: ActiveRoundEvent | null;
  lastSpecialRoundWasNegative?: boolean;
  updatedAt: number;
}

export function createEmptyStats(): PlayerStats {
  return {
    pairs: 0,
    triples: 0,
    quads: 0,
    twoPairs: 0,
    misses: 0,
    bonusPoints: 0,
    challengesCompleted: 0,
  };
}

export const DEFAULT_NAMES = [
  'Mila',
  'Olek',
  'Zosia',
  'Leon',
  'Hania',
  'Maks',
  'Klara',
  'Janek',
];

export function createDefaultProfiles(count = 8): PlayerProfile[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `p-${idx + 1}`,
    name: (DEFAULT_NAMES[idx] ?? `Gracz ${idx + 1}`).slice(0, MAX_NAME_LENGTH),
    color: ACCENT_ORDER[idx % ACCENT_ORDER.length],
    cat: CAT_STYLES[idx % CAT_STYLES.length].id,
  }));
}

export function profilesToPlayers(profiles: PlayerProfile[]): Player[] {
  return profiles.map((p, idx) => ({
    id: p.id || `p-${idx + 1}`,
    name: (p.name.trim() || `Gracz ${idx + 1}`).slice(0, MAX_NAME_LENGTH),
    color: p.color,
    cat: p.cat,
    score: 0,
    turnsPlayed: 0,
    stats: createEmptyStats(),
  }));
}

export function estimateMinutes(rounds: number, playerCount: number): number {
  const seconds = rounds * playerCount * 15;
  return Math.max(1, Math.round(seconds / 60));
}

export function formatMatchesPl(matches: number): string {
  if (matches === 1) return '1 partia';
  const mod10 = matches % 10;
  const mod100 = matches % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${matches} partie`;
  }
  return `${matches} partii`;
}

export function formatCupsPl(cups: number): string {
  if (cups === 1) return '1 puchar';
  const mod10 = cups % 10;
  const mod100 = cups % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${cups} puchary`;
  }
  return `${cups} pucharów`;
}

export function formatTournamentTargetPl(targetWins: TargetWins): string {
  if (targetWins === 1) return 'Pojedyncza partia';
  return `Turniej do ${targetWins} pucharów`;
}

export function mapLegacyMatchesToTargetWins(raw: unknown): TargetWins {
  if (raw === 3) return 2;
  if (raw === 5) return 3;
  if (raw === 7 || raw === 9) return 4;
  return DEFAULT_TARGET_WINS;
}

export function normalizeLegacyTargetWins(raw: unknown): TargetWins {
  if (raw === 1 || raw === 2 || raw === 3 || raw === 4) return raw;
  return mapLegacyMatchesToTargetWins(raw);
}

export function formatRoundsPl(rounds: number): string {
  if (rounds === 1) return '1 runda';
  const mod10 = rounds % 10;
  const mod100 = rounds % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${rounds} rundy`;
  }
  return `${rounds} rund`;
}

export function formatPlayersPl(count: number): string {
  if (count === 1) return '1 osoba';
  if (count >= 2 && count <= 4) return `${count} osoby`;
  return `${count} osób`;
}

export function formatRollsPl(count: number): string {
  if (count === 1) return '1 rzut';
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} rzuty`;
  }
  return `${count} rzutów`;
}
