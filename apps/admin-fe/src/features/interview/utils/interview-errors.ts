import { CASE_CHANGE_MARK } from '@/features/interview/constants/generation-phases';
import { taskApiErrorCode } from '@/shared/api/task-api-client';
import { messageOf } from '@/shared/utils/error-message';

export type InterviewFailureKind = 'conflict' | 'closed' | 'generating' | 'retry' | 'not_ready' | 'message';

export interface InterviewFailure {
  kind: InterviewFailureKind;
  text: string;
}

const FALLBACK = '요청이 실패했습니다.';

const KIND_BY_CODE: Readonly<Record<string, InterviewFailureKind>> = {
  interview_conflict: 'conflict',
  interview_closed: 'closed',
  interview_generating: 'generating',
  service_unavailable: 'retry',
  interview_not_ready: 'not_ready',
};

const PREFIX_BY_KIND: Readonly<Record<InterviewFailureKind, string>> = {
  conflict: '다른 화면에서 먼저 바뀌어 새로 불러왔습니다.',
  closed: '승인했거나 폐기한 인터뷰라 읽기 전용입니다.',
  generating: '',
  retry: 'AI 답을 쓰지 못했습니다. 입력은 저장되지 않았으니 다시 시도해 주세요.',
  not_ready: '이 단계의 AI 지시문이 아직 준비되지 않았습니다.',
  message: '',
};

function failureKind(code: string | null, message: string): InterviewFailureKind {
  if (message.includes(CASE_CHANGE_MARK)) {
    return 'message';
  }
  return (code === null ? undefined : KIND_BY_CODE[code]) ?? 'message';
}

export function interviewFailure(reason: unknown): InterviewFailure {
  const message = messageOf(reason, FALLBACK);
  const kind = failureKind(taskApiErrorCode(reason), message);
  const prefix = PREFIX_BY_KIND[kind];
  return { kind, text: prefix === '' ? message : `${prefix} (${message})` };
}
