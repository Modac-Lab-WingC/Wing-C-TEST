import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@wing/ui/components/dialog';
import { Skeleton } from '@wing/ui/components/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@wing/ui/components/tabs';
import { type ReactNode, useState } from 'react';

import { getBuildFacilitator, getBuildReadme } from '@/features/build/api/get-builds';
import { Placeholder } from '@/features/build/components/build-section';
import { FacilitatorViewBlock } from '@/features/build/components/facilitator-view';
import type { ReadmeView } from '@/features/build/types/build';
import { type AsyncResource, useAsyncResource } from '@/shared/hooks/use-async-resource';
import { MarkdownView } from '@/shared/ui/markdown-view';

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

interface ProblemDialogProps {
  buildId: string;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProblemDialog({ buildId, title, open, onOpenChange }: ProblemDialogProps) {
  const [tab, setTab] = useState<ProblemTab>('readme');
  const readme = useAsyncResource(open ? `readme:${buildId}` : null, (signal) => getBuildReadme(buildId, signal));
  const facilitator = useAsyncResource(open && tab === 'facilitator' ? `facilitator:${buildId}` : null, (signal) =>
    getBuildFacilitator(buildId, signal),
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85svh] flex-col gap-4 sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>지원자가 받는 과제 설명과 진행자 보기. 숨은 칸은 내려오지 않습니다.</DialogDescription>
        </DialogHeader>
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
            {(tab === 'full' || readme.data?.full) && <TabsTrigger value="full">원래 판 (README.full.md)</TabsTrigger>}
            <TabsTrigger value="facilitator">진행자 보기</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          {tab === 'facilitator' ? (
            <Loading resource={facilitator}>{(view) => <FacilitatorViewBlock view={view} />}</Loading>
          ) : (
            <Loading resource={readme}>
              {(view) => (tab === 'full' ? <FullReadme readme={view} /> : <MarkdownView source={view.content} />)}
            </Loading>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
