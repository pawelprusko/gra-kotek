import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AmbientArt } from './AmbientArt';
import {
  createAmbientQueue,
  DEFAULT_AMBIENT_PACK_ID,
  FADE_OUT_MS,
  FIRST_DELAY_MAX_MS,
  FIRST_DELAY_MIN_MS,
  getAmbientPack,
  INTERVAL_MAX_MS,
  INTERVAL_MIN_MS,
  MAX_CONCURRENT,
  randomBetween,
  randomIntBetween,
  RETRY_DELAY_MAX_MS,
  RETRY_DELAY_MIN_MS,
  type AmbientItemConfig,
  type AmbientItemId,
  type AmbientZone,
} from '../game/ambientPacks';
import { subscribeVoiceState } from '../audio/mascotVoiceEngine';

declare global {
  interface Window {
    __triggerAmbient?: (itemId?: AmbientItemId) => boolean;
  }
}

interface AmbientLifeLayerProps {
  packId?: string;
  /** True when any modal, ribbon, transition overlay, or confetti burst is active. */
  paused: boolean;
}

interface ActiveAmbientInstance {
  key: number;
  item: AmbientItemConfig;
  zone: AmbientZone;
  durationMs: number;
  direction: 1 | -1;
  scale: number;
  offsetPx: number;
  side: 'left' | 'right';
  fadingOut: boolean;
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function AmbientLifeLayer({
  packId = DEFAULT_AMBIENT_PACK_ID,
  paused,
}: AmbientLifeLayerProps) {
  const pack = useMemo(() => getAmbientPack(packId), [packId]);
  const queueRef = useRef(createAmbientQueue(pack));
  const [active, setActive] = useState<ActiveAmbientInstance | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(getPrefersReducedMotion);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isHidden, setIsHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  const keyCounterRef = useRef(0);
  const spawnTimerRef = useRef<number | null>(null);
  const endTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const pendingRetryRef = useRef(false);
  const activeRef = useRef<ActiveAmbientInstance | null>(null);
  activeRef.current = active;

  const isBlocked = paused || isSpeaking || isHidden || reducedMotion;
  const isBlockedRef = useRef(isBlocked);
  isBlockedRef.current = isBlocked;

  const clearTimer = (ref: React.MutableRefObject<number | null>) => {
    if (ref.current !== null) {
      window.clearTimeout(ref.current);
      ref.current = null;
    }
  };

  useEffect(() => {
    queueRef.current = createAmbientQueue(pack);
  }, [pack]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => setIsHidden(document.hidden || document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    return subscribeVoiceState((clipId) => {
      setIsSpeaking(clipId !== null);
    });
  }, []);

  const scheduleNextSpawn = useCallback((mode: 'first' | 'interval' | 'retry') => {
    clearTimer(spawnTimerRef);
    const delay =
      mode === 'first'
        ? randomIntBetween(FIRST_DELAY_MIN_MS, FIRST_DELAY_MAX_MS)
        : mode === 'retry'
        ? randomIntBetween(RETRY_DELAY_MIN_MS, RETRY_DELAY_MAX_MS)
        : randomIntBetween(INTERVAL_MIN_MS, INTERVAL_MAX_MS);

    spawnTimerRef.current = window.setTimeout(() => {
      spawnTimerRef.current = null;
      if (isBlockedRef.current || activeRef.current) {
        // Mark retry so we re-fire 2–4s after the blocking condition clears instead of resetting 12–22s
        pendingRetryRef.current = true;
        return;
      }
      pendingRetryRef.current = false;
      spawnItem();
    }, delay);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const spawnItem = useCallback(
    (forcedId?: AmbientItemId): boolean => {
      if (MAX_CONCURRENT < 1) return false;
      const item = forcedId
        ? pack.items.find((entry) => entry.id === forcedId)
        : queueRef.current.next();
      if (!item) return false;

      clearTimer(spawnTimerRef);
      clearTimer(endTimerRef);
      clearTimer(fadeTimerRef);
      pendingRetryRef.current = false;

      const zone = item.zones[Math.floor(Math.random() * item.zones.length)];
      const durationMs = randomIntBetween(item.durationMinMs, item.durationMaxMs);
      const direction: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const side: 'left' | 'right' = Math.random() < 0.5 ? 'left' : 'right';
      const scale = Number(randomBetween(item.scaleMin, item.scaleMax).toFixed(2));
      const offsetPx = randomIntBetween(-10, 14);

      keyCounterRef.current += 1;
      const instance: ActiveAmbientInstance = {
        key: keyCounterRef.current,
        item,
        zone,
        durationMs,
        direction,
        scale,
        offsetPx,
        side,
        fadingOut: false,
      };
      setActive(instance);

      endTimerRef.current = window.setTimeout(() => {
        endTimerRef.current = null;
        setActive((prev) => (prev && prev.key === instance.key ? null : prev));
        if (isBlockedRef.current) {
          pendingRetryRef.current = true;
        } else {
          pendingRetryRef.current = false;
          scheduleNextSpawn('interval');
        }
      }, durationMs + 140);

      return true;
    },
    [pack, scheduleNextSpawn]
  );

  // Start initial ambient schedule on mount; clean up everything on unmount
  useEffect(() => {
    if (reducedMotion) {
      pendingRetryRef.current = false;
      setActive(null);
      clearTimer(spawnTimerRef);
      clearTimer(endTimerRef);
      clearTimer(fadeTimerRef);
      return;
    }
    scheduleNextSpawn('first');
    return () => {
      pendingRetryRef.current = false;
      clearTimer(spawnTimerRef);
      clearTimer(endTimerRef);
      clearTimer(fadeTimerRef);
    };
  }, [reducedMotion, scheduleNextSpawn]);

  // Smoothly fade out (~200ms) any active object when blocked, and retry softly (2–4s) once blocking clears
  useEffect(() => {
    if (reducedMotion) return;

    if (isBlocked) {
      const current = activeRef.current;
      if (!current || current.fadingOut) return;

      clearTimer(endTimerRef);
      clearTimer(spawnTimerRef);
      pendingRetryRef.current = true;
      setActive((prev) => (prev ? { ...prev, fadingOut: true } : null));
      fadeTimerRef.current = window.setTimeout(() => {
        fadeTimerRef.current = null;
        setActive(null);
      }, FADE_OUT_MS);
      return;
    }

    if (pendingRetryRef.current) {
      pendingRetryRef.current = false;
      scheduleNextSpawn('retry');
    } else if (!activeRef.current && spawnTimerRef.current === null) {
      scheduleNextSpawn('interval');
    }
  }, [isBlocked, reducedMotion, scheduleNextSpawn]);

  // Dev-only manual preview hook (never adds visible UI buttons)
  useEffect(() => {
    if (!import.meta.env.DEV || typeof window === 'undefined') return;
    window.__triggerAmbient = (itemId?: AmbientItemId) => {
      if (getPrefersReducedMotion()) return false;
      return spawnItem(itemId);
    };
    return () => {
      delete window.__triggerAmbient;
    };
  }, [spawnItem]);

  if (reducedMotion || !active) return null;

  const { item, zone, durationMs, direction, scale, offsetPx, side, fadingOut } = active;
  const flipX = item.allowFlip && direction === -1 ? -1 : 1;

  // Position containers along safe perimeter strips using fixed placement; animate strictly transform + opacity.
  let containerStyle: React.CSSProperties = {
    width: item.baseSizePx,
    height:
      item.id === 'toy-mouse'
        ? Math.round(item.baseSizePx * 0.63)
        : item.id === 'paw-trail'
        ? Math.round(item.baseSizePx * 0.32)
        : item.id === 'feather'
        ? Math.round(item.baseSizePx * 1.48)
        : item.id === 'soap-bubbles'
        ? Math.round(item.baseSizePx * 0.79)
        : item.baseSizePx,
    opacity: fadingOut ? 0 : item.opacity,
    transition: `opacity ${FADE_OUT_MS}ms ease-out`,
  };

  let motionClass = '';
  let motionStyle: React.CSSProperties = {
    animationDuration: `${durationMs}ms`,
  };

  switch (item.archetype) {
    case 'roll-across': {
      const topOrBottom =
        zone === 'top-edge'
          ? { top: `calc(max(10px, env(safe-area-inset-top)) + ${Math.max(0, 4 + offsetPx * 0.3)}px)` }
          : { bottom: `calc(max(10px, env(safe-area-inset-bottom)) + ${Math.max(0, 4 + offsetPx * 0.3)}px)` };
      containerStyle = { ...containerStyle, left: 0, ...topOrBottom };
      motionClass = direction === 1 ? 'animate-ambient-roll-ltr' : 'animate-ambient-roll-rtl';
      motionStyle = {
        ...motionStyle,
        '--amb-scale': String(scale),
      } as React.CSSProperties;
      break;
    }

    case 'scurry-across': {
      containerStyle = {
        ...containerStyle,
        left: 0,
        bottom: `calc(max(10px, env(safe-area-inset-bottom)) + ${Math.max(2, 6 + offsetPx * 0.3)}px)`,
      };
      motionClass = direction === 1 ? 'animate-ambient-scurry-ltr' : 'animate-ambient-scurry-rtl';
      motionStyle = {
        ...motionStyle,
        '--amb-scale': String(scale),
      } as React.CSSProperties;
      break;
    }

    case 'hop-across': {
      const isTop = zone === 'top-edge';
      containerStyle = {
        ...containerStyle,
        left: 0,
        ...(isTop
          ? { top: `calc(max(10px, env(safe-area-inset-top)) + ${Math.max(4, 10 + offsetPx * 0.3)}px)` }
          : { bottom: `calc(max(10px, env(safe-area-inset-bottom)) + ${Math.max(2, 6 + offsetPx * 0.25)}px)` }),
      };
      motionClass = isTop
        ? direction === 1
          ? 'animate-ambient-hop-top-ltr'
          : 'animate-ambient-hop-top-rtl'
        : direction === 1
        ? 'animate-ambient-hop-ltr'
        : 'animate-ambient-hop-rtl';
      motionStyle = {
        ...motionStyle,
        '--amb-scale': String(scale),
      } as React.CSSProperties;
      break;
    }

    case 'trail-fade': {
      const horizontal =
        zone === 'top-corner'
          ? side === 'left'
            ? { left: '14px' }
            : { right: '14px' }
          : { left: '50%', marginLeft: -Math.round(item.baseSizePx / 2) };
      containerStyle = {
        ...containerStyle,
        top: `calc(max(10px, env(safe-area-inset-top)) + ${Math.max(2, 8 + offsetPx * 0.35)}px)`,
        ...horizontal,
        transform: `scale(${scale}) scaleX(${flipX})`,
      };
      break;
    }

    case 'drift-arc': {
      containerStyle = {
        ...containerStyle,
        left: 0,
        top: `calc(max(10px, env(safe-area-inset-top)) + ${Math.max(6, 14 + offsetPx * 0.4)}px)`,
      };
      motionClass = direction === 1 ? 'animate-ambient-drift-ltr' : 'animate-ambient-drift-rtl';
      motionStyle = {
        ...motionStyle,
        '--amb-scale': String(scale),
      } as React.CSSProperties;
      break;
    }

    case 'float-down': {
      const isRight = side === 'right';
      containerStyle = {
        ...containerStyle,
        top: '10%',
        ...(isRight ? { right: `${Math.max(4, 10 + offsetPx * 0.4)}px` } : { left: `${Math.max(4, 10 + offsetPx * 0.4)}px` }),
      };
      motionClass = 'animate-ambient-float-down';
      motionStyle = {
        ...motionStyle,
        '--amb-scale': String(scale),
        '--amb-flip': String(flipX),
      } as React.CSSProperties;
      break;
    }

    case 'drift-diagonal': {
      const fromLeft = direction === 1;
      const fromBottom = zone === 'bottom-corner';
      containerStyle = {
        ...containerStyle,
        ...(fromLeft ? { left: 0 } : { right: 0 }),
        ...(fromBottom
          ? { bottom: `calc(max(10px, env(safe-area-inset-bottom)) + ${Math.max(6, 12 + offsetPx * 0.35)}px)` }
          : { top: `calc(max(10px, env(safe-area-inset-top)) + ${Math.max(8, 16 + offsetPx * 0.35)}px)` }),
      };
      motionClass = fromBottom
        ? fromLeft
          ? 'animate-ambient-diag-up-ltr'
          : 'animate-ambient-diag-up-rtl'
        : fromLeft
        ? 'animate-ambient-diag-down-ltr'
        : 'animate-ambient-diag-down-rtl';
      motionStyle = {
        ...motionStyle,
        '--amb-scale': String(scale),
      } as React.CSSProperties;
      break;
    }
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[20] overflow-hidden select-none"
    >
      <div
        key={active.key}
        className="pointer-events-none absolute will-change-[transform,opacity]"
        style={containerStyle}
      >
        <div
          className={`w-full h-full will-change-[transform,opacity] ${motionClass}`}
          style={motionStyle}
        >
          <AmbientArt id={item.id} durationMs={durationMs} />
        </div>
      </div>
    </div>
  );
}
