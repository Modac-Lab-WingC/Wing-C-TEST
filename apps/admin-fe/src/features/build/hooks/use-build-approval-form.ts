import { useState } from 'react';

import { approveBuild } from '@/features/build/api/build-actions';
import type { FlagView } from '@/features/build/types/build';
import {
  type BuildDecisionStatus,
  buildApprovalDecision,
  buildApprovalProblem,
  EMPTY_FLAG_INPUT,
  type FlagInput,
} from '@/features/build/utils/build-approval';
import type { FormMessageValue } from '@/shared/ui/form-parts';
import { messageOf } from '@/shared/utils/error-message';
import { loadRememberedName, rememberName, REVIEWER_NAME_KEY } from '@/shared/utils/remembered-name';

const FALLBACK_ERROR = '보내지 못했습니다.';

export function useBuildApprovalForm(buildId: string, flags: FlagView[], onDecided: () => void) {
  const [inputs, setInputs] = useState<Record<string, FlagInput>>({});
  const [reviewer, setReviewer] = useState(() => loadRememberedName(REVIEWER_NAME_KEY));
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState<FormMessageValue | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const changeInput = (flagId: string, change: Partial<FlagInput>) => {
    setInputs((previous) => ({ ...previous, [flagId]: { ...(previous[flagId] ?? EMPTY_FLAG_INPUT), ...change } }));
  };

  const submit = (status: BuildDecisionStatus) => {
    const draft = { status, reviewer, comment, flags, inputs };
    const problem = buildApprovalProblem(draft);
    if (problem !== null) {
      setMessage({ kind: 'error', text: problem });
      return;
    }
    rememberName(REVIEWER_NAME_KEY, reviewer.trim());
    setSubmitting(true);
    setMessage(null);
    approveBuild(buildId, buildApprovalDecision(draft, new Date().toISOString())).then(onDecided, (reason: unknown) => {
      setMessage({ kind: 'error', text: messageOf(reason, FALLBACK_ERROR) });
      setSubmitting(false);
    });
  };

  return {
    inputOf: (flagId: string) => inputs[flagId] ?? EMPTY_FLAG_INPUT,
    changeInput,
    reviewer,
    setReviewer,
    comment,
    setComment,
    message,
    submitting,
    submit,
  };
}
