import { Button } from '@wing/ui/components/button';

import { useBuildDelete } from '@/features/build/hooks/use-build-delete';

const CONFIRM_TEXT = '이 빌드를 목록에서 지웁니다. 목록과 상세에서 더 볼 수 없고 되돌릴 수 없습니다. 계속할까요?';

export function BuildDeleteButton({ buildId }: { buildId: string }) {
  const removal = useBuildDelete(buildId);
  const remove = () => {
    if (window.confirm(CONFIRM_TEXT)) {
      void removal.remove();
    }
  };
  return (
    <div className="flex flex-col gap-1">
      <div>
        <Button type="button" variant="outline" disabled={removal.deleting} onClick={remove}>
          {removal.deleting ? '지우는 중' : '목록에서 지우기'}
        </Button>
      </div>
      {removal.error !== null && <p className="text-sm text-destructive">{removal.error}</p>}
    </div>
  );
}
