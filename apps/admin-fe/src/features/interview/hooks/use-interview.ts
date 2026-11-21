import { useRef, useState } from 'react';

import { getInterview } from '@/features/interview/api/interviews';
import type { Interview } from '@/features/interview/types/interview';
import { interviewFailure } from '@/features/interview/utils/interview-errors';

export interface InterviewBusy {
  label: string;
  since: number;
}

export interface InterviewError {
  text: string;
  retry: (() => void) | null;
}

const CLOSED_STAGES = new Set(['approved', 'discarded']);

export function useInterview(initial: Interview) {
  const [interview, setInterview] = useState(initial);
  const [busy, setBusy] = useState<InterviewBusy | null>(null);
  const [error, setError] = useState<InterviewError | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const revisionRef = useRef(initial.revision);
  const id = initial.interview_id;

  const apply = (next: Interview) => {
    revisionRef.current = next.revision;
    setInterview(next);
  };

  const reload = (text: string | null) => {
    getInterview(id).then(
      (next) => {
        apply(next);
        setNotice(text);
      },
      () => undefined,
    );
  };

  const fail = (reason: unknown, retry: () => void) => {
    const failure = interviewFailure(reason);
    if (failure.kind === 'conflict' || failure.kind === 'closed' || failure.kind === 'generating') {
      reload(failure.text);
      return;
    }
    setError({ text: failure.text, retry: failure.kind === 'retry' ? retry : null });
  };

  const run = (label: string, action: (revision: number) => Promise<Interview>): Promise<boolean> => {
    const attempt = (): Promise<boolean> => {
      setBusy({ label, since: Date.now() });
      setError(null);
      setNotice(null);
      return action(revisionRef.current)
        .then((next) => {
          apply(next);
          return true;
        })
        .catch((reason: unknown) => {
          fail(reason, () => void attempt());
          return false;
        })
        .finally(() => {
          setBusy(null);
        });
    };
    return attempt();
  };

  const noteRevision = (revision: number) => {
    revisionRef.current = Math.max(revisionRef.current, revision);
  };

  return {
    interview,
    busy,
    error,
    notice,
    readOnly: CLOSED_STAGES.has(interview.stage),
    generating: interview.generation?.status === 'running',
    revision: () => revisionRef.current,
    noteRevision,
    apply,
    run,
    fail,
    reload,
    setBusy,
    clearError: () => {
      setError(null);
    },
  };
}

export type InterviewController = ReturnType<typeof useInterview>;
