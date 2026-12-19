export type AccentColorId = 'rose' | 'lavender' | 'mint' | 'peach';

export type CatStyleId = 'bow' | 'sleepy' | 'patch' | 'crown';

export type ComboType = 'pair' | 'triple' | 'quad' | 'none';

export type GameScreen = 'SETUP' | 'PLAYING' | 'SUMMARY';

export interface AccentPalette {
  id: AccentColorId;
  label: string;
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
    soft: '#FFF5EE',
    softStrong: '#FEE5D2',
    border: '#FBC59E',
    accent: '#EA7D38',
    accentHover: '#D46A28',
    text: '#A94B11',
    swatch: '#F8AB78',
  },
};

export const ACCENT_ORDER: AccentColorId[] = ['rose', 'lavender', 'mint', 'peach'];

export interface CatStyleMeta {
  id: CatStyleId;
  label: string;
}

export const CAT_STYLES: CatStyleMeta[] = [
  { id: 'bow', label: 'Kokardka' },
  { id: 'sleepy', label: 'Śpioszek' },
  { id: 'patch', label: 'Psotek' },
  { id: 'crown', label: 'Księżniczka' },
];

export const COMBO_META: Record<
  Exclude<ComboType, 'none'>,
  { label: string; points: number; diceCount: number }
> = {
  pair: { label: 'Para', points: 2, diceCount: 2 },
  triple: { label: 'Trójka', points: 3, diceCount: 3 },
  quad: { label: 'Czwórka', points: 4, diceCount: 4 },
};

export interface Player {
  id: string;
  name: string;
  color: AccentColorId;
  cat: CatStyleId;
  score: number;
  turnsPlayed: number;
  bestTurn: {
    combo: Exclude<ComboType, 'none'>;
    points: number;
  } | null;
}

export interface TurnRecord {
  playerIndex: number;
  playerId: string;
  round: number;
  combo: ComboType;
  points: number;
  prevRound: number;
  prevPlayerIndex: number;
}

export interface PersistedState {
  screen: GameScreen;
  playerCount: number;
  players: Player[];
  currentPlayerIndex: number;
  round: number;
  history: TurnRecord[];
  soundEnabled: boolean;
  musicEnabled: boolean;
}

export function createDefaultPlayers(count: number): Player[] {
  const defaultNames = ['Mila', 'Zosia', 'Hania', 'Lila'];
  return Array.from({ length: count }, (_, idx) => ({
    id: `p-${idx + 1}`,
    name: defaultNames[idx] ?? `Kotek ${idx + 1}`,
    color: ACCENT_ORDER[idx % ACCENT_ORDER.length],
    cat: CAT_STYLES[idx % CAT_STYLES.length].id,
    score: 0,
    turnsPlayed: 0,
    bestTurn: null,
  }));
}

export function resetPlayerScores(players: Player[]): Player[] {
  return players.map((p) => ({
    ...p,
    score: 0,
    turnsPlayed: 0,
    bestTurn: null,
  }));
}

export function getPointsLabel(points: number): string {
  if (points === 1) return 'pkt';
  return 'pkt';
}

export function getOrdinalPlace(index: number): string {
  return `${index + 1}.`;
}
