import { useRouter } from '@tanstack/react-router';
import { useEffect, useState } from 'react';

import { getBuild } from '@/features/build/api/get-builds';
import type { BuildDetail } from '@/features/build/types/build';
import { isRunningStatus } from '@/features/build/utils/build-format';

const POLL_INTERVAL_MS = 5000;

export interface BuildProgress {
  build: BuildDetail;
  now: number;
}

export function useBuildProgress(initial: BuildDetail, loadedAt: number): BuildProgress {
  const router = useRouter();
  const [progress, setProgress] = useState<BuildProgress>({ build: initial, now: loadedAt });
  const running = isRunningStatus(progress.build.status);
  const buildId = initial.build_id;

  useEffect(() => {
    if (!running) {
      return undefined;
    }
    const controller = new AbortController();
    const timer = window.setInterval(() => {
      if (document.hidden) {
        return;
      }
      getBuild(buildId, controller.signal).then(
        (build) => {
          setProgress({ build, now: Date.now() });
          if (!isRunningStatus(build.status)) {
            void router.invalidate();
          }
        },
        () => undefined,
      );
    }, POLL_INTERVAL_MS);
    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [running, buildId, router]);

  return progress;
}
