import { Badge } from '@wing/ui/components/badge';

import {
  ClarificationsBlock,
  type FeatureContext,
  FactsBlock,
  PublicAcceptanceBlock,
  RequirementsBlock,
  StageOneMaterialsBlock,
} from '@/features/spec/components/feature-task-parts';
import {
  AnchorsBlock,
  BlockHead,
  Deliverables,
  TaskArtifactList,
  TaskHeading,
} from '@/features/spec/components/task-parts';
import type { DebugStage, TaskItem } from '@/features/spec/types/spec';
import { type AnalysisFlag, analysisFlags, factOpeners, flagMarks } from '@/features/spec/utils/analysis-flags';

function ReceivedText({ task, analysis }: { task: TaskItem; analysis: boolean }) {
  if (!analysis) {
    return task.scenario ? <p className="text-sm whitespace-pre-wrap">{task.scenario}</p> : null;
  }
  return (
    <>
      <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/30 p-3">
        <BlockHead
          title="지원자가 받는 글 — README 상황·요청 절"
          note="요구 사항·공개 수용 기준 절 없이 이 두 글만 보입니다"
        />
        {task.background && <p className="text-sm whitespace-pre-wrap">{task.background}</p>}
        {task.request && <p className="border-l-4 pl-3 text-sm font-medium">{task.request}</p>}
      </div>
      {task.scenario && (
        <details className="text-sm">
          <summary className="cursor-pointer text-muted-foreground">
            원래 상황 글 — 지원자에게 안 보임 (원래 판 README)
          </summary>
          <p className="mt-1 whitespace-pre-wrap">{task.scenario}</p>
        </details>
      )}
    </>
  );
}

function AnalysisFlagsBlock({ flags }: { flags: AnalysisFlag[] }) {
  if (flags.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-col gap-1.5">
      <BlockHead
        title="흘림 검토"
        note="낱말로 본 후보라 오탐이 있습니다 — 글과 사실을 보고 묻지 않아도 알 수 있는지 판단하세요"
      />
      <ul className="flex flex-col gap-1.5 text-sm">
        {flags.map((flag) => (
          <li key={flag.head} className="flex flex-col gap-1 rounded-lg border border-destructive/40 p-2">
            <span>{flag.head}</span>
            <div className="flex flex-wrap gap-1">
              {flag.items.map((item) => (
                <Badge key={item} variant="outline" className="whitespace-normal">
                  {item}
                </Badge>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DebugStageBlock({ stage }: { stage: DebugStage | null | undefined }) {
  if (!stage) {
    return null;
  }
  const artifacts = stage.artifacts ?? [];
  const concepts = (stage.observables ?? []).filter((item) => item.kind === 'first_mention_of');
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-dashed p-3">
      <BlockHead
        title="2단계 디버깅 — 1단계 제출 뒤 공개"
        note={`${String(stage.time_limit_min)}분 · 자료 ${String(artifacts.length)}개 중 ${String(stage.max_requests ?? '?')}개 요청`}
      />
      <p className="text-sm whitespace-pre-wrap">{stage.scenario}</p>
      <Deliverables title="제출물 (2단계)" items={stage.deliverables} />
      <div className="grid gap-3 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <BlockHead title="자료 (2단계)" note="역할·본문은 승인자에게만 보임" />
          <TaskArtifactList artifacts={artifacts} />
        </div>
        <div className="flex flex-col gap-1.5">
          <BlockHead title="증상의 원인" note="승인자에게만 보임" />
          <div className="flex flex-wrap gap-1">
            {stage.trap_ids.map((trapId) => (
              <Badge key={trapId} variant="outline" className="font-mono">
                {trapId}
              </Badge>
            ))}
            {concepts.map((concept) => (
              <Badge key={concept.value} variant="outline">
                {concept.value}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function FeatureTask({ task }: { task: TaskItem }) {
  const facts = task.facts ?? [];
  const flags = analysisFlags(task);
  const context: FeatureContext = {
    analysis: facts.length > 0,
    marks: flagMarks(flags),
    openers: factOpeners(facts),
    said: new Set(task.request_mentions ?? []),
  };
  return (
    <article className="flex flex-col gap-3 rounded-lg border p-4">
      <TaskHeading task={task} />
      <ReceivedText task={task} analysis={context.analysis} />
      <AnalysisFlagsBlock flags={flags} />
      <RequirementsBlock task={task} context={context} />
      <PublicAcceptanceBlock task={task} context={context} />
      <FactsBlock task={task} context={context} />
      <Deliverables title="제출물 (1단계)" items={task.deliverables ?? []} />
      <StageOneMaterialsBlock task={task} />
      <ClarificationsBlock task={task} context={context} />
      <DebugStageBlock stage={task.debug_stage} />
      <AnchorsBlock anchors={task.behavioral_anchors} />
    </article>
  );
}
