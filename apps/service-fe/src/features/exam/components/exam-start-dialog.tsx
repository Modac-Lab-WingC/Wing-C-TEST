import { Button } from '@wing/ui/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@wing/ui/components/dialog';
import { Bot, Clock, Layers, Timer, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

import type { ExamSummary } from '@/features/exam/types/exam';
import { stagePlanLabel } from '@/features/exam/utils/exam-catalog';

export interface StartRequest {
  exam: ExamSummary;
  replacesSession: boolean;
}

interface ExamStartDialogProps {
  request: StartRequest | null;
  starting: boolean;
  error: string | null;
  onConfirm: (examId: string) => void;
  onClose: () => void;
}

function Notice({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 text-muted-foreground [&_svg]:size-4">{icon}</span>
      <span className="text-sm leading-relaxed">{children}</span>
    </li>
  );
}

function timeLimitText(exam: ExamSummary): string {
  return exam.timeLimitMin === null ? '응시 화면 상단 타이머로 안내됩니다.' : `1단계 ${String(exam.timeLimitMin)}분`;
}

function StartNotices({ exam, replacesSession }: { exam: ExamSummary; replacesSession: boolean }) {
  return (
    <ul className="flex flex-col gap-3 rounded-lg bg-muted/50 p-4">
      <Notice icon={<Clock />}>제한 시간 · {timeLimitText(exam)}</Notice>
      <Notice icon={<Layers />}>{stagePlanLabel(exam)}. 1단계를 제출하면 2단계 요구사항이 열립니다.</Notice>
      <Notice icon={<Bot />}>AI 도우미를 쓸 수 있습니다. 대화 내용은 평가에 함께 기록됩니다.</Notice>
      <Notice icon={<Timer />}>
        <strong className="font-medium">시작하면 타이머가 바로 시작됩니다.</strong> 준비가 되었을 때 눌러 주세요.
      </Notice>
      {replacesSession && (
        <Notice icon={<TriangleAlert />}>
          새로 시작하면 빈 시작 코드로 새 응시가 만들어지고, 이전 응시는 더 이상 이어서 열 수 없습니다.
        </Notice>
      )}
    </ul>
  );
}

interface ConfirmButtonProps {
  examId: string | null;
  starting: boolean;
  onConfirm: (examId: string) => void;
}

function ConfirmButton({ examId, starting, onConfirm }: ConfirmButtonProps) {
  return (
    <Button
      disabled={starting || examId === null}
      onClick={() => {
        if (examId !== null) {
          onConfirm(examId);
        }
      }}
    >
      {starting ? '응시 환경 준비 중…' : '시작하기'}
    </Button>
  );
}

export function ExamStartDialog({ request, starting, error, onConfirm, onClose }: ExamStartDialogProps) {
  const exam = request?.exam ?? null;
  const replacesSession = request?.replacesSession === true;
  return (
    <Dialog
      open={request !== null}
      onOpenChange={(open) => {
        if (!open && !starting) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{replacesSession ? '새로 시작할까요?' : '응시를 시작할까요?'}</DialogTitle>
          <DialogDescription>{exam?.title}</DialogDescription>
        </DialogHeader>
        {exam !== null && <StartNotices exam={exam} replacesSession={replacesSession} />}
        {error !== null && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" disabled={starting} onClick={onClose}>
            취소
          </Button>
          <ConfirmButton examId={exam?.id ?? null} starting={starting} onConfirm={onConfirm} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
