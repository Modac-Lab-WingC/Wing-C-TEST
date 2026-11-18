import type { TaskItem } from '@/features/spec/types/spec';
import { analysisFlags, factOpeners, flagMarks } from '@/features/spec/utils/analysis-flags';

const REF_TOKEN = /\b([rpfcthda]\d{1,2})\b/;

export type TaskRefs = Record<string, string>;

function entries<T>(
  items: T[] | undefined,
  idOf: (item: T) => string,
  textOf: (item: T) => string,
): Array<[string, string]> {
  return (items ?? []).map((item) => [idOf(item), textOf(item)]);
}

export function taskRefs(task: TaskItem): TaskRefs {
  return Object.fromEntries([
    ...entries(
      task.requirements,
      (item) => item.req_id,
      (item) => item.text,
    ),
    ...entries(
      task.acceptance_public,
      (item) => item.ac_id,
      (item) => item.text,
    ),
    ...entries(
      task.facts,
      (item) => item.fact_id,
      (item) => item.topic,
    ),
    ...entries(
      task.clarifications,
      (item) => item.clarification_id,
      (item) => item.topic,
    ),
    ...entries(
      task.traps,
      (item) => item.trap_id,
      (item) => item.description,
    ),
    ...entries(
      task.acceptance_hidden,
      (item) => item.ac_id,
      (item) => item.text,
    ),
    ...entries(
      task.accepted_designs,
      (item) => item.design_id,
      (item) => item.summary,
    ),
    ...entries(
      task.artifacts,
      (item) => item.artifact_id,
      (item) => item.title,
    ),
    ...entries(
      task.debug_stage?.artifacts,
      (item) => item.artifact_id,
      (item) => item.title,
    ),
  ]);
}

export type TextPart = { kind: 'text'; value: string } | { kind: 'ref'; value: string };

export function splitRefs(text: string, refs: TaskRefs): TextPart[] {
  return text
    .split(REF_TOKEN)
    .filter((value) => value !== '')
    .map((value) => (refs[value] === undefined ? { kind: 'text', value } : { kind: 'ref', value }));
}

export interface TaskContext {
  taskId: string;
  analysis: boolean;
  refs: TaskRefs;
  marks: Record<string, string[]>;
  openers: Record<string, string[]>;
  said: Set<string>;
}

export function taskContext(task: TaskItem): TaskContext {
  const facts = task.facts ?? [];
  return {
    taskId: task.task_id,
    analysis: facts.length > 0,
    refs: taskRefs(task),
    marks: flagMarks(analysisFlags(task)),
    openers: factOpeners(facts),
    said: new Set(task.request_mentions ?? []),
  };
}
