import type { ChallengeCard, EventBagState, SurpriseStory } from './types';

export interface ChallengeTemplate {
  id: string;
  text: string;
  icon: string;
}

export const CHALLENGES: ChallengeTemplate[] = [
  { id: 'c01', text: 'Weź jeden głęboki oddech. Rzuć.', icon: 'wind' },
  { id: 'c02', text: 'Zamknij oczy na sekundę. Uśmiechnij się i rzuć.', icon: 'smile' },
  { id: 'c03', text: 'Policz w myśli do 3. Rzuć.', icon: 'dices' },
  { id: 'c04', text: 'Dmuchnij lekko w dłonie. Rzuć.', icon: 'wind' },
  { id: 'c05', text: 'Rzuć bardzo cicho, jak kotek.', icon: 'feather' },
  { id: 'c06', text: 'Rzuć drugą ręką, powoli.', icon: 'hand' },
  { id: 'c07', text: 'Pogłaszcz kości w dłoni. Rzuć.', icon: 'heart' },
  { id: 'c08', text: 'Potrząśnij kośćmi cicho 3 razy. Rzuć.', icon: 'dices' },
  { id: 'c09', text: 'Wyszeptaj „miłego rzutu”. Rzuć.', icon: 'message' },
  { id: 'c10', text: 'Usiądź prosto i wygodnie. Rzuć.', icon: 'smile' },
  { id: 'c11', text: 'Połóż drugą rękę na brzuchu i rzuć.', icon: 'hand' },
  { id: 'c12', text: 'Zrób ciche „miau” i rzuć.', icon: 'cat' },
  { id: 'c13', text: 'Rzuć powoli, nie spiesz się.', icon: 'feather' },
  { id: 'c14', text: 'Uśmiechnij się ciepło i rzuć.', icon: 'smile' },
  { id: 'c15', text: 'Przeciągnij się lekko jak kotek. Rzuć.', icon: 'cat' },
  { id: 'c16', text: 'Ziewnij szeroko jak śpiący kotek. Rzuć.', icon: 'moon' },
  { id: 'c17', text: 'Dotknij palcem nosa i rzuć.', icon: 'hand' },
  { id: 'c18', text: 'Pomasuj dłonie, żeby były ciepłe. Rzuć.', icon: 'sun' },
  { id: 'c19', text: 'Uklep stół 3 razy jak kotek kocyk. Rzuć.', icon: 'hand' },
  { id: 'c20', text: 'Złóż ręce jak kubeczek. Rzuć delikatnie.', icon: 'hand' },
  { id: 'c21', text: 'Zamknij jedno oko i rzuć.', icon: 'eye' },
  { id: 'c22', text: 'Popatrz chwilę przez okno albo na światło. Rzuć.', icon: 'sun' },
  { id: 'c23', text: 'Powiedz cicho swoje imię i rzuć.', icon: 'message' },
  { id: 'c24', text: 'Kiwnij lekko głową do stołu. Rzuć.', icon: 'smile' },
  { id: 'c25', text: 'Opuść ramiona w dół. Rozluźnij się i rzuć.', icon: 'feather' },
  { id: 'c26', text: 'Dotknij lekko ucha drugą ręką. Rzuć.', icon: 'ear' },
  { id: 'c27', text: 'Ustaw kości równo obok siebie. Rzuć.', icon: 'dices' },
  { id: 'c28', text: 'Wdech nosem. Wydech ustami. Rzuć.', icon: 'wind' },
  { id: 'c29', text: 'Połóż rękę na sercu na chwilkę. Rzuć.', icon: 'heart' },
  { id: 'c30', text: 'Powiedz jedno miłe słowo o swoim kotku. Rzuć.', icon: 'cat' },
  { id: 'c31', text: 'Połóż obie dłonie płasko na stole. Rzuć.', icon: 'hand' },
  { id: 'c32', text: 'Wybierz jedną kość i ją pogłaszcz. Rzuć.', icon: 'dices' },
  { id: 'c33', text: 'Mrucz cichutko jak kotek i rzuć.', icon: 'cat' },
  { id: 'c34', text: 'Ściśnij mocno pięść i powoli otwórz. Rzuć.', icon: 'hand' },
  { id: 'c35', text: 'Powiedz cicho „spokojne kości”. Rzuć.', icon: 'message' },
  { id: 'c36', text: 'Zrób trzy spokojne mrugnięcia. Rzuć.', icon: 'eye' },
];

