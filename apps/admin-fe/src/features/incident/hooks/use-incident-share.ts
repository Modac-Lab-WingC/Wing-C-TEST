import { useState } from 'react';

import { decideIncidentShare, getIncidentShare } from '@/features/incident/api/incidents';
import type { IncidentShareDecision } from '@/features/incident/types/incident';
import { incidentErrorText } from '@/features/incident/utils/incident-format';
import { taskApiErrorCode } from '@/shared/api/task-api-client';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';
import type { FormMessageValue } from '@/shared/ui/form-parts';
import { loadRememberedName, rememberName, REVIEWER_NAME_KEY } from '@/shared/utils/remembered-name';

const FALLBACK_ERROR = '결정을 보내지 못했습니다.';

function decisionProblem(status: IncidentShareDecision['status'], reviewer: string, comment: string): string | null {
  if (reviewer.trim() === '') {
    return '승인자 이름을 적으세요.';
  }
  return status === 'rejected' && comment.trim() === '' ? '반려 사유를 적으세요.' : null;
}

export function useIncidentShare(incidentId: string, pending: boolean, onDecided: () => void) {
  const share = useAsyncResource(pending ? `incident-share:${incidentId}` : null, (signal) =>
    getIncidentShare(incidentId, signal),
  );
  const [reviewer, setReviewer] = useState(() => loadRememberedName(REVIEWER_NAME_KEY));
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<FormMessageValue | null>(null);

  const decide = (status: IncidentShareDecision['status']) => {
    const problem = decisionProblem(status, reviewer, comment);
    if (problem !== null) {
      setMessage({ kind: 'error', text: problem });
      return;
    }
    rememberName(REVIEWER_NAME_KEY, reviewer.trim());
    setSubmitting(true);
    setMessage(null);
    const decision: IncidentShareDecision = {
      status,
      reviewer: reviewer.trim(),
      at: new Date().toISOString(),
      ...(comment.trim() === '' ? {} : { comment: comment.trim() }),
    };
    decideIncidentShare(incidentId, decision)
      .then(onDecided)
      .catch((reason: unknown) => {
        setMessage({ kind: 'error', text: incidentErrorText(reason, FALLBACK_ERROR) });
        if (taskApiErrorCode(reason) === 'incident_not_pending') {
          onDecided();
        }
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  return { share, reviewer, setReviewer, comment, setComment, submitting, message, decide };
}

export type IncidentShareState = ReturnType<typeof useIncidentShare>;
