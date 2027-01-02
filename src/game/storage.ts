import {
  ACCENT_ORDER,
  CAT_STYLES,
  DEFAULT_TARGET_WINS,
  GAME_MODES,
  mapLegacyMatchesToTargetWins,
  normalizeLegacyTargetWins,
  TARGET_SCORE,
  TARGET_WINS_OPTIONS,
  type AccentColorId,
  type ActiveMatchState,
  type CatStyleId,
  type EquippedGadgets,
  type GadgetId,
  type GameModeId,
  type GiftCardId,
  type MatchThemeId,
  type MatchWinnerPhaseState,
  type MealId,
  type PlayerGiftPlan,
  type PlayerProfile,
  type SavedSquad,
  type TargetWins,
} from './types';
import { sanitizeEquippedGadgets, sanitizeOwnedGadgets } from './avatarGadgets';

const VALID_MEAL_IDS = new Set<string>([
  'meal-fish',
  'meal-sushi',
  'meal-shrimp',
  'meal-milk',
  'meal-kibble',
  'meal-chicken',
  'meal-tuna',
  'meal-cheese',
  'meal-egg',
  'meal-onigiri',
  'meal-cupcake',
  'meal-pancakes',
  'meal-salmon',
  'meal-broth',
  'meal-yogurt',
  'meal-crab',
  'meal-croissant',
  'meal-waffle',
  'meal-dumpling',
  'meal-smoothie',
]);

const VALID_MATCH_THEME_IDS = new Set<string>([
  'forest',
  'magic',
  'space',
  'robots',
  'pirates',
  'ocean',
  'winter',
  'sweets',
  'dragons',
  'meadow',
  'music',
  'circus',
]);

