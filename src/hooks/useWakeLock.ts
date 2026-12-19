import { useCallback, useEffect, useRef } from 'react';

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
  addEventListener?: (type: 'release', listener: () => void) => void;
}

interface WakeLockProvider {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>;
  };
}

/**
 * Lightweight Screen Wake Lock hook.
 * Safely requests a screen wake lock while `active` is true, releases it when hidden
 * or unmounted, and automatically re-acquires it when returning to the foreground.
 * Never throws or surfaces errors if unsupported or blocked by battery saver.
 */
export function useWakeLock(active: boolean) {
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);
  const activeRef = useRef(active);
  const requestingRef = useRef(false);

  activeRef.current = active;

  const releaseWakeLock = useCallback(async () => {
    const sentinel = sentinelRef.current;
    sentinelRef.current = null;
    if (!sentinel) return;
    try {
      if (!sentinel.released) {
        await sentinel.release();
      }
    } catch {
      // Ignore release errors silently
    }
  }, []);

  const requestWakeLock = useCallback(async () => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (document.visibilityState !== 'visible') return;
    if (sentinelRef.current && !sentinelRef.current.released) return;
    if (requestingRef.current) return;

    const nav = navigator as unknown as WakeLockProvider;
    if (!nav.wakeLock || typeof nav.wakeLock.request !== 'function') return;

    requestingRef.current = true;
    try {
      const sentinel = await nav.wakeLock.request('screen');
      // If hidden or deactivated while awaiting, release immediately
      if (!activeRef.current || document.visibilityState !== 'visible') {
        try {
          await sentinel.release();
        } catch {
          // Ignore
        }
        return;
      }
      sentinelRef.current = sentinel;
      sentinel.addEventListener?.('release', () => {
        if (sentinelRef.current === sentinel) {
          sentinelRef.current = null;
        }
      });
    } catch {
      // Unsupported, denied, or low-battery mode — fail silently
    } finally {
      requestingRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (active) {
      void requestWakeLock();
    } else {
      void releaseWakeLock();
    }
  }, [active, requestWakeLock, releaseWakeLock]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        if (activeRef.current) {
          void requestWakeLock();
        }
      } else {
        void releaseWakeLock();
      }
    };

    const handlePageHide = () => {
      void releaseWakeLock();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      void releaseWakeLock();
    };
  }, [requestWakeLock, releaseWakeLock]);

  return { requestWakeLock, releaseWakeLock };
}
