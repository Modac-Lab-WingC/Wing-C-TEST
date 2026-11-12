import { Button } from '@wing/ui/components/button';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@wing/ui/components/card';
import { useNavigate } from '@tanstack/react-router';
import { History, Play } from 'lucide-react';

import { useResumableSession } from '@/features/exam/hooks/use-resumable-session';
import type { ExamSummary } from '@/features/exam/types/exam';
import { isFinished, progressLabel } from '@/features/exam/utils/stage-labels';

function startLabel(starting: boolean, resumable: boolean): string {
  if (starting) {
    return '응시 환경 준비 중…';
  }
  return resumable ? '새로 시작' : '응시 시작';
}

const NEW_SESSION_CONFIRM =
  '새로 시작하면 빈 시작 코드로 새 응시가 만들어집니다. 이전 응시는 더 이상 이어서 열리지 않습니다(서버 기록은 남습니다). 계속할까요?';

interface ExamCardProps {
  exam: ExamSummary;
  candidateId: string | null;
  starting: boolean;
  disabled: boolean;
  onStart: (examId: string) => void;
}

export function ExamCard({ exam, candidateId, starting, disabled, onStart }: ExamCardProps) {
  const navigate = useNavigate();
  const resumable = useResumableSession(exam.id, candidateId);
  const resume = () => {
    if (resumable !== null) {
      void navigate({ to: '/exam-sessions/$sessionId', params: { sessionId: resumable.id } });
    }
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle>{exam.title}</CardTitle>
        <CardDescription>
          {exam.id} · 2단계 과제 · 1단계 {exam.timeLimitMin}분
        </CardDescription>
      </CardHeader>
      <CardFooter className="flex flex-wrap items-center gap-2">
        {resumable !== null && (
          <>
            <Button disabled={disabled} onClick={resume}>
              <History data-icon="inline-start" />
              {isFinished(resumable) ? '제출 내역 보기' : '이어서 응시'}
            </Button>
            <span className="text-xs text-muted-foreground">
              {progressLabel(resumable)} · {new Date(resumable.startedAt).toLocaleString()} 시작
            </span>
          </>
        )}
        <Button
          variant={resumable === null ? 'default' : 'outline'}
          className={resumable === null ? '' : 'ml-auto'}
          disabled={disabled}
          onClick={() => {
            if (resumable === null || window.confirm(NEW_SESSION_CONFIRM)) {
              onStart(exam.id);
            }
          }}
        >
          <Play data-icon="inline-start" />
          {startLabel(starting, resumable !== null)}
        </Button>
      </CardFooter>
    </Card>
  );
}
