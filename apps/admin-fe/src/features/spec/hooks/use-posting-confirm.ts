import { useState } from 'react';

import { confirmPosting } from '@/features/spec/api/postings';
import type { ConfirmRequest, ConfirmResponse } from '@/features/spec/types/spec';
import { rememberPostingLabel } from '@/features/spec/utils/posting-labels';
import { taskApiErrorCode } from '@/shared/api/task-api-client';
import type { CareerLevel, CareerLevelInfo } from '@/shared/types/career-level';
import type { FormMessageValue } from '@/shared/ui/form-parts';
import { messageOf } from '@/shared/utils/error-message';

const FALLBACK_ERROR = '요청이 실패했습니다.';
const DUPLICATE_CODE = 'posting_duplicate';
const UNSET_CAREER: CareerLevelInfo = { career_level: null, career_level_source: null };

function confirmedCareerOf(career: CareerLevel | null): CareerLevelInfo {
  return career === null ? UNSET_CAREER : { career_level: career, career_level_source: 'confirmed' };
}

interface ConfirmDeps {
  setBusy: (busy: 'confirm' | null) => void;
  setMessage: (message: FormMessageValue | null) => void;
}

export function usePostingConfirm({ setBusy, setMessage }: ConfirmDeps) {
  const [confirmed, setConfirmed] = useState<ConfirmResponse | null>(null);
  const [confirmedCareer, setConfirmedCareer] = useState<CareerLevelInfo>(UNSET_CAREER);
  const [duplicate, setDuplicate] = useState(false);

  const run = (request: ConfirmRequest, label: string) => {
    setBusy('confirm');
    confirmPosting(request)
      .then(
        (result) => {
          setConfirmed(result);
          setConfirmedCareer(confirmedCareerOf(request.career_level ?? null));
          setDuplicate(false);
          rememberPostingLabel(result.posting_id, label);
          setMessage(null);
        },
        (reason: unknown) => {
          setDuplicate(taskApiErrorCode(reason) === DUPLICATE_CODE);
          setMessage({ kind: 'error', text: messageOf(reason, FALLBACK_ERROR) });
        },
      )
      .finally(() => {
        setBusy(null);
      });
  };

  const reset = () => {
    setConfirmed(null);
    setDuplicate(false);
  };

  return { confirmed, confirmedCareer, duplicate, run, reset };
}
