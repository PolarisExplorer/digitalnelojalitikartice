import { useEffect, useState } from 'react';

interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
}

/**
 * Automatically requests Screen Wake Lock while `active` is true
 * so the screen does not dim or lock at checkout.
 */
export function useWakeLock(active: boolean) {
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    if (!active || typeof navigator === 'undefined' || !('wakeLock' in navigator)) {
      setIsLocked(false);
      return;
    }

    let sentinel: WakeLockSentinelLike | null = null;
    let cancelled = false;

    const requestLock = async () => {
      try {
        const nav = navigator as unknown as {
          wakeLock: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
        };
        sentinel = await nav.wakeLock.request('screen');
        if (!cancelled) {
          setIsLocked(true);
        }
      } catch {
        if (!cancelled) {
          setIsLocked(false);
        }
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && active) {
        void requestLock();
      }
    };

    void requestLock();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (sentinel && !sentinel.released) {
        void sentinel.release().catch(() => {});
      }
      setIsLocked(false);
    };
  }, [active]);

  return isLocked;
}
