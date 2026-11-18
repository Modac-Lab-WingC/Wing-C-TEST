import { useEffect, useState } from 'react';

import { getCommonTaskBuilds } from '@/features/build/api/build-actions';
import type { BuildSummary } from '@/features/build/types/build';
import { isRunningStatus } from '@/features/build/utils/build-format';
import { messageOf } from '@/shared/utils/error-message';

const POLL_INTERVAL_MS = 5000;
const FALLBACK_ERROR = '빌드 상태를 읽지 못했습니다.';

export interface LatestBuild {
  loaded: boolean;
  build: BuildSummary | null;
  checkedAt: number;
  error: string | null;
}

const INITIAL: LatestBuild = { loaded: false, build: null, checkedAt: 0, error: null };

export function useLatestBuild(commonId: string): LatestBuild {
  const [version, setVersion] = useState(0);
  const [latest, setLatest] = useState<LatestBuild>(INITIAL);

  useEffect(() => {
    const controller = new AbortController();
    getCommonTaskBuilds(commonId, controller.signal).then(
      (builds) => {
        setLatest({ loaded: true, build: builds.at(-1) ?? null, checkedAt: Date.now(), error: null });
      },
      (reason: unknown) => {
        if (!controller.signal.aborted) {
          setLatest((previous) => ({ ...previous, loaded: true, error: messageOf(reason, FALLBACK_ERROR) }));
        }
      },
    );
    return () => {
      controller.abort();
    };
  }, [commonId, version]);

  const running = latest.build !== null && isRunningStatus(latest.build.status);
  useEffect(() => {
    if (!running) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setVersion((value) => value + 1);
    }, POLL_INTERVAL_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [running, latest.checkedAt]);

  return latest;
}
