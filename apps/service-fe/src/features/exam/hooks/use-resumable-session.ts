import { getLatestSession } from '@/features/exam/api/exam-api';
import type { ExamSession } from '@/features/exam/types/exam';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';

export function useResumableSession(examId: string, candidateId: string | null): ExamSession | null {
  const key = candidateId === null ? null : `${examId}:${candidateId}`;
  return useAsyncResource(key, (signal) => getLatestSession(examId, candidateId ?? '', signal)).data;
}
