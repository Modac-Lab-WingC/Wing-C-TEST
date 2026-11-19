import { useState } from 'react';

import { ArtifactsSection } from '@/features/build/components/artifacts-section';
import { BuildCasesSection } from '@/features/build/components/build-cases-section';
import { BuildDecisionSection } from '@/features/build/components/build-decision-section';
import { BuildHeader } from '@/features/build/components/build-header';
import { BuildStickyBar } from '@/features/build/components/build-sticky-bar';
import { DeliveriesSection } from '@/features/build/components/deliveries-section';
import { ProblemSection } from '@/features/build/components/problem-section';
import { ReviewFlagsSection } from '@/features/build/components/review-flags-section';
import { VerificationSection } from '@/features/build/components/verification-section';
import { BUILD_SECTION_IDS } from '@/features/build/constants/build-labels';
import { useBuildProgress } from '@/features/build/hooks/use-build-progress';
import type { BuildPage } from '@/features/build/types/build';
import { scrollToAnchor } from '@/shared/utils/scroll-to-anchor';

export function BuildDetail({ page }: { page: BuildPage }) {
  const { build, now } = useBuildProgress(page.build, page.loadedAt);
  const [problemOpen, setProblemOpen] = useState(false);
  const flags = build.review_flags ?? [];
  return (
    <div className="flex flex-col gap-4">
      <BuildHeader
        build={build}
        now={now}
        onOpenProblem={() => {
          setProblemOpen(true);
          scrollToAnchor(BUILD_SECTION_IDS.problem);
        }}
      />
      <BuildStickyBar title={build.title ?? build.common_id} status={build.status} flagCount={flags.length} />
      <VerificationSection build={build} />
      <BuildCasesSection result={page.cases} />
      {build.status !== 'review' && <ReviewFlagsSection flags={flags} />}
      <BuildDecisionSection build={build} />
      <ProblemSection buildId={build.build_id} status={build.status} open={problemOpen} onToggle={setProblemOpen} />
      <ArtifactsSection artifacts={page.artifacts} />
      <DeliveriesSection deliveries={page.deliveries} targets={page.targets} />
    </div>
  );
}
