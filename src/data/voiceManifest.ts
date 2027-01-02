import {
  CHALLENGES,
  CONSOLATION_STORIES,
  LARGE_STORIES,
  MEDIUM_STORIES,
  SMALL_STORIES,
} from '../game/events';
import { SPECIAL_ROUNDS } from '../game/specialRounds';
import type { ChallengeCard, SpecialRoundCard, SurpriseStory } from '../game/types';

export type VoiceCategory = 'core' | 'rounds' | 'bonuses' | 'tasks' | 'events';

export interface VoicePart {
  text: string;
  style: string;
}

export interface VoiceClipEntry {
  /** Immutable ID — never renumber existing clips after removing an entry */
  id: string;
  category: VoiceCategory;
  filename: string;
  parts: VoicePart[];
}

/** Base literal manifest entries (core + rounds). Bonus/task/event entries derive from single-source-of-truth game data below. */
const BASE_VOICE_MANIFEST: readonly VoiceClipEntry[] = [
  // A) Splashscreen welcomes (triggered synchronously on "Zaczynamy!")
  {
    id: 'welcome_1',
    category: 'core',
    filename: 'welcome_1.wav',
    parts: [
      {
        text: 'Miau! Cześć! Zagrajmy w Kocie Oczka!',
        style: 'warm, cheerful, smiling greeting',
      },
    ],
  },
  {
    id: 'welcome_2',
    category: 'core',
    filename: 'welcome_2.wav',
    parts: [
      {
        text: 'Hej, hej! Miau! Gotowi na kocią grę?',
        style: 'bright, playful, excited welcome',
      },
    ],
  },
  {
    id: 'welcome_3',
    category: 'core',
    filename: 'welcome_3.wav',
    parts: [
      {
        text: 'Cześć drużyno! Miau! Zaczynamy przygodę!',
        style: 'friendly, energetic, smiling invitation',
      },
    ],
  },

  // B) Wizard step instructions
  {
    id: 'wizard_players',
    category: 'core',
    filename: 'wizard_players.wav',
    parts: [
      {
        text: 'Wybierzcie, ile osób dzisiaj gra!',
        style: 'friendly, upbeat, clear guide',
      },
    ],
  },
  {
    id: 'wizard_length',
    category: 'core',
    filename: 'wizard_length.wav',
    parts: [
      {
        text: 'A teraz wybierzcie długość rozgrywki!',
        style: 'cheerful, clear, encouraging guide',
      },
    ],
  },
  {
    id: 'wizard_first_player',
    category: 'core',
    filename: 'wizard_first_player.wav',
    parts: [
      {
        text: 'Wybierz swojego kotka, kolor i wpisz imię!',
        style: 'warm, playful, clear instruction',
      },
    ],
  },
  {
    id: 'wizard_next_1',
    category: 'core',
    filename: 'wizard_next_1.wav',
    parts: [
      {
        text: 'Czas na następnego kotka!',
        style: 'playful, upbeat, smiling',
      },
    ],
  },
  {
    id: 'wizard_next_2',
    category: 'core',
    filename: 'wizard_next_2.wav',
    parts: [
      {
        text: 'Kto gra dalej? Wybierz kotka!',
        style: 'curious, cheerful, friendly',
      },
    ],
  },
  {
    id: 'wizard_next_3',
    category: 'core',
    filename: 'wizard_next_3.wav',
    parts: [
      {
        text: 'Teraz kolejna osoba!',
        style: 'warm, encouraging, upbeat',
      },
    ],
  },
  {
    id: 'wizard_next_4',
    category: 'core',
    filename: 'wizard_next_4.wav',
    parts: [
      {
        text: 'Miau! Jeszcze jeden kotek!',
        style: 'playful, smiling, lighthearted',
      },
    ],
  },

  // C) 12 short non-interruptible cat sounds at start of a player turn
  {
    id: 'cat_01',
    category: 'core',
    filename: 'cat_01.wav',
    parts: [
      {
        text: 'Miau!',
        style: 'bright, cheerful, quick friendly greeting',
      },
    ],
  },
  {
    id: 'cat_02',
    category: 'core',
    filename: 'cat_02.wav',
    parts: [
      {
        text: 'Miau?',
        style: 'curious, rising playful question',
      },
    ],
  },
  {
    id: 'cat_03',
    category: 'core',
    filename: 'cat_03.wav',
    parts: [
      {
        text: 'Mrrruu…',
        style: 'cozy, happy gentle purr-hum',
      },
    ],
  },
  {
    id: 'cat_04',
    category: 'core',
    filename: 'cat_04.wav',
    parts: [
      {
        text: 'Prrr-miau!',
        style: 'bouncy, excited trill into short meow',
      },
    ],
  },
  {
    id: 'cat_05',
    category: 'core',
    filename: 'cat_05.wav',
    parts: [
      {
        text: 'Miau-miau!',
        style: 'double upbeat playful chirp',
      },
    ],
  },
  {
    id: 'cat_06',
    category: 'core',
    filename: 'cat_06.wav',
    parts: [
      {
        text: 'Miiiauuu!',
        style: 'dramatic, cheeky fairy-tale meow',
      },
    ],
  },
  {
    id: 'cat_07',
    category: 'core',
    filename: 'cat_07.wav',
    parts: [
      {
        text: 'Mrrr-prrr!',
        style: 'soft rhythmic delighted purr-chirp',
      },
    ],
  },
  {
    id: 'cat_08',
    category: 'core',
    filename: 'cat_08.wav',
    parts: [
      {
        text: 'Psst… miau!',
        style: 'mischievous, quiet whisper-meow',
      },
    ],
  },
  {
    id: 'cat_09',
    category: 'core',
    filename: 'cat_09.wav',
    parts: [
      {
        text: 'Miau! Hej!',
        style: 'warm, energetic ready-to-play meow',
      },
    ],
  },
  {
    id: 'cat_10',
    category: 'core',
    filename: 'cat_10.wav',
    parts: [
      {
        text: 'Mrr…!',
        style: 'short amused chuckle-purr',
      },
    ],
  },
  {
    id: 'cat_11',
    category: 'core',
    filename: 'cat_11.wav',
    parts: [
      {
        text: 'Hopp, miau!',
        style: 'bouncy energetic jump chirp',
      },
    ],
  },
  {
    id: 'cat_12',
    category: 'core',
    filename: 'cat_12.wav',
    parts: [
      {
        text: 'Miau, miau, mrrru!',
        style: 'happy melodic trio chirp',
      },
    ],
  },

  // --- CATEGORY: rounds (maxRounds = 36 -> round_01..round_33 + 3 start_game + 6 countdown = 42 clips) ---
  // A) Ultra-short game start shouts (played during paw wipe when starting a new match)
  {
    id: 'start_game_1',
    category: 'rounds',
    filename: 'start_game_1.wav',
    parts: [
      {
        text: 'Zaczynamy!',
        style: 'bright, energetic, crisp joyful kickoff',
      },
    ],
  },
  {
    id: 'start_game_2',
    category: 'rounds',
    filename: 'start_game_2.wav',
    parts: [
      {
        text: 'No to gramy!',
        style: 'playful, upbeat, quick smiling start',
      },
    ],
  },
  {
    id: 'start_game_3',
    category: 'rounds',
    filename: 'start_game_3.wav',
    parts: [
      {
        text: 'Startujemy!',
        style: 'cheerful, snappy, excited launch',
      },
    ],
  },

  // B) Numbered rounds 1..33 (maxRounds - 3 for the 36-round Długa mode)
  {
    id: 'round_01',
    category: 'rounds',
    filename: 'round_01.wav',
    parts: [{ text: 'Miau! Runda pierwsza!', style: 'bright, cheerful, warm kickoff' }],
  },
  {
    id: 'round_02',
    category: 'rounds',
    filename: 'round_02.wav',
    parts: [{ text: 'Runda druga!', style: 'upbeat, clear, lively' }],
  },
  {
    id: 'round_03',
    category: 'rounds',
    filename: 'round_03.wav',
    parts: [{ text: 'Mrr! Runda trzecia!', style: 'playful, cozy, smiling' }],
  },
  {
    id: 'round_04',
    category: 'rounds',
    filename: 'round_04.wav',
    parts: [{ text: 'Runda czwarta!', style: 'cheerful, bouncy, clear' }],
  },
  {
    id: 'round_05',
    category: 'rounds',
    filename: 'round_05.wav',
    parts: [{ text: 'Hop! Runda piąta!', style: 'energetic, lighthearted, playful' }],
  },
  {
    id: 'round_06',
    category: 'rounds',
    filename: 'round_06.wav',
    parts: [{ text: 'Runda szósta!', style: 'warm, bright, clear' }],
  },
  {
    id: 'round_07',
    category: 'rounds',
    filename: 'round_07.wav',
    parts: [{ text: 'Miau! Runda siódma!', style: 'cheerful, curious, smiling' }],
  },
  {
    id: 'round_08',
    category: 'rounds',
    filename: 'round_08.wav',
    parts: [{ text: 'Runda ósma!', style: 'lively, crisp, upbeat' }],
  },
  {
    id: 'round_09',
    category: 'rounds',
    filename: 'round_09.wav',
    parts: [{ text: 'Mrr, runda dziewiąta!', style: 'playful, warm, gentle purr start' }],
  },
  {
    id: 'round_10',
    category: 'rounds',
    filename: 'round_10.wav',
    parts: [{ text: 'Runda dziesiąta!', style: 'bright, encouraging, clear' }],
  },
  {
    id: 'round_11',
    category: 'rounds',
    filename: 'round_11.wav',
    parts: [{ text: 'No proszę, runda jedenasta!', style: 'amused, warm, upbeat' }],
  },
  {
    id: 'round_12',
    category: 'rounds',
    filename: 'round_12.wav',
    parts: [{ text: 'Runda dwunasta!', style: 'lively, proud, clear' }],
  },
  {
    id: 'round_13',
    category: 'rounds',
    filename: 'round_13.wav',
    parts: [{ text: 'Miau! Runda trzynasta!', style: 'playful, bright, curious' }],
  },
  {
    id: 'round_14',
    category: 'rounds',
    filename: 'round_14.wav',
    parts: [{ text: 'Runda czternasta!', style: 'clear, upbeat, cheerful' }],
  },
  {
    id: 'round_15',
    category: 'rounds',
    filename: 'round_15.wav',
    parts: [{ text: 'Hop! Runda piętnasta!', style: 'energetic, bouncy, smiling' }],
  },
  {
    id: 'round_16',
    category: 'rounds',
    filename: 'round_16.wav',
    parts: [{ text: 'Runda szesnasta!', style: 'warm, lively, crisp' }],
  },
  {
    id: 'round_17',
    category: 'rounds',
    filename: 'round_17.wav',
    parts: [{ text: 'Mrr! Runda siedemnasta!', style: 'cozy, playful, gentle purr' }],
  },
  {
    id: 'round_18',
    category: 'rounds',
    filename: 'round_18.wav',
    parts: [{ text: 'Runda osiemnasta!', style: 'cheerful, clear, bright' }],
  },
  {
    id: 'round_19',
    category: 'rounds',
    filename: 'round_19.wav',
    parts: [{ text: 'Prr-miau! Runda dziewiętnasta!', style: 'spirited, smiling, playful' }],
  },
  {
    id: 'round_20',
    category: 'rounds',
    filename: 'round_20.wav',
    parts: [{ text: 'Runda dwudziesta!', style: 'proud, upbeat, lively' }],
  },
  {
    id: 'round_21',
    category: 'rounds',
    filename: 'round_21.wav',
    parts: [{ text: 'Miau! Runda dwudziesta pierwsza!', style: 'bright, cheerful, warm' }],
  },
  {
    id: 'round_22',
    category: 'rounds',
    filename: 'round_22.wav',
    parts: [{ text: 'Runda dwudziesta druga!', style: 'clear, bouncy, upbeat' }],
  },
  {
    id: 'round_23',
    category: 'rounds',
    filename: 'round_23.wav',
    parts: [{ text: 'Mrr, runda dwudziesta trzecia!', style: 'playful, cozy, smiling' }],
  },
  {
    id: 'round_24',
    category: 'rounds',
    filename: 'round_24.wav',
    parts: [{ text: 'Runda dwudziesta czwarta!', style: 'lively, crisp, cheerful' }],
  },
  {
    id: 'round_25',
    category: 'rounds',
    filename: 'round_25.wav',
    parts: [{ text: 'No proszę, runda dwudziesta piąta!', style: 'amused, warm, encouraging' }],
  },
  {
    id: 'round_26',
    category: 'rounds',
    filename: 'round_26.wav',
    parts: [{ text: 'Runda dwudziesta szósta!', style: 'bright, clear, friendly' }],
  },
  {
    id: 'round_27',
    category: 'rounds',
    filename: 'round_27.wav',
    parts: [{ text: 'Hop! Runda dwudziesta siódma!', style: 'energetic, lighthearted, upbeat' }],
  },
  {
    id: 'round_28',
    category: 'rounds',
    filename: 'round_28.wav',
    parts: [{ text: 'Runda dwudziesta ósma!', style: 'warm, lively, clear' }],
  },
  {
    id: 'round_29',
    category: 'rounds',
    filename: 'round_29.wav',
    parts: [{ text: 'Miau! Runda dwudziesta dziewiąta!', style: 'cheerful, curious, smiling' }],
  },
  {
    id: 'round_30',
    category: 'rounds',
    filename: 'round_30.wav',
    parts: [{ text: 'Runda trzydziesta!', style: 'proud, bright, clear' }],
  },
  {
    id: 'round_31',
    category: 'rounds',
    filename: 'round_31.wav',
    parts: [{ text: 'Mrr! Runda trzydziesta pierwsza!', style: 'playful, eager, cozy' }],
  },
  {
    id: 'round_32',
    category: 'rounds',
    filename: 'round_32.wav',
    parts: [{ text: 'Runda trzydziesta druga!', style: 'upbeat, crisp, cheerful' }],
  },
  {
    id: 'round_33',
    category: 'rounds',
    filename: 'round_33.wav',
    parts: [{ text: 'Prr-miau! Runda trzydziesta trzecia!', style: 'excited, joyful, smiling' }],
  },

  // C) Final 3 rounds countdown announcements (2 variants each)
  {
    id: 'round_left_3_a',
    category: 'rounds',
    filename: 'round_left_3_a.wav',
    parts: [{ text: 'Mrr! Zostały trzy rundy do końca!', style: 'excited, playful, rising anticipation' }],
  },
  {
    id: 'round_left_3_b',
    category: 'rounds',
    filename: 'round_left_3_b.wav',
    parts: [{ text: 'Uwaga, ostatnie trzy rundy!', style: 'bright, dramatic yet warm, fun suspense' }],
  },
  {
    id: 'round_left_2_a',
    category: 'rounds',
    filename: 'round_left_2_a.wav',
    parts: [{ text: 'Miau! Zostały już tylko dwie rundy!', style: 'eager, upbeat, joyful tension' }],
  },
  {
    id: 'round_left_2_b',
    category: 'rounds',
    filename: 'round_left_2_b.wav',
    parts: [{ text: 'Coraz bliżej mety! Dwie rundy do końca!', style: 'energetic, encouraging, smiling' }],
  },
  {
    id: 'round_left_1_a',
    category: 'rounds',
    filename: 'round_left_1_a.wav',
    parts: [{ text: 'Mrr! To już ostatnia runda!', style: 'thrilling, celebratory, warm finale' }],
  },
  {
    id: 'round_left_1_b',
    category: 'rounds',
    filename: 'round_left_1_b.wav',
    parts: [{ text: 'Ostatnia runda! Łapki w górę!', style: 'joyful, energetic, exciting grand finale' }],
  },
];

