import { RecentRunItem } from '@/features/spec/components/recent-run-item';
import type { RecentRuns } from '@/features/spec/types/spec';
import { Placeholder } from '@/shared/ui/page-section';

export function RunRows({ data, hideCompany = false }: { data: RecentRuns; hideCompany?: boolean }) {
  if (data.rows.length === 0) {
    return <Placeholder>실행이 없습니다.</Placeholder>;
  }
  return (
    <ul className="flex flex-col gap-1">
      {data.rows.map((row) => (
        <RecentRunItem key={row.run.run_id} row={row} checkedAt={data.checkedAt} hideCompany={hideCompany} />
      ))}
    </ul>
  );
}
