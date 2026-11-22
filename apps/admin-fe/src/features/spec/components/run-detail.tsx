import { Tabs, TabsContent } from '@wing/ui/components/tabs';
import { cn } from '@wing/ui/lib/utils';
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

const KEEP_MOUNTED = 'data-[state=inactive]:hidden';

function Panel({ value, children }: { value: string; children: ReactNode }) {
  return (
    <TabsContent value={value} forceMount className={KEEP_MOUNTED}>
      {children}
    </TabsContent>
  );
}

export function RunDetail({ page, buildRequests }: { page: RunPage; buildRequests: ReactNode }) {
  const progress = useRunProgress(page.view);
  const { view } = progress;
  const reviewCount = collectFlags(view, page.spec).length + splitErrors(view.errors).failed.length;
  const sideDecision = view.status === 'awaiting_approval';
  const decision = (
    <div className="@container">
      <RunDecisionSection view={view} spec={page.spec} buildRequests={buildRequests} />
    </div>
  );
  return (
    <Tabs
      defaultValue="summary"
      onValueChange={() => {
        window.scrollTo({ top: 0 });
      }}
      className="flex flex-col gap-4"
    >
      <RunHeader page={page} view={view} />
      <RunStickyBar status={view.status} reviewCount={reviewCount} decisionBeside={sideDecision} />
      <div
        className={cn(
          'grid items-start gap-4',
          sideDecision && 'xl:grid-cols-[minmax(0,1fr)_22rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]',
        )}
      >
        <div className="flex min-w-0 flex-col gap-4">
          <RunPipeline progress={progress} />
          <Panel value="summary">
            <RunSummarySection view={view} spec={page.spec} />
          </Panel>
          <Panel value="compare">
            <ComparisonSection comparison={view.approval_summary?.comparison ?? null} status={view.status} />
          </Panel>
          <Panel value="common">
            <CommonTasksSection spec={page.spec} />
          </Panel>
          <Panel value="slots">
            <SlotsSection spec={page.spec} />
          </Panel>
          <Panel value="verify">
            <ClaimVerificationSection spec={page.spec} />
          </Panel>
          {!sideDecision && <Panel value="decision">{decision}</Panel>}
        </div>
        {sideDecision && (
          <aside className="xl:sticky xl:top-28 xl:max-h-[calc(100svh-8rem)] xl:overflow-y-auto">{decision}</aside>
        )}
      </div>
    </Tabs>
  );
}
