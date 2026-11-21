import { useNavigate, useRouter } from '@tanstack/react-router';
import { useState } from 'react';

import { deleteRun } from '@/features/spec/api/runs';
import { isTaskApiNotFound, taskApiErrorCode } from '@/shared/api/task-api-client';
import { messageOf } from '@/shared/utils/error-message';

const NOT_DELETABLE = 'run_not_deletable';
const FALLBACK_ERROR = '지우지 못했습니다.';
const CONFIRM_TEXT = '이 실행을 지웁니다. 지원자 문서와 실행 기록이 지워집니다. 되돌릴 수 없습니다. 계속할까요?';

export function useRunDelete(runId: string) {
  const navigate = useNavigate();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const remove = () => {
    if (!window.confirm(CONFIRM_TEXT)) {
      return;
    }
    setDeleting(true);
    setError(null);
    const leave = () => {
      void navigate({ to: '/specs' });
    };
    deleteRun(runId).then(leave, (reason: unknown) => {
      if (isTaskApiNotFound(reason)) {
        leave();
        return;
      }
      setDeleting(false);
      if (taskApiErrorCode(reason) === NOT_DELETABLE) {
        window.alert(messageOf(reason, FALLBACK_ERROR));
        void router.invalidate();
        return;
      }
      setError(messageOf(reason, FALLBACK_ERROR));
    });
  };

  return { remove, deleting, error };
}