export const SMALL_STORIES: SurpriseStory[] = [
  { id: 's01', title: 'Koci bonus', text: 'Kotek znalazł ciepły kocyk.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's02', title: 'Koci bonus', text: 'Promyk słońca ogrzał łapki.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's03', title: 'Koci bonus', text: 'Pod dywanem leżała mała moneta.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's04', title: 'Koci bonus', text: 'Na stoliku stała miska mleka.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's05', title: 'Koci bonus', text: 'Kotek bawił się kłębkiem wełny.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's06', title: 'Koci bonus', text: 'Na nosku usiadł mały motyl.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's07', title: 'Koci bonus', text: 'Kotek wszedł do ciepłego pudełka.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's08', title: 'Koci bonus', text: 'W trawie leżał ładny listek.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's09', title: 'Koci bonus', text: 'Czas na krótką, miłą drzemkę.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's10', title: 'Koci bonus', text: 'Kotek mruczał cicho na parapecie.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's11', title: 'Koci bonus', text: 'Z nieba spadła mała gwiazdka.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's12', title: 'Koci bonus', text: 'Kotek dostał mały smakołyk.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's13', title: 'Koci bonus', text: 'Kotek znalazł miękką poduszkę.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's14', title: 'Koci bonus', text: 'Kotek słuchał spokojnego deszczu.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's15', title: 'Koci bonus', text: 'Na dywanie leżała mała piłka.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's16', title: 'Koci bonus', text: 'Na ścieżce leżał gładki kamyk.', tier: 'small', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
];

export const CONSOLATION_STORIES: SurpriseStory[] = [
  { id: 's17', title: 'Mały prezent', text: 'Nie ma pary, ale kotek znalazł guzik.', tier: 'consolation', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's18', title: 'Mały prezent', text: 'Puste łapki, ale wpadł chrupek!', tier: 'consolation', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's19', title: 'Mały prezent', text: 'Spadło małe piórko na szczęście.', tier: 'consolation', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's20', title: 'Mały prezent', text: 'Kotek mocno się przytulił.', tier: 'consolation', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's21', title: 'Mały prezent', text: 'Pod stołem leżała ładna muszelka.', tier: 'consolation', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
  { id: 's22', title: 'Mały prezent', text: 'Spokojny rzut! Jest mały prezent.', tier: 'consolation', effect: { kind: 'flat', points: 1 }, badgeText: '+1 pkt' },
];

export const MEDIUM_STORIES: SurpriseStory[] = [
  { id: 's23', title: 'Super bonus', text: 'W pudełku były kocie skarby!', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's24', title: 'Super bonus', text: 'Kotek znalazł worek chrupek.', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's25', title: 'Super bonus', text: 'Po deszczu wyszła piękna tęcza.', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's26', title: 'Super bonus', text: 'Kotek ominął wielką kałużę.', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's27', title: 'Super bonus', text: 'Kotek mruczy najspokojniej w domu!', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's28', title: 'Super bonus', text: 'W ogrodzie leżał złoty listek!', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's29', title: 'Super bonus', text: 'W misce czekały dwie rybki!', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
  { id: 's30', title: 'Super bonus', text: 'Na niebie świecą jasne gwiazdy!', tier: 'medium', effect: { kind: 'flat', points: 2 }, badgeText: '+2 pkt' },
];

export const LARGE_STORIES: SurpriseStory[] = [
  { id: 's31', title: 'Wielki bonus', text: 'Złota rybka spełnia życzenie!', tier: 'large', effect: { kind: 'flat', points: 3 }, badgeText: '+3 pkt' },
  { id: 's32', title: 'Wielki bonus', text: 'Kotek znalazł ukryty skarb!', tier: 'large', effect: { kind: 'flat', points: 3 }, badgeText: '+3 pkt' },
  { id: 's33', title: 'Wielki bonus', text: 'Ciepłe słońce rozświetliło cały pokój!', tier: 'large', effect: { kind: 'flat', points: 3 }, badgeText: '+3 pkt' },
  { id: 's34', title: 'Podwójny rzut', text: 'Podwójne szczęście! Ten rzut liczy się dwa razy!', tier: 'large', effect: { kind: 'double' }, badgeText: '2× punkty!' },
  { id: 's35', title: 'Dla wszystkich', text: 'Kotek dzieli się smakołykiem z każdym!', tier: 'large', effect: { kind: 'all', pointsEach: 1 }, badgeText: '+1 pkt dla wszystkich' },
  { id: 's36', title: 'Dla wszystkich', text: 'Wspólny odpoczynek na kocyku!', tier: 'large', effect: { kind: 'all', pointsEach: 1 }, badgeText: '+1 pkt dla wszystkich' },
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
  if (hadGoldenChallengeThisTurn) {
    return { story: null, nextState: state };
  }

  const triggerChance = isMiss ? 0.15 : 0.24;
  if (Math.random() >= triggerChance) {
    return { story: null, nextState: state };
  }

  if (isMiss) {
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
