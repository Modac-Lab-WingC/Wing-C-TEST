import type { ReactNode } from 'react';

import { ComparisonSection } from '@/features/spec/components/comparison-section';
import { RunDecisionSection } from '@/features/spec/components/run-decision-section';
import { RunHeader } from '@/features/spec/components/run-header';
import { RunPipeline } from '@/features/spec/components/run-pipeline';
import { RunStickyBar } from '@/features/spec/components/run-sticky-bar';
import { RunSummarySection } from '@/features/spec/components/run-summary-section';
import {
  ClaimVerificationSection,
  CommonTasksSection,
  SlotsSection,
} from '@/features/spec/components/spec-task-sections';
import { useRunProgress } from '@/features/spec/hooks/use-run-progress';
import type { RunPage } from '@/features/spec/types/spec';
import { collectFlags, splitErrors } from '@/features/spec/utils/run-flags';
import { runTitle } from '@/features/spec/utils/run-title';

export function RunDetail({ page, buildRequests }: { page: RunPage; buildRequests: ReactNode }) {
  const progress = useRunProgress(page.view);
  const { view } = progress;
  const reviewCount = collectFlags(view, page.spec).length + splitErrors(view.errors).failed.length;
  return (
    <div className="flex flex-col gap-4">
      <RunHeader page={page} view={view} />
      <RunStickyBar title={runTitle(page, view)} status={view.status} reviewCount={reviewCount} />
      <RunPipeline progress={progress} />
      <RunSummarySection view={view} spec={page.spec} />
      <ComparisonSection comparison={view.approval_summary?.comparison ?? null} status={view.status} />
      <CommonTasksSection spec={page.spec} />
      <SlotsSection spec={page.spec} />
      <ClaimVerificationSection spec={page.spec} />
      <RunDecisionSection view={view} spec={page.spec} buildRequests={buildRequests} />
    </div>
  );
}
