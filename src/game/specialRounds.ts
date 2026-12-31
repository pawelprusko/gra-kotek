import type {
  ActiveRoundEvent,
  Player,
  SpecialRoundCard,
} from './types';
import {
  loadPersistentSpecialDeck,
  savePersistentSpecialDeck,
  type PersistentDeck,
} from './storage';

/**
 * Cyclic schedule for Special Rounds in score-race matches:
 * triggers every 3rd round (R3, R6, R9, R12, ...).
 */
export const isSpecialRound = (r: number): boolean => r >= 3 && r % 3 === 0;

export const SPECIAL_ROUNDS: SpecialRoundCard[] = [
  // A) Positive +1 pkt for all (10 cards)
  {
    id: 'sr01',
    title: 'Słoneczna plama',
    story: 'Kotek znalazł ciepłą plamę słońca na dywanie i zaprosił wszystkich na wspólną drzemkę.',
    effectType: 'all_plus_1',
    tone: 'positive',
    shortLabel: 'Wszyscy +1',
    icon: 'sun',
  },
  {
    id: 'sr02',
    title: 'Kłębek wełny',
    story: 'Ktoś nie schował włóczki! Zrobiła się z tego najlepsza zabawa dnia.',
    effectType: 'all_plus_1',
    tone: 'positive',
    shortLabel: 'Wszyscy +1',
    icon: 'yarn',
  },
  {
    id: 'sr03',
    title: 'Pudełko po butach',
    story: 'Przyjechała nowa paczka! Każdy kotek od razu wskakuje do środka.',
    effectType: 'all_plus_1',
    tone: 'positive',
    shortLabel: 'Wszyscy +1',
    icon: 'box',
  },
  {
    id: 'sr04',
    title: 'Kocia orkiestra',
    story: 'Wszystkie kotki zaśpiewały wieczorne mruczenie i zebrały gromkie brawa.',
    effectType: 'all_plus_1',
    tone: 'positive',
    shortLabel: 'Wszyscy +1',
    icon: 'music',
  },
  {
    id: 'sr05',
    title: 'Ciepłe mleczko',
    story: 'W kuchni pojawiła się miseczka pysznego przysmaku dla całej ekipy.',
    effectType: 'all_plus_1',
    tone: 'positive',
    shortLabel: 'Wszyscy +1',
    icon: 'milk',
  },
  {
    id: 'sr06',
    title: 'Gonitwa za motylkiem',
    story: 'Przez okno wpadł kolorowy motylek i rozruszał wszystkie łapki!',
    effectType: 'all_plus_1',
    tone: 'positive',
    shortLabel: 'Wszyscy +1',
    icon: 'butterfly',
  },
  {
    id: 'sr07',
    title: 'Nowy drapak',
    story: 'W salonie stanął świeży drapak — pazurki same się cieszą!',
    effectType: 'all_plus_1',
    tone: 'positive',
    shortLabel: 'Wszyscy +1',
    icon: 'scratch',
  },
  {
    id: 'sr08',
    title: 'Łapka na szczęście',
    story: 'Kotek machnął puszystym ogonem i rozdał wszystkim trochę szczęścia.',
    effectType: 'all_plus_1',
    tone: 'positive',
    shortLabel: 'Wszyscy +1',
    icon: 'paw',
  },
  {
    id: 'sr09',
    title: 'Szelest papierka',
    story: 'Ktoś zwinął kulkę z papieru — cała drużyna rusza na wesołe łowy!',
    effectType: 'all_plus_1',
    tone: 'positive',
    shortLabel: 'Wszyscy +1',
    icon: 'paper',
  },
  {
    id: 'sr10',
    title: 'Miękki kocyk',
    story: 'Pod stołem czeka świeżo wyprany kocyk. Wszyscy czują się jak królowie.',
    effectType: 'all_plus_1',
    tone: 'positive',
    shortLabel: 'Wszyscy +1',
    icon: 'blanket',
  },

  // B) Positive +2 pkt for all (6 cards)
  {
    id: 'sr11',
    title: 'Wielki połów',
    story: 'Kotek przyniósł z wyprawy pełny kosz pysznych rybek do podziału!',
    effectType: 'all_plus_2',
    tone: 'positive',
    shortLabel: 'Wszyscy +2',
    icon: 'fish',
  },
  {
    id: 'sr12',
    title: 'Otwarta lodówka',
    story: 'Ktoś uchylił drzwi lodówki na całą sekundę… i podzielił się przysmakami!',
    effectType: 'all_plus_2',
    tone: 'positive',
    shortLabel: 'Wszyscy +2',
    icon: 'fridge',
  },
  {
    id: 'sr13',
    title: 'Dzień Kota',
    story: 'Dziś wielkie święto wąsów i ogonów! Tort z łososia dla każdego.',
    effectType: 'all_plus_2',
    tone: 'positive',
    shortLabel: 'Wszyscy +2',
    icon: 'party',
  },
  {
    id: 'sr14',
    title: 'Sąsiedzkie smakołyki',
    story: 'Zza płotu przyszła miła ciocia z pełną kieszenią kocich chrupek!',
    effectType: 'all_plus_2',
    tone: 'positive',
    shortLabel: 'Wszyscy +2',
    icon: 'treat',
  },
  {
    id: 'sr15',
    title: 'Parada mruczków',
    story: 'Cały pokój bije brawo Waszej drużynie — świetna robota przy stole!',
    effectType: 'all_plus_2',
    tone: 'positive',
    shortLabel: 'Wszyscy +2',
    icon: 'parade',
  },
  {
    id: 'sr16',
    title: 'Szybkie łapki',
    story: 'Wspólne polowanie na czerwoną kropkę zakończone pełnym sukcesem!',
    effectType: 'all_plus_2',
    tone: 'positive',
    shortLabel: 'Wszyscy +2',
    icon: 'target',
  },

  // C) Rare super-bonuses +3 pkt for all (2 cards)
  {
    id: 'sr17',
    title: 'Złota puszka tuńczyka',
    story: 'Otwiera się legendarna złota puszka! Takie święto zdarza się rzadko.',
    effectType: 'all_plus_3',
    tone: 'positive',
    shortLabel: 'Wszyscy +3',
    icon: 'tuna',
  },
  {
    id: 'sr18',
    title: 'Skarb pod kanapą',
    story: 'Kotek zajrzał pod kanapę i wykopał górę zaginionych zabawek!',
    effectType: 'all_plus_3',
    tone: 'positive',
    shortLabel: 'Wszyscy +3',
    icon: 'treasure',
  },

  // D) Catch-up / helping chasers (4 cards)
  {
    id: 'sr19',
    title: 'Mruczek pomaga',
    story: 'Kotek siada obok osób z końca stawki i szepcze szczęśliwe zaklęcie!',
    effectType: 'lowest_plus_2',
    tone: 'positive',
    shortLabel: 'Ostatni +2',
    icon: 'star',
  },
  {
    id: 'sr20',
    title: 'Wiatr w wąsy',
    story: 'Kotek przynosi dodatkową energię tym, którzy mają teraz najmniej punktów!',
    effectType: 'lowest_plus_2',
    tone: 'positive',
    shortLabel: 'Ostatni +2',
    icon: 'wind',
  },
  {
    id: 'sr21',
    title: 'Szczęśliwy ogon',
    story: 'Prowadzący mają już koronę, więc kotek rozdaje ekstra smaczki goniącym!',
    effectType: 'non_leaders_plus_1',
    tone: 'positive',
    shortLabel: 'Goniący +1',
    icon: 'tail',
  },
  {
    id: 'sr22',
    title: 'Tajny skrót',
    story: 'Zamiast biec wokół sofy, pościg znalazł krótki skrót przez poduszki!',
    effectType: 'non_leaders_plus_1',
    tone: 'positive',
    shortLabel: 'Goniący +1',
    icon: 'shortcut',
  },

  // E) Playful negative −1 pkt for all (6 cards)
  {
    id: 'sr23',
    title: 'Rozlana woda',
    story: 'Ups! Ktoś potrącił miskę z wodą ogonem. Wszystkie łapki są mokre!',
    effectType: 'all_minus_1',
    tone: 'negative',
    shortLabel: 'Wszyscy −1',
    icon: 'water',
  },
  {
    id: 'sr24',
    title: 'Kłębek pod łóżkiem',
    story: 'Ulubiona zabawka wpadła głęboko pod łóżko — trzeba było chwilę szukać.',
    effectType: 'all_minus_1',
    tone: 'negative',
    shortLabel: 'Wszyscy −1',
    icon: 'bed',
  },
  {
    id: 'sr25',
    title: 'Pusta miseczka',
    story: 'Dziwny przypadek: miseczka pokazała dno i wszystkim zrzedły wąsy!',
    effectType: 'all_minus_1',
    tone: 'negative',
    shortLabel: 'Wszyscy −1',
    icon: 'bowl',
  },
  {
    id: 'sr26',
    title: 'Nagła kąpiel',
    story: 'Wiadomo, jak kotki lubią wodę… czyli wcale! Chwila małego zamieszania.',
    effectType: 'all_minus_1',
    tone: 'negative',
    shortLabel: 'Wszyscy −1',
    icon: 'bath',
  },
  {
    id: 'sr27',
    title: 'Odkurzacz potwór',
    story: 'W przedpokoju zawarczał głośny odkurzacz! Wszystkie kotki pryskają na szafę.',
    effectType: 'all_minus_1',
    tone: 'negative',
    shortLabel: 'Wszyscy −1',
    icon: 'vacuum',
  },
  {
    id: 'sr28',
    title: 'Podgryziony kwiatek',
    story: 'Ktoś nadgryzł liść paprotki i teraz cała banda udaje niewiniątka.',
    effectType: 'all_minus_1',
    tone: 'negative',
    shortLabel: 'Wszyscy −1',
    icon: 'plant',
  },

  // F) Rare bigger mischiefs −2 pkt for all (2 cards)
  {
    id: 'sr29',
    title: 'Wizyta u weterynarza',
    story: 'O nie, transporter stoi przy drzwiach! Wszystkie kotki oddają po 2 smaczki na odwagę.',
    effectType: 'all_minus_2',
    tone: 'negative',
    shortLabel: 'Wszyscy −2',
    icon: 'vet',
  },
  {
    id: 'sr30',
    title: 'Rozbity wazonik',
    story: 'Trzask! Ktoś zrzucił ozdobę z parapetu. Wielka akcja sprzątania!',
    effectType: 'all_minus_2',
    tone: 'negative',
    shortLabel: 'Wszyscy −2',
    icon: 'vase',
  },
];

