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
import { cn } from '@wing/ui/lib/utils';
import { useState } from 'react';

import { useRescore } from '@/features/report/hooks/use-rescore';

interface RescoreButtonProps {
  sessionId: string;
  hasConfirmation: boolean;
}

export function RescoreButton({ sessionId, hasConfirmation }: RescoreButtonProps) {
  const { state, start } = useRescore(sessionId);
  const [open, setOpen] = useState(false);
  const running = state.phase === 'running';
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" disabled={running}>
            {running ? '다시 채점하는 중…' : 'AI 다시 채점'}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>AI 로 다시 채점하시겠습니까?</DialogTitle>
            <DialogDescription>
              같은 응시 기록을 다시 채점해 새 버전으로 저장합니다. 이전 채점 결과는 지워지지 않습니다.
              {hasConfirmation && ' 이미 확정한 점수는 새 채점 결과를 보고 다시 확정해야 합니다.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">취소</Button>
            </DialogClose>
            <Button
              onClick={() => {
                setOpen(false);
                void start();
              }}
            >
              다시 채점
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {state.message !== null && (
        <p className={cn('text-sm', state.phase === 'error' ? 'text-destructive' : 'text-muted-foreground')}>
          {state.message}
        </p>
      )}
    </div>
  );
}
