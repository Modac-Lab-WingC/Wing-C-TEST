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
import { Input } from '@wing/ui/components/input';
import { Textarea } from '@wing/ui/components/textarea';

import { COMMENT_MAX, NAME_MAX } from '@/features/incident/constants/incident-fields';
import type { IncidentRetireState } from '@/features/incident/hooks/use-incident-retire';
import { FormMessage, LabeledField } from '@/shared/ui/form-parts';

export function IncidentRetireDialog({ state, pending }: { state: IncidentRetireState; pending: boolean }) {
  return (
    <Dialog open={state.open} onOpenChange={state.setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline">
          {pending ? '보관 (등록 취소)' : '보관'}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>이 사례를 보관할까요?</DialogTitle>
          <DialogDescription>
            보관하면 새 공고에 더 고르지 않습니다. 되돌릴 수 없고, 다시 쓰려면 새로 등록해 공유 승인을 받아야 합니다.
            이미 이 사례로 확정된 명세와 빌드는 그대로 남습니다.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <LabeledField label="보관한 사람">
            <Input
              value={state.reviewer}
              maxLength={NAME_MAX}
              onChange={(event) => {
                state.setReviewer(event.target.value);
              }}
            />
          </LabeledField>
          <LabeledField label="보관 사유">
            <Textarea
              rows={3}
              maxLength={COMMENT_MAX}
              placeholder="예: 지원자 커뮤니티에 정답이 공유됨"
              value={state.reason}
              onChange={(event) => {
                state.setReason(event.target.value);
              }}
            />
          </LabeledField>
          <FormMessage message={state.message} />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={state.submitting}>
              취소
            </Button>
          </DialogClose>
          <Button type="button" variant="destructive" disabled={state.submitting} onClick={state.retire}>
            {state.submitting ? '보관하는 중…' : '보관'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
