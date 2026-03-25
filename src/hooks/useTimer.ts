import { useEffect, useRef } from 'react';
import { useStore } from '@/store/timerStore';

/**
 * Drives the timer tick via requestAnimationFrame.
 * Mount this once at the app root.
 */
export function useTimerLoop() {
  const tick   = useStore(s => s.tick);
  const status = useStore(s => s.status);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (status !== 'running') {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const loop = () => {
      tick();
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [status, tick]);
}

/**
 * Sync timer across browser tabs via BroadcastChannel.
 * When another tab stops the timer, this tab reloads store state.
 */
export function useTabSync() {
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;

    const channel = new BroadcastChannel('timearc-sync');
    channel.onmessage = (e) => {
      if (e.data?.type === 'TIMER_UPDATE') {
        // The persisted store will re-hydrate on next render cycle
        window.dispatchEvent(new Event('storage'));
      }
    };

    const orig = useStore.setState.bind(useStore);
    const unsubscribe = useStore.subscribe(() => {
      channel.postMessage({ type: 'TIMER_UPDATE' });
    });

    return () => {
      unsubscribe();
      channel.close();
      void orig;
    };
  }, []);
}
