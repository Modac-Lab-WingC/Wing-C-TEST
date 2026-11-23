import { Skeleton } from '@wing/ui/components/skeleton';

const ROW_PLACEHOLDERS = ['row-1', 'row-2', 'row-3', 'row-4', 'row-5', 'row-6'];

export function RoutePending() {
  return (
    <main className="flex w-full flex-col gap-4 p-6" aria-busy="true" aria-label="불러오는 중">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <Skeleton className="h-9 w-full max-w-2xl" />
      <div className="flex flex-col gap-2 rounded-xl border p-4">
        {ROW_PLACEHOLDERS.map((key) => (
          <Skeleton key={key} className="h-8 w-full" />
        ))}
      </div>
    </main>
  );
}
