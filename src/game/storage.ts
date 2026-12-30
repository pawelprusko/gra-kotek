import {
  ACCENT_ORDER,
  CAT_STYLES,
  TARGET_SCORE,
  TOURNAMENT_LENGTHS,
  type AccentColorId,
  type ActiveMatchState,
  type CatStyleId,
  type EquippedGadgets,
  type GadgetId,
  type GameModeId,
  type MatchWinnerPhaseState,
  type PlayerProfile,
  type SavedSquad,
  type TournamentLength,
} from './types';
import { sanitizeEquippedGadgets, sanitizeOwnedGadgets } from './avatarGadgets';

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
const VALID_TOURNAMENT_LENGTHS = new Set<number>(TOURNAMENT_LENGTHS);
const VALID_MODE_IDS = new Set<string>(['express', 'quick', 'classic', 'long']);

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

function isTournamentLength(value: unknown): value is TournamentLength {
  return typeof value === 'number' && VALID_TOURNAMENT_LENGTHS.has(value);
}

function sanitizeMatchWinnerPhase(
  raw: unknown,
  validPlayerIds: Set<string>,
  tournamentTotalMatches: TournamentLength
): MatchWinnerPhaseState | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<MatchWinnerPhaseState>;
  if (!Array.isArray(obj.winnerIds) || obj.winnerIds.length === 0) return null;
  const winnerIds = Array.from(
    new Set(
      obj.winnerIds.filter(
        (id): id is string => typeof id === 'string' && validPlayerIds.has(id)
      )
    )
  );
  if (winnerIds.length === 0) return null;

  const finalScoresByPlayer: Record<string, number> = {};
  if (obj.finalScoresByPlayer && typeof obj.finalScoresByPlayer === 'object') {
    for (const [id, score] of Object.entries(obj.finalScoresByPlayer)) {
      if (validPlayerIds.has(id) && typeof score === 'number') {
        finalScoresByPlayer[id] = score;
      }
    }
  }

  const rewards = Array.isArray(obj.rewards)
    ? obj.rewards
        .filter((r) => r && typeof r.playerId === 'string' && validPlayerIds.has(r.playerId))
        .map((r) => ({
          playerId: r.playerId,
          choices: sanitizeOwnedGadgets(r.choices),
          claimedGadgetId:
            typeof r.claimedGadgetId === 'string' &&
            sanitizeOwnedGadgets([r.claimedGadgetId]).length === 1
              ? (r.claimedGadgetId as GadgetId)
              : null,
        }))
    : [];

  const unclaimedEligibleIds = rewards
    .filter((r) => !r.claimedGadgetId && r.choices.length > 0)
    .map((r) => r.playerId);
  const unclaimedSet = new Set(unclaimedEligibleIds);

  const pendingRewardPlayerIds = Array.isArray(obj.pendingRewardPlayerIds)
    ? Array.from(
        new Set(
          obj.pendingRewardPlayerIds.filter(
            (id): id is string =>
              typeof id === 'string' && validPlayerIds.has(id) && unclaimedSet.has(id)
          )
        )
      )
    : unclaimedEligibleIds;

  const matchNumber =
    typeof obj.matchNumber === 'number' && Number.isInteger(obj.matchNumber) && obj.matchNumber >= 1
      ? Math.min(tournamentTotalMatches, obj.matchNumber)
      : 1;

  const derivedRewardIndex =
    pendingRewardPlayerIds.length > 0
      ? rewards.findIndex((r) => r.playerId === pendingRewardPlayerIds[0] && !r.claimedGadgetId)
      : rewards.length;

  const currentRewardIndex =
    derivedRewardIndex >= 0
      ? derivedRewardIndex
      : typeof obj.currentRewardIndex === 'number' &&
        Number.isInteger(obj.currentRewardIndex) &&
        obj.currentRewardIndex >= 0
      ? Math.min(rewards.length, obj.currentRewardIndex)
      : rewards.length;

  return {
    matchNumber,
    winnerIds,
    finalScoresByPlayer,
    rewards,
    currentRewardIndex,
    pendingRewardPlayerIds,
    matchWinsAwarded: obj.matchWinsAwarded !== false,
    isTournamentFinal: Boolean(obj.isTournamentFinal),
  };
}

/**
 * Pure helper for safe migration/loading of persisted match state.
 * Legacy round-based saves (missing tournament fields) are safely rejected & cleared
 * so the app never crashes with a white screen or JS error.
 */
