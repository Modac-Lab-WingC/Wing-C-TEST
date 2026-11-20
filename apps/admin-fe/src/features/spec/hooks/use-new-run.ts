import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';

import { createRun } from '@/features/spec/api/runs';
import { UPLOAD_MAX_BYTES } from '@/features/spec/constants/spec-labels';
import { type CareerChoice, useCareerChoice } from '@/features/spec/hooks/use-career-choice';
import { usePostingRegister } from '@/features/spec/hooks/use-posting-register';
import { type TaskChoice, useTaskChoice } from '@/features/spec/hooks/use-task-choice';
import { rememberPostingLabel } from '@/features/spec/utils/posting-labels';
import { taskApiErrorCode } from '@/shared/api/task-api-client';
import type { CareerLevelInfo } from '@/shared/types/career-level';
import type { FormMessageValue } from '@/shared/ui/form-parts';
import { messageOf } from '@/shared/utils/error-message';

const FALLBACK_ERROR = '실행을 시작하지 못했습니다.';
const TEXT_RESUME_NAME = 'resume.txt';
const CAREER_REQUIRED_MESSAGE = '이 공고는 신입·경력이 아직 정해지지 않았습니다. STEP 1 에서 고른 뒤 다시 보내세요.';
const CAREER_CONFLICT_HINT = '바꾸려면 STEP 1 의 고른 공고에서 신입·경력을 바꾸세요.';
const TASK_REQUIRED_MESSAGE = '이 공고에 승인된 문제가 여럿입니다. STEP 1 에서 문제를 고른 뒤 다시 보내세요.';
const TASK_CHANGED_HINT = 'STEP 1 의 문제 목록에서 다시 고르세요.';

export type PostingMode = 'register' | 'search';

export interface PickedPosting {
  id: string;
  label: string;
  meta: string;
  career: CareerLevelInfo;
  company: string | null;
}

function runErrorMessage(reason: unknown): string {
  const code = taskApiErrorCode(reason);
  if (code === 'career_level_required') {
    return CAREER_REQUIRED_MESSAGE;
  }
  if (code === 'common_task_choice_required') {
    return TASK_REQUIRED_MESSAGE;
  }
  const text = messageOf(reason, FALLBACK_ERROR);
  if (code === 'common_task_not_choosable') {
    return `${text} ${TASK_CHANGED_HINT}`;
  }
  return code === 'career_level_conflict' ? `${text} ${CAREER_CONFLICT_HINT}` : text;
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

interface RunInputs {
  postingId: string | null;
  mode: PostingMode;
  career: CareerChoice;
  task: TaskChoice;
  file: File | string;
}

function runProblem({ postingId, mode, career, task, file }: RunInputs): string | null {
  if (postingId === null) {
    return mode === 'register' ? 'STEP 1 에서 공고를 확정하세요.' : 'STEP 1 에서 공고를 찾아 고르세요.';
  }
  if (career.needed && career.level === null) {
    return 'STEP 1 에서 신입·경력을 고르세요.';
  }
  if (task.needed && task.commonId === null) {
    return 'STEP 1 에서 문제를 고르세요.';
  }
  return typeof file === 'string' ? file : null;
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
  const postingCareer = mode === 'register' ? register.confirmedCareer : (picked?.career ?? null);
  const career = useCareerChoice(postingId, postingCareer);
  const task = useTaskChoice(postingId);

  const pick = (posting: PickedPosting | null) => {
    setPicked(posting);
    if (posting !== null) {
      rememberPostingLabel(posting.id, posting.label);
    }
  };

  const updatePickedCareer = (next: CareerLevelInfo) => {
    setPicked((previous) => (previous === null ? null : { ...previous, career: next }));
  };

  const updatePickedCompany = (company: string | null) => {
    setPicked((previous) => (previous === null ? null : { ...previous, company }));
  };

  const requireChoiceFor = (code: string | null) => {
    if (code === 'career_level_required') {
      career.requireChoice();
    }
    if (code === 'common_task_choice_required') {
      task.requireChoice();
    }
  };

  const submit = () => {
    const file = resumeFile(resume);
    const problem = runProblem({ postingId, mode, career, task, file });
    if (problem !== null || postingId === null || typeof file === 'string') {
      setMessage({ kind: 'error', text: problem ?? FALLBACK_ERROR });
      return;
    }
    setSubmitting(true);
    setMessage(null);
    const careerLevel = career.needed ? career.level : null;
    createRun({ postingId, resume: file, careerLevel, commonId: task.commonId }).then(
      (accepted) => {
        void navigate({ to: '/specs/$runId', params: { runId: accepted.run_id } });
      },
      (reason: unknown) => {
        requireChoiceFor(taskApiErrorCode(reason));
        setMessage({ kind: 'error', text: runErrorMessage(reason) });
        setSubmitting(false);
      },
    );
  };

  return {
    register,
    mode,
    setMode,
    picked,
    pick,
    updatePickedCareer,
    updatePickedCompany,
    career,
    task,
    postingId,
    resume,
    setResume,
    message,
    submitting,
    submit,
  };
}
