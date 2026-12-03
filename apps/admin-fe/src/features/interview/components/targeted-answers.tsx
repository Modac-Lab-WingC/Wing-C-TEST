import { Button } from '@wing/ui/components/button';
import { useState } from 'react';

import { draftAnswer, saveAnswers } from '@/features/interview/api/interviews';
import { DraftField } from '@/features/interview/components/draft-field';
import { PseudonymText } from '@/features/interview/components/interview-parts';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import { useStepDraft } from '@/features/interview/hooks/use-step-draft';
import type { InterviewSpec, TargetedQuestion } from '@/features/interview/types/interview';
import { interviewFailure } from '@/features/interview/utils/interview-errors';
import { Placeholder } from '@/shared/ui/page-section';

const ANSWER_STEP = 8;
const ANSWER_MAX = 1000;

function initialAnswers(questions: readonly TargetedQuestion[]): Record<string, string> {
  return Object.fromEntries(questions.map((question) => [question.question_id, question.answer ?? '']));
}

function QuestionCard({
  question,
  value,
  disabled,
  drafting,
  failure,
  onChange,
  onDraft,
}: {
  question: TargetedQuestion;
  value: string;
  disabled: boolean;
  drafting: boolean;
  failure: string | undefined;
  onChange: (value: string) => void;
  onDraft: () => void;
}) {
  return (
    <li className="flex flex-col gap-1.5 rounded-lg border p-3 text-sm">
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="font-mono text-xs text-muted-foreground">{question.question_id}</span>
        <PseudonymText text={question.question} className="font-medium" />
      </div>
      <span className="text-xs text-muted-foreground">
        숨은 조건: <PseudonymText text={question.hidden_condition} />
      </span>
      <DraftField
        label={`줄 답 (${String(value.length)}/${String(ANSWER_MAX)})`}
        value={value}
        disabled={disabled}
        onChange={onChange}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="xs" variant="outline" disabled={disabled || drafting} onClick={onDraft}>
          {drafting ? 'AI 초안 쓰는 중…' : 'AI 초안 받기'}
        </Button>
        {failure !== undefined && <span className="text-sm text-destructive">{failure}</span>}
      </div>
    </li>
  );
}

export function TargetedAnswers({ controller, spec }: { controller: InterviewController; spec: InterviewSpec }) {
  const questions = spec.targeted_questions;
  const draft = useStepDraft(controller, ANSWER_STEP, initialAnswers(questions));
  const [drafting, setDrafting] = useState<string | null>(null);
  const [failures, setFailures] = useState<Record<string, string>>({});
  const disabled = controller.busy !== null || controller.readOnly;
  const id = controller.interview.interview_id;
  const unanswered = questions.filter((question) => (draft.values[question.question_id] ?? '').trim() === '').length;
  const unsaved = questions.filter(
    (question) => (draft.values[question.question_id] ?? '').trim() !== (question.answer ?? '').trim(),
  ).length;
  const requestDraft = (question: TargetedQuestion) => {
    setDrafting(question.question_id);
    setFailures((previous) =>
      Object.fromEntries(Object.entries(previous).filter(([key]) => key !== question.question_id)),
    );
    draftAnswer(id, question.question_id, { revision: controller.revision(), question: question.question })
      .then((result) => {
        draft.change(question.question_id, result.answer);
      })
      .catch((reason: unknown) => {
        const text = `${interviewFailure(reason).text} 직접 써 주세요.`;
        setFailures((previous) => ({ ...previous, [question.question_id]: text }));
      })
      .finally(() => {
        setDrafting(null);
      });
  };
  const save = () => {
    draft.cancelSave();
    const answers = Object.fromEntries(
      questions.map((question) => [question.question_id, (draft.values[question.question_id] ?? '').trim()]),
    );
    void controller.run('답을 저장하는 중', (revision) => saveAnswers(id, { revision, answers }));
  };
  if (questions.length === 0) {
    return <Placeholder>짚은 질문이 없습니다.</Placeholder>;
  }
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground">
        지원자가 숨은 조건을 정확히 짚어 물을 때 줄 답입니다. 모든 질문에 답이 있어야 승인할 수 있습니다. AI 초안은
        저장되지 않으니 고친 뒤 저장하세요.
      </p>
      <ul className="flex flex-col gap-2">
        {questions.map((question) => (
          <QuestionCard
            key={question.question_id}
            question={question}
            value={draft.values[question.question_id] ?? ''}
            disabled={disabled}
            drafting={drafting === question.question_id}
            failure={failures[question.question_id]}
            onChange={(value) => {
              draft.change(question.question_id, value.slice(0, ANSWER_MAX));
            }}
            onDraft={() => {
              requestDraft(question);
            }}
          />
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" disabled={disabled} onClick={save}>
          답 저장
        </Button>
        {unanswered > 0 && <span className="text-sm text-destructive">답이 없는 질문 {String(unanswered)}개</span>}
        {unsaved > 0 && (
          <span className="text-sm text-destructive">
            저장하지 않은 답 {String(unsaved)}개 — [답 저장]을 눌러야 승인할 수 있습니다
          </span>
        )}
      </div>
    </div>
  );
}
