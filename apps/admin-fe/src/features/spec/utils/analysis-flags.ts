import type { Fact, TaskItem } from '@/features/spec/types/spec';

const ANALYSIS_FLAG = '요청 글·사실';
const ANALYSIS_FLAG_PREFIX = /^요청 글·사실:\s*/;
const HEAD_SEPARATOR = ': ';
const ITEM_SEPARATOR = /;\s*/;
const ITEM_ID_PATTERN = /\b[rfc]\d{1,2}\b/g;

export interface AnalysisFlag {
  head: string;
  items: string[];
}

export function isAnalysisFlag(flag: string): boolean {
  return flag.startsWith(ANALYSIS_FLAG);
}

export function analysisFlags(task: TaskItem): AnalysisFlag[] {
  return (task.review_flags ?? []).filter(isAnalysisFlag).map((flag) => {
    const body = flag.replace(ANALYSIS_FLAG_PREFIX, '');
    const index = body.indexOf(HEAD_SEPARATOR);
    return index < 0
      ? { head: body, items: [] }
      : { head: body.slice(0, index), items: body.slice(index + HEAD_SEPARATOR.length).split(ITEM_SEPARATOR) };
  });
}

export function flagMarks(flags: AnalysisFlag[]): Record<string, string[]> {
  const marks: Record<string, string[]> = {};
  for (const item of flags.flatMap((flag) => flag.items)) {
    for (const id of new Set(item.match(ITEM_ID_PATTERN) ?? [])) {
      (marks[id] ??= []).push(item);
    }
  }
  return marks;
}

export function factOpeners(facts: Fact[]): Record<string, string[]> {
  const openers: Record<string, string[]> = {};
  for (const fact of facts) {
    for (const covered of fact.covers) {
      (openers[covered] ??= []).push(fact.fact_id);
    }
  }
  return openers;
}
