import { Badge } from '@wing/ui/components/badge';
import { cn } from '@wing/ui/lib/utils';

import { FeatureTask } from '@/features/spec/components/feature-task';
import { IncidentTask } from '@/features/spec/components/incident-task';
import { SPEC_SECTION_IDS } from '@/features/spec/constants/spec-labels';
import type { SlotAssignment, TaskItem, TaskSpec } from '@/features/spec/types/spec';
import { claimAnchor, slotAnchor } from '@/features/spec/utils/spec-anchors';
import { PageSection, Placeholder } from '@/shared/ui/page-section';
import { ANCHOR_CLASS } from '@/shared/utils/scroll-to-anchor';
import { Disclosure } from '@/shared/ui/disclosure';

const NOT_YET = '명세 초안이 나오면 보입니다.';

export function CommonTasksSection({ spec }: { spec: TaskSpec | null }) {
  const tasks = spec?.common_tasks ?? [];
  return (
    <PageSection id={SPEC_SECTION_IDS.common} title="공통 과제">
      {spec === null && <Placeholder>{NOT_YET}</Placeholder>}
      {spec !== null && tasks.length === 0 && <Placeholder>공통 과제가 없습니다.</Placeholder>}
      {tasks.map((task) =>
        task.task_kind === 'feature' ? (
          <FeatureTask key={task.task_id} task={task} />
        ) : (
          <IncidentTask key={task.task_id} task={task} />
        ),
      )}
    </PageSection>
  );
}

function slotSummary(slot: TaskItem): string {
  const competencies = slot.target_competencies
    .map((competency) => (competency.level ? `${competency.label} · ${competency.level}` : competency.label))
    .join(', ');
  const artifacts = (slot.artifacts ?? []).length;
  const parts = [competencies, `${String(slot.time_limit_min)}분`, `함정 ${String((slot.traps ?? []).length)}`];
  return [...parts, ...(artifacts > 0 ? [`자료 ${String(artifacts)}`] : [])].join(' · ');
}

function SlotCard({ slot, claimId }: { slot: TaskItem; claimId: string | undefined }) {
  return (
    <div
      id={slotAnchor(slot.task_id)}
      className={cn(ANCHOR_CLASS, 'flex flex-col gap-1.5 rounded-lg border p-3 text-sm')}
    >
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="font-mono text-xs text-muted-foreground">{slot.task_id}</span>
        <h3 className="font-semibold">{slot.title ?? '(서술 없음)'}</h3>
      </div>
      <span className="text-xs text-muted-foreground">{slotSummary(slot)}</span>
      {claimId && <Badge variant="secondary">이 지원자 배정: {claimId}</Badge>}
      {slot.scenario && (
        <Disclosure summaryClassName="text-xs text-muted-foreground" summary="상황 보기">
          <p className="mt-1 whitespace-pre-wrap">{slot.scenario}</p>
        </Disclosure>
      )}
    </div>
  );
}

export function SlotsSection({ spec }: { spec: TaskSpec | null }) {
  const slots = (spec?.common_tasks ?? []).flatMap((task) => task.slots ?? []);
  const claimOf = new Map(
    (spec?.slot_assignments ?? []).flatMap((assignment) =>
      assignment.slot_id ? [[assignment.slot_id, assignment.claim_id] as const] : [],
    ),
  );
  return (
    <PageSection id={SPEC_SECTION_IDS.slots} title="확장 슬롯">
      {slots.length === 0 ? (
        <Placeholder>{spec === null ? NOT_YET : '확장 슬롯이 없습니다.'}</Placeholder>
      ) : (
        <div className="grid gap-2 md:grid-cols-2">
          {slots.map((slot) => (
            <SlotCard key={slot.task_id} slot={slot} claimId={claimOf.get(slot.task_id)} />
          ))}
        </div>
      )}
    </PageSection>
  );
}

function ClaimCard({ assignment }: { assignment: SlotAssignment }) {
  const questions = assignment.follow_up_questions ?? [];
  return (
    <div
      id={claimAnchor(assignment.claim_id)}
      className={cn(ANCHOR_CLASS, 'grid gap-3 rounded-lg border p-3 text-sm md:grid-cols-[14rem_1fr]')}
    >
      <div className="flex flex-col gap-1">
        <span className="font-mono text-xs break-all">{assignment.claim_id}</span>
        <Badge variant={assignment.slot_id ? 'secondary' : 'outline'}>
          {assignment.slot_id ? `슬롯 ${assignment.slot_id}` : '슬롯 없음'}
        </Badge>
        <span className="text-xs text-muted-foreground">{assignment.basis}</span>
      </div>
      <div className="flex flex-col gap-2">
        {assignment.link_text && (
          <p>
            <small className="block text-xs text-muted-foreground">연결 문구 · 지원자에게 보임</small>
            {assignment.link_text}
          </p>
        )}
        {questions.length > 0 ? (
          <div>
            <span className="text-xs font-medium text-muted-foreground">면접 확인 질문 · 면접관용</span>
            <ol className="list-decimal pl-5">
              {questions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ol>
          </div>
        ) : (
          <Placeholder>면접 질문 없음</Placeholder>
        )}
        {(assignment.review_flags ?? []).map((flag) => (
          <span key={flag} className="text-sm text-destructive">
            {flag}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ClaimVerificationSection({ spec }: { spec: TaskSpec | null }) {
  const assignments = spec?.slot_assignments ?? [];
  return (
    <PageSection id={SPEC_SECTION_IDS.verify} title="경험 검증">
      {assignments.length === 0 ? (
        <Placeholder>{spec === null ? NOT_YET : '검증할 주장이 없습니다.'}</Placeholder>
      ) : (
        assignments.map((assignment) => <ClaimCard key={assignment.claim_id} assignment={assignment} />)
      )}
    </PageSection>
  );
}
