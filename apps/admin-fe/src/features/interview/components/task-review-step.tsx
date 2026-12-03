import type { ReactNode } from 'react';

import { ExtensionSlots } from '@/features/interview/components/extension-slots';
import { PseudonymText } from '@/features/interview/components/interview-parts';
import { QuestionsRevisePanel } from '@/features/interview/components/questions-revise-panel';
import { RevisePanel } from '@/features/interview/components/revise-panel';
import { TargetedAnswers } from '@/features/interview/components/targeted-answers';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import type { InterviewSpec, TaskItem } from '@/features/interview/types/interview';
import { questionsKey } from '@/features/interview/utils/question-edit';
import { ContentCheckList } from '@/shared/ui/content-check-list';
import { Placeholder } from '@/shared/ui/page-section';
import { groupContentChecks } from '@/shared/utils/content-checks';

export type RenderTask = (task: TaskItem) => ReactNode;

const CHECKS_NOTE = '공개 사례가 지키는 칸 규칙으로 코드가 점검한 결과입니다. 표시만 하고 승인을 막지 않습니다.';

const renderPseudonym = (text: string) => <PseudonymText text={text} />;

function MainFlags({ flags }: { flags: readonly string[] }) {
  if (flags.length === 0) {
    return null;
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

export function ReviewFlags({ flags }: { flags: readonly string[] }) {
  if (flags.length === 0) {
    return <Placeholder>승인자가 꼭 볼 표시가 없습니다.</Placeholder>;
  }
  const groups = groupContentChecks(flags);
  return (
    <div className="flex flex-col gap-2">
      <MainFlags flags={groups.others} />
      <ContentCheckList title="사례 점검" items={groups.incident} note={CHECKS_NOTE} renderText={renderPseudonym} />
      <ContentCheckList title="재료 점검" items={groups.material} note={CHECKS_NOTE} renderText={renderPseudonym} />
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
  const flags = spec.review_flags ?? [];
  return (
    <div className="flex flex-col gap-4">
      <ReviewFlags flags={flags} />
      {renderTask(spec.common_task)}
      <ExtensionSlots slots={spec.extension_slots ?? []} flags={flags} renderTask={renderTask} />
      <SpecExtras spec={spec} />
      <TargetedAnswers controller={controller} spec={spec} />
      {editable && <QuestionsRevisePanel key={questionsKey(spec)} controller={controller} spec={spec} />}
      {editable && <RevisePanel controller={controller} />}
    </div>
  );
}
