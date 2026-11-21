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
const REJECT_DELETE_CONFIRM = '이 빌드를 반려하고 목록에서 지웁니다. 되돌릴 수 없습니다. 계속할까요?';
const REJECTED_NOT_DELETED =
  '반려는 했지만 목록에서 지우지 못했습니다. 반려된 빌드 화면에서 "목록에서 지우기"를 다시 누르세요.';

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

  const rejectAndDelete = (remove: () => Promise<boolean>) => {
    const draft = { status: 'rejected' as const, reviewer, comment, flags, inputs };
    const problem = buildApprovalProblem(draft);
    if (problem !== null) {
      setMessage({ kind: 'error', text: problem });
      return;
    }
    if (!window.confirm(REJECT_DELETE_CONFIRM)) {
      return;
    }
    rememberName(REVIEWER_NAME_KEY, reviewer.trim());
    setSubmitting(true);
    setMessage(null);
    approveBuild(buildId, buildApprovalDecision(draft, new Date().toISOString())).then(
      (view) => {
        if (view.state !== 'rejected') {
          setMessage({ kind: 'error', text: `반려되지 않았습니다 (${view.state}).` });
          setSubmitting(false);
          return;
        }
        void remove().then((removed) => {
          if (!removed) {
            window.alert(REJECTED_NOT_DELETED);
            onDecided();
          }
        });
      },
      (reason: unknown) => {
        setMessage({ kind: 'error', text: messageOf(reason, FALLBACK_ERROR) });
        setSubmitting(false);
      },
    );
  };

  return {
    rejectAndDelete,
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
