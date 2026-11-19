import type { ReactNode } from 'react';

import { PseudonymText } from '@/features/interview/components/interview-parts';
import { RevisePanel } from '@/features/interview/components/revise-panel';
import { TargetedAnswers } from '@/features/interview/components/targeted-answers';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import type { InterviewSpec, TaskItem } from '@/features/interview/types/interview';
import { Placeholder } from '@/shared/ui/page-section';

export type RenderTask = (task: TaskItem) => ReactNode;

export function ReviewFlags({ flags }: { flags: readonly string[] }) {
  if (flags.length === 0) {
    return <p className="rounded-lg border p-3 text-sm text-muted-foreground">승인자가 꼭 볼 표시가 없습니다.</p>;
  }
  return (
    <div className="rounded-lg border-2 border-destructive/60 p-3">
      <h4 className="text-sm font-semibold text-destructive">승인자가 꼭 볼 표시 {String(flags.length)}건</h4>
      <ul className="mt-1 list-disc pl-5 text-sm">
        {flags.map((flag) => (
          <li key={flag}>
            <PseudonymText text={flag} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function TextList({ title, items, note }: { title: string; items: readonly string[]; note: string }) {
  if (items.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-col gap-1 text-sm">
      <div className="flex items-baseline gap-2">
        <h4 className="font-medium">{title}</h4>
        <span className="text-xs text-muted-foreground">{note}</span>
      </div>
      <ul className="list-disc pl-5">
        {items.map((item) => (
          <li key={item}>
            <PseudonymText text={item} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function SpecExtras({ spec }: { spec: InterviewSpec }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-dashed bg-muted/40 p-3">
      <TextList
        title="일반 질문"
        note="자료를 요청하며 할 질문 — 자료로 판단하게 안내합니다"
        items={spec.general_questions.map((question) => question.question)}
      />
      <TextList title="숨은 조건" note="지원자에게 보이지 않음" items={spec.hidden_requirements ?? []} />
      <TextList title="평가 의도" note="지원자에게 보이지 않음" items={spec.evaluation_intent} />
      <TextList title="평가 기준" note="지원자에게 보이지 않음" items={spec.evaluation_criteria ?? []} />
    </div>
  );
}

export function TaskReviewBody({
  controller,
  renderTask,
  editable,
}: {
  controller: InterviewController;
  renderTask: RenderTask;
  editable: boolean;
}) {
  const { spec } = controller.interview;
  if (spec === null) {
    return <Placeholder>만든 과제가 없습니다.</Placeholder>;
  }
  return (
    <div className="flex flex-col gap-4">
      <ReviewFlags flags={spec.review_flags ?? []} />
      {renderTask(spec.common_task)}
      <SpecExtras spec={spec} />
      <TargetedAnswers controller={controller} spec={spec} />
      {editable && <RevisePanel controller={controller} />}
    </div>
  );
}
