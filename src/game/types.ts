export type AccentColorId =
  | 'rose'
  | 'lavender'
  | 'mint'
  | 'peach'
  | 'sky'
  | 'lemon'
  | 'coral'
  | 'sage';

export type CatStyleId =
  | 'bow'
  | 'sleepy'
  | 'patch'
  | 'crown'
  | 'gules'
  | 'paczek'
  | 'karmelka'
  | 'chmurka';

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
  rose: {
    id: 'rose',
    label: 'Różowy',
    shortLabel: 'Różowy',
    soft: '#FDF2F7',
    softStrong: '#FCE2EE',
    border: '#F5B5D2',
    accent: '#E05A97',
    accentHover: '#C94682',
    text: '#A82E67',
    swatch: '#F48FB8',
  },
  lavender: {
    id: 'lavender',
    label: 'Lawendowy',
    shortLabel: 'Lawend.',
    soft: '#F5F2FF',
    softStrong: '#E7E0FE',
    border: '#C8B8FA',
    accent: '#8562E8',
    accentHover: '#6F4AD4',
    text: '#5837B8',
    swatch: '#B197F5',
  },
  mint: {
    id: 'mint',
    label: 'Miętowy',
    shortLabel: 'Miętowy',
    soft: '#EEFBF7',
    softStrong: '#D3F4E9',
    border: '#98E2CA',
    accent: '#23A580',
    accentHover: '#1A8B6B',
    text: '#136B52',
    swatch: '#6CD4B5',
  },
  peach: {
    id: 'peach',
    label: 'Brzoskwiniowy',
    shortLabel: 'Brzoskw.',
    soft: '#FFF5EE',
    softStrong: '#FEE5D2',
    border: '#FBC59E',
    accent: '#EA7D38',
    accentHover: '#D46A28',
    text: '#A94B11',
    swatch: '#F8AB78',
  },
  sky: {
    id: 'sky',
    label: 'Błękitny',
    shortLabel: 'Błękit',
    soft: '#EFF8FF',
    softStrong: '#D8EEFE',
    border: '#9ACCF7',
    accent: '#2E89D6',
    accentHover: '#2272B6',
    text: '#195B96',
    swatch: '#6CB8F5',
  },
  lemon: {
    id: 'lemon',
    label: 'Miodowy',
    shortLabel: 'Miodowy',
    soft: '#FFFBE9',
    softStrong: '#FEF0B8',
    border: '#F3D26B',
    accent: '#D49A1A',
    accentHover: '#B98412',
    text: '#8A6008',
    swatch: '#F7CE5B',
  },
  coral: {
    id: 'coral',
    label: 'Koralowy',
    shortLabel: 'Koral',
    soft: '#FFF2F0',
    softStrong: '#FDDDD8',
    border: '#F8ABA0',
    accent: '#DF5A4B',
    accentHover: '#C74638',
    text: '#A33124',
    swatch: '#F68D80',
  },
  sage: {
    id: 'sage',
    label: 'Szałwiowy',
    shortLabel: 'Szałwia',
    soft: '#F2F7F1',
    softStrong: '#DFEBDC',
    border: '#B1CEA9',
    accent: '#5A8C50',
    accentHover: '#497440',
    text: '#3A5E33',
    swatch: '#8CB883',
  },
};

export const ACCENT_ORDER: AccentColorId[] = [
  'rose',
  'lavender',
  'mint',
  'peach',
  'sky',
  'lemon',
  'coral',
  'sage',
];

export interface CatStyleMeta {
  id: CatStyleId;
  label: string;
}

export const CAT_STYLES: CatStyleMeta[] = [
  { id: 'gules', label: 'Gules' },
  { id: 'bow', label: 'Kokardka' },
  { id: 'sleepy', label: 'Śpioszek' },
  { id: 'patch', label: 'Psotek' },
  { id: 'crown', label: 'Księżniczka' },
  { id: 'paczek', label: 'Pączek' },
  { id: 'karmelka', label: 'Karmelka' },
  { id: 'chmurka', label: 'Chmurka' },
];

export interface GameModeMeta {
  id: GameModeId;
  label: string;
  rounds: number;
  note: string;
}

export const GAME_MODES: GameModeMeta[] = [
  { id: 'express', label: 'Ekspres', rounds: 6, note: 'Idealna dla 5–8 graczy' },
  { id: 'quick', label: 'Szybka', rounds: 12, note: 'Szybka rodzinna partia' },
  { id: 'classic', label: 'Klasyczna', rounds: 24, note: 'Pełna zabawa dla wszystkich' },
  { id: 'long', label: 'Długa', rounds: 36, note: 'Koci maraton!' },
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
  icon: string; // lucide icon key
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
  'Zosia',
  'Hania',
  'Lila',
  'Klara',
  'Nela',
  'Maja',
  'Olek',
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
  if (count === 1) return '1 gracz';
  return `${count} graczy`;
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
