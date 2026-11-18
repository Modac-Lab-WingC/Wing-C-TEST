import type { ReactNode } from 'react';

import { ComparisonSection } from '@/features/spec/components/comparison-section';
import { RunDecisionSection } from '@/features/spec/components/run-decision-section';
import { RunHeader } from '@/features/spec/components/run-header';
import { RunPipeline } from '@/features/spec/components/run-pipeline';
import { RunSummarySection } from '@/features/spec/components/run-summary-section';
import {
  ClaimVerificationSection,
  CommonTasksSection,
  SlotsSection,
} from '@/features/spec/components/spec-task-sections';
import { SPEC_SECTION_IDS } from '@/features/spec/constants/spec-labels';
import { useRunProgress } from '@/features/spec/hooks/use-run-progress';
import type { RunPage } from '@/features/spec/types/spec';
import { SectionJumpNav } from '@/shared/ui/section-jump-nav';

const JUMP_ITEMS = [
  { id: SPEC_SECTION_IDS.summary, label: '요약' },
  { id: SPEC_SECTION_IDS.compare, label: '대조' },
  { id: SPEC_SECTION_IDS.common, label: '공통 과제' },
  { id: SPEC_SECTION_IDS.slots, label: '확장 슬롯' },
  { id: SPEC_SECTION_IDS.verify, label: '경험 검증' },
  { id: SPEC_SECTION_IDS.decision, label: '승인' },
] as const;

export function RunDetail({ page, buildRequests }: { page: RunPage; buildRequests: ReactNode }) {
  const progress = useRunProgress(page.view);
  const { view } = progress;
  return (
    <div className="flex flex-col gap-4">
      <RunHeader page={page} view={view} />
      <RunPipeline progress={progress} />
      <SectionJumpNav label="명세 안에서 이동" items={JUMP_ITEMS} />
      <RunSummarySection view={view} spec={page.spec} />
      <ComparisonSection comparison={view.approval_summary?.comparison ?? null} status={view.status} />
      <CommonTasksSection spec={page.spec} />
      <SlotsSection spec={page.spec} />
      <ClaimVerificationSection spec={page.spec} />
      <RunDecisionSection view={view} spec={page.spec} buildRequests={buildRequests} />
    </div>
  );
}
