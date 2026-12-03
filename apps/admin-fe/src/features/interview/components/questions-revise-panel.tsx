import { Button } from '@wing/ui/components/button';
import { Textarea } from '@wing/ui/components/textarea';
import { type ReactNode, useState } from 'react';

import { reviseInterview } from '@/features/interview/api/interviews';
import { PseudonymText } from '@/features/interview/components/interview-parts';
import { REVISION_NOTE_MAX } from '@/features/interview/constants/revision';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import type { InterviewSpec } from '@/features/interview/types/interview';
import {
  editedQuestions,
  QUESTION_MAX,
  type QuestionEdits,
  questionEdits,
  questionSignature,
  questionsComplete,
  questionsKey,
  TARGETED_QUESTION_MAX,
} from '@/features/interview/utils/question-edit';
import { Disclosure } from '@/shared/ui/disclosure';
import { LabeledField } from '@/shared/ui/form-parts';

const PANEL_NOTE =
  '고친 글만 다시 가명화합니다. 보내면 짚은 질문에 저장한 답이 모두 지워집니다 — 답 칸에 남은 글을 확인하고 [답 저장]을 다시 눌러야 승인할 수 있습니다.';
const CONFIRM_TEXT = '질문을 고치면 짚은 질문에 저장한 답이 모두 지워집니다. 계속할까요?';

interface QuestionRowProps {
  label: string;
  meta: ReactNode;
  value: string;
  max: number;
  disabled: boolean;
  removable: boolean;
  onChange: (value: string) => void;
  onRemove: () => void;
}

function QuestionRow({ label, meta, value, max, disabled, removable, onChange, onRemove }: QuestionRowProps) {
  return (
    <li className="flex flex-col gap-1.5 rounded-lg border p-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs text-muted-foreground">{label}</span>
        <span className="min-w-0 flex-1 text-xs text-muted-foreground">{meta}</span>
        <Button type="button" size="xs" variant="ghost" disabled={disabled || !removable} onClick={onRemove}>
          빼기
        </Button>
      </div>
      <Textarea
        aria-label={`${label} 질문`}
        rows={2}
        maxLength={max}
        value={value}
        disabled={disabled}
        className="text-sm text-foreground"
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    </li>
  );
}

interface RowsProps {
  edits: QuestionEdits;
  disabled: boolean;
  onEdit: (next: QuestionEdits) => void;
}

function GeneralRows({ edits, disabled, onEdit }: RowsProps) {
  const rows = edits.general;
  return (
    <ul className="flex flex-col gap-2">
      {rows.map((question, index) => (
        <QuestionRow
          key={String(index)}
          label={`일반 ${String(index + 1)}`}
          meta={`자료 ${question.artifact_ids.join(' · ')}`}
          value={question.question}
          max={QUESTION_MAX}
          disabled={disabled}
          removable={rows.length > 1}
          onChange={(value) => {
            onEdit({ ...edits, general: rows.map((row, at) => (at === index ? { ...row, question: value } : row)) });
          }}
          onRemove={() => {
            onEdit({ ...edits, general: rows.filter((_, at) => at !== index) });
          }}
        />
      ))}
    </ul>
  );
}

function TargetedRows({ edits, disabled, onEdit }: RowsProps) {
  const rows = edits.targeted;
  return (
    <ul className="flex flex-col gap-2">
      {rows.map((question) => (
        <QuestionRow
          key={question.question_id}
          label={question.question_id}
          meta={
            <>
              숨은 조건: <PseudonymText text={question.hidden_condition} />
            </>
          }
          value={question.question}
          max={TARGETED_QUESTION_MAX}
          disabled={disabled}
          removable={rows.length > 1}
          onChange={(value) => {
            onEdit({
              ...edits,
              targeted: rows.map((row) =>
                row.question_id === question.question_id ? { ...row, question: value } : row,
              ),
            });
          }}
          onRemove={() => {
            onEdit({ ...edits, targeted: rows.filter((row) => row.question_id !== question.question_id) });
          }}
        />
      ))}
    </ul>
  );
}

export function QuestionsRevisePanel({ controller, spec }: { controller: InterviewController; spec: InterviewSpec }) {
  const [edits, setEdits] = useState(() => questionEdits(spec));
  const [note, setNote] = useState('');
  const disabled = controller.busy !== null || controller.readOnly;
  const changed = questionSignature(edits) !== questionsKey(spec);
  const ready = changed && questionsComplete(edits) && note.trim() !== '';
  const submit = () => {
    if (!window.confirm(CONFIRM_TEXT)) {
      return;
    }
    const { general, targeted } = editedQuestions(edits);
    void controller.run('질문을 고치는 중', (revision) =>
      reviseInterview(controller.interview.interview_id, {
        target: 'questions',
        revision,
        note: note.trim(),
        general_questions: general,
        targeted_questions: targeted,
      }),
    );
  };
  return (
    <Disclosure
      className="rounded-lg border p-3"
      summaryClassName="text-sm font-medium"
      summary={`질문 고치기 — 일반 질문 ${String(spec.general_questions.length)}개 · 짚은 질문 ${String(spec.targeted_questions.length)}개`}
    >
      <div className="mt-3 flex flex-col gap-3">
        <p className="text-xs text-muted-foreground">{PANEL_NOTE}</p>
        <h5 className="text-sm font-medium">일반 질문</h5>
        <GeneralRows edits={edits} disabled={disabled} onEdit={setEdits} />
        <h5 className="text-sm font-medium">짚은 질문</h5>
        <TargetedRows edits={edits} disabled={disabled} onEdit={setEdits} />
        <LabeledField label="수정 요청 (필수 — 고친 이유)">
          <Textarea
            rows={2}
            maxLength={REVISION_NOTE_MAX}
            disabled={disabled}
            value={note}
            className="text-foreground"
            onChange={(event) => {
              setNote(event.target.value);
            }}
          />
        </LabeledField>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="outline" disabled={disabled || !ready} onClick={submit}>
            질문 고치기 보내기
          </Button>
          {!changed && <span className="text-xs text-muted-foreground">고친 질문이 없습니다</span>}
        </div>
      </div>
    </Disclosure>
  );
}
