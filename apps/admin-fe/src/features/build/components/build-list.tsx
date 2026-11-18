import { Button } from '@wing/ui/components/button';
import { useState } from 'react';

import { BuildListTable } from '@/features/build/components/build-list-table';
import { BUILD_STATUS_FILTERS } from '@/features/build/constants/build-labels';
import type { BuildStatus, BuildSummary } from '@/features/build/types/build';

export function BuildList({ builds }: { builds: BuildSummary[] }) {
  const [filter, setFilter] = useState<BuildStatus | null>(null);
  const rows = filter === null ? builds : builds.filter((build) => build.status === filter);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {BUILD_STATUS_FILTERS.map((option) => (
          <Button
            key={option.label}
            size="sm"
            variant={option.value === filter ? 'default' : 'outline'}
            aria-pressed={option.value === filter}
            onClick={() => {
              setFilter(option.value);
            }}
          >
            {option.label}
          </Button>
        ))}
        <span className="text-xs text-muted-foreground">
          {rows.length} / {builds.length}
        </span>
      </div>
      <BuildListTable rows={rows} />
    </div>
  );
}
