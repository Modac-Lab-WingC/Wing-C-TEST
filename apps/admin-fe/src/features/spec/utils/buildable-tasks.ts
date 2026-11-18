import type { TaskSpec } from '@/features/spec/types/spec';

export interface BuildableTask {
  commonId: string;
  title: string;
}

export function buildableTasks(spec: TaskSpec | null): BuildableTask[] {
  return (spec?.common_tasks ?? [])
    .filter((task) => task.task_kind === 'feature')
    .map((task) => ({ commonId: task.task_id, title: task.title ?? task.task_id }));
}
