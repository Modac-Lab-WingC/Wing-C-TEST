import { useState } from 'react';

import { ArtifactsSection } from '@/features/build/components/artifacts-section';
import { BuildCasesSection } from '@/features/build/components/build-cases-section';
import { BuildDecisionSection } from '@/features/build/components/build-decision-section';
import { BuildHeader } from '@/features/build/components/build-header';
import { BuildJumpNav } from '@/features/build/components/build-jump-nav';
import { DeliveriesSection } from '@/features/build/components/deliveries-section';
import { ProblemDialog } from '@/features/build/components/problem-dialog';
import { ReviewFlagsSection } from '@/features/build/components/review-flags-section';
import { VerificationSection } from '@/features/build/components/verification-section';
import { useBuildProgress } from '@/features/build/hooks/use-build-progress';
import type { BuildPage } from '@/features/build/types/build';

export function BuildDetail({ page }: { page: BuildPage }) {
  const { build, now } = useBuildProgress(page.build, page.loadedAt);
  const [problemOpen, setProblemOpen] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <BuildHeader
        build={build}
        now={now}
        onOpenProblem={() => {
          setProblemOpen(true);
        }}
      />
      <BuildJumpNav status={build.status} />
      <VerificationSection build={build} />
      <BuildCasesSection cases={page.cases} />
      <ReviewFlagsSection flags={build.review_flags ?? []} />
      <BuildDecisionSection build={build} />
      <ArtifactsSection artifacts={page.artifacts} />
      <DeliveriesSection deliveries={page.deliveries} targets={page.targets} />
      <ProblemDialog
        buildId={build.build_id}
        title={build.title ?? build.common_id}
        open={problemOpen}
        onOpenChange={setProblemOpen}
      />
    </div>
  );
}
