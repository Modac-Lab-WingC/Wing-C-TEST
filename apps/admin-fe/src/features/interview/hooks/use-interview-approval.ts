import { useState } from 'react';

import { approveInterview, getApproval } from '@/features/interview/api/interviews';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import type { ApprovalView, ApproveRequest, Interview } from '@/features/interview/types/interview';
import { interviewFailure } from '@/features/interview/utils/interview-errors';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';

export type Decision = Omit<ApproveRequest, 'revision'>;

function decisionBusy(decision: Decision) {
  return { label: decision.status === 'approved' ? '승인하는 중' : '반려하는 중', since: Date.now() };
}

function isInterview(result: ApprovalView | Interview): result is Interview {
  return 'ui_drafts' in result;
}

export function useInterviewApproval(controller: InterviewController, open: boolean) {
  const id = controller.interview.interview_id;
  const [nonce, setNonce] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const view = useAsyncResource(open ? `${id}:${String(nonce)}` : null, (signal) => getApproval(id, signal));
  const refresh = () => {
    setNonce((value) => value + 1);
  };

  const decide = (decision: Decision) => {
    controller.setBusy(decisionBusy(decision));
    controller.clearError();
    setMessage(null);
    approveInterview(id, { ...decision, revision: controller.revision() })
      .then((result) => {
        if (isInterview(result)) {
          controller.apply(result);
          return;
        }
        controller.reload(result.state === 'closed' ? '승인했습니다.' : null);
      })
      .catch((reason: unknown) => {
        const failure = interviewFailure(reason);
        if (failure.kind === 'message') {
          setMessage(failure.text);
          refresh();
          return;
        }
        controller.fail(reason, () => {
          decide(decision);
        });
      })
      .finally(() => {
        controller.setBusy(null);
      });
  };

  return { view, message, refresh, decide };
}
