import type { ChallengeCard, EventBagState, SurpriseStory } from './types';

export interface ChallengeTemplate {
  id: string;
  text: string;
  icon: string;
}

export const CHALLENGES: ChallengeTemplate[] = [
  { id: 'c01', text: 'Rzuć kostkami słabszą ręką.', icon: 'hand' },
  { id: 'c02', text: 'Zamknij jedno oko i rzuć kostkami.', icon: 'eye' },
  { id: 'c03', text: 'Zrób jedno głośne „miau!” przed rzutem.', icon: 'cat' },
  { id: 'c04', text: 'Jedną ręką złap się za ucho, a drugą rzuć kostki.', icon: 'ear' },
  { id: 'c05', text: 'Rzuć kostkami, dotykając palcem czubka nosa drugą ręką.', icon: 'smile' },
  { id: 'c06', text: 'Przed rzutem poruszaj uszami lub brwiami jak zaciekawiony kotek.', icon: 'sparkles' },
  { id: 'c07', text: 'Ułóż kostki w dłoniach jak w kubeczku, potrząśnij 3 razy jak mruczący kot i rzuć.', icon: 'dices' },
  { id: 'c08', text: 'Rzuć kostkami z dłonią ułożoną nad głową (delikatnie w dół na stół).', icon: 'arrow-down' },
  { id: 'c09', text: 'Najpierw wyszeptaj „szczęśliwe kostki”, potem rzuć.', icon: 'message' },
  { id: 'c10', text: 'Policz na głos do 3 jak robot i rzuć na „trzy!”.', icon: 'bot' },
  { id: 'c11', text: 'Zrób najsłodszą kocią minkę, zanim kostki się zatrzymają.', icon: 'heart' },
  { id: 'c12', text: 'Złap się drugą ręką za brodę jak kotek-detektyw i rzuć.', icon: 'search' },
  { id: 'c13', text: 'Delikatnie dmuchnij w dłonie przed rzutem na szczęście.', icon: 'wind' },
  { id: 'c14', text: 'Przed rzutem uklep dłonią stół 3 razy jak kotek ugniatający kocyk.', icon: 'hand' },
  { id: 'c15', text: 'Rzuć kostkami, trzymając łokieć ręki rzucającej blisko brzucha.', icon: 'smile' },
  { id: 'c16', text: 'Przełóż jedną kostkę z ręki do ręki za plecami, zanim rzucisz wszystkie.', icon: 'repeat' },
  { id: 'c17', text: 'Ziewnij szeroko jak śpiący kotek, a potem rzuć.', icon: 'moon' },
  { id: 'c18', text: 'Załóż jedną rękę na ramię (jak przytulenie) i rzuć drugą ręką.', icon: 'heart' },
  { id: 'c19', text: 'Zanim rzucisz, powiedz nazwę swojego ulubionego smakołyku.', icon: 'cookie' },
  { id: 'c20', text: 'Rzuć bardzo wolno i delikatnie, żeby kostki prawie nie zrobiły hałasu (skradanie kota).', icon: 'feather' },
  { id: 'c21', text: 'Złap się drugą ręką za przeciwny nadgarstek i wykonaj rzut.', icon: 'hand' },
  { id: 'c22', text: 'Zamknij oczy na sekundę, weź głęboki oddech, otwórz oczy i rzuć.', icon: 'sun' },
  { id: 'c23', text: 'Zrób krótki ukłon przed stołem i dopiero rzuć kostkami.', icon: 'crown' },
  { id: 'c24', text: 'Najpierw dotknij palcem ramienia osoby po lewej, potem rzuć.', icon: 'users' },
];

