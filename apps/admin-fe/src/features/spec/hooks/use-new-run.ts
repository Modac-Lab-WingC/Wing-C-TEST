import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';

import { createRun } from '@/features/spec/api/runs';
import { UPLOAD_MAX_BYTES } from '@/features/spec/constants/spec-labels';
import { usePostingRegister } from '@/features/spec/hooks/use-posting-register';
import { rememberPostingLabel, rememberRun } from '@/features/spec/utils/recent-runs';
import type { FormMessageValue } from '@/shared/ui/form-parts';
import { messageOf } from '@/shared/utils/error-message';

const FALLBACK_ERROR = '실행을 시작하지 못했습니다.';
const TEXT_RESUME_NAME = 'resume.txt';

export type PostingMode = 'register' | 'search';

export interface PickedPosting {
  id: string;
  label: string;
  meta: string;
}

export interface ResumeDraft {
  kind: 'file' | 'text';
  file: File | null;
  text: string;
}

function resumeFile(resume: ResumeDraft): File | string {
  if (resume.kind === 'text') {
    const text = resume.text.trim();
    return text === ''
      ? '이력서 파일이나 텍스트를 넣으세요.'
      : new File([text], TEXT_RESUME_NAME, { type: 'text/plain' });
  }
  if (resume.file === null) {
    return '이력서 파일이나 텍스트를 넣으세요.';
  }
  return resume.file.size > UPLOAD_MAX_BYTES ? '파일이 10MB 를 넘습니다.' : resume.file;
}

export function useNewRun() {
  const navigate = useNavigate();
  const register = usePostingRegister();
  const [mode, setMode] = useState<PostingMode>('register');
  const [picked, setPicked] = useState<PickedPosting | null>(null);
  const [resume, setResume] = useState<ResumeDraft>({ kind: 'file', file: null, text: '' });
  const [message, setMessage] = useState<FormMessageValue | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const postingId = mode === 'register' ? (register.confirmed?.posting_id ?? null) : (picked?.id ?? null);

  const pick = (posting: PickedPosting | null) => {
    setPicked(posting);
    if (posting !== null) {
      rememberPostingLabel(posting.id, posting.label);
    }
  };

  const submit = () => {
    const file = resumeFile(resume);
    if (postingId === null) {
      setMessage({
        kind: 'error',
        text: mode === 'register' ? 'STEP 1 에서 공고를 확정하세요.' : 'STEP 1 에서 공고를 찾아 고르세요.',
      });
      return;
    }
    if (typeof file === 'string') {
      setMessage({ kind: 'error', text: file });
      return;
    }
    setSubmitting(true);
    setMessage(null);
    createRun(postingId, file).then(
      (accepted) => {
        rememberRun(accepted.run_id, postingId, new Date().toISOString());
        void navigate({ to: '/specs/$runId', params: { runId: accepted.run_id } });
      },
      (reason: unknown) => {
        setMessage({ kind: 'error', text: messageOf(reason, FALLBACK_ERROR) });
        setSubmitting(false);
      },
    );
  };

  return { register, mode, setMode, picked, pick, resume, setResume, message, submitting, submit };
}
