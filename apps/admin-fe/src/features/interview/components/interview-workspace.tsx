import { Badge } from '@wing/ui/components/badge';
import type { ComponentType, ReactNode } from 'react';

import { ApprovalPanel } from '@/features/interview/components/approval-panel';
import { ApprovedPanel } from '@/features/interview/components/approved-panel';
import { ChatStep } from '@/features/interview/components/chat-step';
import { CompetenciesStep } from '@/features/interview/components/competencies-step';
import { DeleteInterviewButton } from '@/features/interview/components/delete-interview-button';
import { DiscardButton } from '@/features/interview/components/discard-button';
import { GenerationStage } from '@/features/interview/components/generation-stage';
import { IncidentReviewStep } from '@/features/interview/components/incident-review-step';
import { IncidentStep } from '@/features/interview/components/incident-step';
import { InterviewStatus, PseudonymText } from '@/features/interview/components/interview-parts';
import { InterviewStepper } from '@/features/interview/components/interview-stepper';
import { PickedCaseSwitch } from '@/features/interview/components/picked-case-switch';
import { SuccessStep } from '@/features/interview/components/success-step';
import { type RenderTask, TaskReviewBody } from '@/features/interview/components/task-review-step';
import { TrapStep } from '@/features/interview/components/trap-step';
import { STAGE_LABEL } from '@/features/interview/constants/interview-stages';
import { type InterviewController, useInterview } from '@/features/interview/hooks/use-interview';
import type { ChatMessage, Interview, InterviewStage } from '@/features/interview/types/interview';
import { PageSection } from '@/shared/ui/page-section';
import { Disclosure } from '@/shared/ui/disclosure';
import { PageHeader } from '@/shared/ui/page';
import { Notice } from '@/shared/ui/notice';

const SCOPE_STEP = 2;
const GENERATION_TITLE = '과제 만들기';

function PastChat({ title, messages }: { title: string; messages: readonly ChatMessage[] }) {
  if (messages.length === 0) {
    return null;
  }
  return (
    <Disclosure className="rounded-lg border p-3 text-sm" summaryClassName="font-medium" summary={title}>
      <ul className="mt-2 flex flex-col gap-1.5">
        {messages.map((message, index) => (
          <li key={message.message_id ?? String(index)} className="flex gap-2">
            <span className="w-10 shrink-0 text-xs text-muted-foreground">
              {message.role === 'user' ? '담당자' : 'AI'}
            </span>
            <PseudonymText text={message.text} />
          </li>
        ))}
      </ul>
    </Disclosure>
  );
}

interface StageProps {
  controller: InterviewController;
  renderTask: RenderTask;
}

function TaskReviewStage({ controller, renderTask }: StageProps) {
  const note = controller.interview.review_note;
  return (
    <div className="flex flex-col gap-4">
      {note !== null && note !== '' && (
        <p className="rounded-lg border p-3 text-sm">
          남긴 수정 요청: <PseudonymText text={note} />
        </p>
      )}
      <TaskReviewBody controller={controller} renderTask={renderTask} editable />
      <ApprovalPanel controller={controller} />
    </div>
  );
}

function ApprovedStage({ controller, renderTask }: StageProps) {
  return (
    <div className="flex flex-col gap-4">
      <ApprovedPanel controller={controller} />
      <TaskReviewBody controller={controller} renderTask={renderTask} editable={false} />
    </div>
  );
}

function ScopeStep({ controller }: { controller: InterviewController }) {
  return (
    <ChatStep
      controller={controller}
      step={SCOPE_STEP}
      messages={controller.interview.scope_messages ?? []}
      stream={false}
    />
  );
}

function DiscardedStep() {
  return (
    <Notice tone="info" title="폐기된 인터뷰입니다">
      내용은 읽기만 할 수 있습니다.
    </Notice>
  );
}

const STAGE_VIEW: Readonly<Record<InterviewStage, ComponentType<StageProps>>> = {
  scope_interview: ScopeStep,
  incident_interview: IncidentStep,
  trap_interview: TrapStep,
  success_interview: SuccessStep,
  incident_review: IncidentReviewStep,
  competencies: CompetenciesStep,
  task_review: TaskReviewStage,
  approved: ApprovedStage,
  discarded: DiscardedStep,
};

function StageSection({ controller, renderTask }: StageProps) {
  const { interview } = controller;
  const StageView = STAGE_VIEW[interview.stage];
  const generation = interview.generation ?? null;
  const stageView = <StageView controller={controller} renderTask={renderTask} />;
  if (generation === null) {
    return (
      <PageSection id="interview-stage" title={STAGE_LABEL[interview.stage]}>
        <div className="flex flex-col gap-4">
          <PickedCaseSwitch controller={controller} />
          {stageView}
        </div>
      </PageSection>
    );
  }
  return (
    <PageSection id="interview-stage" title={GENERATION_TITLE}>
      <GenerationStage
        key={generation.thread_id}
        controller={controller}
        generation={generation}
        competencyStep={interview.stage === 'competencies' ? stageView : null}
      />
    </PageSection>
  );
}

interface InterviewWorkspaceProps {
  initial: Interview;
  renderTask: RenderTask;
  renderPosting: (postingId: string) => ReactNode;
  onDeleted: () => void;
}

export function InterviewWorkspace({ initial, renderTask, renderPosting, onDeleted }: InterviewWorkspaceProps) {
  const controller = useInterview(initial);
  const { interview } = controller;
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={interview.title}
        badges={
          <>
            <Badge variant={controller.readOnly ? 'outline' : 'secondary'}>{STAGE_LABEL[interview.stage]}</Badge>
            {controller.generating && <Badge>과제 만드는 중</Badge>}
          </>
        }
        meta={
          <>
            <span>{interview.company}</span>
            <span className="font-mono">{interview.posting_id}</span>
            <span className="font-mono">{interview.interview_id}</span>
            {renderPosting(interview.posting_id)}
          </>
        }
        actions={
          <>
            <DiscardButton controller={controller} />
            <DeleteInterviewButton controller={controller} onDeleted={onDeleted} />
          </>
        }
      />
      <InterviewStepper interview={interview} />
      <InterviewStatus controller={controller} />
      <StageSection controller={controller} renderTask={renderTask} />
      {interview.stage !== 'scope_interview' && (
        <PastChat title="② 팀 맥락 대화" messages={interview.scope_messages ?? []} />
      )}
      {interview.stage !== 'incident_interview' && (
        <PastChat title="③ 사례 대화" messages={interview.incident_messages ?? []} />
      )}
    </div>
  );
}