const SPECIAL_RECENT_LIMIT = Math.min(4, Math.floor(SPECIAL_ROUNDS.length / 2)); // 4 of 30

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

function buildMissingSpecialCards(existingIds: readonly string[], recentIds: string[]): string[] {
  const existingSet = new Set(existingIds);
  const remainingAll = SPECIAL_ROUNDS.map((c) => c.id).filter((id) => !existingSet.has(id));
  const recentSet = new Set(recentIds);
  const fresh = shuffleFisherYates(remainingAll.filter((id) => !recentSet.has(id)));
  const deferred = shuffleFisherYates(remainingAll.filter((id) => recentSet.has(id)));
  return [...fresh, ...deferred];
}

function buildFreshSpecialDeck(recentIds: string[]): string[] {
  return buildMissingSpecialCards([], recentIds);
}

function sanitizeSpecialDeck(raw: PersistentDeck | null): {
  deck: PersistentDeck;
  changed: boolean;
} {
  const validSet = new Set(SPECIAL_ROUNDS.map((c) => c.id));
  const rawBag = Array.isArray(raw?.bag) ? raw.bag : [];
  const rawRecent = Array.isArray(raw?.recentIds) ? raw.recentIds : [];

  const seen = new Set<string>();
  const bag: string[] = [];
  for (const id of rawBag) {
    if (validSet.has(id) && !seen.has(id)) {
      seen.add(id);
      bag.push(id);
    }
  }
  const recentIds = rawRecent
    .filter((id) => validSet.has(id))
    .slice(-SPECIAL_RECENT_LIMIT);

  if (bag.length === 0) {
    return {
      deck: {
        bag: buildFreshSpecialDeck(recentIds),
        recentIds,
      },
      changed: true,
    };
  }
  const changed =
    !raw || bag.length !== rawBag.length || recentIds.length !== rawRecent.length;
  return { deck: { bag, recentIds }, changed };
}

