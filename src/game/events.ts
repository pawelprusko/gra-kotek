import type { ChallengeCard, EventBagState, SurpriseStory } from './types';

import {
  loadPersistentEventDecks,
  savePersistentEventDecks,
  type PersistentDeck,
  type PersistentEventDecks,
} from './storage';

export const CHALLENGES: ChallengeCard[] = [
  { id: 'c01', text: 'Zrób najśmieszniejszą minę, jaką potrafisz!' },
  { id: 'c02', text: 'Udawaj robota i powiedz: „Moja kolej!”' },
  { id: 'c03', text: 'Zamiaucz jak bardzo zdziwiony kot!' },
  { id: 'c04', text: 'Zrób groźną minę tygrysa na 3 sekundy.' },
  { id: 'c05', text: 'Powiedz „Cześć!” piskliwym głosem myszki.' },
  { id: 'c06', text: 'Zrób minę jak po zjedzeniu kwaśnej cytryny!' },
  { id: 'c07', text: 'Ziewnij wielkim, teatralnym ziewnięciem lwa.' },
  { id: 'c08', text: 'Pokaż uśmiech wielkiej gwiazdy filmowej!' },
  { id: 'c09', text: 'Zamrucz jak najszczęśliwszy kot na świecie.' },
  { id: 'c10', text: 'Zapowiedz swój ruch jak spiker w telewizji!' },
  { id: 'c11', text: 'Pokaż, jak kotek myje pyszczek łapkami.' },
  { id: 'c12', text: 'Pofaluj obiema rękami jak wesoła ośmiornica.' },
  { id: 'c13', text: 'Wystukaj palcami po stole cichy letni deszcz.' },
  { id: 'c14', text: 'Zastygnij jak posąg na 3 sekundy!' },
  { id: 'c15', text: 'Udawaj, że podnosisz wielki, ciężki głaz.' },
  { id: 'c16', text: 'Pogłaszcz się po głowie, a drugą ręką po brzuchu!' },
  { id: 'c17', text: 'Pokaż dłońmi po stole, jak skrada się kot.' },
  { id: 'c18', text: 'Zrób z palców „okulary” i rozejrzyj się jak detektyw.' },
  { id: 'c19', text: 'Przeciągnij się wysoko jak kot po długiej drzemce.' },
  { id: 'c20', text: 'Zrób elegancki królewski ukłon przed stołem.' },
  { id: 'c21', text: 'Podrap się za uchem dokładnie jak kotek!' },
  { id: 'c22', text: 'Pokaż kciuk w górę i mrugnij jednym okiem.' },
  { id: 'c23', text: 'Zagraj przez chwilę na niewidzialnej gitarze!' },
  { id: 'c24', text: 'Pomachaj jak król lub królowa na paradzie.' },
  { id: 'c25', text: 'Pokaż rękami, jak wielką rybę złapał Twój kot!' },
  { id: 'c26', text: 'Odlicz jak rakieta: „3, 2, 1, start!” i unieś ręce.' },
  { id: 'c27', text: 'Znajdź w pokoju 2 rzeczy w kolorze żółtym.' },
  { id: 'c28', text: 'Wskaż palcem coś okrągłego w pobliżu.' },
  { id: 'c29', text: 'Wymień 2 zwierzęta na literę „K”.' },
  { id: 'c30', text: 'Wymień 2 rzeczy miękkie jak koci kocyk.' },
  { id: 'c31', text: 'Wymyśl nowy koci przysmak — jaki ma smak?' },
  { id: 'c32', text: 'Gdyby Twój kot miał supermoc, jaka by to była?' },
  { id: 'c33', text: 'Wymyśl zabawne imię dla drugiego kota!' },
  { id: 'c34', text: 'Powiedz, jaki smak lodów jest najlepszy na świecie!' },
  { id: 'c35', text: 'Dokąd warto wysłać kota na wakacje? Powiedz!' },
  { id: 'c36', text: 'Udawaj, że łapiesz dłońmi mydlane bańki!' },
];

