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

function shuffleFisherYates<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const RECENT_LIMITS = {
  challenges: 8,
  small: 8,
  consolation: 3,
  medium: 4,
  large: 2,
};

function buildFreshDeckAvoidingRecent(allIds: string[], recentIds: string[]): string[] {
  const recentSet = new Set(recentIds);
  const fresh = shuffleFisherYates(allIds.filter((id) => !recentSet.has(id)));
  const deferred = shuffleFisherYates(allIds.filter((id) => recentSet.has(id)));
  return [...fresh, ...deferred];
}

function sanitizeDeck(deck: PersistentDeck | undefined, allIds: string[], recentLimit: number): PersistentDeck {
  const validSet = new Set(allIds);
  const seen = new Set<string>();
  const bag: string[] = [];
  for (const id of deck?.bag ?? []) {
    if (validSet.has(id) && !seen.has(id)) {
      seen.add(id);
      bag.push(id);
    }
  }
  const recentIds = (deck?.recentIds ?? [])
    .filter((id) => validSet.has(id))
    .slice(-recentLimit);
  if (bag.length === 0) {
    return {
      bag: buildFreshDeckAvoidingRecent(allIds, recentIds),
      recentIds,
    };
  }
  return { bag, recentIds };
}

function getOrInitPersistentDecks(): PersistentEventDecks {
  const saved = loadPersistentEventDecks();
  const decks: PersistentEventDecks = {
    challenges: sanitizeDeck(
      saved?.challenges,
      CHALLENGES.map((c) => c.id),
      RECENT_LIMITS.challenges
    ),
    small: sanitizeDeck(
      saved?.small,
      SMALL_STORIES.map((s) => s.id),
      RECENT_LIMITS.small
    ),
    consolation: sanitizeDeck(
      saved?.consolation,
      CONSOLATION_STORIES.map((s) => s.id),
      RECENT_LIMITS.consolation
    ),
    medium: sanitizeDeck(
      saved?.medium,
      MEDIUM_STORIES.map((s) => s.id),
      RECENT_LIMITS.medium
    ),
    large: sanitizeDeck(
      saved?.large,
      LARGE_STORIES.map((s) => s.id),
      RECENT_LIMITS.large
    ),
  };
  if (!saved) {
    savePersistentEventDecks(decks);
  }
  return decks;
}

/**
 * Draws a single unique item from the persistent Fisher-Yates deck.
 * Never repeats within a deck until 100% of the pool has been exhausted,
 * then reshuffles keeping `recentIds` away from the front of the new deck.
 * Always persists updated bag & recentIds to localStorage.
 */
function drawFromPersistentDeck(
  key: keyof PersistentEventDecks,
  allIds: string[],
  allowedIds: string[],
  recentLimit: number
): { id: string; nextBag: string[] } {
  const decks = getOrInitPersistentDecks();
  const allowedSet = new Set(allowedIds);
  const deck = sanitizeDeck(decks[key], allIds, recentLimit);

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

export function createInitialEventState(): EventBagState {
  const decks = getOrInitPersistentDecks();
  return {
    challengeBag: [...decks.challenges.bag],
    challengeLastPlayerId: null,
    challengeGlobalCooldown: false,
    turnsSinceChallenge: 0,
    smallStoryBag: [...decks.small.bag],
    mediumStoryBag: [...decks.medium.bag],
    largeStoryBag: [...decks.large.bag],
    consolationStoryBag: [...decks.consolation.bag],
  };
}

export function maybeDrawChallenge(
  state: EventBagState,
  playerId: string,
  playerCount: number
): { challenge: ChallengeCard | null; nextState: EventBagState } {
  const blockedByGlobal = state.challengeGlobalCooldown;
  const blockedByPlayer = playerCount > 1 && state.challengeLastPlayerId === playerId;

  if (blockedByGlobal || blockedByPlayer) {
    return {
      challenge: null,
      nextState: {
        ...state,
        challengeGlobalCooldown: false,
        turnsSinceChallenge: state.turnsSinceChallenge + 1,
      },
    };
  }

  const forcePity = state.turnsSinceChallenge >= 5;
  const shouldTrigger = forcePity || Math.random() < 0.28;

  if (!shouldTrigger) {
    return {
      challenge: null,
      nextState: {
        ...state,
        challengeGlobalCooldown: false,
        turnsSinceChallenge: state.turnsSinceChallenge + 1,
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

  return {
    challenge,
    nextState: {
      ...state,
      challengeBag: nextBag,
      challengeLastPlayerId: playerId,
      challengeGlobalCooldown: true,
      turnsSinceChallenge: 0,
    },
  };
}

export function maybeDrawSurprise(
  state: EventBagState,
  isMiss: boolean,
  hadChallengeThisTurn: boolean,
  playerCount: number
): { story: SurpriseStory | null; nextState: EventBagState } {
  // Max 1 special card per turn (if a calm task appeared before the roll, skip bonus card)
  if (hadChallengeThisTurn) {
    return { story: null, nextState: state };
  }

  const triggerChance = isMiss ? 0.15 : 0.24;
  if (Math.random() >= triggerChance) {
    return { story: null, nextState: state };
  }

  if (isMiss) {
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
      nextState: { ...state, consolationStoryBag: nextBag },
    };
  }

  const roll = Math.random();
  if (roll < 0.7) {
    const allIds = SMALL_STORIES.map((s) => s.id);
    const { id, nextBag } = drawFromPersistentDeck(
      'small',
      allIds,
      allIds,
      RECENT_LIMITS.small
    );
    const story = SMALL_STORIES.find((s) => s.id === id) ?? SMALL_STORIES[0];
    return { story, nextState: { ...state, smallStoryBag: nextBag } };
  }

  if (roll < 0.92) {
    const allIds = MEDIUM_STORIES.map((s) => s.id);
    const { id, nextBag } = drawFromPersistentDeck(
      'medium',
      allIds,
      allIds,
      RECENT_LIMITS.medium
    );
    const story = MEDIUM_STORIES.find((s) => s.id === id) ?? MEDIUM_STORIES[0];
    return { story, nextState: { ...state, mediumStoryBag: nextBag } };
  }

  // In solo mode, exclude group stories #35 (s35) and #36 (s36) without losing them from persistent deck
  const allLargeIds = LARGE_STORIES.map((s) => s.id);
  const allowedLarge =
    playerCount <= 1
      ? LARGE_STORIES.filter((s) => s.effect.kind !== 'all')
      : LARGE_STORIES;
  const allowedIds = allowedLarge.map((s) => s.id);

  const { id, nextBag } = drawFromPersistentDeck(
    'large',
    allLargeIds,
    allowedIds,
    RECENT_LIMITS.large
  );
  const story = allowedLarge.find((s) => s.id === id) ?? allowedLarge[0];
  return { story, nextState: { ...state, largeStoryBag: nextBag } };
}
