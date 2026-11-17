import { Button } from '@wing/ui/components/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@wing/ui/components/dialog';
import { Send } from 'lucide-react';
import { useState } from 'react';

interface ReflectionCompleteDialogProps {
  unansweredCount: number;
  completing: boolean;
  error: string | null;
  onConfirm: () => Promise<boolean>;
  onDismissError: () => void;
}

function CompleteErrorNotice({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-1 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
    >
      <p className="font-medium">제출하지 못했습니다. 답변은 저장돼 있습니다.</p>
      <p>{message}</p>
    </div>
  );
}

function confirmLabel(completing: boolean, failed: boolean): string {
  if (completing) {
    return '제출 중…';
  }
  return failed ? '다시 제출' : '제출하기';
}

function completeDescription(unansweredCount: number): string {
  const lead = '제출하면 답변을 더 이상 고칠 수 없습니다. 응시가 모두 끝납니다.';
  return unansweredCount === 0 ? lead : `${lead} 답하지 않은 질문 ${String(unansweredCount)}개는 빈 답으로 제출됩니다.`;
}

export function ReflectionCompleteDialog({
  unansweredCount,
  completing,
  error,
  onConfirm,
  onDismissError,
}: ReflectionCompleteDialogProps) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          onDismissError();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button disabled={completing}>
          <Send data-icon="inline-start" />
          답변 제출
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>답변을 제출할까요?</DialogTitle>
          <DialogDescription>{completeDescription(unansweredCount)}</DialogDescription>
        </DialogHeader>
        {error !== null && <CompleteErrorNotice message={error} />}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">계속 작성</Button>
          </DialogClose>
          <Button
            disabled={completing}
            onClick={() => {
              void onConfirm().then((done) => {
                if (done) {
                  setOpen(false);
                }
              });
            }}
          >
            {confirmLabel(completing, error !== null)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
