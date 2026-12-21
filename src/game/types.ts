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

export type AppScreen = 'HOME' | 'WIZARD' | 'PLAYING' | 'SUMMARY';

export type AudioMood = 'menu' | 'game' | 'summary';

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
}

export const ACCENT_PALETTES: Record<AccentColorId, AccentPalette> = {
  blekit: {
    id: 'blekit',
    label: 'Błękitny',
    shortLabel: 'Błękit',
    soft: '#EBF5FC',
    softStrong: '#D3E9F8',
    border: '#1677B5',
    edge: '#0F5988',
    accent: '#1677B5',
    accentHover: '#126398',
    text: '#0F5480',
    buttonText: '#FFFFFF',
    swatch: '#1677B5',
  },
  kobalt: {
    id: 'kobalt',
    label: 'Kobaltowy',
    shortLabel: 'Kobalt',
    soft: '#EDF2FC',
    softStrong: '#D5E1F9',
    border: '#2B56BF',
    edge: '#1E3F91',
    accent: '#2B56BF',
    accentHover: '#2347A3',
    text: '#1B3A87',
    buttonText: '#FFFFFF',
    swatch: '#2B56BF',
  },
  granat: {
    id: 'granat',
    label: 'Granatowy',
    shortLabel: 'Granat',
    soft: '#ECEFF5',
    softStrong: '#D6DCEB',
    border: '#243866',
    edge: '#172647',
    accent: '#243866',
    accentHover: '#1D2E54',
    text: '#182647',
    buttonText: '#FFFFFF',
    swatch: '#243866',
  },
  orchidea: {
    id: 'orchidea',
    label: 'Orchidea',
    shortLabel: 'Orchidea',
    soft: '#F8EFF8',
    softStrong: '#EED7EE',
    border: '#9E359B',
    edge: '#752573',
    accent: '#9E359B',
    accentHover: '#872B85',
    text: '#691E67',
    buttonText: '#FFFFFF',
    swatch: '#9E359B',
  },
  malina: {
    id: 'malina',
    label: 'Malinowy',
    shortLabel: 'Malina',
    soft: '#FDEEF4',
    softStrong: '#F9D5E4',
    border: '#B81D5E',
    edge: '#8A1445',
    accent: '#B81D5E',
    accentHover: '#9E1750',
    text: '#801241',
    buttonText: '#FFFFFF',
    swatch: '#B81D5E',
  },
  roz: {
    id: 'roz',
    label: 'Różowy',
    shortLabel: 'Róż',
    soft: '#FFF4F8',
    softStrong: '#FCE0EC',
    border: '#DF78A4',
    edge: '#B85480',
    accent: '#DF78A4',
    accentHover: '#D46292',
    text: '#82264E',
    buttonText: '#4A122B',
    swatch: '#DF78A4',
  },
  wisnia: {
    id: 'wisnia',
    label: 'Wiśniowy',
    shortLabel: 'Wiśnia',
    soft: '#FCEEEF',
    softStrong: '#F7D7DA',
    border: '#B82532',
    edge: '#8A1923',
    accent: '#B82532',
    accentHover: '#9E1E2A',
    text: '#7E151F',
    buttonText: '#FFFFFF',
    swatch: '#B82532',
  },
  kakao: {
    id: 'kakao',
    label: 'Kakaowy',
    shortLabel: 'Kakao',
    soft: '#F6F0ED',
    softStrong: '#E8DDD7',
    border: '#75493A',
    edge: '#543227',
    accent: '#75493A',
    accentHover: '#633C2F',
    text: '#4F2E23',
    buttonText: '#FFFFFF',
    swatch: '#75493A',
  },
};

export const ACCENT_ORDER: AccentColorId[] = [
  'blekit',
  'kobalt',
  'granat',
  'orchidea',
  'malina',
  'roz',
  'wisnia',
  'kakao',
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
  rounds: number;
}

export const GAME_MODES: GameModeMeta[] = [
  { id: 'express', label: 'Ekspres', rounds: 6 },
  { id: 'quick', label: 'Szybka', rounds: 12 },
  { id: 'classic', label: 'Klasyczna', rounds: 24 },
  { id: 'long', label: 'Długa', rounds: 36 },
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
  hadTaskThisTurn: boolean;
  bonusCountByPlayer: Record<string, number>;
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
}

export interface ActiveMatchState {
  modeId: GameModeId;
  totalRounds: number;
  players: Player[];
  currentPlayerIndex: number;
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
