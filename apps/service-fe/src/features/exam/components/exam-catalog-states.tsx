import { Button } from '@wing/ui/components/button';
import { Card, CardContent, CardFooter, CardHeader } from '@wing/ui/components/card';
import { Skeleton } from '@wing/ui/components/skeleton';
import { RefreshCw, ServerCrash } from 'lucide-react';
import type { ReactNode } from 'react';

const SKELETON_CARDS = 6;

export function ExamCardSkeletons() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy aria-label="과제 목록 불러오는 중">
      {Array.from({ length: SKELETON_CARDS }, (_, index) => (
        <Card key={index}>
          <CardHeader className="gap-2">
            <div className="flex gap-1.5">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
          </CardHeader>
          <CardContent />
          <CardFooter className="border-t py-3">
            <Skeleton className="h-7 w-24" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-12 text-center">
      <p className="font-medium">{title}</p>
      {children !== undefined && <div className="text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}

export function ServerErrorBanner({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center"
    >
      <ServerCrash className="size-5 shrink-0 text-destructive" aria-hidden />
      <div className="flex-1">
        <p className="font-medium">서버에 연결할 수 없습니다</p>
        <p className="text-sm text-muted-foreground">
          잠시 후 다시 시도해 주세요. 문제가 계속되면 진행자에게 알려 주세요.
        </p>
      </div>
      <Button size="sm" variant="outline" onClick={onRetry}>
        <RefreshCw data-icon="inline-start" />
        다시 시도
      </Button>
    </div>
  );
}
