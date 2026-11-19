import { useState } from 'react';

import { setPostingCareerLevel } from '@/features/spec/api/postings';
import type { CareerLevel, CareerLevelInfo } from '@/shared/types/career-level';
import type { FormMessageValue } from '@/shared/ui/form-parts';
import { careerLevelOf } from '@/shared/utils/career-level';
import { messageOf } from '@/shared/utils/error-message';
import { loadRememberedName, rememberName, REVIEWER_NAME_KEY } from '@/shared/utils/remembered-name';

const FALLBACK_ERROR = '신입·경력을 저장하지 못했습니다.';

export function usePostingCareerEditor(
  postingId: string,
  career: CareerLevelInfo,
  onSaved: (next: CareerLevelInfo) => void,
) {
  const [editing, setEditing] = useState(false);
  const [level, setLevel] = useState<CareerLevel | null>(null);
  const [setBy, setSetBy] = useState(() => loadRememberedName(REVIEWER_NAME_KEY));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<FormMessageValue | null>(null);

  const open = () => {
    setLevel(careerLevelOf(career));
    setMessage(null);
    setEditing(true);
  };

  const save = (next: CareerLevel | null) => {
    if (setBy.trim() === '') {
      setMessage({ kind: 'error', text: '정한 사람 이름을 적으세요.' });
      return;
    }
    if (next === null && career.career_level_source !== 'confirmed') {
      setMessage({ kind: 'error', text: '신입·경력을 고르세요.' });
      return;
    }
    rememberName(REVIEWER_NAME_KEY, setBy.trim());
    setBusy(true);
    setPostingCareerLevel(postingId, next, setBy)
      .then((result) => {
        onSaved({ career_level: result.career_level, career_level_source: result.career_level_source });
        setEditing(false);
        setMessage(null);
      })
      .catch((reason: unknown) => {
        setMessage({ kind: 'error', text: messageOf(reason, FALLBACK_ERROR) });
      })
      .finally(() => {
        setBusy(false);
      });
  };

  return {
    editing,
    level,
    setLevel,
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
