import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@wing/ui/components/card';
import { cn } from '@wing/ui/lib/utils';
import { FileText, History, Hourglass, Loader2, Play } from 'lucide-react';

import type { StartRequest } from '@/features/exam/components/exam-start-dialog';
import { useReflectionStatus } from '@/features/exam/hooks/use-reflection-status';
import { useResumableSession } from '@/features/exam/hooks/use-resumable-session';
import type { ExamSession, ExamSummary } from '@/features/exam/types/exam';
import type { ReflectionStatus } from '@/features/exam/types/reflection';
import { progressLabel } from '@/features/exam/utils/stage-labels';
import {
  cardStatusOf,
  type ExamCardStatus,
  KIND_LABELS,
  STATUS_LABELS,
  stagePlanLabel,
} from '@/features/exam/utils/exam-catalog';

const STATUS_VARIANTS: Record<ExamCardStatus, 'default' | 'secondary' | 'outline'> = {
  ready: 'secondary',
  warming: 'outline',
  preparing: 'outline',
  'in-progress': 'default',
  finished: 'outline',
};

interface ExamCardProps {
  exam: ExamSummary;
  candidateId: string;
  busy: boolean;
  onStart: (request: StartRequest) => void;
  onOpen: (sessionId: string) => void;
  onPreview: (exam: ExamSummary) => void;
}

interface PrimaryActionProps {
  status: ExamCardStatus;
  session: ExamSession | null;
  reflection: ReflectionStatus | null;
  busy: boolean;
  onStart: () => void;
  onOpen: (sessionId: string) => void;
}

function openLabel(status: ExamCardStatus, reflection: ReflectionStatus | null): string {
  if (status !== 'finished') {
    return '이어서 응시';
  }
  return reflection === 'completed' ? '제출 완료' : '마무리 질문 이어서';
}

function PrimaryAction({ status, session, reflection, busy, onStart, onOpen }: PrimaryActionProps) {
  if (status === 'warming') {
    return (
      <Button size="sm" disabled>
        <Loader2 data-icon="inline-start" className="animate-spin" />
        환경 준비 중…
      </Button>
    );
  }
  if (session !== null && status !== 'preparing') {
    return (
      <Button
        size="sm"
        variant={reflection === 'completed' ? 'outline' : 'default'}
        disabled={busy}
        onClick={() => onOpen(session.id)}
      >
        <History data-icon="inline-start" />
        {openLabel(status, reflection)}
      </Button>
    );
  }
  return (
    <Button size="sm" disabled={busy || status === 'preparing'} onClick={onStart}>
      <Play data-icon="inline-start" />
      응시 시작
    </Button>
  );
}

interface SessionNoteProps {
  status: ExamCardStatus;
  session: ExamSession | null;
  reflection: ReflectionStatus | null;
}

function SessionNote({ status, session, reflection }: SessionNoteProps) {
  if (session === null) {
    return null;
  }
  if (status === 'finished') {
    return reflection === null || reflection === 'completed' ? null : (
      <p className="text-xs text-muted-foreground">최종 제출 완료 · 마무리 질문에 답하면 응시가 끝납니다.</p>
    );
  }
  if (status !== 'in-progress') {
    return null;
  }
  return (
    <p className="text-xs text-muted-foreground">
      {new Date(session.startedAt).toLocaleString()} 시작 · {progressLabel(session)}
    </p>
  );
}

function AvailabilityNote({ status }: { status: ExamCardStatus }) {
  if (status === 'warming') {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
        <Loader2 className="size-3.5 animate-spin" aria-hidden />
        응시 환경(이미지)을 불러오는 중이에요. 준비되면 자동으로 바뀌어요.
      </p>
    );
  }
  if (status === 'preparing') {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Hourglass className="size-3.5" aria-hidden />
        응시 환경 준비 중입니다. 과제 설명은 미리 볼 수 있어요.
      </p>
    );
  }
  return null;
}

export function ExamCard({ exam, candidateId, busy, onStart, onOpen, onPreview }: ExamCardProps) {
  const ready = exam.availability === 'ready';
  const session = useResumableSession(exam.id, ready ? candidateId : null);
  const status = cardStatusOf(exam, session);
  const reflection = useReflectionStatus(session);
  return (
    <Card className={cn('h-full', !ready && 'bg-muted/30')} aria-disabled={!ready}>
      <CardHeader className={cn('gap-2', !ready && 'opacity-70')}>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline">{KIND_LABELS[exam.kind]}</Badge>
          <Badge variant={STATUS_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>
        </div>
        <CardTitle className="text-base">{exam.title}</CardTitle>
        <CardDescription>{stagePlanLabel(exam)}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto">
        <AvailabilityNote status={status} />
        <SessionNote status={status} session={session} reflection={reflection} />
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2 border-t bg-muted/30 py-3">
        <PrimaryAction
          status={status}
          session={session}
          reflection={reflection}
          busy={busy}
          onStart={() => onStart({ exam, replacesSession: false })}
          onOpen={onOpen}
        />
        <PreviewButton hidden={status !== 'preparing'} onPreview={() => onPreview(exam)} />
        {session !== null && ready && (
          <Button
            size="sm"
            variant="ghost"
            className="ml-auto text-muted-foreground"
            disabled={busy}
            onClick={() => onStart({ exam, replacesSession: true })}
          >
            새로 시작
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

function PreviewButton({ hidden, onPreview }: { hidden: boolean; onPreview: () => void }): React.JSX.Element | null {
  if (hidden) {
    return null;
  }
  return (
    <Button size="sm" variant="ghost" onClick={onPreview}>
      <FileText data-icon="inline-start" />
      과제 보기
    </Button>
  );
}