export const SMALL_STORIES: SurpriseStory[] = [
  { id: 's01', title: 'Kocia Niespodzianka!', text: 'Twój kotek znalazł błyszczącą monetę pod dywanem.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's02', title: 'Kocia Niespodzianka!', text: 'Ciepły promień słońca na parapecie dodał Ci energii.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's03', title: 'Kocia Niespodzianka!', text: 'Kotek wpadł na miskę ze świeżym mlekiem.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's04', title: 'Kocia Niespodzianka!', text: 'Znalazłeś w trawie czterolistną koniczynę dla kociaków.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's05', title: 'Kocia Niespodzianka!', text: 'Sąsiad rzucił Ci nowy kłębek wełny do zabawy.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's06', title: 'Kocia Niespodzianka!', text: 'Zwinny skok prosto do kartonowego pudełka bez zwalania go!', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's07', title: 'Kocia Niespodzianka!', text: 'Motyl usiadł Ci na nosku i przyniósł szczęście.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's08', title: 'Kocia Niespodzianka!', text: 'Kotek usłyszał szelest ulubionej paczki przysmaków.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's09', title: 'Kocia Niespodzianka!', text: 'Udane polowanie na promyk laserka!', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's10', title: 'Kocia Niespodzianka!', text: 'Krótka drzemka w miękkim kocyku zregenerowała łapki.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
];

export const CONSOLATION_STORIES: SurpriseStory[] = [
  { id: 's11', title: 'Kocie Pocieszenie!', text: 'Nie ma pary, ale kotek znalazł zgubiony guzik szczęścia.', tier: 'consolation', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's12', title: 'Kocie Pocieszenie!', text: 'Kostki uciekły, jednak przy okazji kotek wytropił chrupek pod kanapą.', tier: 'consolation', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's13', title: 'Kocie Pocieszenie!', text: 'Puste łapki, ale wędrujący wróbelek podrzucił Ci piórko.', tier: 'consolation', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
];

export const MEDIUM_STORIES: SurpriseStory[] = [
  { id: 's14', title: 'Koci Skarb!', text: 'Tajemnicze pudełko w ogrodzie kryło garść kocich skarbów.', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's15', title: 'Złota Karma!', text: 'Znalazłeś ukrytą szafkę ze złotą karmą.', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's16', title: 'Sucha Łapka!', text: 'Przejście suchą łapką obok wielkiej kałuży bez zmoczenia!', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's17', title: 'Mistrz Mruczenia!', text: 'Twój kotek wygrał podwórkowy konkurs głośnego mruczenia.', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
];

export const LARGE_STORIES: SurpriseStory[] = [
  { id: 's18', title: 'Złota Rybka!', text: 'Złota Rybka spełniła kocie życzenie w fontannie!', tier: 'large', effect: { kind: 'flat', points: 3 }, badgeText: '+3 pkt' },
  { id: 's19', title: 'Sekretna Spiżarnia!', text: 'Kotek odkrył sekretną spiżarnię z przysmakami i dzieli się z całą ekipą!', tier: 'large', effect: { kind: 'all', pointsEach: 1 }, badgeText: '+1 pkt dla wszystkich!' },
  { id: 's20', title: 'Koci Rzut Mistrza!', text: 'Niesamowite! Podwajasz punkty zdobyte w tej turze!', tier: 'large', effect: { kind: 'double' }, badgeText: '2× punkty!' },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function drawFromBag(
  currentBag: string[],
  allIds: string[]
): { id: string; nextBag: string[] } {
  const refillThreshold = Math.max(1, Math.floor(allIds.length * 0.2));
  let bag = currentBag.length <= refillThreshold ? shuffle(allIds) : [...currentBag];
  if (bag.length === 0) bag = shuffle(allIds);
  const id = bag.shift()!;
  return { id, nextBag: bag };
}

export function createInitialEventState(): EventBagState {
  return {
    challengeBag: shuffle(CHALLENGES.map((c) => c.id)),
    challengeLastPlayerId: null,
    challengeGlobalCooldown: false,
    turnsSinceChallenge: 0,
    smallStoryBag: shuffle(SMALL_STORIES.map((s) => s.id)),
    mediumStoryBag: shuffle(MEDIUM_STORIES.map((s) => s.id)),
    largeStoryBag: shuffle(LARGE_STORIES.map((s) => s.id)),
    consolationStoryBag: shuffle(CONSOLATION_STORIES.map((s) => s.id)),
  };
}

export function maybeDrawChallenge(
  state: EventBagState,
  playerId: string,
  playerCount: number
): { challenge: ChallengeCard | null; nextState: EventBagState } {
  // Never 2 rolls in a row globally, and never 2 times in a row for same player (when >1 player)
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

  // Pity timer: if 5 consecutive rolls had no challenge, 100% chance on the 6th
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

  const { id, nextBag } = drawFromBag(
    state.challengeBag,
    CHALLENGES.map((c) => c.id)
  );
  const template = CHALLENGES.find((c) => c.id === id) ?? CHALLENGES[0];
  const isGolden = Math.random() < 1 / 3;

  return {
    challenge: {
      id: template.id,
      text: template.text,
      icon: template.icon,
      isGolden,
    },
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
  hadGoldenChallengeThisTurn: boolean
): { story: SurpriseStory | null; nextState: EventBagState } {
  // Rule: never show both Golden Challenge points AND story surprise on the same turn
  if (hadGoldenChallengeThisTurn) {
    return { story: null, nextState: state };
  }

  const triggerChance = isMiss ? 0.15 : 0.24;
  if (Math.random() >= triggerChance) {
    return { story: null, nextState: state };
  }

  if (isMiss) {
    // On miss: consolation stories (+1) mostly, or small chance of general story converted cleanly
    const { id, nextBag } = drawFromBag(
      state.consolationStoryBag,
      CONSOLATION_STORIES.map((s) => s.id)
    );
    const story = CONSOLATION_STORIES.find((s) => s.id === id) ?? CONSOLATION_STORIES[0];
    return {
      story,
      nextState: { ...state, consolationStoryBag: nextBag },
    };
  }

  // Weight distribution: 70% small, 22% medium, 8% large
  const roll = Math.random();
  if (roll < 0.7) {
    const { id, nextBag } = drawFromBag(
      state.smallStoryBag,
      SMALL_STORIES.map((s) => s.id)
    );
    const story = SMALL_STORIES.find((s) => s.id === id) ?? SMALL_STORIES[0];
    return { story, nextState: { ...state, smallStoryBag: nextBag } };
  }

  if (roll < 0.92) {
    const { id, nextBag } = drawFromBag(
      state.mediumStoryBag,
      MEDIUM_STORIES.map((s) => s.id)
    );
    const story = MEDIUM_STORIES.find((s) => s.id === id) ?? MEDIUM_STORIES[0];
    return { story, nextState: { ...state, mediumStoryBag: nextBag } };
  }

  const { id, nextBag } = drawFromBag(
    state.largeStoryBag,
    LARGE_STORIES.map((s) => s.id)
  );
  const story = LARGE_STORIES.find((s) => s.id === id) ?? LARGE_STORIES[0];
  return { story, nextState: { ...state, largeStoryBag: nextBag } };
}
