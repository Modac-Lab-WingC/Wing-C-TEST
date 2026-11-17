import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { useNavigate } from '@tanstack/react-router';
import { Code } from 'lucide-react';

import { ReflectionCompleteDialog } from '@/features/exam/components/reflection-complete-dialog';
import { ReflectionQuestionCard } from '@/features/exam/components/reflection-question-card';
import { ReflectionError, ReflectionGenerating, ReflectionThanks } from '@/features/exam/components/reflection-states';
import { useReflection, type ReflectionState } from '@/features/exam/hooks/use-reflection';
import { useReflectionAnswers, type ReflectionAnswers } from '@/features/exam/hooks/use-reflection-answers';
import type { ReflectionView } from '@/features/exam/types/reflection';

interface ReflectionScreenProps {
  sessionId: string;
  title: string;
  submittedAt: string | null;
  onShowCode: () => void;
}

const INTRO = '제출한 코드와 진행 기록을 바탕으로 만든 질문입니다. 각 2~5문장이면 충분합니다.';

function QuestionList({ view, answers }: { view: ReflectionView; answers: ReflectionAnswers }) {
  const readOnly = view.status === 'completed';
  return (
    <ol className="flex flex-col gap-4">
      {view.questions.map((question) => (
        <li key={question.position}>
          <ReflectionQuestionCard
            question={question}
            value={answers.valueOf(question)}
            saveState={answers.stateOf(question.position)}
            readOnly={readOnly}
            onChange={(text) => {
              answers.change(question.position, text);
            }}
          />
        </li>
      ))}
    </ol>
  );
}

interface ReflectionBodyProps {
  reflection: ReflectionState;
  answers: ReflectionAnswers;
  onCompleted: () => void;
}

function ReflectionBody({ reflection, answers, onCompleted }: ReflectionBodyProps) {
  const { view } = reflection;
  if (view === null || view.status === 'generating') {
    return reflection.error !== null && view === null ? null : <ReflectionGenerating />;
  }
  const unansweredCount = view.questions.filter((question) => answers.valueOf(question).trim() === '').length;
  return (
    <>
      {view.status === 'completed' && <ReflectionThanks />}
      <QuestionList view={view} answers={answers} />
      {view.status === 'ready' && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          <ReflectionCompleteDialog
            unansweredCount={unansweredCount}
            completing={reflection.completing}
            error={reflection.completeError}
            onDismissError={reflection.clearCompleteError}
            onConfirm={async () => {
              const done = await reflection.complete(answers.flush);
              if (done) {
                onCompleted();
              }
              return done;
            }}
          />
        </div>
      )}
    </>
  );
}

export function ReflectionScreen({ sessionId, title, submittedAt, onShowCode }: ReflectionScreenProps) {
  const reflection = useReflection(sessionId);
  const answers = useReflectionAnswers(sessionId);
  const navigate = useNavigate();
  const goHome = () => {
    void navigate({ to: '/', search: { completed: true } });
  };
  return (
    <div className="h-full overflow-y-auto bg-background">
      <header className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b bg-background px-4 py-2 text-sm">
        <h1 className="min-w-0 truncate font-semibold">{title}</h1>
        <Badge variant="outline">최종 제출 완료</Badge>
        <Button size="sm" variant="outline" className="ml-auto" onClick={onShowCode}>
          <Code data-icon="inline-start" />
          제출한 코드 보기
        </Button>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold">마무리 질문</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{INTRO}</p>
          {submittedAt !== null && (
            <p className="text-xs text-muted-foreground">최종 제출 {new Date(submittedAt).toLocaleString()}</p>
          )}
        </section>
        {reflection.error !== null && <ReflectionError message={reflection.error} onRetry={reflection.retry} />}
        <ReflectionBody reflection={reflection} answers={answers} onCompleted={goHome} />
      </main>
    </div>
  );
}
