import { useState } from 'react';

import { setPostingCompany } from '@/features/spec/api/postings';
import { isTaskApiNotFound, taskApiErrorCode } from '@/shared/api/task-api-client';
import type { FormMessageValue } from '@/shared/ui/form-parts';
import { messageOf } from '@/shared/utils/error-message';
import { loadRememberedName, rememberName, REVIEWER_NAME_KEY } from '@/shared/utils/remembered-name';

const FALLBACK_ERROR = '공고 회사를 저장하지 못했습니다.';
const NOT_DEPLOYED = 'P1 에 공고 회사 정하기가 아직 배포되지 않았습니다.';

export function usePostingCompanyEditor(
  postingId: string,
  company: string | null,
  onSaved: (company: string | null) => void,
) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState('');
  const [setBy, setSetBy] = useState(() => loadRememberedName(REVIEWER_NAME_KEY));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<FormMessageValue | null>(null);

  const open = () => {
    setValue(company ?? '');
    setMessage(null);
    setEditing(true);
  };

  const save = (next: string | null) => {
    if (setBy.trim() === '') {
      setMessage({ kind: 'error', text: '정한 사람 이름을 적으세요.' });
      return;
    }
    if (next !== null && next.trim() === '') {
      setMessage({ kind: 'error', text: '회사 이름을 적으세요.' });
      return;
    }
    rememberName(REVIEWER_NAME_KEY, setBy.trim());
    setBusy(true);
    setPostingCompany(postingId, next, setBy)
      .then((result) => {
        onSaved(result.company ?? next);
        setEditing(false);
        setMessage(null);
      })
      .catch((reason: unknown) => {
        setMessage({
          kind: 'error',
          text:
            isTaskApiNotFound(reason) && taskApiErrorCode(reason) !== 'posting_not_found'
              ? NOT_DEPLOYED
              : messageOf(reason, FALLBACK_ERROR),
        });
      })
      .finally(() => {
        setBusy(false);
      });
  };

  return {
    editing,
    value,
    setValue,
    setBy,
    setSetBy,
    busy,
    message,
    open,
    close: () => {
      setEditing(false);
    },
    save,
  };
}
