export type AccentColorId =
  | 'teal'
  | 'sky'
  | 'amber'
  | 'sage'
  | 'apricot'
  | 'lavender'
  | 'indigo'
  | 'coral';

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
  swatch: string;
}

export const ACCENT_PALETTES: Record<AccentColorId, AccentPalette> = {
  teal: {
    id: 'teal',
    label: 'Turkusowy',
    shortLabel: 'Turkus',
    soft: '#ECF6F4',
    softStrong: '#D5ECE8',
    border: '#7EBDB5',
    edge: '#569890',
    accent: '#2A8C82',
    accentHover: '#22736B',
    text: '#144F49',
    swatch: '#3CA69B',
  },
  sky: {
    id: 'sky',
    label: 'Błękitny',
    shortLabel: 'Błękit',
    soft: '#EEF6FC',
    softStrong: '#D7EBF9',
    border: '#84B9E6',
    edge: '#5792C4',
    accent: '#2E7EC2',
    accentHover: '#2567A0',
    text: '#184A78',
    swatch: '#5DA6E2',
  },
  amber: {
    id: 'amber',
    label: 'Bursztynowy',
    shortLabel: 'Bursztyn',
    soft: '#FFF9E8',
    softStrong: '#FDEEC4',
    border: '#E6BD5A',
    edge: '#BF932A',
    accent: '#BD7E10',
    accentHover: '#9E680C',
    text: '#6E4500',
    swatch: '#E8A828',
  },
  sage: {
    id: 'sage',
    label: 'Szałwiowy',
    shortLabel: 'Szałwia',
    soft: '#F0F6EF',
    softStrong: '#DCE9DA',
    border: '#9ABF96',
    edge: '#6F976B',
    accent: '#4F7E4C',
    accentHover: '#3F673D',
    text: '#2B4A29',
    swatch: '#7CA879',
  },
  apricot: {
    id: 'apricot',
    label: 'Morelowy',
    shortLabel: 'Morela',
    soft: '#FFF4EC',
    softStrong: '#FCE2D0',
    border: '#E8AD84',
    edge: '#C48154',
    accent: '#C9662C',
    accentHover: '#AA5422',
    text: '#7A3710',
    swatch: '#EC955D',
  },
  lavender: {
    id: 'lavender',
    label: 'Lawendowy',
    shortLabel: 'Lawenda',
    soft: '#F3F0FA',
    softStrong: '#E3DCF4',
    border: '#B5A8DF',
    edge: '#8C7BC0',
    accent: '#6B5AA6',
    accentHover: '#584890',
    text: '#453870',
    swatch: '#8B7AC2',
  },
  indigo: {
    id: 'indigo',
    label: 'Granatowy',
    shortLabel: 'Granat',
    soft: '#EFF2F9',
    softStrong: '#DBE2F1',
    border: '#93A6D1',
    edge: '#697EB0',
    accent: '#3F568F',
    accentHover: '#334675',
    text: '#223056',
    swatch: '#647CB5',
  },
  coral: {
    id: 'coral',
    label: 'Koralowy',
    shortLabel: 'Koral',
    soft: '#FCF1F2',
    softStrong: '#F6DCE0',
    border: '#DF9EA7',
    edge: '#B9717B',
    accent: '#BD5360',
    accentHover: '#9E424E',
    text: '#762832',
    swatch: '#DC808C',
  },
};

export const ACCENT_ORDER: AccentColorId[] = [
  'lavender',
  'teal',
  'sky',
  'amber',
  'sage',
  'apricot',
  'indigo',
  'coral',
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
  smallStoryBag: string[];
  mediumStoryBag: string[];
  largeStoryBag: string[];
  consolationStoryBag: string[];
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

export function sanitizeSpokenName(raw: string): { name: string; truncated: boolean } {
  const cleaned = raw
    .trim()
    .replace(/[.,!?;:"'„”«»()[\]{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return { name: '', truncated: false };
  const firstWord = cleaned.split(' ')[0] ?? cleaned;
  const truncated = firstWord.length > MAX_NAME_LENGTH;
  const clipped = firstWord.slice(0, MAX_NAME_LENGTH);
  return {
    name: clipped.charAt(0).toUpperCase() + clipped.slice(1).toLowerCase(),
    truncated,
  };
}
