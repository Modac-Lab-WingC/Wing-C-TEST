import { Button } from '@wing/ui/components/button';
import { Card, CardContent, CardHeader } from '@wing/ui/components/card';
import { Skeleton } from '@wing/ui/components/skeleton';
import { CircleCheck, LoaderCircle } from 'lucide-react';

const SKELETON_KEYS = ['first', 'second', 'third'] as const;

export function ReflectionGenerating() {
  return (
    <div className="flex flex-col gap-4">
      <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
        <LoaderCircle className="size-4 animate-spin" aria-hidden />
        질문을 만드는 중… 잠시만 기다려 주세요.
      </p>
      {SKELETON_KEYS.map((key) => (
        <Card key={key} aria-hidden>
          <CardHeader className="gap-3">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-2/3" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function ReflectionThanks() {
  return (
    <Card role="status">
      <CardContent className="flex items-start gap-3">
        <CircleCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
        <div className="flex flex-col gap-1">
          <p className="font-medium">답변을 제출했습니다. 수고하셨습니다.</p>
          <p className="text-sm text-muted-foreground">
            응시가 모두 끝났습니다. 이 창을 닫아도 됩니다. 아래에서 제출한 답변을 다시 볼 수 있습니다.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function ReflectionError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
    >
      <span className="flex-1">{message}</span>
      <Button size="sm" variant="outline" onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  );
}