export const SMALL_STORIES: SurpriseStory[] = [
  { id: 's01', title: 'Koci bonus', text: 'Kotek znalazł starą monetę pod dywanem.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's02', title: 'Koci bonus', text: 'Kotek odkrył kryjówkę w dużym pudełku.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's03', title: 'Koci bonus', text: 'Kotek trafił na miskę świeżego mleka.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's04', title: 'Koci bonus', text: 'Kotek wypatrzył wiewiórkę za oknem.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's05', title: 'Koci bonus', text: 'Kotek złapał toczący się kłębek wełny.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's06', title: 'Koci bonus', text: 'Kotek znalazł lśniący kamyk na ścieżce.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's07', title: 'Koci bonus', text: 'Kotek bezbłędnie przeskoczył nad kałużą.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's08', title: 'Koci bonus', text: 'Kotek wypatrzył pierwszą gwiazdę na niebie.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's09', title: 'Koci bonus', text: 'Kotek zajął najlepszy fotel w pokoju.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's10', title: 'Koci bonus', text: 'Kotek znalazł zgubiony klucz w trawie.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's11', title: 'Koci bonus', text: 'Kotek bezszelestnie przeszedł po półce.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's12', title: 'Koci bonus', text: 'Kotek usłyszał wesoły śpiew ptaków.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's13', title: 'Koci bonus', text: 'Kotek wytropił ukrytą piłeczkę.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's14', title: 'Koci bonus', text: 'Kotek odkrył ciepłe miejsce w słońcu.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's15', title: 'Koci bonus', text: 'Kotek znalazł mały dzwoneczek do zabawy.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's16', title: 'Koci bonus', text: 'Kotek znalazł czterolistną koniczynę.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
];

export const CONSOLATION_STORIES: SurpriseStory[] = [
  { id: 's17', title: 'Koci bonus', text: 'Nie ma pary, ale jest zgubiony guzik!', tier: 'consolation', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's18', title: 'Koci bonus', text: 'Puste kości, ale kotek znalazł chrupek.', tier: 'consolation', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's19', title: 'Koci bonus', text: 'Bez pary, lecz kotek wypatrzył piórko.', tier: 'consolation', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's20', title: 'Koci bonus', text: 'Tym razem nic, ale jest ładna muszelka.', tier: 'consolation', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's21', title: 'Koci bonus', text: 'Kości uciekły, ale jest błyszczący koralik.', tier: 'consolation', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's22', title: 'Koci bonus', text: 'Kotek znalazł w kącie miękki sznurek.', tier: 'consolation', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
];

export const MEDIUM_STORIES: SurpriseStory[] = [
  { id: 's23', title: 'Koci bonus', text: 'Kotek znalazł mapę do ogrodu!', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's24', title: 'Koci bonus', text: 'Kotek odkrył schowek z przysmakami!', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's25', title: 'Koci bonus', text: 'Kotek wypatrzył jasną tęczę po deszczu!', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's26', title: 'Koci bonus', text: 'Kotek odkrył tajne przejście za zasłoną!', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's27', title: 'Koci bonus', text: 'Kotek zdobył pierwsze miejsce w mruczeniu!', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's28', title: 'Koci bonus', text: 'Kotek znalazł w ogrodzie złoty liść!', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's29', title: 'Koci bonus', text: 'W misce czekały dwie świeże rybki!', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's30', title: 'Koci bonus', text: 'Kotek odkrył skrót przez strych!', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
];

export const LARGE_STORIES: SurpriseStory[] = [
  { id: 's31', title: 'Koci bonus', text: 'Złota rybka spełnia jedno życzenie!', tier: 'large', effect: { kind: 'flat', points: 3 }, badgeText: '+3 pkt' },
  { id: 's32', title: 'Koci bonus', text: 'Kotek odkrył ukrytą skrzynię ze skarbem!', tier: 'large', effect: { kind: 'flat', points: 3 }, badgeText: '+3 pkt' },
  { id: 's33', title: 'Koci bonus', text: 'Wielkie szczęście! Spadła szczęśliwa gwiazda!', tier: 'large', effect: { kind: 'flat', points: 3 }, badgeText: '+3 pkt' },
  { id: 's34', title: 'Koci bonus', text: 'Podwójne szczęście! Ten rzut liczy się ×2!', tier: 'large', effect: { kind: 'double' }, badgeText: '×2 za rzut!' },
  { id: 's35', title: 'Koci bonus', text: 'Kotek dzieli się przysmakami ze wszystkimi!', tier: 'large', effect: { kind: 'all', pointsEach: 1 }, badgeText: '+1 pkt dla wszystkich' },
  { id: 's36', title: 'Koci bonus', text: 'Uczta w ogrodzie dla całej grupy!', tier: 'large', effect: { kind: 'all', pointsEach: 1 }, badgeText: '+1 pkt dla wszystkich' },
];

const EXCLUDED_BONUS_IDS = new Set<string>(['s34', 's35', 's36']);

// Active draw pool keeps s01–s33 only; s34–s36 stay in LARGE_STORIES for audio/manifest compatibility.
export const ACTIVE_LARGE_STORIES: SurpriseStory[] = LARGE_STORIES.filter(
  (s) => !EXCLUDED_BONUS_IDS.has(s.id)
);

function getRandomUnit(): number {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    cryptoObj.getRandomValues(buf);
    return buf[0] / 0x100000000;
  }
  return Math.random();
}

function shuffleFisherYates<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(getRandomUnit() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const RECENT_LIMITS = {
  challenges: Math.min(4, Math.floor(CHALLENGES.length / 2)), // 4 of 36
  small: Math.min(4, Math.floor(SMALL_STORIES.length / 2)), // 4 of 16
  consolation: Math.min(4, Math.floor(CONSOLATION_STORIES.length / 2)), // 3 of 6
  medium: Math.min(4, Math.floor(MEDIUM_STORIES.length / 2)), // 4 of 8
  large: Math.min(4, Math.floor(ACTIVE_LARGE_STORIES.length / 2)), // 1 of 3
};

// Balanced pacing & fairness constants
const BONUS_BASE_CHANCE = 0.24;
const BONUS_FAIRNESS_CHANCE = 0.55;
const BONUS_COOLDOWN_TURNS = 1;
const BONUS_PITY_TURNS = 5; // guaranteed when turnsSinceLastBonus >= 5

const TASK_BASE_CHANCE = 0.24;
const TASK_FAIRNESS_CHANCE = 0.55;
const TASK_AHEAD_MULTIPLIER = 0.35;
const TASK_COOLDOWN_TURNS = 2;
const TASK_PITY_ELIGIBLE_TURNS = 5; // guaranteed on 6th eligible turn without a task

function buildFreshDeckAvoidingRecent(allIds: string[], recentIds: string[]): string[] {
  const recentSet = new Set(recentIds);
  const fresh = shuffleFisherYates(allIds.filter((id) => !recentSet.has(id)));
  const deferred = shuffleFisherYates(allIds.filter((id) => recentSet.has(id)));
  return [...fresh, ...deferred];
}

function sanitizeDeck(
  deck: PersistentDeck | undefined,
  allIds: string[],
  recentLimit: number
): { deck: PersistentDeck; changed: boolean } {
  const validSet = new Set(allIds);
  const rawBag = Array.isArray(deck?.bag) ? deck.bag : [];
  const rawRecent = Array.isArray(deck?.recentIds) ? deck.recentIds : [];

  const seen = new Set<string>();
  const bag: string[] = [];
  for (const id of rawBag) {
    if (validSet.has(id) && !seen.has(id)) {
      seen.add(id);
      bag.push(id);
    }
  }
  const filteredRecent = rawRecent.filter((id) => validSet.has(id));
  const recentIds = filteredRecent.slice(-recentLimit);

  const bagChanged = !deck || bag.length !== rawBag.length;
  const recentChanged = !deck || recentIds.length !== rawRecent.length;

  if (bag.length === 0) {
    return {
      deck: {
        bag: buildFreshDeckAvoidingRecent(allIds, recentIds),
        recentIds,
      },
      changed: true,
    };
  }
  return {
    deck: { bag, recentIds },
    changed: bagChanged || recentChanged,
  };
}

function getOrInitPersistentDecks(): PersistentEventDecks {
  const saved = loadPersistentEventDecks();
  const challengesRes = sanitizeDeck(
    saved?.challenges,
    CHALLENGES.map((c) => c.id),
    RECENT_LIMITS.challenges
  );
  const smallRes = sanitizeDeck(
    saved?.small,
    SMALL_STORIES.map((s) => s.id),
    RECENT_LIMITS.small
  );
  const consolationRes = sanitizeDeck(
    saved?.consolation,
    CONSOLATION_STORIES.map((s) => s.id),
    RECENT_LIMITS.consolation
  );
  const mediumRes = sanitizeDeck(
    saved?.medium,
    MEDIUM_STORIES.map((s) => s.id),
    RECENT_LIMITS.medium
  );
  const largeRes = sanitizeDeck(
    saved?.large,
    ACTIVE_LARGE_STORIES.map((s) => s.id),
    RECENT_LIMITS.large
  );

  const decks: PersistentEventDecks = {
    challenges: challengesRes.deck,
    small: smallRes.deck,
    consolation: consolationRes.deck,
    medium: mediumRes.deck,
    large: largeRes.deck,
  };

  if (
    !saved ||
    challengesRes.changed ||
    smallRes.changed ||
    consolationRes.changed ||
    mediumRes.changed ||
    largeRes.changed
  ) {
    savePersistentEventDecks(decks);
  }
  return decks;
}

/**
 * Draws a single unique item from the persistent Fisher-Yates deck.
 * Never repeats within a deck until 100% of the pool has been exhausted,
 * then reshuffles keeping `recentIds` away from the front of the new deck.
 * Always persists updated bag & recentIds to localStorage (with in-memory fallback).
 */
function drawFromPersistentDeck(
  key: keyof PersistentEventDecks,
  allIds: string[],
  allowedIds: string[],
  recentLimit: number
): { id: string; nextBag: string[] } {
  const decks = getOrInitPersistentDecks();
  const allowedSet = new Set(allowedIds);
  const deck = sanitizeDeck(decks[key], allIds, recentLimit).deck;

  let idx = deck.bag.findIndex((id) => allowedSet.has(id));
  let bag = deck.bag;

  if (idx === -1) {
    // 100% of allowed items in current bag were exhausted — reshuffle full pool avoiding recentIds at start
    bag = buildFreshDeckAvoidingRecent(allIds, deck.recentIds);
    idx = bag.findIndex((id) => allowedSet.has(id));
    if (idx === -1) {
      bag = shuffleFisherYates(allIds);
      idx = 0;
    }
  }

  const [id] = bag.splice(idx, 1);
  const nextRecent = [...deck.recentIds.filter((r) => r !== id), id].slice(-recentLimit);

  decks[key] = {
    bag,
    recentIds: nextRecent,
  };
  savePersistentEventDecks(decks);

  return { id, nextBag: [...bag] };
}

export function createInitialEventState(playerIds: readonly string[] = []): EventBagState {
  const decks = getOrInitPersistentDecks();
  const turnsSinceLastBonusByPlayer: Record<string, number> = {};
  const turnsSinceLastTaskByPlayer: Record<string, number> = {};
  const eligibleTurnsSinceLastTaskByPlayer: Record<string, number> = {};
  const largeBonusCountByPlayer: Record<string, number> = {};
  for (const id of playerIds) {
    turnsSinceLastBonusByPlayer[id] = BONUS_COOLDOWN_TURNS;
    turnsSinceLastTaskByPlayer[id] = TASK_COOLDOWN_TURNS;
    eligibleTurnsSinceLastTaskByPlayer[id] = 0;
    largeBonusCountByPlayer[id] = 0;
  }
  return {
    challengeBag: [...decks.challenges.bag],
    challengeLastPlayerId: null,
    challengeGlobalCooldown: false,
    turnsSinceChallenge: TASK_COOLDOWN_TURNS,
    turnsSinceLastBonus: BONUS_COOLDOWN_TURNS,
    turnsSinceLastTask: TASK_COOLDOWN_TURNS,
    eligibleTurnsSinceLastTask: 0,
    turnsSinceLastBonusByPlayer,
    turnsSinceLastTaskByPlayer,
    eligibleTurnsSinceLastTaskByPlayer,
    hadTaskThisTurn: false,
    bonusCountByPlayer: {},
    largeBonusCountByPlayer,
    taskCountByPlayer: {},
    smallStoryBag: [...decks.small.bag],
    mediumStoryBag: [...decks.medium.bag],
    largeStoryBag: [...decks.large.bag],
    consolationStoryBag: [...decks.consolation.bag],
  };
}

function getSafeRecord(rec: Record<string, number> | undefined): Record<string, number> {
  return rec && typeof rec === 'object' ? rec : {};
}

function getSafePlayerTaskCounter(state: EventBagState, playerId: string): number {
  const map = state.turnsSinceLastTaskByPlayer;
  if (map && typeof map === 'object' && typeof map[playerId] === 'number') {
    return map[playerId];
  }
  if (typeof state.turnsSinceLastTask === 'number') return state.turnsSinceLastTask;
  if (typeof state.turnsSinceChallenge === 'number') return state.turnsSinceChallenge;
  return TASK_COOLDOWN_TURNS;
}

function getSafePlayerEligibleTaskCounter(state: EventBagState, playerId: string): number {
  const map = state.eligibleTurnsSinceLastTaskByPlayer;
  if (map && typeof map === 'object' && typeof map[playerId] === 'number') {
    return map[playerId];
  }
  if (typeof state.eligibleTurnsSinceLastTask === 'number') return state.eligibleTurnsSinceLastTask;
  return 0;
}

function getSafePlayerBonusCounter(state: EventBagState, playerId: string): number {
  const map = state.turnsSinceLastBonusByPlayer;
  if (map && typeof map === 'object' && typeof map[playerId] === 'number') {
    return map[playerId];
  }
  if (typeof state.turnsSinceLastBonus === 'number') return state.turnsSinceLastBonus;
  return BONUS_COOLDOWN_TURNS;
}

function getSafeBonusCounts(state: EventBagState): Record<string, number> {
  return getSafeRecord(state.bonusCountByPlayer);
}

function getSafeTaskCounts(state: EventBagState): Record<string, number> {
  return getSafeRecord(state.taskCountByPlayer);
}

export function maybeDrawChallenge(
  state: EventBagState,
  playerId: string,
  _playerCount: number,
  opts?: {
    isSpecialRoundStart?: boolean;
    isEndgame?: boolean;
    playerCompletedTurns?: number;
    allPlayerIds?: string[];
  }
): { challenge: ChallengeCard | null; nextState: EventBagState } {
  const turnsSinceLastTask = getSafePlayerTaskCounter(state, playerId);
  const eligibleTurnsSinceLastTask = getSafePlayerEligibleTaskCounter(state, playerId);
  const taskCooldownMap = getSafeRecord(state.turnsSinceLastTaskByPlayer);
  const eligibleTaskMap = getSafeRecord(state.eligibleTurnsSinceLastTaskByPlayer);
  const taskCounts = getSafeTaskCounts(state);
  const bonusCounts = getSafeBonusCounts(state);
  const turnsSinceLastBonus = getSafePlayerBonusCounter(state, playerId);

  // Skip task on Turn 1 of a Special Round so two major modals never stack back-to-back
  if (opts?.isSpecialRoundStart) {
    const nextTurns = turnsSinceLastTask + 1;
    return {
      challenge: null,
      nextState: {
        ...state,
        turnsSinceLastTaskByPlayer: { ...taskCooldownMap, [playerId]: nextTurns },
        eligibleTurnsSinceLastTaskByPlayer: {
          ...eligibleTaskMap,
          [playerId]: eligibleTurnsSinceLastTask,
        },
        hadTaskThisTurn: false,
        taskCountByPlayer: taskCounts,
        challengeGlobalCooldown: false,
      },
    };
  }

  const isEndgame = Boolean(opts?.isEndgame);
  const playerBonusCount = bonusCounts[playerId] ?? 0;

  // Give priority to a rescue Koci bonus in endgame (someone at TARGET_SCORE - 4+) if this player still has 0 bonuses
  const bonusUrgent =
    isEndgame && playerBonusCount === 0 && turnsSinceLastBonus >= BONUS_COOLDOWN_TURNS;

  const blockedByCooldown = turnsSinceLastTask < TASK_COOLDOWN_TURNS;

  if (blockedByCooldown || bonusUrgent) {
    const nextTurns = turnsSinceLastTask + 1;
    return {
      challenge: null,
      nextState: {
        ...state,
        turnsSinceLastTaskByPlayer: { ...taskCooldownMap, [playerId]: nextTurns },
        eligibleTurnsSinceLastTaskByPlayer: {
          ...eligibleTaskMap,
          [playerId]: eligibleTurnsSinceLastTask,
        },
        hadTaskThisTurn: false,
        taskCountByPlayer: taskCounts,
        challengeGlobalCooldown: false,
      },
    };
  }

  const playerTaskCount = taskCounts[playerId] ?? 0;
  const totalTasksAtTable = Object.values(taskCounts).reduce((sum, n) => sum + n, 0);
  const minTasksAtTable =
    opts?.allPlayerIds && opts.allPlayerIds.length > 0
      ? Math.min(...opts.allPlayerIds.map((id) => taskCounts[id] ?? 0))
      : 0;

  const forceEndgameTask = isEndgame && playerTaskCount === 0;
  const forcePity = eligibleTurnsSinceLastTask >= TASK_PITY_ELIGIBLE_TURNS;

  const getsTaskFairnessBoost =
    playerTaskCount === 0 &&
    (opts?.playerCompletedTurns ?? 0) >= 2 &&
    totalTasksAtTable >= 1;
  const isAheadOnTasks = playerTaskCount > minTasksAtTable;

  const triggerChance = getsTaskFairnessBoost
    ? TASK_FAIRNESS_CHANCE
    : isAheadOnTasks
    ? TASK_BASE_CHANCE * TASK_AHEAD_MULTIPLIER
    : TASK_BASE_CHANCE;

  const shouldTrigger = forceEndgameTask || forcePity || Math.random() < triggerChance;

  if (!shouldTrigger) {
    const nextTurns = turnsSinceLastTask + 1;
    return {
      challenge: null,
      nextState: {
        ...state,
        turnsSinceLastTaskByPlayer: { ...taskCooldownMap, [playerId]: nextTurns },
        eligibleTurnsSinceLastTaskByPlayer: {
          ...eligibleTaskMap,
          [playerId]: eligibleTurnsSinceLastTask + 1,
        },
        hadTaskThisTurn: false,
        taskCountByPlayer: taskCounts,
        challengeGlobalCooldown: false,
      },
    };
  }

  const allIds = CHALLENGES.map((c) => c.id);
  const { id, nextBag } = drawFromPersistentDeck(
    'challenges',
    allIds,
    allIds,
    RECENT_LIMITS.challenges
  );
  const challenge = CHALLENGES.find((c) => c.id === id) ?? CHALLENGES[0];
  const nextTaskCounts: Record<string, number> = {
    ...taskCounts,
    [playerId]: playerTaskCount + 1,
  };

  return {
    challenge,
    nextState: {
      ...state,
      challengeBag: nextBag,
      challengeLastPlayerId: playerId,
      challengeGlobalCooldown: false,
      turnsSinceLastTaskByPlayer: { ...taskCooldownMap, [playerId]: 0 },
      eligibleTurnsSinceLastTaskByPlayer: { ...eligibleTaskMap, [playerId]: 0 },
      hadTaskThisTurn: true,
      taskCountByPlayer: nextTaskCounts,
    },
  };
}

export function maybeDrawSurprise(
  state: EventBagState,
  opts: {
    isMiss: boolean;
    isQuad: boolean;
    playerId: string;
    playerCompletedTurns: number;
    playerCount: number;
    hadTaskThisTurn?: boolean;
    isEndgame?: boolean;
  }
): { story: SurpriseStory | null; nextState: EventBagState } {
  const playerId = opts.playerId;
  const turnsSinceLastBonus = getSafePlayerBonusCounter(state, playerId);
  const bonusCooldownMap = getSafeRecord(state.turnsSinceLastBonusByPlayer);
  const bonusCounts = getSafeBonusCounts(state);
  const hadTask = Boolean(opts.hadTaskThisTurn || state.hadTaskThisTurn);

  // Hard rule: never trigger both Zadanie and Koci bonus in the same turn (still advance THIS player's pity counter!)
  if (hadTask) {
    return {
      story: null,
      nextState: {
        ...state,
        turnsSinceLastBonusByPlayer: {
          ...bonusCooldownMap,
          [playerId]: turnsSinceLastBonus + 1,
        },
        bonusCountByPlayer: bonusCounts,
      },
    };
  }

  // Quad already grants its automatic +2 pkt jackpot bonus — skip extra modal & advance THIS player's pity counter
  if (opts.isQuad) {
    return {
      story: null,
      nextState: {
        ...state,
        turnsSinceLastBonusByPlayer: {
          ...bonusCooldownMap,
          [playerId]: turnsSinceLastBonus + 1,
        },
        bonusCountByPlayer: bonusCounts,
      },
    };
  }

  // Enforce at least 1 own turn cooldown between consecutive bonuses for this player
  if (turnsSinceLastBonus < BONUS_COOLDOWN_TURNS) {
    return {
      story: null,
      nextState: {
        ...state,
        turnsSinceLastBonusByPlayer: {
          ...bonusCooldownMap,
          [playerId]: turnsSinceLastBonus + 1,
        },
        bonusCountByPlayer: bonusCounts,
      },
    };
  }

  const playerBonusCount = bonusCounts[playerId] ?? 0;
  const totalBonusesAtTable = Object.values(bonusCounts).reduce((sum, n) => sum + n, 0);
  const getsFairnessBoost =
    playerBonusCount === 0 && opts.playerCompletedTurns >= 2 && totalBonusesAtTable >= 1;

  const isEndgameRescueWindow = Boolean(opts.isEndgame);
  const forceEndgameBonus =
    isEndgameRescueWindow && playerBonusCount === 0 && opts.playerCompletedTurns >= 2;

  const triggerChance = getsFairnessBoost ? BONUS_FAIRNESS_CHANCE : BONUS_BASE_CHANCE;
  const forcePity = turnsSinceLastBonus >= BONUS_PITY_TURNS;

  if (!forceEndgameBonus && !forcePity && Math.random() >= triggerChance) {
    return {
      story: null,
      nextState: {
        ...state,
        turnsSinceLastBonusByPlayer: {
          ...bonusCooldownMap,
          [playerId]: turnsSinceLastBonus + 1,
        },
        bonusCountByPlayer: bonusCounts,
      },
    };
  }

  const nextBonusCounts: Record<string, number> = {
    ...bonusCounts,
    [playerId]: playerBonusCount + 1,
  };
  const nextBonusCooldownMap: Record<string, number> = {
    ...bonusCooldownMap,
    [playerId]: 0,
  };

  if (opts.isMiss) {
    const allIds = CONSOLATION_STORIES.map((s) => s.id);
    const { id, nextBag } = drawFromPersistentDeck(
      'consolation',
      allIds,
      allIds,
      RECENT_LIMITS.consolation
    );
    const story = CONSOLATION_STORIES.find((s) => s.id === id) ?? CONSOLATION_STORIES[0];
    return {
      story,
      nextState: {
        ...state,
        consolationStoryBag: nextBag,
        turnsSinceLastBonusByPlayer: nextBonusCooldownMap,
        bonusCountByPlayer: nextBonusCounts,
      },
    };
  }

  const largeBonusCounts = getSafeRecord(state.largeBonusCountByPlayer);
  const playerLargeCount = largeBonusCounts[playerId] ?? 0;

  const roll = Math.random();
  if (roll < 0.68) {
    const allIds = SMALL_STORIES.map((s) => s.id);
    const { id, nextBag } = drawFromPersistentDeck(
      'small',
      allIds,
      allIds,
      RECENT_LIMITS.small
    );
    const story = SMALL_STORIES.find((s) => s.id === id) ?? SMALL_STORIES[0];
    return {
      story,
      nextState: {
        ...state,
        smallStoryBag: nextBag,
        turnsSinceLastBonusByPlayer: nextBonusCooldownMap,
        bonusCountByPlayer: nextBonusCounts,
      },
    };
  }

  // Cap large (+3 pkt) bonuses to max 1 per player per match; repeat rolls downgrade to medium (+2 pkt) without consuming decks.large
  if (roll < 0.94 || playerLargeCount >= 1) {
    const allIds = MEDIUM_STORIES.map((s) => s.id);
    const { id, nextBag } = drawFromPersistentDeck(
      'medium',
      allIds,
      allIds,
      RECENT_LIMITS.medium
    );
    const story = MEDIUM_STORIES.find((s) => s.id === id) ?? MEDIUM_STORIES[0];
    return {
      story,
      nextState: {
        ...state,
        mediumStoryBag: nextBag,
        turnsSinceLastBonusByPlayer: nextBonusCooldownMap,
        bonusCountByPlayer: nextBonusCounts,
      },
    };
  }

  // Draw only from active large stories (s31–s33); s34–s36 are excluded from the active pool
  const allLargeIds = ACTIVE_LARGE_STORIES.map((s) => s.id);

  const { id, nextBag } = drawFromPersistentDeck(
    'large',
    allLargeIds,
    allLargeIds,
    RECENT_LIMITS.large
  );
  const story = ACTIVE_LARGE_STORIES.find((s) => s.id === id) ?? ACTIVE_LARGE_STORIES[0];
  return {
    story,
    nextState: {
      ...state,
      largeStoryBag: nextBag,
      turnsSinceLastBonusByPlayer: nextBonusCooldownMap,
      bonusCountByPlayer: nextBonusCounts,
      largeBonusCountByPlayer: {
        ...largeBonusCounts,
        [playerId]: playerLargeCount + 1,
      },
    },
  };
}
