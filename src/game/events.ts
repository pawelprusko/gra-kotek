import type { ChallengeCard, EventBagState, SurpriseStory } from './types';

export const CHALLENGES: ChallengeCard[] = [
  { id: 'c01', text: 'Rzuć jak T-Rex — łokcie przy bokach!' },
  { id: 'c02', text: 'Rzuć swoją słabszą ręką.' },
  { id: 'c03', text: 'Skrzyżuj ręce i rzuć górną ręką.' },
  { id: 'c04', text: 'Przymknij jedno oko jak pirat i rzuć.' },
  { id: 'c05', text: 'Rzuć w zwolnionym tempie jak w filmie!' },
  { id: 'c06', text: 'Oprzyj brodę na wolnej dłoni i rzuć.' },
  { id: 'c07', text: 'Drugą ręką zakryj ucho i rzuć.' },
  { id: 'c08', text: 'Dotknij czubka nosa wolną ręką i rzuć.' },
  { id: 'c09', text: 'Złap się wolną ręką za ramię i rzuć.' },
  { id: 'c10', text: 'Przybij "piątkę" w powietrzu i rzuć!' },
  { id: 'c11', text: 'Zbuduj wieżę z kości, zburz ją i rzuć.' },
  { id: 'c12', text: 'Ułóż kości w rządek, zgarnij i rzuć.' },
  { id: 'c13', text: 'Zakręć jedną kostką jak bączkiem, potem rzuć.' },
  { id: 'c14', text: 'Przełóż jedną kostkę za plecami i rzuć.' },
  { id: 'c15', text: 'Zrób z dłoni "bramkę" na stole i w nią rzuć.' },
  { id: 'c16', text: 'Wypuść kości nisko, tuż nad blatem.' },
  { id: 'c17', text: 'Rzut ninja: rzuć tak cicho, jak potrafisz!' },
  { id: 'c18', text: 'Zrób z dłoni kubek i potrząśnij 3 razy. Rzuć.' },
  { id: 'c19', text: 'Wybierz szczęśliwą kostkę, dmuchnij w nią i rzuć.' },
  { id: 'c20', text: 'Rzuć krótko — kości mają zostać blisko ręki.' },
  { id: 'c21', text: 'Powiedz "Start!" jak robot i rzuć.' },
  { id: 'c22', text: 'Wyszeptaj tajne hasło do kości i rzuć.' },
  { id: 'c23', text: 'Zrób groźną minę tygrysa i rzuć!' },
  { id: 'c24', text: 'Zapowiedz rzut jak komentator sportowy!' },
  { id: 'c25', text: 'Pstryknij palcami (lub klaśnij raz) i rzuć.' },
  { id: 'c26', text: 'Powiedz krótkie zaklęcie (np. Hokus pokus!) i rzuć.' },
  { id: 'c27', text: 'Zrób najśmieszniejszą minę przed rzutem!' },
  { id: 'c28', text: 'Zrób ciche, tajemnicze "miau!" i rzuć.' },
  { id: 'c29', text: 'Zgadnij liczbę od 1 do 6 przed rzutem. Trafisz?' },
  { id: 'c30', text: 'Odlicz jak rakieta: "3, 2, 1, start!" i rzuć.' },
  { id: 'c31', text: 'Wystukaj rytm na stole (stuk, stuk, puk) i rzuć.' },
  { id: 'c32', text: 'Znajdź wzrokiem coś okrągłego w pokoju i rzuć.' },
  { id: 'c33', text: 'Wskaż coś czerwonego w pokoju i rzuć.' },
  { id: 'c34', text: 'Zastygnij jak posąg na 2 sekundy i rzuć!' },
  { id: 'c35', text: 'Powiedz szybko nazwę ulubionego zwierzęcia i rzuć.' },
  { id: 'c36', text: 'Zrób z dłoni lunetę, popatrz na kości i rzuć!' },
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

  // In solo mode, exclude group stories #35 (s35) and #36 (s36)
  const allowedLarge =
    playerCount <= 1
      ? LARGE_STORIES.filter((s) => s.effect.kind !== 'all')
      : LARGE_STORIES;
  const allowedIds = allowedLarge.map((s) => s.id);
  const filteredBag = state.largeStoryBag.filter((id) => allowedIds.includes(id));

  const { id, nextBag } = drawFromBag(filteredBag, allowedIds);
  const story = allowedLarge.find((s) => s.id === id) ?? allowedLarge[0];
  return { story, nextState: { ...state, largeStoryBag: nextBag } };
}
