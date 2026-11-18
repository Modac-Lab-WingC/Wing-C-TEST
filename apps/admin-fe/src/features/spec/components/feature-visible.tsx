import { PublicAcceptanceList, RequirementList } from '@/features/spec/components/requirement-blocks';
import { Deliverables, MaterialTitles } from '@/features/spec/components/task-parts';
import { Prose, SubBlock, VisibleZone } from '@/features/spec/components/task-zones';
import type { TaskItem } from '@/features/spec/types/spec';
import type { TaskContext } from '@/features/spec/utils/task-refs';

function ReceivedText({ task, analysis }: { task: TaskItem; analysis: boolean }) {
  if (!analysis) {
    return task.scenario ? (
      <SubBlock title="상황">
        <Prose>{task.scenario}</Prose>
      </SubBlock>
    ) : null;
  }
  return (
    <SubBlock title="README — 상황·요청" note="요구 사항·공개 수용 기준 절 없이 이 두 글만 보입니다">
      {task.background && <Prose>{task.background}</Prose>}
      {task.request && <Prose className="border-l-4 pl-3 font-medium">{task.request}</Prose>}
    </SubBlock>
  );
}

function PublicRequirements({ task, context }: { task: TaskItem; context: TaskContext }) {
  if (context.analysis) {
    return null;
  }
  return (
    <>
      {(task.requirements ?? []).length > 0 && (
        <SubBlock title="공개 요구">
          <RequirementList task={task} context={context} />
        </SubBlock>
      )}
      {(task.acceptance_public ?? []).length > 0 && (
        <SubBlock title="공개 수용 기준">
          <PublicAcceptanceList task={task} context={context} />
        </SubBlock>
      )}
    </>
  );
}

function StageTwo({ task }: { task: TaskItem }) {
  const debug = task.debug_stage;
  if (!debug) {
    return null;
  }
  return (
    <SubBlock title="2단계 디버깅" note={`1단계 제출 뒤 공개 · ${String(debug.time_limit_min)}분`}>
      <Prose>{debug.scenario}</Prose>
      <Deliverables title="제출물 (2단계)" items={debug.deliverables} />
      <MaterialTitles artifacts={debug.artifacts ?? []} maxRequests={debug.max_requests} />
    </SubBlock>
  );
}

export function FeatureVisible({ task, context }: { task: TaskItem; context: TaskContext }) {
  const artifacts = task.artifacts ?? [];
  return (
    <VisibleZone>
      <ReceivedText task={task} analysis={context.analysis} />
      <PublicRequirements task={task} context={context} />
      <Deliverables title="제출물 (1단계)" items={task.deliverables ?? []} />
      {artifacts.length > 0 && (
        <SubBlock
          title="자료 (1단계)"
          note={task.max_clarifications ? `진행자에게 질문은 최대 ${String(task.max_clarifications)}개` : undefined}
        >
          <MaterialTitles artifacts={artifacts} maxRequests={task.max_requests} />
        </SubBlock>
      )}
      <StageTwo task={task} />
    </VisibleZone>
  );
}
