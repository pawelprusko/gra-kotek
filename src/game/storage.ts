import {
  ACCENT_ORDER,
  CAT_STYLES,
  type AccentColorId,
  type ActiveMatchState,
  type CatStyleId,
  type GameModeId,
  type PlayerProfile,
  type SavedSquad,
} from './types';

const KEYS = {
  match: 'kocie-oczka-active-match-v1',
  lastSquad: 'kocie-oczka-last-squad-v1',
  squads: 'kocie-oczka-squads-v1',
  prefs: 'kocie-oczka-prefs-v1',
};

const COLOR_MAP: Record<string, AccentColorId> = {
  teal: 'teal',
  sky: 'sky',
  amber: 'amber',
  sage: 'sage',
  apricot: 'apricot',
  lavender: 'lavender',
  indigo: 'indigo',
  coral: 'coral',
  // Legacy migrations
  rose: 'coral',
  mint: 'teal',
  peach: 'apricot',
  lemon: 'amber',
};

const CAT_MAP: Record<string, CatStyleId> = {
  gules: 'gules',
  scarf: 'scarf',
  bandana: 'bandana',
  sleepy: 'sleepy',
  leaf: 'leaf',
  bell: 'bell',
  explorer: 'explorer',
  star: 'star',
  // Legacy migrations
  bow: 'scarf',
  patch: 'bell',
  crown: 'explorer',
  paczek: 'leaf',
  karmelka: 'bandana',
  chmurka: 'star',
};

function normalizeProfile(p: PlayerProfile, idx: number): PlayerProfile {
  return {
    id: p.id || `p-${idx + 1}`,
    name: p.name || `Gracz ${idx + 1}`,
    color: COLOR_MAP[p.color] ?? ACCENT_ORDER[idx % ACCENT_ORDER.length],
    cat: CAT_MAP[p.cat] ?? CAT_STYLES[idx % CAT_STYLES.length].id,
  };
}

export interface AudioPrefs {
  musicEnabled: boolean;
  sfxEnabled: boolean;
}

export interface LastSquadData {
  players: PlayerProfile[];
  modeId: GameModeId;
}

export function loadAudioPrefs(): AudioPrefs {
  try {
    const raw = window.localStorage.getItem(KEYS.prefs);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AudioPrefs>;
      return {
        musicEnabled: typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : true,
        sfxEnabled: typeof parsed.sfxEnabled === 'boolean' ? parsed.sfxEnabled : true,
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { musicEnabled: true, sfxEnabled: true };
}

export function saveAudioPrefs(prefs: AudioPrefs) {
  try {
    window.localStorage.setItem(KEYS.prefs, JSON.stringify(prefs));
  } catch {
    // Ignore storage write errors
  }
}

export function loadActiveMatch(): ActiveMatchState | null {
  try {
    const raw = window.localStorage.getItem(KEYS.match);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveMatchState;
    if (
      Array.isArray(parsed.players) &&
      parsed.players.length >= 1 &&
      parsed.players.length <= 8 &&
      typeof parsed.totalRounds === 'number' &&
      typeof parsed.round === 'number'
    ) {
      return {
        ...parsed,
        players: parsed.players.map((p, idx) => ({
          ...p,
          color: COLOR_MAP[p.color] ?? ACCENT_ORDER[idx % ACCENT_ORDER.length],
          cat: CAT_MAP[p.cat] ?? CAT_STYLES[idx % CAT_STYLES.length].id,
        })),
      };
    }
  } catch {
    // Ignore corrupt data
  }
  return null;
}

export function saveActiveMatch(match: ActiveMatchState) {
  try {
    window.localStorage.setItem(KEYS.match, JSON.stringify(match));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearActiveMatch() {
  try {
    window.localStorage.removeItem(KEYS.match);
  } catch {
    // Ignore storage errors
  }
}

export function loadLastSquad(): LastSquadData | null {
  try {
    const raw = window.localStorage.getItem(KEYS.lastSquad);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LastSquadData;
    if (Array.isArray(parsed.players) && parsed.players.length >= 1 && parsed.players.length <= 8) {
      return {
        ...parsed,
        players: parsed.players.map((p, idx) => normalizeProfile(p, idx)),
      };
    }
  } catch {
    // Ignore
  }
  return null;
}

export function saveLastSquad(data: LastSquadData) {
  try {
    window.localStorage.setItem(KEYS.lastSquad, JSON.stringify(data));
  } catch {
    // Ignore
  }
}

export function loadSavedSquads(): SavedSquad[] {
  try {
    const raw = window.localStorage.getItem(KEYS.squads);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedSquad[];
    if (Array.isArray(parsed)) {
      return parsed
        .filter((s) => s && typeof s.id === 'string' && Array.isArray(s.players) && s.players.length >= 1)
        .map((s) => ({
          ...s,
          players: s.players.map((p, idx) => normalizeProfile(p, idx)),
        }));
    }
  } catch {
    // Ignore
  }
  return [];
}

export function saveSavedSquads(squads: SavedSquad[]) {
  try {
    window.localStorage.setItem(KEYS.squads, JSON.stringify(squads.slice(0, 12)));
  } catch {
    // Ignore
  }
}