export function parseActiveMatchRaw(raw: string | null): {
  match: ActiveMatchState | null;
  shouldClearLegacy: boolean;
} {
  if (!raw) return { match: null, shouldClearLegacy: false };
  try {
    const parsed = JSON.parse(raw) as Partial<ActiveMatchState> & { totalRounds?: number };
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.players) ||
      parsed.players.length < 1 ||
      parsed.players.length > 8 ||
      typeof parsed.round !== 'number'
    ) {
      return { match: null, shouldClearLegacy: true };
    }

    // Legacy fixed-round save detection (no tournamentTotalMatches / targetScore)
    if (!isTournamentLength(parsed.tournamentTotalMatches) || typeof parsed.tournamentCurrentMatch !== 'number') {
      return { match: null, shouldClearLegacy: true };
    }

    const migratedPlayers = migrateUniqueColors(
      parsed.players.map((p, idx) => ({
        ...p,
        color: p.color as string,
        cat: CAT_MAP[p.cat] ?? CAT_STYLES[idx % CAT_STYLES.length].id,
      }))
    );
    const validPlayerIds = new Set(migratedPlayers.map((p) => p.id));

    const normalizeEventState = (es: ActiveMatchState['eventState'] | undefined) => {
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
        challengeBag: Array.isArray(es?.challengeBag) ? es.challengeBag : [],
        challengeLastPlayerId: es?.challengeLastPlayerId ?? null,
        challengeGlobalCooldown: Boolean(es?.challengeGlobalCooldown),
        turnsSinceChallenge: typeof es?.turnsSinceChallenge === 'number' ? es.turnsSinceChallenge : turnsSinceLastTask,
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
        smallStoryBag: Array.isArray(es?.smallStoryBag) ? es.smallStoryBag : [],
        mediumStoryBag: Array.isArray(es?.mediumStoryBag) ? es.mediumStoryBag : [],
        largeStoryBag: Array.isArray(es?.largeStoryBag) ? es.largeStoryBag : [],
        consolationStoryBag: Array.isArray(es?.consolationStoryBag) ? es.consolationStoryBag : [],
      };
    };

    const tournamentTotalMatches = parsed.tournamentTotalMatches;
    const tournamentCurrentMatch = Math.max(
      1,
      Math.min(tournamentTotalMatches, Math.floor(parsed.tournamentCurrentMatch))
    );

    const tournamentWinsByPlayer: Record<string, number> = {};
    const ownedGadgetsByPlayer: Record<string, GadgetId[]> = {};
    const equippedGadgetsByPlayer: Record<string, EquippedGadgets> = {};
    for (const p of migratedPlayers) {
      const rawWin = parsed.tournamentWinsByPlayer?.[p.id];
      tournamentWinsByPlayer[p.id] =
        typeof rawWin === 'number' && Number.isFinite(rawWin) && rawWin >= 0 ? Math.floor(rawWin) : 0;
      ownedGadgetsByPlayer[p.id] = sanitizeOwnedGadgets(parsed.ownedGadgetsByPlayer?.[p.id]);
      equippedGadgetsByPlayer[p.id] = sanitizeEquippedGadgets(
        parsed.equippedGadgetsByPlayer?.[p.id]
      );
    }

    const completedFinalPlayerIds = Array.isArray(parsed.completedFinalPlayerIds)
      ? Array.from(
          new Set(
            parsed.completedFinalPlayerIds.filter(
              (id): id is string => typeof id === 'string' && validPlayerIds.has(id)
            )
          )
        )
      : [];

    const rawPendingFinal = parsed.pendingFinalMissionPlayerId;
    const pendingFinalMissionPlayerId =
      typeof rawPendingFinal === 'string' && validPlayerIds.has(rawPendingFinal)
        ? rawPendingFinal
        : null;

    const currentPlayerIndex =
      typeof parsed.currentPlayerIndex === 'number' &&
      Number.isInteger(parsed.currentPlayerIndex) &&
      parsed.currentPlayerIndex >= 0 &&
      parsed.currentPlayerIndex < migratedPlayers.length
        ? parsed.currentPlayerIndex
        : 0;

    const modeId: GameModeId =
      typeof parsed.modeId === 'string' && VALID_MODE_IDS.has(parsed.modeId)
        ? (parsed.modeId as GameModeId)
        : 'quick';

    // Always migrate legacy target scores (e.g. old 12-pt or 18-pt saves) cleanly to current TARGET_SCORE
    const targetScore = TARGET_SCORE;

    const matchWinnerPhase = sanitizeMatchWinnerPhase(
      parsed.matchWinnerPhase,
      validPlayerIds,
      tournamentTotalMatches
    );

    const match: ActiveMatchState = {
      modeId,
      targetScore,
      lastTargetScore: TARGET_SCORE,
      tournamentTotalMatches,
      tournamentCurrentMatch,
      tournamentWinsByPlayer,
      ownedGadgetsByPlayer,
      equippedGadgetsByPlayer,
      finalRoundTriggered: Boolean(parsed.finalRoundTriggered),
      completedFinalPlayerIds,
      pendingFinalMissionPlayerId,
      matchWinnerPhase,
      players: migratedPlayers,
      currentPlayerIndex,
      startingPlayerIndex: 0,
      round: Math.max(1, Math.floor(parsed.round)),
      eventState: normalizeEventState(parsed.eventState),
      leaderIds: Array.isArray(parsed.leaderIds)
        ? parsed.leaderIds.filter((id): id is string => typeof id === 'string' && validPlayerIds.has(id))
        : [],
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
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };

    return { match, shouldClearLegacy: false };
  } catch {
    return { match: null, shouldClearLegacy: true };
  }
}

export function loadActiveMatch(): ActiveMatchState | null {
  try {
    const raw = window.localStorage.getItem(KEYS.match);
    const { match, shouldClearLegacy } = parseActiveMatchRaw(raw);
    if (shouldClearLegacy) {
      window.localStorage.removeItem(KEYS.match);
    }
    return match;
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
      const modeId: GameModeId =
        typeof parsed.modeId === 'string' && VALID_MODE_IDS.has(parsed.modeId)
          ? (parsed.modeId as GameModeId)
          : 'quick';
      return {
        players: normalizedPlayers,
        modeId,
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
