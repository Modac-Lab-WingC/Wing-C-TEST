import { Badge } from '@wing/ui/components/badge';
import type { ReactNode } from 'react';

import { ARTIFACT_ROLE_LABEL, TASK_KIND_LABEL } from '@/features/spec/constants/spec-labels';
import type { BehavioralAnchors, TargetCompetency, TaskArtifact, TaskItem } from '@/features/spec/types/spec';

export function BlockHead({ title, note }: { title: string; note?: string }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className="text-xs font-medium text-muted-foreground">{title}</span>
      {note && <span className="text-[11px] text-muted-foreground italic">{note}</span>}
    </div>
  );
}

export function CompetencyChips({ competencies }: { competencies: TargetCompetency[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {competencies.map((competency) => (
        <Badge key={competency.competency_id} variant="outline">
          {competency.label}
          {competency.level && <span className="text-muted-foreground">{competency.level}</span>}
        </Badge>
      ))}
    </div>
  );
}

function timeLabel(task: TaskItem): string {
  const debug = task.debug_stage;
  if (debug === null || debug === undefined) {
    return `${String(task.time_limit_min)}분`;
  }
  const build = task.time_limit_min - debug.time_limit_min;
  return `1단계 구현 ${String(build)}분 + 2단계 디버깅 ${String(debug.time_limit_min)}분`;
}

function metaParts(task: TaskItem): string[] {
  const artifacts = task.artifacts ?? [];
  const languages = task.tech_env.languages ?? [];
  const limit = task.max_requests ? ` 중 ${String(task.max_requests)}개까지 요청` : '';
  return [
    timeLabel(task),
    `난이도 ${task.difficulty_target}`,
    languages.length > 0 ? `기술 ${languages.join(', ')}` : null,
    artifacts.length > 0 ? `자료 ${String(artifacts.length)}개${limit}` : null,
    task.task_kind === 'feature' && task.max_clarifications ? `질문 최대 ${String(task.max_clarifications)}개` : null,
    task.source_incident ?? null,
  ].filter((part): part is string => part !== null);
}

export function TaskHeading({ task }: { task: TaskItem }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-base font-semibold">{task.title ?? '(서술 없음 — 결정적 골격만)'}</h3>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <Badge variant="secondary">{TASK_KIND_LABEL[task.task_kind]}</Badge>
        {metaParts(task).map((part) => (
          <span key={part}>{part}</span>
        ))}
      </div>
      <CompetencyChips competencies={task.target_competencies} />
    </div>
  );
}

export function TaskArtifactList({ artifacts, empty = '자료 없음' }: { artifacts: TaskArtifact[]; empty?: string }) {
  if (artifacts.length === 0) {
    return <span className="text-sm text-muted-foreground">{empty}</span>;
  }
  return (
    <div className="flex flex-col gap-1">
      {artifacts.map((artifact) => (
        <details key={artifact.artifact_id} className="rounded-lg border px-3 py-2 text-sm">
          <summary className="flex cursor-pointer flex-wrap items-center gap-2">
            <span className="font-mono text-xs">{artifact.artifact_id}</span>
            <Badge variant="outline">{ARTIFACT_ROLE_LABEL[artifact.role]}</Badge>
            <span>{artifact.title}</span>
          </summary>
          <pre className="mt-2 overflow-x-auto rounded-md bg-muted p-2 text-xs whitespace-pre-wrap">
            {artifact.content}
          </pre>
        </details>
      ))}
    </div>
  );
}

export interface IdItem {
  id: string;
  content: ReactNode;
}

export function IdList({ items }: { items: IdItem[] }) {
  return (
    <ul className="flex flex-col gap-1.5 text-sm">
      {items.map((item) => (
        <li key={item.id} className="flex gap-2">
          <span className="shrink-0 font-mono text-xs text-muted-foreground">{item.id}</span>
          <div className="min-w-0 flex-1">{item.content}</div>
        </li>
      ))}
    </ul>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <span className="block text-xs text-muted-foreground">{children}</span>;
}

export function Deliverables({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-col gap-1">
      <BlockHead title={title} />
      <ol className="list-decimal pl-5 text-sm">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    </div>
  );
}

const ANCHOR_LEVELS = [
  { level: 1, key: 'level_1' },
  { level: 3, key: 'level_3' },
  { level: 5, key: 'level_5' },
] as const;

export function AnchorsBlock({ anchors }: { anchors: BehavioralAnchors | null | undefined }) {
  if (!anchors) {
    return null;
  }
  return (
    <div className="flex flex-col gap-2">
      <BlockHead title="행동 기준" note="채점자는 결과물이 아니라 과정 기록을 봅니다" />
      <div className="grid gap-2 md:grid-cols-3">
        {ANCHOR_LEVELS.map(({ level, key }) => (
          <div key={key} className="flex flex-col gap-1 rounded-lg border p-3 text-sm">
            <span className="text-xs font-medium">수준 {level}</span>
            <p>{anchors[key].behavior}</p>
            <span className="font-mono text-[11px] text-muted-foreground">
              {anchors[key].criterion_ids.join(' · ')}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
