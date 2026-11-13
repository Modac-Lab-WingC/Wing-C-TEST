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
  ready: boolean;
  completing: boolean;
  onConfirm: () => Promise<boolean>;
}

export function ReflectionCompleteDialog({ ready, completing, onConfirm }: ReflectionCompleteDialogProps) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button disabled={!ready || completing}>
          <Send data-icon="inline-start" />
          답변 제출
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>답변을 제출할까요?</DialogTitle>
          <DialogDescription>제출하면 답변을 더 이상 고칠 수 없습니다. 응시가 모두 끝납니다.</DialogDescription>
        </DialogHeader>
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
            {completing ? '제출 중…' : '제출하기'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
