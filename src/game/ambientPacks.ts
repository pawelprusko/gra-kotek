export const FIRST_DELAY_MIN_MS = 4000;
export const FIRST_DELAY_MAX_MS = 6000;
export const INTERVAL_MIN_MS = 12000;
export const INTERVAL_MAX_MS = 22000;
export const RETRY_DELAY_MIN_MS = 2000;
export const RETRY_DELAY_MAX_MS = 4000;
export const MAX_CONCURRENT = 1;
export const FADE_OUT_MS = 200;

export const DEFAULT_AMBIENT_PACK_ID = 'koci-dom';

export type AmbientArchetype =
  | 'roll-across'
  | 'scurry-across'
  | 'hop-across'
  | 'trail-fade'
  | 'drift-arc'
  | 'float-down'
  | 'drift-diagonal';

export type AmbientZone =
  | 'top-edge'
  | 'bottom-edge'
  | 'side-left'
  | 'side-right'
  | 'top-corner'
  | 'bottom-corner';

export type AmbientItemId =
  | 'yarn-ball'
  | 'toy-mouse'
  | 'bell-ball'
  | 'paw-trail'
  | 'butterfly'
  | 'feather'
  | 'soap-bubbles';

export interface AmbientItemConfig {
  id: AmbientItemId;
  archetype: AmbientArchetype;
  durationMinMs: number;
  durationMaxMs: number;
  zones: readonly AmbientZone[];
  opacity: number;
  baseSizePx: number;
  scaleMin: number;
  scaleMax: number;
  allowFlip: boolean;
}

export interface AmbientPack {
  id: string;
  label: string;
  items: readonly AmbientItemConfig[];
}

export const AMBIENT_PACKS: Record<string, AmbientPack> = {
  'koci-dom': {
    id: 'koci-dom',
    label: 'Koci dom',
    items: [
      {
        id: 'yarn-ball',
        archetype: 'roll-across',
        durationMinMs: 3500,
        durationMaxMs: 4200,
        zones: ['bottom-edge', 'top-edge'],
        opacity: 0.86,
        baseSizePx: 46,
        scaleMin: 0.9,
        scaleMax: 1.08,
        allowFlip: true,
      },
      {
        id: 'toy-mouse',
        archetype: 'scurry-across',
        durationMinMs: 2400,
        durationMaxMs: 3000,
        zones: ['bottom-edge'],
        opacity: 0.88,
        baseSizePx: 54,
        scaleMin: 0.92,
        scaleMax: 1.06,
        allowFlip: true,
      },
      {
        id: 'bell-ball',
        archetype: 'hop-across',
        durationMinMs: 2800,
        durationMaxMs: 3600,
        zones: ['bottom-edge', 'bottom-edge', 'bottom-edge', 'top-edge'],
        opacity: 0.88,
        baseSizePx: 44,
        scaleMin: 0.9,
        scaleMax: 1.08,
        allowFlip: true,
      },
      {
        id: 'paw-trail',
        archetype: 'trail-fade',
        durationMinMs: 2800,
        durationMaxMs: 3500,
        zones: ['top-edge', 'top-corner'],
        opacity: 0.78,
        baseSizePx: 144,
        scaleMin: 0.9,
        scaleMax: 1.08,
        allowFlip: true,
      },
      {
        id: 'butterfly',
        archetype: 'drift-arc',
        durationMinMs: 3200,
        durationMaxMs: 4000,
        zones: ['top-edge'],
        opacity: 0.85,
        baseSizePx: 44,
        scaleMin: 0.88,
        scaleMax: 1.08,
        allowFlip: true,
      },
      {
        id: 'feather',
        archetype: 'float-down',
        durationMinMs: 3000,
        durationMaxMs: 3800,
        zones: ['side-left', 'side-right'],
        opacity: 0.84,
        baseSizePx: 48,
        scaleMin: 0.9,
        scaleMax: 1.08,
        allowFlip: true,
      },
      {
        id: 'soap-bubbles',
        archetype: 'drift-diagonal',
        durationMinMs: 3400,
        durationMaxMs: 4200,
        zones: ['bottom-corner', 'top-corner'],
        opacity: 0.84,
        baseSizePx: 88,
        scaleMin: 0.9,
        scaleMax: 1.08,
        allowFlip: true,
      },
    ],
  },
};

export function getAmbientPack(packId: string = DEFAULT_AMBIENT_PACK_ID): AmbientPack {
  return AMBIENT_PACKS[packId] ?? AMBIENT_PACKS[DEFAULT_AMBIENT_PACK_ID];
}

export function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function randomIntBetween(min: number, max: number): number {
  return Math.round(randomBetween(min, max));
}

function shuffleFisherYates<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Fisher-Yates bag queue guaranteeing no immediate back-to-back repeat across refills. */
export function createAmbientQueue(pack: AmbientPack) {
  let bag: AmbientItemConfig[] = [];
  let lastId: AmbientItemId | null = null;

  return {
    next(): AmbientItemConfig {
      if (bag.length === 0) {
        bag = shuffleFisherYates(pack.items);
        if (bag.length > 1 && lastId && bag[0].id === lastId) {
          const swapIdx = 1 + Math.floor(Math.random() * (bag.length - 1));
          [bag[0], bag[swapIdx]] = [bag[swapIdx], bag[0]];
        }
      }
      const picked = bag.shift()!;
      lastId = picked.id;
      return picked;
    },
    reset() {
      bag = [];
      lastId = null;
    },
  };
}