export function getBonusClipId(storyId: string): string {
  return `bonus_${storyId}`;
}

function polishPointsPhrase(points: number): string {
  const n = Math.abs(Math.round(points));
  const wordNum: Record<number, string> = {
    1: 'jeden',
    2: 'dwa',
    3: 'trzy',
    4: 'cztery',
    5: 'pięć',
    6: 'sześć',
    7: 'siedem',
    8: 'osiem',
    9: 'dziewięć',
    10: 'dziesięć',
  };
  const numWord = wordNum[n] ?? String(n);
  if (n === 1) return `${numWord} punkt`;
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${numWord} punkty`;
  }
  return `${numWord} punktów`;
}

function sanitizePolishSpeech(text: string): string {
  return text
    .replace(/×\s*2/g, 'razy dwa')
    .replace(/×\s*(\d+)/g, 'razy $1')
    .replace(/\+\s*(\d+)/g, 'plus $1')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildBonusSpokenText(story: SurpriseStory): string {
  const cleanStory = sanitizePolishSpeech(story.text);
  const withEnd = /[.!?]$/.test(cleanStory) ? cleanStory : `${cleanStory}.`;
  const eff = story.effect;

  if (eff.kind === 'flat') {
    return `${withEnd} Plus ${polishPointsPhrase(eff.points)}!`;
  }
  if (eff.kind === 'all') {
    return `${withEnd} Plus ${polishPointsPhrase(eff.pointsEach)} dla wszystkich!`;
  }
  if (/razy dwa/i.test(cleanStory)) {
    return withEnd;
  }
  return `${withEnd} Twój rzut liczy się razy dwa!`;
}

const ALL_SURPRISE_STORIES: readonly SurpriseStory[] = [
  ...SMALL_STORIES,
  ...CONSOLATION_STORIES,
  ...MEDIUM_STORIES,
  ...LARGE_STORIES,
];

const BONUS_VOICE_MANIFEST: readonly VoiceClipEntry[] = ALL_SURPRISE_STORIES.map((story) => {
  const id = getBonusClipId(story.id);
  return {
    id,
    category: 'bonuses',
    filename: `${id}.wav`,
    parts: [
      {
        text: 'Koci bonus!',
        style: 'excited, joyful, sparkling announcement',
      },
      {
        text: buildBonusSpokenText(story),
        style: 'warm, delighted, smiling storytelling',
      },
    ],
  };
});

/** Immutable task clip ID: c01 -> task_01 ... c36 -> task_36 (never renumber if a task is removed). */
export function getTaskClipId(challengeId: string): string {
  const num = challengeId.replace(/^c/, '');
  return `task_${num}`;
}

function buildTaskSpokenText(challenge: ChallengeCard): string {
  const spoken = challenge.text
    .replace(/\b3,\s*2,\s*1\b/g, 'trzy, dwa, jeden')
    .replace(/\b3 sekundy\b/g, 'trzy sekundy')
    .replace(/\b2 rzeczy\b/g, 'dwie rzeczy')
    .replace(/\b2 zwierzęta\b/g, 'dwa zwierzęta')
    .replace(/\b1\b/g, 'jeden')
    .replace(/\b2\b/g, 'dwa')
    .replace(/\b3\b/g, 'trzy')
    .replace(/\b4\b/g, 'cztery')
    .replace(/\b5\b/g, 'pięć')
    .replace(/\s+/g, ' ')
    .trim();
  return /[.!?][”"]?$/.test(spoken) ? spoken : `${spoken}.`;
}

const TASK_VOICE_MANIFEST: readonly VoiceClipEntry[] = CHALLENGES.map((challenge) => {
  const id = getTaskClipId(challenge.id);
  return {
    id,
    category: 'tasks',
    filename: `${id}.wav`,
    parts: [
      {
        text: 'Zadanie!',
        style: 'bright, playful announcement, smiling',
      },
      {
        text: buildTaskSpokenText(challenge),
        style: 'lively, clear, encouraging storytelling',
      },
    ],
  };
});

/** Celebration voice clips for combo feedback (Trójka, Czwórka, 2 Pary) and Victory screen. */
const CELEBRATION_VOICE_MANIFEST: readonly VoiceClipEntry[] = [
  {
    id: 'combo_triple',
    category: 'events',
    filename: 'combo_triple.wav',
    parts: [
      {
        text: 'Świetnie!',
        style: 'cheerful, warm, encouraging quick praise',
      },
    ],
  },
  {
    id: 'combo_quad',
    category: 'events',
    filename: 'combo_quad.wav',
    parts: [
      {
        text: 'Brawo! Niesamowite!',
        style: 'excited, joyful, celebratory exclamation',
      },
    ],
  },
  {
    id: 'combo_two_pairs',
    category: 'events',
    filename: 'combo_two_pairs.wav',
    parts: [
      {
        text: 'Wow! Fantastycznie! Dwie pary!',
        style: 'amazed, delighted, sparkling excitement',
      },
    ],
  },
  {
    id: 'victory_1',
    category: 'events',
    filename: 'victory_1.wav',
    parts: [
      {
        text: 'Brawo! Ogromne gratulacje! To była wspaniała gra!',
        style: 'warm, proud, joyful celebration finale',
      },
    ],
  },
];

/** Spoken guide for the "2 PARY" reroll popup (mirrors TwoPairsModal copy). */
const TWO_PAIRS_VOICE_CLIP: VoiceClipEntry = {
  id: 'two_pairs',
  category: 'events',
  filename: 'two_pairs.wav',
  parts: [
    {
      text: 'Dwie pary! Szansa na więcej! Zostaw jedną parę, a drugą rzucaj cztery razy!',
      style: 'curious, upbeat, friendly game host',
    },
  ],
};

/** Immutable Special Round clip ID: sr01 -> special_01 ... sr30 -> special_30. */
export function getSpecialRoundClipId(cardId: string): string {
  const num = cardId.replace(/^sr/, '');
  return `special_${num}`;
}

function getSpecialRoundEffectSpeech(card: SpecialRoundCard): string {
  switch (card.effectType) {
    case 'all_plus_1':
      return 'Wszyscy dostają plus jeden punkt!';
    case 'all_plus_2':
      return 'Wszyscy dostają plus dwa punkty!';
    case 'all_plus_3':
      return 'Wszyscy dostają plus trzy punkty!';
    case 'lowest_plus_2':
      return 'Osoby z najmniejszym wynikiem dostają plus dwa punkty, a przy remisie wszyscy plus jeden punkt!';
    case 'non_leaders_plus_1':
      return 'Goniący dostają plus jeden punkt, a przy remisie wszyscy plus jeden punkt!';
    case 'all_minus_1':
      return 'Wszyscy oddają minus jeden punkt, ale nie mniej niż zero!';
    case 'all_minus_2':
      return 'Wszyscy oddają minus dwa punkty, ale nie mniej niż zero!';
  }
}

function buildSpecialRoundSpokenText(card: SpecialRoundCard): string {
  const cleanTitle = card.title.trim().replace(/[.!?]+$/, '');
  const cleanStory = card.story
    .replace(/\bpo 2 smaczki\b/g, 'po dwa smaczki')
    .replace(/\b1\b/g, 'jeden')
    .replace(/\b2\b/g, 'dwa')
    .replace(/\b3\b/g, 'trzy')
    .replace(/\s+/g, ' ')
    .trim();
  const storyWithEnd = /[.!?][”"]?$/.test(cleanStory) ? cleanStory : `${cleanStory}.`;
  return `${cleanTitle}! ${storyWithEnd} ${getSpecialRoundEffectSpeech(card)}`;
}

const SPECIAL_ROUND_VOICE_MANIFEST: readonly VoiceClipEntry[] = SPECIAL_ROUNDS.map((card) => {
  const id = getSpecialRoundClipId(card.id);
  const isNegative = card.tone === 'negative';
  return {
    id,
    category: 'events',
    filename: `${id}.wav`,
    parts: [
      isNegative
        ? {
            text: 'Runda specjalna! Ups, kocia psota!',
            style: 'playful, mock-surprised, warm and funny, not scary',
          }
        : {
            text: 'Runda specjalna!',
            style: 'magical, warm, excited announcement',
          },
      {
        text: buildSpecialRoundSpokenText(card),
        style: isNegative
          ? 'mischievous, lighthearted, comic storytelling'
          : 'warm, playful storytelling, clear finish',
      },
    ],
  };
});

const TOURNAMENT_AND_FINAL_VOICE_MANIFEST: readonly VoiceClipEntry[] = [
  {
    id: 'final_mission_start',
    category: 'events',
    filename: 'final_mission_start.wav',
    parts: [
      {
        text: 'Gratulacje! Zdobywasz komplet punktów! Teraz przed tobą misja finałowa. Wybierz szczęśliwą liczbę i rzuć kostkami. Jeśli wypadnie, kończysz partię!',
        style: 'warm, joyful, magical, exciting announcement for kids',
      },
    ],
  },
  {
    id: 'final_mission_retry',
    category: 'events',
    filename: 'final_mission_retry.wav',
    parts: [
      {
        text: 'Dokończ swoją misję finałową! Wybierz szczęśliwą liczbę i spróbuj jeszcze raz. Jeśli wypadnie, kończysz partię!',
        style: 'gentle, encouraging, warm and steady reminder for kids',
      },
    ],
  },
  {
    id: 'final_mission_success',
    category: 'events',
    filename: 'final_mission_success.wav',
    parts: [
      {
        text: 'Brawo! Szczęśliwa liczba wypadła!',
        style: 'joyful, celebratory, warm and enthusiastic',
      },
    ],
  },
  {
    // Playback intentionally disabled in App.tsx (handleFinalMissionFail uses gentle SFX only); WAV & hash preserved.
    id: 'final_mission_fail',
    category: 'events',
    filename: 'final_mission_fail.wav',
    parts: [
      {
        text: 'Tym razem się nie udało. Następnym razem na pewno wypadnie!',
        style: 'gentle, encouraging, warm and smiling, never sad',
      },
    ],
  },
  {
    id: 'match_winner',
    category: 'events',
    filename: 'match_winner.wav',
    parts: [
      {
        text: 'Brawo! Wygrywasz partię i zdobywasz puchar. Wybierz nowy gadżet dla swojego kotka!',
        style: 'joyful, triumphant, playful and warm for children',
      },
    ],
  },
  {
    id: 'gadget_equipped',
    category: 'events',
    filename: 'gadget_equipped.wav',
    parts: [
      {
        text: 'Świetny wybór! Pięknie wyglądasz!',
        style: 'warm, joyful, admiring and playful compliment for children',
      },
    ],
  },
  {
    id: 'match_tie',
    category: 'events',
    filename: 'match_tie.wav',
    parts: [
      {
        text: 'Remis! Każdy zwycięzca dostaje puchar i wybiera gadżet!',
        style: 'cheerful, surprised, warm and fair celebration',
      },
    ],
  },
  {
    id: 'tournament_champion',
    category: 'events',
    filename: 'tournament_champion.wav',
    parts: [
      {
        text: 'Koniec turnieju! Poznajcie mistrza!',
        style: 'grand, warm, joyful finale announcement',
      },
    ],
  },
  {
    id: 'tournament_tie',
    category: 'events',
    filename: 'tournament_tie.wav',
    parts: [
      {
        text: 'Remis na szczycie! Mamy współmistrzów turnieju!',
        style: 'grand, warm, delighted shared-victory finale announcement',
      },
    ],
  },
  {
    id: 'feeding_intro_first_1',
    category: 'events',
    filename: 'feeding_intro_first_1.wav',
    parts: [
      {
        text: 'Nakarm kotka, żeby miał siłę na grę!',
        style: 'warm, cheerful, playful invitation for kids',
      },
    ],
  },
  {
    id: 'feeding_intro_first_2',
    category: 'events',
    filename: 'feeding_intro_first_2.wav',
    parts: [
      {
        text: 'Czas na przekąskę! Wybierz coś pysznego dla swojego kotka.',
        style: 'warm, cheerful, inviting and cozy for kids',
      },
    ],
  },
  {
    id: 'feeding_intro_first_3',
    category: 'events',
    filename: 'feeding_intro_first_3.wav',
    parts: [
      {
        text: 'Twój kotek zgłodniał! Czym go dziś poczęstujesz?',
        style: 'warm, playful, curious and friendly for kids',
      },
    ],
  },
  {
    id: 'feeding_intro_next_1',
    category: 'events',
    filename: 'feeding_intro_next_1.wav',
    parts: [
      {
        text: 'Teraz kolejny kotek czeka na posiłek!',
        style: 'warm, cheerful, encouraging next-player cue for kids',
      },
    ],
  },
  {
    id: 'feeding_intro_next_2',
    category: 'events',
    filename: 'feeding_intro_next_2.wav',
    parts: [
      {
        text: 'A teraz twoja kolej! Wybierz przysmak dla swojego kotka.',
        style: 'warm, playful, friendly invitation for kids',
      },
    ],
  },
  {
    id: 'feeding_intro_next_3',
    category: 'events',
    filename: 'feeding_intro_next_3.wav',
    parts: [
      {
        text: 'Następny głodny brzuszek! Co zje ten kotek?',
        style: 'cute, lighthearted, warm and smiling for kids',
      },
    ],
  },
  {
    id: 'feeding_react_1',
    category: 'events',
    filename: 'feeding_react_1.wav',
    parts: [
      {
        text: 'Mmm, pyszne!',
        style: 'delighted, cozy, yummy happy cat reaction for kids',
      },
    ],
  },
  {
    id: 'feeding_react_2',
    category: 'events',
    filename: 'feeding_react_2.wav',
    parts: [
      {
        text: 'Mniam, mniam! Ale smaczne!',
        style: 'joyful, playful, tasty happy reaction for kids',
      },
    ],
  },
  {
    id: 'feeding_react_3',
    category: 'events',
    filename: 'feeding_react_3.wav',
    parts: [
      {
        text: 'Miau! Dziękuję bardzo!',
        style: 'sweet, cheerful, grateful cute cat reaction for kids',
      },
    ],
  },
  {
    id: 'feeding_react_4',
    category: 'events',
    filename: 'feeding_react_4.wav',
    parts: [
      {
        text: 'Pychotka! Mam mnóstwo siły!',
        style: 'bright, energetic, happy and excited for kids',
      },
    ],
  },
  {
    id: 'match_theme_forest',
    category: 'events',
    filename: 'match_theme_forest.wav',
    parts: [
      {
        text: 'Wkraczamy do Zaczarowanego Lasu! Powodzenia!',
        style: 'warm, magical, adventurous storybook opening for kids',
      },
    ],
  },
  {
    id: 'match_theme_magic',
    category: 'events',
    filename: 'match_theme_magic.wav',
    parts: [
      {
        text: 'Czas na Magiczną Pracownię! Niech sprzyja wam szczęście!',
        style: 'warm, sparkling, playful enchanting opening for kids',
      },
    ],
  },
  {
    id: 'match_theme_space',
    category: 'events',
    filename: 'match_theme_space.wav',
    parts: [
      {
        text: 'Zapnijcie pasy! Lecimy w Kosmiczną Podróż!',
        style: 'bright, cheerful, excited space adventure opening for kids',
      },
    ],
  },
  {
    id: 'match_theme_robots',
    category: 'events',
    filename: 'match_theme_robots.wav',
    parts: [
      {
        text: 'Bip, bop! Zaczyna się Fabryka Robotów!',
        style: 'playful, cheerful, bouncy friendly opening for kids',
      },
    ],
  },
  {
    id: 'match_theme_pirates',
    category: 'events',
    filename: 'match_theme_pirates.wav',
    parts: [
      {
        text: 'Ahoj! Płyniemy na Wyspę Skarbów!',
        style: 'warm, joyful, spirited adventure opening for kids',
      },
    ],
  },
  {
    id: 'match_theme_ocean',
    category: 'events',
    filename: 'match_theme_ocean.wav',
    parts: [
      {
        text: 'Zanurzamy się! Przed wami Podwodna Rafa!',
        style: 'warm, curious, sparkling underwater opening for kids',
      },
    ],
  },
  {
    id: 'match_theme_winter',
    category: 'events',
    filename: 'match_theme_winter.wav',
    parts: [
      {
        text: 'Brr, jak magicznie! Gramy w Krainie Śniegu!',
        style: 'cozy, playful, shimmering winter fairy-tale opening for kids',
      },
    ],
  },
  {
    id: 'match_theme_sweets',
    category: 'events',
    filename: 'match_theme_sweets.wav',
    parts: [
      {
        text: 'Mmm, jak słodko! Witamy w Cukierni!',
        style: 'warm, delighted, sweet and smiling opening for kids',
      },
    ],
  },
  {
    id: 'match_theme_dragons',
    category: 'events',
    filename: 'match_theme_dragons.wav',
    parts: [
      {
        text: 'Uwaga, gorąco! Wchodzimy do Krainy Smoków!',
        style: 'playful, exciting, friendly fairy-tale opening for kids',
      },
    ],
  },
  {
    id: 'match_theme_meadow',
    category: 'events',
    filename: 'match_theme_meadow.wav',
    parts: [
      {
        text: 'Słoneczny dzień! Czas na grę na Łące!',
        style: 'bright, sunny, cheerful and warm opening for kids',
      },
    ],
  },
  {
    id: 'match_theme_music',
    category: 'events',
    filename: 'match_theme_music.wav',
    parts: [
      {
        text: 'Kurtyna w górę! Zaczynamy Wielki Koncert!',
        style: 'joyful, festive, lively stage opening for kids',
      },
    ],
  },
  {
    id: 'match_theme_circus',
    category: 'events',
    filename: 'match_theme_circus.wav',
    parts: [
      {
        text: 'Fanfary dla kotków! Zapraszamy do Wesołego Cyrku!',
        style: 'cheerful, energetic, playful circus fanfare opening for kids',
      },
    ],
  },
  {
    id: 'gift_ready',
    category: 'events',
    filename: 'gift_ready.wav',
    parts: [
      {
        text: 'Niespodzianka! Masz prezent, otwórz go!',
        style: 'excited, joyful, warm and encouraging surprise cue for kids',
      },
    ],
  },
  {
    id: 'gift_golden_roll',
    category: 'events',
    filename: 'gift_golden_roll.wav',
    parts: [
      {
        text: 'Złoty rzut! W tym rzucie wszystkie punkty liczą się podwójnie!',
        style: 'bright, triumphant, playful and crystal clear for kids',
      },
    ],
  },
  {
    id: 'gift_double_turn',
    category: 'events',
    filename: 'gift_double_turn.wav',
    parts: [
      {
        text: 'Podwójna kolejka! Rzucasz aż dwa razy z rzędu!',
        style: 'cheerful, energetic, enthusiastic and smiling for kids',
      },
    ],
  },
  {
    id: 'gift_cat_joker',
    category: 'events',
    filename: 'gift_cat_joker.wav',
    parts: [
      {
        text: 'Koci joker! Po rzucie przekręć jedną dowolną kostkę i wybierz lepszy wynik!',
        style: 'mischievous, warm, playful and encouraging for kids',
      },
    ],
  },
];

/**
 * Central static manifest of pre-generated mascot WAV clips in public/audio/voice/.
 * All categories share immutable IDs — never renumber existing clips after removing an entry.
 */
export const VOICE_MANIFEST: readonly VoiceClipEntry[] = [
  ...BASE_VOICE_MANIFEST,
  ...BONUS_VOICE_MANIFEST,
  ...TASK_VOICE_MANIFEST,
  ...CELEBRATION_VOICE_MANIFEST,
  TWO_PAIRS_VOICE_CLIP,
  ...SPECIAL_ROUND_VOICE_MANIFEST,
  ...TOURNAMENT_AND_FINAL_VOICE_MANIFEST,
];

export const CELEBRATION_CLIP_IDS: readonly string[] = CELEBRATION_VOICE_MANIFEST.map((c) => c.id);
export const BONUS_CLIP_IDS: readonly string[] = BONUS_VOICE_MANIFEST.map((c) => c.id);
export const TASK_CLIP_IDS: readonly string[] = TASK_VOICE_MANIFEST.map((c) => c.id);
export const SPECIAL_ROUND_CLIP_IDS: readonly string[] = SPECIAL_ROUND_VOICE_MANIFEST.map((c) => c.id);

export const WELCOME_CLIP_IDS: readonly string[] = [
  'welcome_1',
  'welcome_2',
  'welcome_3',
];

export const WIZARD_NEXT_CLIP_IDS: readonly string[] = [
  'wizard_next_1',
  'wizard_next_2',
  'wizard_next_3',
  'wizard_next_4',
];

export const CAT_SOUND_CLIP_IDS: readonly string[] = [
  'cat_01',
  'cat_02',
  'cat_03',
  'cat_04',
  'cat_05',
  'cat_06',
  'cat_07',
  'cat_08',
  'cat_09',
  'cat_10',
  'cat_11',
  'cat_12',
];

export const START_GAME_CLIP_IDS: readonly string[] = [
  'start_game_1',
  'start_game_2',
  'start_game_3',
];

export const FEEDING_INTRO_FIRST_CLIP_IDS: readonly string[] = [
  'feeding_intro_first_1',
  'feeding_intro_first_2',
  'feeding_intro_first_3',
];

export const FEEDING_INTRO_NEXT_CLIP_IDS: readonly string[] = [
  'feeding_intro_next_1',
  'feeding_intro_next_2',
  'feeding_intro_next_3',
];

export const FEEDING_REACT_CLIPS: readonly { id: string; text: string }[] = [
  { id: 'feeding_react_1', text: 'Mmm, pyszne!' },
  { id: 'feeding_react_2', text: 'Mniam, mniam! Ale smaczne!' },
  { id: 'feeding_react_3', text: 'Miau! Dziękuję bardzo!' },
  { id: 'feeding_react_4', text: 'Pychotka! Mam mnóstwo siły!' },
];

export const MATCH_THEME_CLIP_IDS: readonly string[] = [
  'match_theme_forest',
  'match_theme_magic',
  'match_theme_space',
  'match_theme_robots',
  'match_theme_pirates',
  'match_theme_ocean',
  'match_theme_winter',
  'match_theme_sweets',
  'match_theme_dragons',
  'match_theme_meadow',
  'match_theme_music',
  'match_theme_circus',
];

export function getMatchThemeClipId(themeId: string): string {
  return `match_theme_${themeId}`;
}

export const ROUND_LEFT_CLIP_IDS: Record<1 | 2 | 3, readonly string[]> = {
  3: ['round_left_3_a', 'round_left_3_b'],
  2: ['round_left_2_a', 'round_left_2_b'],
  1: ['round_left_1_a', 'round_left_1_b'],
};

export function getRoundNumberClipId(roundNum: number): string {
  return `round_${String(roundNum).padStart(2, '0')}`;
}

const VOICE_MAP = new Map<string, VoiceClipEntry>(
  VOICE_MANIFEST.map((entry) => [entry.id, entry])
);

export function getVoiceClip(id: string): VoiceClipEntry | undefined {
  return VOICE_MAP.get(id);
}

export function getVoiceClipsByCategory(category: VoiceCategory): VoiceClipEntry[] {
  return VOICE_MANIFEST.filter((entry) => entry.category === category);
}
