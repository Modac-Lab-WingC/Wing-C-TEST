import { Button } from '@wing/ui/components/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@wing/ui/components/dialog';

interface ScoreConfirmDialogProps {
  open: boolean;
  saving: boolean;
  changedCount: number;
  totalLabel: string;
  nextVersion: number;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function ScoreConfirmDialog({
  open,
  saving,
  changedCount,
  totalLabel,
  nextVersion,
  onOpenChange,
  onConfirm,
}: ScoreConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>점수를 확정하시겠습니까?</DialogTitle>
          <DialogDescription>
            확정하면 리포트 상태가 &apos;확정&apos;으로 바뀌고, 지원자 목록은 확정 점수로 보입니다. 다시 확정하면 새
            회차로 저장되며 이전 기록은 남습니다.
          </DialogDescription>
        </DialogHeader>
        <dl className="grid grid-cols-[7rem_minmax(0,1fr)] gap-y-1.5 text-sm">
          <dt className="text-muted-foreground">확정 회차</dt>
          <dd>{nextVersion}회차</dd>
          <dt className="text-muted-foreground">AI와 다른 역량</dt>
          <dd>{changedCount}개</dd>
          <dt className="text-muted-foreground">확정 총점</dt>
          <dd className="font-semibold">{totalLabel}</dd>
        </dl>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={saving}>
              취소
            </Button>
          </DialogClose>
          <Button onClick={onConfirm} disabled={saving}>
            {saving ? '저장 중…' : '확정하기'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
