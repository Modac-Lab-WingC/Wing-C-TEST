import { Skeleton } from '@wing/ui/components/skeleton';

const DEFAULT_ROWS = 3;

export function LoadingBlock({ label, rows = DEFAULT_ROWS }: { label: string; rows?: number }) {
  return (
    <div className="flex flex-col gap-2" aria-busy="true" aria-label={label}>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-8 w-full" />
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}
