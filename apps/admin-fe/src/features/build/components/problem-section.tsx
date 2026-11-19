import { Button } from '@wing/ui/components/button';
import { Skeleton } from '@wing/ui/components/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@wing/ui/components/tabs';
import { type ReactNode, useState } from 'react';

import { getBuildFacilitator, getBuildReadme } from '@/features/build/api/get-builds';
import { FacilitatorViewBlock } from '@/features/build/components/facilitator-view';
import { BUILD_SECTION_IDS } from '@/features/build/constants/build-labels';
import type { ReadmeView } from '@/features/build/types/build';
import { buildStatusLabel, hasBuildContent } from '@/features/build/utils/build-format';
import { type AsyncResource, useAsyncResource } from '@/shared/hooks/use-async-resource';
import { MarkdownView } from '@/shared/ui/markdown-view';
import { PageSection, Placeholder } from '@/shared/ui/page-section';

type ProblemTab = 'readme' | 'full' | 'facilitator';

const PROBLEM_TABS: readonly ProblemTab[] = ['readme', 'full', 'facilitator'];

function isProblemTab(value: string): value is ProblemTab {
  return (PROBLEM_TABS as readonly string[]).includes(value);
}

function Loading<T>({ resource, children }: { resource: AsyncResource<T>; children: (data: T) => ReactNode }) {
  if (resource.error !== null) {
    return <p className="text-sm text-destructive">{resource.error}</p>;
  }
  if (resource.data === null) {
    return (
      <div className="flex flex-col gap-2" aria-busy>
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    );
  }
  return <>{children(resource.data)}</>;
}

function FullReadme({ readme }: { readme: ReadmeView }) {
  if (!readme.full) {
    return (
      <Placeholder>
        이 빌드는 원래 판이 따로 없습니다 — 문제 분석 판이 아니면 지원자 과제 설명이 곧 원래 판입니다.
      </Placeholder>
    );
  }
  return (
    <>
      <p className="text-xs text-muted-foreground">
        승인·평가용 원래 판 — 지원자에게는 보이지 않습니다 (응시용 이미지에는 지원자 과제 설명만 들어갑니다).
      </p>
      <MarkdownView source={readme.full.content} />
    </>
  );
}

interface ProblemSectionProps {
  buildId: string;
  status: string;
  open: boolean;
  onToggle: (open: boolean) => void;
}

const PROBLEM_ASIDE = '지원자가 받는 과제 설명 · 원래 판 · 진행자 보기 (숨은 칸은 내려오지 않습니다)';

function ProblemBody({ buildId, open, onToggle }: Omit<ProblemSectionProps, 'status'>) {
  const [tab, setTab] = useState<ProblemTab>('readme');
  const readme = useAsyncResource(open ? `readme:${buildId}` : null, (signal) => getBuildReadme(buildId, signal));
  const facilitator = useAsyncResource(open && tab === 'facilitator' ? `facilitator:${buildId}` : null, (signal) =>
    getBuildFacilitator(buildId, signal),
  );
  return (
    <>
      <div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            onToggle(!open);
          }}
        >
          {open ? '접기' : '펼쳐 보기'}
        </Button>
      </div>
      {open && (
        <>
          <Tabs
            value={tab}
            onValueChange={(value) => {
              if (isProblemTab(value)) {
                setTab(value);
              }
            }}
          >
            <TabsList>
              <TabsTrigger value="readme">지원자 과제 설명</TabsTrigger>
              {(tab === 'full' || readme.data?.full) && (
                <TabsTrigger value="full">원래 판 (README.full.md)</TabsTrigger>
              )}
              <TabsTrigger value="facilitator">진행자 보기</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="max-h-[70svh] overflow-y-auto rounded-lg border p-4">
            {tab === 'facilitator' ? (
              <Loading resource={facilitator}>{(view) => <FacilitatorViewBlock view={view} />}</Loading>
            ) : (
              <Loading resource={readme}>
                {(view) => (tab === 'full' ? <FullReadme readme={view} /> : <MarkdownView source={view.content} />)}
              </Loading>
            )}
          </div>
        </>
      )}
    </>
  );
}

export function ProblemSection({ status, ...body }: ProblemSectionProps) {
  return (
    <PageSection id={BUILD_SECTION_IDS.problem} title="문제" aside={PROBLEM_ASIDE}>
      {hasBuildContent(status) ? (
        <ProblemBody {...body} />
      ) : (
        <Placeholder>아직 문제 내용이 없는 상태입니다 ({buildStatusLabel(status)}).</Placeholder>
      )}
    </PageSection>
  );
}
