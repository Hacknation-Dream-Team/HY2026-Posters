import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

export interface PwaStatus {
  isOnline: boolean;
  hasUpdate: boolean;
  applyUpdate: () => Promise<void>;
}

/**
 * Registers the PWA service worker and tracks connectivity and update availability.
 */
export function usePwaStatus(): PwaStatus {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [hasUpdate, setHasUpdate] = useState(false);
  const updateSwRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    updateSwRef.current = registerSW({
      immediate: true,
      onNeedRefresh() {
        setHasUpdate(true);
      },
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const applyUpdate = useCallback(async () => {
    if (!updateSwRef.current) return;
    await updateSwRef.current(true);
  }, []);

  return {
    isOnline,
    hasUpdate,
    applyUpdate,
  };
}
