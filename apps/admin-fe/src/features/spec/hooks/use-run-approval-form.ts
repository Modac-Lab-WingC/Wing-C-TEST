import { useRouter } from '@tanstack/react-router';
import { useState } from 'react';

import { approveRun } from '@/features/spec/api/runs';
import type { DecisionStatus } from '@/features/spec/types/spec';
import { type RunApprovalDraft, runApprovalDecision, runApprovalProblem } from '@/features/spec/utils/run-approval';
import type { FormMessageValue } from '@/shared/ui/form-parts';
import { messageOf } from '@/shared/utils/error-message';
import { loadRememberedName, rememberName, REVIEWER_NAME_KEY } from '@/shared/utils/remembered-name';

const FALLBACK_ERROR = '보내지 못했습니다.';

type OverlapKey = 'lower' | 'restore' | 'promote';

function initialDraft(): RunApprovalDraft {
  return {
    status: 'approved',
    reviewer: loadRememberedName(REVIEWER_NAME_KEY),
    comment: '',
    reviseTarget: 'verification',
    taskKind: '',
    reassign: {},
    lower: [],
    restore: [],
    promote: [],
  };
}

export function useRunApprovalForm(runId: string) {
  const router = useRouter();
  const [draft, setDraft] = useState<RunApprovalDraft>(initialDraft);
  const [message, setMessage] = useState<FormMessageValue | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const change = (patch: Partial<RunApprovalDraft>) => {
    setDraft((previous) => ({ ...previous, ...patch }));
    setMessage(null);
  };

  const toggleOverlap = (key: OverlapKey, competencyId: string, checked: boolean) => {
    setDraft((previous) => ({
      ...previous,
      [key]: checked ? [...previous[key], competencyId] : previous[key].filter((id) => id !== competencyId),
    }));
  };

  const reassign = (claimId: string, slot: string) => {
    setDraft((previous) => ({ ...previous, reassign: { ...previous.reassign, [claimId]: slot } }));
  };

  const submit = () => {
    const problem = runApprovalProblem(draft);
    if (problem !== null) {
      setMessage({ kind: 'error', text: problem });
      return;
    }
    rememberName(REVIEWER_NAME_KEY, draft.reviewer.trim());
    setSubmitting(true);
    approveRun(runId, runApprovalDecision(draft, new Date().toISOString())).then(
      () => {
        void router.invalidate();
      },
      (reason: unknown) => {
        setMessage({ kind: 'error', text: messageOf(reason, FALLBACK_ERROR) });
        setSubmitting(false);
      },
    );
  };

  return {
    draft,
    change,
    setStatus: (status: DecisionStatus) => {
      change({ status });
    },
    toggleOverlap,
    reassign,
    message,
    submitting,
    submit,
  };
}
