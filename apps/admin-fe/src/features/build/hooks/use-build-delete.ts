import { useNavigate, useRouter } from '@tanstack/react-router';
import { useState } from 'react';

import { deleteBuild } from '@/features/build/api/build-actions';
import { isTaskApiNotFound, taskApiErrorCode } from '@/shared/api/task-api-client';
import { messageOf } from '@/shared/utils/error-message';

const NOT_DELETABLE = 'build_not_deletable';
const FALLBACK_ERROR = '목록에서 지우지 못했습니다.';

export function useBuildDelete(buildId: string) {
  const navigate = useNavigate();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const remove = (): Promise<boolean> => {
    setDeleting(true);
    setError(null);
    const leave = () => {
      void navigate({ to: '/builds' });
      return true;
    };
    return deleteBuild(buildId).then(leave, (reason: unknown) => {
      if (isTaskApiNotFound(reason)) {
        return leave();
      }
      setDeleting(false);
      if (taskApiErrorCode(reason) === NOT_DELETABLE) {
        window.alert(messageOf(reason, FALLBACK_ERROR));
        void router.invalidate();
        return false;
      }
      setError(messageOf(reason, FALLBACK_ERROR));
      return false;
    });
  };

  return { remove, deleting, error };
}
