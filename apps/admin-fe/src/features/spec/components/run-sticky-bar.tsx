import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { TabsList, TabsTrigger } from '@wing/ui/components/tabs';
import { cn } from '@wing/ui/lib/utils';

import { SPEC_SECTION_IDS } from '@/features/spec/constants/spec-labels';
import type { RunStatus } from '@/features/spec/types/spec';
import { revealAnchor } from '@/shared/utils/reveal-anchor';

interface RunStickyBarProps {
  status: RunStatus;
  reviewCount: number;
  decisionBeside: boolean;
}

export function RunStickyBar({ status, reviewCount, decisionBeside }: RunStickyBarProps) {
  return (
    <div className="sticky top-14 z-20 -mx-6 border-b bg-background/95 px-6 py-2 backdrop-blur">
      <div className="flex flex-wrap items-center gap-2">
        <TabsList className="max-w-full justify-start overflow-x-auto">
          <TabsTrigger value="summary">
            요약
            {reviewCount > 0 && <Badge variant="secondary">검토 {reviewCount}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="compare">대조</TabsTrigger>
          <TabsTrigger value="common">공통 과제</TabsTrigger>
          <TabsTrigger value="slots">확장 슬롯</TabsTrigger>
          <TabsTrigger value="verify">경험 검증</TabsTrigger>
          {!decisionBeside && <TabsTrigger value="decision">승인·과제 생성</TabsTrigger>}
        </TabsList>
        <Button
          size="sm"
          className={cn('ml-auto', decisionBeside && 'xl:hidden')}
          variant={status === 'awaiting_approval' ? 'default' : 'outline'}
          onClick={() => {
            revealAnchor(SPEC_SECTION_IDS.decision);
          }}
        >
          {status === 'awaiting_approval' ? '승인하러 가기' : '승인 칸'}
        </Button>
      </div>
    </div>
  );
}
