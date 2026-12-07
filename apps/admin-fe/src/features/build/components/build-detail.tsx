import { Badge } from '@wing/ui/components/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@wing/ui/components/tabs';
import { type ReactNode, useState } from 'react';

import { ArtifactsSection } from '@/features/build/components/artifacts-section';
import { BuildCasesSection } from '@/features/build/components/build-cases-section';
import { BuildDecisionSection } from '@/features/build/components/build-decision-section';
import { BuildHeader } from '@/features/build/components/build-header';
import { DeliveriesSection } from '@/features/build/components/deliveries-section';
import { ProblemSection } from '@/features/build/components/problem-section';
import { ReviewFlagsSection } from '@/features/build/components/review-flags-section';
import { VerificationSection } from '@/features/build/components/verification-section';
import { useBuildProgress } from '@/features/build/hooks/use-build-progress';
import type { BuildPage } from '@/features/build/types/build';
import { hasBuildDecision } from '@/features/build/utils/build-format';

type BuildTab = 'verify' | 'cases' | 'flags' | 'problem' | 'artifacts' | 'deliveries';

const BUILD_TABS: readonly BuildTab[] = ['verify', 'cases', 'flags', 'problem', 'artifacts', 'deliveries'];

function isBuildTab(value: string): value is BuildTab {
  return BUILD_TABS.some((tab) => tab === value);
}

interface BuildTabsProps {
  page: BuildPage;
  build: BuildPage['build'];
  tab: BuildTab;
  onTabChange: (tab: BuildTab) => void;
}

function BuildTabs({ page, build, tab, onTabChange: setTab }: BuildTabsProps) {
  const flags = build.review_flags ?? [];
  const showFlagsTab = build.status !== 'review';
  const shownTab = !showFlagsTab && tab === 'flags' ? 'verify' : tab;
  return (
    <Tabs
      value={shownTab}
      onValueChange={(value) => {
        if (isBuildTab(value)) {
          setTab(value);
        }
      }}
      className="min-w-0 gap-4"
    >
      <TabsList className="max-w-full justify-start overflow-x-auto">
        <TabsTrigger value="verify">결과 요약</TabsTrigger>
        <TabsTrigger value="cases">테스트</TabsTrigger>
        {showFlagsTab && (
          <TabsTrigger value="flags">
            검토 표시
            {flags.length > 0 && <Badge variant="secondary">{flags.length}</Badge>}
          </TabsTrigger>
        )}
        <TabsTrigger value="problem">문제</TabsTrigger>
        <TabsTrigger value="artifacts">이미지 묶음</TabsTrigger>
        <TabsTrigger value="deliveries">전달</TabsTrigger>
      </TabsList>
      <TabsContent value="verify">
        <VerificationSection build={build} />
      </TabsContent>
      <TabsContent value="cases">
        <BuildCasesSection result={page.cases} />
      </TabsContent>
      {showFlagsTab && (
        <TabsContent value="flags">
          <ReviewFlagsSection flags={flags} />
        </TabsContent>
      )}
      <TabsContent value="problem">
        <ProblemSection buildId={build.build_id} status={build.status} open={shownTab === 'problem'} />
      </TabsContent>
      <TabsContent value="artifacts">
        <ArtifactsSection artifacts={page.artifacts} />
      </TabsContent>
      <TabsContent value="deliveries">
        <DeliveriesSection deliveries={page.deliveries} targets={page.targets} />
      </TabsContent>
    </Tabs>
  );
}

interface BuildDetailProps {
  page: BuildPage;
  renderPosting: (postingId: string) => ReactNode;
}

export function BuildDetail({ page, renderPosting }: BuildDetailProps) {
  const { build, now } = useBuildProgress(page.build, page.loadedAt);
  const [tab, setTab] = useState<BuildTab>('verify');
  const decision = hasBuildDecision(build.status);
  const tabs = <BuildTabs page={page} build={build} tab={tab} onTabChange={setTab} />;
  return (
    <div className="flex flex-col gap-4">
      <BuildHeader
        build={build}
        now={now}
        onOpenProblem={() => {
          setTab('problem');
        }}
        renderPosting={renderPosting}
      />
      {decision ? (
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]">
          {tabs}
          <aside className="xl:sticky xl:top-18 xl:max-h-[calc(100svh-5.5rem)] xl:overflow-y-auto">
            <BuildDecisionSection build={build} />
          </aside>
        </div>
      ) : (
        tabs
      )}
    </div>
  );
}