function isCardAllowed(
  card: SpecialRoundCard,
  players: Player[],
  lastWasNegative: boolean
): boolean {
  const maxScore = players.reduce((m, p) => Math.max(m, p.score), 0);
  if (card.tone === 'negative') {
    if (maxScore <= 0) return false;
    if (lastWasNegative) return false;
    if (card.effectType === 'all_minus_2' && maxScore < 2) return false;
  }
  return true;
}

/**
 * Draws the next allowed Special Round card using persistent Fisher-Yates bag + recentIds.
 * Skipped negative cards due to safety guards stay inside `bag` even when refilling!
 */
export function drawSpecialRoundCard(
  players: Player[],
  lastWasNegative: boolean
): SpecialRoundCard {
  const rawDeck = loadPersistentSpecialDeck();
  const { deck, changed } = sanitizeSpecialDeck(rawDeck);
  const byId = new Map(SPECIAL_ROUNDS.map((c) => [c.id, c]));

  let bag = [...deck.bag];
  let pickIdx = bag.findIndex((id) => {
    const card = byId.get(id);
    return card ? isCardAllowed(card, players, lastWasNegative) : false;
  });

  if (pickIdx === -1) {
    // Preserve any unplayed negative cards remaining in `bag` instead of discarding them.
    const refill = buildMissingSpecialCards(bag, deck.recentIds);
    bag = [...bag, ...refill];
    pickIdx = bag.findIndex((id) => {
      const card = byId.get(id);
      return card ? isCardAllowed(card, players, lastWasNegative) : false;
    });
    if (pickIdx === -1) {
      pickIdx = bag.findIndex((id) => byId.get(id)?.tone === 'positive');
      if (pickIdx === -1) pickIdx = 0;
    }
  }

  const [pickedId] = bag.splice(pickIdx, 1);
  const picked = byId.get(pickedId) ?? SPECIAL_ROUNDS[0];
  const nextRecent = [...deck.recentIds.filter((r) => r !== picked.id), picked.id].slice(
    -SPECIAL_RECENT_LIMIT
  );

  savePersistentSpecialDeck({ bag, recentIds: nextRecent });
  return picked;
}

