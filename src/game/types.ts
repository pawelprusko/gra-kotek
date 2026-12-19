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
    border: '#8FC7C0',
    accent: '#2A8C82',
    accentHover: '#22736B',
    text: '#1B615A',
    swatch: '#3CA69B',
  },
  sky: {
    id: 'sky',
    label: 'Błękitny',
    shortLabel: 'Błękit',
    soft: '#EEF6FC',
    softStrong: '#D7EBF9',
    border: '#93C4EC',
    accent: '#2E7EC2',
    accentHover: '#2567A0',
    text: '#1E588C',
    swatch: '#5DA6E2',
  },
  amber: {
    id: 'amber',
    label: 'Bursztynowy',
    shortLabel: 'Bursztyn',
    soft: '#FFF8E6',
    softStrong: '#FDECC2',
    border: '#EFC968',
    accent: '#C98A18',
    accentHover: '#AB7412',
    text: '#805506',
    swatch: '#E8A828',
  },
  sage: {
    id: 'sage',
    label: 'Szałwiowy',
    shortLabel: 'Szałwia',
    soft: '#F1F6F0',
    softStrong: '#DDE9DC',
    border: '#A9C7A6',
    accent: '#548451',
    accentHover: '#446D41',
    text: '#365A34',
    swatch: '#7CA879',
  },
  apricot: {
    id: 'apricot',
    label: 'Morelowy',
    shortLabel: 'Morela',
    soft: '#FFF4EC',
    softStrong: '#FCE2D0',
    border: '#F2B892',
    accent: '#D47135',
    accentHover: '#B85F29',
    text: '#8F461A',
    swatch: '#EC955D',
  },
  lavender: {
    id: 'lavender',
    label: 'Lawendowy',
    shortLabel: 'Lawenda',
    soft: '#F3F1FC',
    softStrong: '#E3DEF7',
    border: '#BEB3EA',
    accent: '#6F5AC0',
    accentHover: '#5B48A6',
    text: '#4B3A8F',
    swatch: '#9684D9',
  },
  indigo: {
    id: 'indigo',
    label: 'Granatowy',
    shortLabel: 'Granat',
    soft: '#EFF2F9',
    softStrong: '#DBE2F1',
    border: '#9FB0D6',
    accent: '#3F568F',
    accentHover: '#334675',
    text: '#2B3B66',
    swatch: '#647CB5',
  },
  coral: {
    id: 'coral',
    label: 'Koralowy',
    shortLabel: 'Koral',
    soft: '#FCF1F2',
    softStrong: '#F6DCE0',
    border: '#E5A8B0',
    accent: '#C45B68',
    accentHover: '#A84854',
    text: '#87333E',
    swatch: '#DC808C',
  },
};

export const ACCENT_ORDER: AccentColorId[] = [
  'teal',
  'sky',
  'amber',
  'sage',
  'apricot',
  'lavender',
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
  icon: string;
  isGolden: boolean;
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
    name: DEFAULT_NAMES[idx] ?? `Gracz ${idx + 1}`,
    color: ACCENT_ORDER[idx % ACCENT_ORDER.length],
    cat: CAT_STYLES[idx % CAT_STYLES.length].id,
  }));
}

export function profilesToPlayers(profiles: PlayerProfile[]): Player[] {
  return profiles.map((p, idx) => ({
    id: p.id || `p-${idx + 1}`,
    name: p.name.trim() || `Gracz ${idx + 1}`,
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

export function sanitizeSpokenName(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[.,!?;:"'„”«»()[\]{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  const firstWord = cleaned.split(' ')[0] ?? cleaned;
  const clipped = firstWord.slice(0, 14);
  return clipped.charAt(0).toUpperCase() + clipped.slice(1).toLowerCase();
}
