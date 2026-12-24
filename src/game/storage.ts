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
  eventDecks: 'kocie-oczka-event-decks-v2',
  specialRounds: 'kocie-oczka-special-rounds-v1',
};

export interface PersistentDeck {
  bag: string[];
  recentIds: string[];
}

export interface PersistentEventDecks {
  challenges: PersistentDeck;
  small: PersistentDeck;
  consolation: PersistentDeck;
  medium: PersistentDeck;
  large: PersistentDeck;
}

const VALID_COLOR_SET = new Set<string>(ACCENT_ORDER);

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

function migrateUniqueColors<T extends { color: string }>(
  items: T[]
): Array<Omit<T, 'color'> & { color: AccentColorId }> {
  const used = new Set<AccentColorId>();
  const resolved: Array<AccentColorId | null> = items.map((item) => {
    if (VALID_COLOR_SET.has(item.color)) {
      const id = item.color as AccentColorId;
      if (!used.has(id)) {
        used.add(id);
        return id;
      }
    }
    return null;
  });

  return items.map((item, idx) => {
    let color = resolved[idx];
    if (!color) {
      color =
        ACCENT_ORDER.find((candidate) => !used.has(candidate)) ??
        ACCENT_ORDER[idx % ACCENT_ORDER.length];
      used.add(color);
    }
    return {
      ...item,
      color,
    };
  });
}

function normalizeProfiles(profiles: PlayerProfile[]): PlayerProfile[] {
  const base = profiles.map((p, idx) => ({
    id: p.id || `p-${idx + 1}`,
    name: p.name || `Gracz ${idx + 1}`,
    color: p.color as string,
    cat: CAT_MAP[p.cat] ?? CAT_STYLES[idx % CAT_STYLES.length].id,
  }));
  return migrateUniqueColors(base);
}

export interface AudioPrefs {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  voiceEnabled: boolean;
}

export interface LastSquadData {
  players: PlayerProfile[];
  modeId: GameModeId;
  lastStartingPlayerIndex?: number;
}