/**
 * Applies a special round card immediately to all players with a strict 0-point floor.
 * Stores exact appliedDelta per player ID so Undo and resume are mathematically exact!
 */
export function resolveSpecialRoundEvent(
  round: number,
  card: SpecialRoundCard,
  players: Player[]
): {
  updatedPlayers: Player[];
  event: ActiveRoundEvent;
} {
  const scores = players.map((p) => p.score);
  const maxScore = scores.length > 0 ? Math.max(...scores) : 0;
  const minScore = scores.length > 0 ? Math.min(...scores) : 0;
  const allEqual = players.length <= 1 || maxScore === minScore;

  let resolvedLabel = card.shortLabel;
  if (card.effectType === 'lowest_plus_2') {
    resolvedLabel = allEqual ? 'Wszyscy +1' : 'Ostatni +2';
  } else if (card.effectType === 'non_leaders_plus_1') {
    resolvedLabel = allEqual ? 'Wszyscy +1' : 'Goniący +1';
  }

  const appliedDeltas: Record<string, number> = {};

  const updatedPlayers = players.map((p) => {
    let rawDelta = 0;
    switch (card.effectType) {
      case 'all_plus_1':
        rawDelta = 1;
        break;
      case 'all_plus_2':
        rawDelta = 2;
        break;
      case 'all_plus_3':
        rawDelta = 3;
        break;
      case 'lowest_plus_2':
        rawDelta = allEqual ? 1 : p.score === minScore ? 2 : 0;
        break;
      case 'non_leaders_plus_1':
        rawDelta = allEqual ? 1 : p.score < maxScore ? 1 : 0;
        break;
      case 'all_minus_1':
        rawDelta = -1;
        break;
      case 'all_minus_2':
        rawDelta = -2;
        break;
    }

    const newScore = Math.max(0, p.score + rawDelta);
    const appliedDelta = newScore - p.score;
    appliedDeltas[p.id] = appliedDelta;

    return {
      ...p,
      score: newScore,
    };
  });

  return {
    updatedPlayers,
    event: {
      round,
      card,
      appliedDeltas,
      resolvedLabel,
    },
  };
}