const KEYS = {
  match: 'kocie-oczka-active-match-v1',
  lastSquad: 'kocie-oczka-last-squad-v1',
  squads: 'kocie-oczka-squads-v1',
  prefs: 'kocie-oczka-prefs-v1',
  persistentDecks: 'kocie-oczka-persistent-decks-v2',
  // Legacy keys kept solely for one-time migration into KEYS.persistentDecks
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

export interface PersistentAllDecks extends PersistentEventDecks {
  specialRounds: PersistentDeck;
  meals: PersistentDeck;
  matchThemes: PersistentDeck;
  giftCards: PersistentDeck;
}

const VALID_GIFT_CARD_IDS = new Set<string>(['golden_roll', 'double_turn', 'cat_joker']);

function isValidGiftCardId(value: unknown): value is GiftCardId {
  return typeof value === 'string' && VALID_GIFT_CARD_IDS.has(value);
}

function normalizeGiftPlanFromStorage(
  raw: unknown,
  players: Array<{ id: string }>
): Record<string, PlayerGiftPlan> {
  const source =
    raw && typeof raw === 'object' ? (raw as Record<string, Partial<PlayerGiftPlan>>) : {};
  const result: Record<string, PlayerGiftPlan> = {};
  const allowedTargets = new Set<number>([2, 4, 5]);
  for (let i = 0; i < players.length; i += 1) {
    const p = players[i];
    const entry = source[p.id];
    const targetRound =
      entry && typeof entry.targetRound === 'number' && allowedTargets.has(entry.targetRound)
        ? (entry.targetRound as 2 | 4 | 5)
        : 4;
    result[p.id] = {
      targetRound,
      usedThisMatch: Boolean(entry?.usedThisMatch),
    };
  }
  return result;
}

const VALID_COLOR_SET = new Set<string>(ACCENT_ORDER);
const VALID_TARGET_WINS = new Set<number>(TARGET_WINS_OPTIONS);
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
  targetWins?: TargetWins;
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

function isTargetWins(value: unknown): value is TargetWins {
  return typeof value === 'number' && VALID_TARGET_WINS.has(value);
}

function targetWinsToModeId(targetWins: TargetWins): GameModeId {
  return GAME_MODES.find((m) => m.targetWins === targetWins)?.id ?? 'quick';
}

function sanitizeMatchWinnerPhase(
  raw: unknown,
  validPlayerIds: Set<string>,
  winsByPlayer: Record<string, number>,
  targetWins: TargetWins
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
      ? obj.matchNumber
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

  const anyReachedTarget = Array.from(validPlayerIds).some(
    (id) => (winsByPlayer[id] ?? 0) >= targetWins
  );

  return {
    matchNumber,
    winnerIds,
    finalScoresByPlayer,
    rewards,
    currentRewardIndex,
    pendingRewardPlayerIds,
    matchWinsAwarded: obj.matchWinsAwarded !== false,
    isTournamentFinal: Boolean(obj.isTournamentFinal) || anyReachedTarget,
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
    const parsed = JSON.parse(raw) as Partial<ActiveMatchState> & {
      totalRounds?: number;
      tournamentTotalMatches?: number;
      totalMatches?: number;
    };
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

    // Reject only truly legacy fixed-round saves (missing tournamentCurrentMatch and all cup/match targets)
    const legacyTotalMatches =
      typeof parsed.tournamentTotalMatches === 'number'
        ? parsed.tournamentTotalMatches
        : typeof parsed.totalMatches === 'number'
        ? parsed.totalMatches
        : undefined;
    if (
      typeof parsed.tournamentCurrentMatch !== 'number' ||
      (!isTargetWins(parsed.targetWins) && typeof legacyTotalMatches !== 'number')
    ) {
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

    const targetWins: TargetWins = isTargetWins(parsed.targetWins)
      ? parsed.targetWins
      : mapLegacyMatchesToTargetWins(legacyTotalMatches);
    const tournamentCurrentMatch = Math.max(1, Math.floor(parsed.tournamentCurrentMatch));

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
      tournamentWinsByPlayer,
      targetWins
    );

    const finalMissionFailedOnceByPlayer: Record<string, boolean> = {};
    for (const p of migratedPlayers) {
      finalMissionFailedOnceByPlayer[p.id] =
        p.score >= targetScore
          ? Boolean(parsed.finalMissionFailedOnceByPlayer?.[p.id])
          : false;
    }

    const rawPhase = parsed.phase;
    const phase: 'feeding' | 'playing' =
      rawPhase === 'feeding' && !matchWinnerPhase ? 'feeding' : 'playing';
    const rawFeedingIdx = parsed.feedingPlayerIndex;
    const feedingPlayerIndex =
      typeof rawFeedingIdx === 'number' &&
      Number.isInteger(rawFeedingIdx) &&
      rawFeedingIdx >= 0 &&
      rawFeedingIdx < migratedPlayers.length
        ? rawFeedingIdx
        : 0;
    const rawPair = parsed.currentMealPairIds;
    const currentMealPairIds: [MealId, MealId] | null =
      Array.isArray(rawPair) &&
      rawPair.length === 2 &&
      typeof rawPair[0] === 'string' &&
      typeof rawPair[1] === 'string' &&
      rawPair[0] !== rawPair[1] &&
      VALID_MEAL_IDS.has(rawPair[0]) &&
      VALID_MEAL_IDS.has(rawPair[1])
        ? [rawPair[0] as MealId, rawPair[1] as MealId]
        : null;

    const hasValidTheme =
      typeof parsed.matchThemeId === 'string' && VALID_MATCH_THEME_IDS.has(parsed.matchThemeId);
    const matchThemeId: MatchThemeId = hasValidTheme
      ? (parsed.matchThemeId as MatchThemeId)
      : 'forest';
    const matchThemeIntroShown = hasValidTheme
      ? Boolean(parsed.matchThemeIntroShown)
      : true;

    const hasGiftPlan =
      parsed.giftPlanByPlayer && typeof parsed.giftPlanByPlayer === 'object';
    const giftPlanByPlayer = hasGiftPlan
      ? normalizeGiftPlanFromStorage(parsed.giftPlanByPlayer, migratedPlayers)
      : undefined;
    const pendingGiftCardId: GiftCardId | null = isValidGiftCardId(parsed.pendingGiftCardId)
      ? parsed.pendingGiftCardId
      : null;
    const pendingGiftPlayerId =
      pendingGiftCardId &&
      typeof parsed.pendingGiftPlayerId === 'string' &&
      validPlayerIds.has(parsed.pendingGiftPlayerId)
        ? parsed.pendingGiftPlayerId
        : null;
    const activeGiftCardId: GiftCardId | null = isValidGiftCardId(parsed.activeGiftCardId)
      ? parsed.activeGiftCardId
      : null;
    const activeGiftPlayerId =
      activeGiftCardId &&
      typeof parsed.activeGiftPlayerId === 'string' &&
      validPlayerIds.has(parsed.activeGiftPlayerId)
        ? parsed.activeGiftPlayerId
        : null;
    const doubleTurnRemaining =
      typeof parsed.doubleTurnRemaining === 'number' && parsed.doubleTurnRemaining > 0
        ? Math.floor(parsed.doubleTurnRemaining)
        : 0;
    const doubleTurnStep: 1 | 2 | null =
      parsed.doubleTurnStep === 1 || parsed.doubleTurnStep === 2
        ? parsed.doubleTurnStep
        : null;

    const match: ActiveMatchState = {
      modeId,
      targetScore,
      lastTargetScore: TARGET_SCORE,
      targetWins,
      tournamentCurrentMatch,
      tournamentWinsByPlayer,
      ownedGadgetsByPlayer,
      equippedGadgetsByPlayer,
      finalRoundTriggered: Boolean(parsed.finalRoundTriggered),
      completedFinalPlayerIds,
      pendingFinalMissionPlayerId,
      finalMissionFailedOnceByPlayer,
      matchWinnerPhase,
      phase,
      feedingPlayerIndex,
      currentMealPairIds,
      matchThemeId,
      matchThemeIntroShown,
      giftPlanByPlayer,
      pendingGiftCardId,
      pendingGiftPlayerId,
      activeGiftCardId,
      activeGiftPlayerId,
      doubleTurnRemaining,
      doubleTurnStep,
      suppressEventsThisTurn: Boolean(parsed.suppressEventsThisTurn),
      lastTurnOpenedGift: Boolean(parsed.lastTurnOpenedGift),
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
    const parsed = JSON.parse(raw) as Partial<LastSquadData> & {
      lastMode?: unknown;
      totalMatches?: unknown;
    };
    if (Array.isArray(parsed.players) && parsed.players.length >= 1 && parsed.players.length <= 8) {
      const normalizedPlayers = normalizeProfiles(parsed.players);
      const rawMode = parsed.modeId ?? parsed.lastMode;
      let modeId: GameModeId = 'quick';
      let targetWins: TargetWins = DEFAULT_TARGET_WINS;
      if (typeof parsed.targetWins === 'number') {
        targetWins = normalizeLegacyTargetWins(parsed.targetWins);
        modeId = targetWinsToModeId(targetWins);
      } else if (typeof rawMode === 'string' && VALID_MODE_IDS.has(rawMode)) {
        modeId = rawMode as GameModeId;
        targetWins = GAME_MODES.find((m) => m.id === modeId)?.targetWins ?? DEFAULT_TARGET_WINS;
      } else if (
        typeof rawMode === 'number' ||
        (typeof rawMode === 'string' && /^\d+$/.test(rawMode.trim()))
      ) {
        targetWins = mapLegacyMatchesToTargetWins(Number(rawMode));
        modeId = targetWinsToModeId(targetWins);
      } else if (typeof parsed.totalMatches === 'number') {
        targetWins = mapLegacyMatchesToTargetWins(parsed.totalMatches);
        modeId = targetWinsToModeId(targetWins);
      }
      return {
        players: normalizedPlayers,
        modeId,
        targetWins,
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

function emptyDeck(): PersistentDeck {
  return { bag: [], recentIds: [] };
}

function cloneDeck(deck: PersistentDeck): PersistentDeck {
  return { bag: [...deck.bag], recentIds: [...deck.recentIds] };
}

function cloneAllDecks(decks: PersistentAllDecks): PersistentAllDecks {
  return {
    challenges: cloneDeck(decks.challenges),
    small: cloneDeck(decks.small),
    consolation: cloneDeck(decks.consolation),
    medium: cloneDeck(decks.medium),
    large: cloneDeck(decks.large),
    specialRounds: cloneDeck(decks.specialRounds),
    meals: cloneDeck(decks.meals),
    matchThemes: cloneDeck(decks.matchThemes),
    giftCards: cloneDeck(decks.giftCards),
  };
}

// Module-level fallback cache so decks never reshuffle on every draw if localStorage throws/fails (e.g. restricted WebView).
let memoryPersistentDecks: PersistentAllDecks | null = null;
let lastPersistentSaveFailed = false;

function readStorageItem(key: string): { ok: boolean; value: string | null } {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: false, value: null };
    }
    return { ok: true, value: window.localStorage.getItem(key) };
  } catch {
    return { ok: false, value: null };
  }
}

function writeStorageItem(key: string, value: string): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function loadPersistentDecks(): PersistentAllDecks | null {
  const unified = readStorageItem(KEYS.persistentDecks);
  if (unified.ok && unified.value !== null) {
    try {
      const parsed = JSON.parse(unified.value) as Partial<PersistentAllDecks>;
      if (parsed && typeof parsed === 'object') {
        const result: PersistentAllDecks = {
          challenges: parseDeck(parsed.challenges),
          small: parseDeck(parsed.small),
          consolation: parseDeck(parsed.consolation),
          medium: parseDeck(parsed.medium),
          large: parseDeck(parsed.large),
          specialRounds: parseDeck(parsed.specialRounds),
          meals: parseDeck(parsed.meals),
          matchThemes: parseDeck(parsed.matchThemes),
          giftCards: parseDeck(parsed.giftCards),
        };
        memoryPersistentDecks = cloneAllDecks(result);
        lastPersistentSaveFailed = false;
        return result;
      }
    } catch {
      // Fall through to legacy migration / memory cache
    }
  }

  // If localStorage is unavailable/throwing, or last write failed, rely on in-memory cache.
  if ((!unified.ok || lastPersistentSaveFailed) && memoryPersistentDecks) {
    return cloneAllDecks(memoryPersistentDecks);
  }

  // One-time migration from legacy split keys
  if (unified.ok) {
    const legacyEvents = readStorageItem(KEYS.eventDecks);
    const legacySpecial = readStorageItem(KEYS.specialRounds);
    if (
      (legacyEvents.ok && legacyEvents.value !== null) ||
      (legacySpecial.ok && legacySpecial.value !== null)
    ) {
      let parsedEvents: Partial<PersistentEventDecks> = {};
      if (legacyEvents.ok && legacyEvents.value) {
        try {
          const obj = JSON.parse(legacyEvents.value) as Partial<PersistentEventDecks>;
          if (obj && typeof obj === 'object') parsedEvents = obj;
        } catch {
          parsedEvents = {};
        }
      }
      let parsedSpecial: PersistentDeck = emptyDeck();
      if (legacySpecial.ok && legacySpecial.value) {
        try {
          parsedSpecial = parseDeck(JSON.parse(legacySpecial.value));
        } catch {
          parsedSpecial = emptyDeck();
        }
      }
      const migrated: PersistentAllDecks = {
        challenges: parseDeck(parsedEvents.challenges),
        small: parseDeck(parsedEvents.small),
        consolation: parseDeck(parsedEvents.consolation),
        medium: parseDeck(parsedEvents.medium),
        large: parseDeck(parsedEvents.large),
        specialRounds: parsedSpecial,
        meals: emptyDeck(),
        matchThemes: emptyDeck(),
        giftCards: emptyDeck(),
      };
      savePersistentDecks(migrated);
      return cloneAllDecks(migrated);
    }
  }

  return null;
}

export function savePersistentDecks(decks: PersistentAllDecks) {
  const cloned = cloneAllDecks(decks);
  memoryPersistentDecks = cloned;
  lastPersistentSaveFailed = !writeStorageItem(KEYS.persistentDecks, JSON.stringify(cloned));
}

export function loadPersistentEventDecks(): PersistentEventDecks | null {
  const all = loadPersistentDecks();
  if (!all) return null;
  return {
    challenges: all.challenges,
    small: all.small,
    consolation: all.consolation,
    medium: all.medium,
    large: all.large,
  };
}

export function savePersistentEventDecks(decks: PersistentEventDecks) {
  const existing = loadPersistentDecks();
  savePersistentDecks({
    challenges: decks.challenges,
    small: decks.small,
    consolation: decks.consolation,
    medium: decks.medium,
    large: decks.large,
    specialRounds: existing ? existing.specialRounds : emptyDeck(),
    meals: existing ? existing.meals : emptyDeck(),
    matchThemes: existing ? existing.matchThemes : emptyDeck(),
    giftCards: existing ? existing.giftCards : emptyDeck(),
  });
}

export function loadPersistentSpecialDeck(): PersistentDeck | null {
  const all = loadPersistentDecks();
  return all ? all.specialRounds : null;
}

export function savePersistentSpecialDeck(deck: PersistentDeck) {
  const existing = loadPersistentDecks();
  savePersistentDecks({
    challenges: existing ? existing.challenges : emptyDeck(),
    small: existing ? existing.small : emptyDeck(),
    consolation: existing ? existing.consolation : emptyDeck(),
    medium: existing ? existing.medium : emptyDeck(),
    large: existing ? existing.large : emptyDeck(),
    specialRounds: deck,
    meals: existing ? existing.meals : emptyDeck(),
    matchThemes: existing ? existing.matchThemes : emptyDeck(),
    giftCards: existing ? existing.giftCards : emptyDeck(),
  });
}

export function loadPersistentMealsDeck(): PersistentDeck | null {
  const all = loadPersistentDecks();
  return all ? all.meals : null;
}

export function savePersistentMealsDeck(deck: PersistentDeck) {
  const existing = loadPersistentDecks();
  savePersistentDecks({
    challenges: existing ? existing.challenges : emptyDeck(),
    small: existing ? existing.small : emptyDeck(),
    consolation: existing ? existing.consolation : emptyDeck(),
    medium: existing ? existing.medium : emptyDeck(),
    large: existing ? existing.large : emptyDeck(),
    specialRounds: existing ? existing.specialRounds : emptyDeck(),
    meals: deck,
    matchThemes: existing ? existing.matchThemes : emptyDeck(),
    giftCards: existing ? existing.giftCards : emptyDeck(),
  });
}

export function loadPersistentMatchThemesDeck(): PersistentDeck | null {
  const all = loadPersistentDecks();
  return all ? all.matchThemes : null;
}

export function savePersistentMatchThemesDeck(deck: PersistentDeck) {
  const existing = loadPersistentDecks();
  savePersistentDecks({
    challenges: existing ? existing.challenges : emptyDeck(),
    small: existing ? existing.small : emptyDeck(),
    consolation: existing ? existing.consolation : emptyDeck(),
    medium: existing ? existing.medium : emptyDeck(),
    large: existing ? existing.large : emptyDeck(),
    specialRounds: existing ? existing.specialRounds : emptyDeck(),
    meals: existing ? existing.meals : emptyDeck(),
    matchThemes: deck,
    giftCards: existing ? existing.giftCards : emptyDeck(),
  });
}

export function loadPersistentGiftCardsDeck(): PersistentDeck | null {
  const all = loadPersistentDecks();
  return all ? all.giftCards : null;
}

export function savePersistentGiftCardsDeck(deck: PersistentDeck) {
  const existing = loadPersistentDecks();
  savePersistentDecks({
    challenges: existing ? existing.challenges : emptyDeck(),
    small: existing ? existing.small : emptyDeck(),
    consolation: existing ? existing.consolation : emptyDeck(),
    medium: existing ? existing.medium : emptyDeck(),
    large: existing ? existing.large : emptyDeck(),
    specialRounds: existing ? existing.specialRounds : emptyDeck(),
    meals: existing ? existing.meals : emptyDeck(),
    matchThemes: existing ? existing.matchThemes : emptyDeck(),
    giftCards: deck,
  });
}
