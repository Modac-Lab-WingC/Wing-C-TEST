import { Badge } from '@wing/ui/components/badge';
import { Card, CardContent, CardHeader } from '@wing/ui/components/card';
import { Textarea } from '@wing/ui/components/textarea';
import { cn } from '@wing/ui/lib/utils';

import type { AnswerSaveState, ReflectionQuestion } from '@/features/exam/types/reflection';
import {
  MAX_REFLECTION_ANSWER_LENGTH,
  reflectionKindLabel,
  saveStateLabel,
} from '@/features/exam/utils/reflection-labels';
import { MarkdownView } from '@/shared/ui/markdown-view';

const ANSWER_ROWS = 5;

interface ReflectionQuestionCardProps {
  question: ReflectionQuestion;
  value: string;
  saveState: AnswerSaveState;
  readOnly: boolean;
  onChange: (text: string) => void;
}

function QuestionContext({ markdown }: { markdown: string }) {
  return (
    <section aria-label="2단계 상황" className="rounded-md border bg-muted/40 p-3">
      <p className="mb-2 text-xs font-medium text-muted-foreground">
        2단계 상황 (1단계 제출로 응시를 마쳐 진행하지 않은 단계)
      </p>
      <MarkdownView source={markdown} />
    </section>
  );
}

function AnswerMeta({ value, saveState }: { value: string; saveState: AnswerSaveState }) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
      <span aria-live="polite" className={cn(saveState === 'error' && 'text-destructive')}>
        {saveStateLabel(saveState)}
      </span>
      <span>
        {value.length.toLocaleString()} / {MAX_REFLECTION_ANSWER_LENGTH.toLocaleString()}
      </span>
    </div>
  );
}

export function ReflectionQuestionCard({
  question,
  value,
  saveState,
  readOnly,
  onChange,
}: ReflectionQuestionCardProps) {
  const fieldId = `reflection-answer-${String(question.position)}`;
  return (
    <Card>
      <CardHeader className="gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{reflectionKindLabel(question.kind)}</Badge>
          <span className="text-xs text-muted-foreground">질문 {question.position}</span>
        </div>
        {question.context !== null && <QuestionContext markdown={question.context} />}
        <label htmlFor={fieldId} className="text-base leading-relaxed font-medium">
          {question.question}
        </label>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {readOnly ? (
          <p id={fieldId} className="rounded-md bg-muted/50 p-3 text-sm leading-relaxed whitespace-pre-wrap">
            {value === '' ? '(답변 없음)' : value}
          </p>
        ) : (
          <>
            <Textarea
              id={fieldId}
              value={value}
              rows={ANSWER_ROWS}
              maxLength={MAX_REFLECTION_ANSWER_LENGTH}
              placeholder="2~5문장이면 충분합니다."
              className="min-h-32 resize-y leading-relaxed"
              onChange={(event) => {
                onChange(event.target.value);
              }}
            />
            <AnswerMeta value={value} saveState={saveState} />
          </>
        )}
      </CardContent>
    </Card>
  );
}