export function loadAudioPrefs(): AudioPrefs {
  try {
    const raw = window.localStorage.getItem(KEYS.prefs);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AudioPrefs>;
      return {
        musicEnabled: typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : true,
        sfxEnabled: typeof parsed.sfxEnabled === 'boolean' ? parsed.sfxEnabled : true,
        voiceEnabled: typeof parsed.voiceEnabled === 'boolean' ? parsed.voiceEnabled : true,
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { musicEnabled: true, sfxEnabled: true, voiceEnabled: true };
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
      const migratedPlayers = migrateUniqueColors(
        parsed.players.map((p, idx) => ({
          ...p,
          color: p.color as string,
          cat: CAT_MAP[p.cat] ?? CAT_STYLES[idx % CAT_STYLES.length].id,
        }))
      );
      const normalizeEventState = (es: ActiveMatchState['eventState']) => {
        const turnsSinceLastTask =
          typeof es?.turnsSinceLastTask === 'number'
            ? es.turnsSinceLastTask
            : typeof es?.turnsSinceChallenge === 'number'
            ? es.turnsSinceChallenge
            : 2;
        const turnsSinceLastBonus =
          typeof es?.turnsSinceLastBonus === 'number' ? es.turnsSinceLastBonus : 1;
        const eligibleTurnsSinceLastTask =
          typeof es?.eligibleTurnsSinceLastTask === 'number'
            ? es.eligibleTurnsSinceLastTask
            : Math.max(0, turnsSinceLastTask - 2);
        const hydratePerPlayer = (
          existing: Record<string, number> | undefined,
          fallbackValue: number
        ): Record<string, number> => {
          const out: Record<string, number> =
            existing && typeof existing === 'object' ? { ...existing } : {};
          for (const p of migratedPlayers) {
            if (typeof out[p.id] !== 'number') {
              out[p.id] = fallbackValue;
            }
          }
          return out;
        };
        return {
          ...es,
          turnsSinceLastBonus,
          turnsSinceLastTask,
          eligibleTurnsSinceLastTask,
          turnsSinceLastBonusByPlayer: hydratePerPlayer(
            es?.turnsSinceLastBonusByPlayer,
            turnsSinceLastBonus
          ),
          turnsSinceLastTaskByPlayer: hydratePerPlayer(
            es?.turnsSinceLastTaskByPlayer,
            turnsSinceLastTask
          ),
          eligibleTurnsSinceLastTaskByPlayer: hydratePerPlayer(
            es?.eligibleTurnsSinceLastTaskByPlayer,
            eligibleTurnsSinceLastTask
          ),
          hadTaskThisTurn: Boolean(es?.hadTaskThisTurn),
          bonusCountByPlayer:
            es?.bonusCountByPlayer && typeof es.bonusCountByPlayer === 'object'
              ? es.bonusCountByPlayer
              : {},
          largeBonusCountByPlayer: hydratePerPlayer(es?.largeBonusCountByPlayer, 0),
          taskCountByPlayer:
            es?.taskCountByPlayer && typeof es.taskCountByPlayer === 'object'
              ? es.taskCountByPlayer
              : {},
        };
      };

      const rawStart = parsed.startingPlayerIndex;
      const startingPlayerIndex =
        typeof rawStart === 'number' &&
        Number.isInteger(rawStart) &&
        rawStart >= 0 &&
        rawStart < migratedPlayers.length
          ? rawStart
          : 0;

      return {
        ...parsed,
        players: migratedPlayers,
        startingPlayerIndex,
        eventState: normalizeEventState(parsed.eventState),
        triggeredSpecialRounds: Array.isArray(parsed.triggeredSpecialRounds)
          ? parsed.triggeredSpecialRounds.filter((n): n is number => typeof n === 'number')
          : [],
        activeRoundEvent: parsed.activeRoundEvent ?? null,
        lastSpecialRoundWasNegative: Boolean(parsed.lastSpecialRoundWasNegative),
        history: Array.isArray(parsed.history)
          ? parsed.history.map((snap) => ({
              ...snap,
              previousEventState: normalizeEventState(snap.previousEventState),
              previousPlayers: Array.isArray(snap.previousPlayers)
                ? migrateUniqueColors(
                    snap.previousPlayers.map((p, idx) => ({
                      ...p,
                      color: p.color as string,
                      cat: CAT_MAP[p.cat] ?? CAT_STYLES[idx % CAT_STYLES.length].id,
                    }))
                  )
                : migratedPlayers,
            }))
          : [],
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
      const normalizedPlayers = normalizeProfiles(parsed.players);
      const rawStart = parsed.lastStartingPlayerIndex;
      const lastStartingPlayerIndex =
        typeof rawStart === 'number' &&
        Number.isInteger(rawStart) &&
        rawStart >= 0 &&
        rawStart < normalizedPlayers.length
          ? rawStart
          : undefined;
      return {
        ...parsed,
        players: normalizedPlayers,
        ...(lastStartingPlayerIndex !== undefined ? { lastStartingPlayerIndex } : {}),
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
          players: normalizeProfiles(s.players),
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

function parseDeck(value: unknown): PersistentDeck {
  if (
    value &&
    typeof value === 'object' &&
    Array.isArray((value as PersistentDeck).bag) &&
    Array.isArray((value as PersistentDeck).recentIds)
  ) {
    return {
      bag: (value as PersistentDeck).bag.filter((id): id is string => typeof id === 'string'),
      recentIds: (value as PersistentDeck).recentIds.filter(
        (id): id is string => typeof id === 'string'
      ),
    };
  }
  return { bag: [], recentIds: [] };
}

export function loadPersistentEventDecks(): PersistentEventDecks | null {
  try {
    const raw = window.localStorage.getItem(KEYS.eventDecks);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistentEventDecks>;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      challenges: parseDeck(parsed.challenges),
      small: parseDeck(parsed.small),
      consolation: parseDeck(parsed.consolation),
      medium: parseDeck(parsed.medium),
      large: parseDeck(parsed.large),
    };
  } catch {
    return null;
  }
}

export function savePersistentEventDecks(decks: PersistentEventDecks) {
  try {
    window.localStorage.setItem(KEYS.eventDecks, JSON.stringify(decks));
  } catch {
    // Ignore storage write errors
  }
}

export function loadPersistentSpecialDeck(): PersistentDeck | null {
  try {
    const raw = window.localStorage.getItem(KEYS.specialRounds);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parseDeck(parsed);
  } catch {
    return null;
  }
}

export function savePersistentSpecialDeck(deck: PersistentDeck) {
  try {
    window.localStorage.setItem(KEYS.specialRounds, JSON.stringify(deck));
  } catch {
    // Ignore storage write errors
  }
}
