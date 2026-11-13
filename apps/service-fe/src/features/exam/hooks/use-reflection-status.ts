import { getReflection } from '@/features/exam/api/reflection-api';
import type { ExamSession } from '@/features/exam/types/exam';
import type { ReflectionStatus } from '@/features/exam/types/reflection';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';

export function useReflectionStatus(session: ExamSession | null): ReflectionStatus | null {
  const finishedId = session?.finishedAt == null ? null : session.id;
  const key = finishedId;
  return useAsyncResource(key, async (signal) => (await getReflection(key ?? '', signal)).status).data;
}
