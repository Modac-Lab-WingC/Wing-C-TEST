import { Button } from '@wing/ui/components/button';

import { sendSuccess } from '@/features/interview/api/interviews';
import { DraftField } from '@/features/interview/components/draft-field';
import { PseudonymText } from '@/features/interview/components/interview-parts';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import { useStepDraft } from '@/features/interview/hooks/use-step-draft';
import type { Interview } from '@/features/interview/types/interview';

const SUCCESS_STEP = 5;
const CLARIFY_PREFIX = 'clarify:';

const SUCCESS_FIELDS = [
  { key: 'reproduction', label: '문제를 다시 일으키는 방법', required: true },
  { key: 'expected_result', label: '고친 뒤 기대하는 결과', required: true },
  { key: 'invariants', label: '꼭 지켜야 할 것', required: true },
  { key: 'verification', label: '고쳤는지 확인하는 방법', required: true },
  { key: 'alternatives', label: '다른 인정 해법 (선택)', required: false },
] as const;

type SuccessKey = (typeof SUCCESS_FIELDS)[number]['key'];

function initialValues(interview: Interview): Record<string, string> {
  const saved = interview.success_answers;
  const values: Record<string, string> = {};
  for (const field of SUCCESS_FIELDS) {
    values[field.key] = saved?.[field.key] ?? '';
  }
  return values;
}

function clarificationAnswers(values: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(values)
      .filter(([key, value]) => key.startsWith(CLARIFY_PREFIX) && value.trim() !== '')
      .map(([key, value]) => [key.slice(CLARIFY_PREFIX.length), value.trim()]),
  );
}

export function SuccessStep({ controller }: { controller: InterviewController }) {
  const { interview } = controller;
  const draft = useStepDraft(controller, SUCCESS_STEP, initialValues(interview));
  const { values } = draft;
  const questions = interview.answer_questions ?? [];
  const disabled = controller.busy !== null || controller.readOnly;
  const field = (key: SuccessKey) => (values[key] ?? '').trim();
  const complete = SUCCESS_FIELDS.every((item) => !item.required || field(item.key) !== '');
  const submit = () => {
    draft.cancelSave();
    void controller.run('기준 답안을 쓰고 검증하는 중', (revision) =>
      sendSuccess(interview.interview_id, {
        revision,
        reproduction: field('reproduction'),
        expected_result: field('expected_result'),
        invariants: field('invariants'),
        verification: field('verification'),
        alternatives: field('alternatives'),
        clarification_answers: clarificationAnswers(values),
      }),
    );
  };
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        성공 기준을 적으면 AI 가 기준 답안(채점 기준표)을 정리하고 담당자 말과 맞는지 검증합니다.
      </p>
      {SUCCESS_FIELDS.map((item) => (
        <DraftField
          key={item.key}
          label={item.label}
          value={values[item.key] ?? ''}
          disabled={disabled}
          onChange={(value) => {
            draft.change(item.key, value);
          }}
        />
      ))}
      {questions.length > 0 && (
        <div className="flex flex-col gap-2 rounded-lg border border-primary/40 p-3">
          <h4 className="text-sm font-medium">AI 보충 질문 — 답하고 같은 내용과 함께 다시 보냅니다</h4>
          {questions.map((question) => (
            <div key={question.question_id} className="flex flex-col gap-1">
              <PseudonymText text={question.question} className="text-sm" />
              <DraftField
                label="답"
                value={values[`${CLARIFY_PREFIX}${question.question_id}`] ?? ''}
                disabled={disabled}
                rows={2}
                onChange={(value) => {
                  draft.change(`${CLARIFY_PREFIX}${question.question_id}`, value);
                }}
              />
            </div>
          ))}
        </div>
      )}
      <div>
        <Button type="button" disabled={disabled || !complete} onClick={submit}>
          {questions.length > 0 ? '보충 답과 함께 다시 보내기' : '기준 답안 만들기'}
        </Button>
      </div>
    </div>
  );
}
