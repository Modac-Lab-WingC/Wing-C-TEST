import { useEffect, useRef, useState } from 'react';

import { advanceProgress, initialProgress, type PolledProgress } from '@/shared/utils/polled-progress';

const POLL_INTERVAL_MS = 2500;

function ignoreFailure(): undefined {
  return undefined;
}

interface PolledProgressOptions<V> {
  id: string;
  initial: V;
  nodeOf: (view: V) => string | null;
  isActive: (view: V) => boolean;
  load: (signal: AbortSignal) => Promise<V>;
  onSettled: () => void;
  immediate?: boolean;
}

export function usePolledProgress<V>(options: PolledProgressOptions<V>): PolledProgress<V> {
  const { id, initial, nodeOf, isActive } = options;
  const [progress, setProgress] = useState(() => initialProgress(initial, nodeOf(initial)));
  const active = isActive(progress.view);
  const latest = useRef(options);

  useEffect(() => {
    latest.current = options;
  }, [options]);

  useEffect(() => {
    const controller = new AbortController();
    const wasActive = active;
    const apply = (view: V) => {
      const now = Date.now();
      setProgress((previous) => advanceProgress(previous, view, latest.current.nodeOf(view), now));
      if (wasActive && !latest.current.isActive(view)) {
        latest.current.onSettled();
      }
    };
    const tick = () => {
      if (!document.hidden) {
        latest.current.load(controller.signal).then(apply, ignoreFailure);
      }
    };
    if (latest.current.immediate === true) {
      tick();
    }
    if (!active) {
      return () => {
        controller.abort();
      };
    }
    const timer = window.setInterval(tick, POLL_INTERVAL_MS);
    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [active, id]);

  return progress;
}
