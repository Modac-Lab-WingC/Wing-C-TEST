import { Badge } from '@wing/ui/components/badge';

import { ClarificationsTable, FactsTable } from '@/features/spec/components/answer-tables';
import { PublicAcceptanceList, RequirementList } from '@/features/spec/components/requirement-blocks';
import { LinkedText, RefList } from '@/features/spec/components/task-ref';
import { AnchorsBlock, InvariantBlock, TaskArtifactList } from '@/features/spec/components/task-parts';
import { HiddenZone, Prose, SubBlock } from '@/features/spec/components/task-zones';
import { TrapCards } from '@/features/spec/components/trap-cards';
import type { TaskItem } from '@/features/spec/types/spec';
import { type AnalysisFlag, analysisFlags } from '@/features/spec/utils/analysis-flags';
import { leaksAnchor, refAnchor } from '@/features/spec/utils/spec-anchors';
import type { TaskContext } from '@/features/spec/utils/task-refs';
import { Disclosure } from '@/shared/ui/disclosure';

interface HiddenProps {
  task: TaskItem;
  context: TaskContext;
  expanded: boolean;
}

function LeakFlags({ flags, context }: { flags: AnalysisFlag[]; context: TaskContext }) {
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {flags.map((flag) => (
        <li key={flag.head} className="flex flex-col gap-1 rounded-lg border border-destructive/40 bg-background p-3">
          <span className="font-medium">{flag.head}</span>
          {flag.items.map((item) => (
            <span key={item} className="text-muted-foreground">
              · <LinkedText text={item} context={context} />
            </span>
          ))}
        </li>
      ))}
    </ul>
  );
}

function HiddenRequirements({ task, context }: Omit<HiddenProps, 'expanded'>) {
  const flags = analysisFlags(task);
  const clarifications = task.clarifications ?? [];
  return (
    <>
      {flags.length > 0 && (
        <SubBlock
          id={leaksAnchor(task.task_id)}
          title="흘림 검토"
          note="낱말로 본 후보라 오탐이 있습니다 — 글과 사실을 보고 묻지 않아도 알 수 있는지 판단하세요"
        >
          <LeakFlags flags={flags} context={context} />
        </SubBlock>
      )}
      {context.analysis && (
        <SubBlock title="공식 요구·공개 수용 기준" note="지원자 README 에 없음 — 요청 글이 말하거나 사실을 물어 연다">
          <RequirementList task={task} context={context} />
          <PublicAcceptanceList task={task} context={context} />
        </SubBlock>
      )}
      {context.analysis && (
        <SubBlock title="사실 — 물으면 공개" note="열림 조건에 맞으면 구체 답, 주제만 맞으면 모호한 답">
          <FactsTable facts={task.facts ?? []} context={context} />
        </SubBlock>
      )}
      {clarifications.length > 0 && (
        <SubBlock title="추가 요구 — 물으면 공개" note="짚은 질문엔 구체 답, 아니면 모호한 답">
          <ClarificationsTable items={clarifications} context={context} />
        </SubBlock>
      )}
    </>
  );
}

function DebugCauses({ task, context }: Omit<HiddenProps, 'expanded'>) {
  const debug = task.debug_stage;
  if (!debug) {
    return null;
  }
  const concepts = (debug.observables ?? []).filter((item) => item.kind === 'first_mention_of');
  return (
    <div className="flex flex-wrap items-center gap-1 text-sm">
      <span className="text-xs text-muted-foreground">증상의 원인</span>
      <RefList ids={debug.trap_ids} context={context} />
      {concepts.map((concept) => (
        <Badge key={concept.value} variant="outline">
          {concept.value}
        </Badge>
      ))}
    </div>
  );
}

function hiddenNote(context: TaskContext): string {
  return context.analysis ? '공식 요구·진행자 답·채점 정보' : '진행자 답·채점 정보';
}

export function HiddenAnswersZone({ task, context }: Omit<HiddenProps, 'expanded'>) {
  return (
    <HiddenZone note={hiddenNote(context)}>
      <HiddenRequirements task={task} context={context} />
    </HiddenZone>
  );
}

export function HiddenGradingZone({ task, context }: Omit<HiddenProps, 'expanded'>) {
  const hasTraps = (task.traps ?? []).length + (task.acceptance_hidden ?? []).length > 0;
  return (
    <HiddenZone note="함정마다 채점 기준·통과로 인정하는 설계·단서">
      <InvariantBlock invariant={task.invariant} />
      {hasTraps ? <TrapCards task={task} context={context} /> : <Prose>함정이 없습니다.</Prose>}
      <AnchorsBlock anchors={task.behavioral_anchors} />
    </HiddenZone>
  );
}

export function HiddenMaterialsZone({ task, context, expanded }: HiddenProps) {
  const anchorOf = (artifactId: string) => refAnchor(task.task_id, artifactId);
  return (
    <HiddenZone note="자료 역할·본문과 증상의 원인">
      <TaskArtifactList artifacts={task.artifacts ?? []} expanded={expanded} anchorOf={anchorOf} />
      {task.debug_stage && (
        <TaskArtifactList artifacts={task.debug_stage.artifacts ?? []} expanded={expanded} anchorOf={anchorOf} />
      )}
      <DebugCauses task={task} context={context} />
      {context.analysis && task.scenario && (
        <Disclosure
          key={String(expanded)}
          defaultOpen={expanded}
          className="text-sm"
          summaryClassName="font-medium"
          summary="원래 상황 글 (원래 판 README)"
        >
          <Prose className="mt-2">{task.scenario}</Prose>
        </Disclosure>
      )}
    </HiddenZone>
  );
}
