import { Button } from '@wing/ui/components/button';
import { CircleCheck, X } from 'lucide-react';
import { useEffect } from 'react';

const AUTO_DISMISS_MS = 8000;

export function CompletionBanner({ onDismiss }: { onDismiss: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, AUTO_DISMISS_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [onDismiss]);

  return (
    <div role="status" className="flex items-start gap-3 rounded-lg border bg-card px-4 py-3 text-card-foreground">
      <CircleCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
      <div className="flex flex-1 flex-col gap-0.5">
        <p className="text-sm font-medium">응시를 마쳤습니다. 수고하셨습니다.</p>
        <p className="text-xs text-muted-foreground">마무리 질문 답변까지 제출되었습니다. 이 창을 닫아도 됩니다.</p>
      </div>
      <Button size="icon-sm" variant="ghost" aria-label="안내 닫기" onClick={onDismiss}>
        <X />
      </Button>
    </div>
  );
}
