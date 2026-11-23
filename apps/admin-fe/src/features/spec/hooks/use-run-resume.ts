import { useRouter } from '@tanstack/react-router';
import { useState } from 'react';

import { resumeRun } from '@/features/spec/api/runs';
import { taskApiErrorCode } from '@/shared/api/task-api-client';
import { messageOf } from '@/shared/utils/error-message';

const NOT_RESUMABLE = 'run_not_resumable';
const FALLBACK_ERROR = '이어서 하지 못했습니다.';

export function useRunResume(runId: string) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const resume = () => {
    setSubmitting(true);
    setError(null);
    resumeRun(runId).then(
      () => {
        void router.invalidate();
      },
      (reason: unknown) => {
        if (taskApiErrorCode(reason) === NOT_RESUMABLE) {
          void router.invalidate();
          return;
        }
        setError(messageOf(reason, FALLBACK_ERROR));
        setSubmitting(false);
      },
    );
  };

  return { resume, submitting, error };
}
