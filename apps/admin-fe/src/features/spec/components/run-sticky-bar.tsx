import { Button } from '@wing/ui/components/button';

import { RunStatusBadge } from '@/features/spec/components/run-status-badge';
import { REVIEW_CHECKLIST_ID, SPEC_SECTION_IDS } from '@/features/spec/constants/spec-labels';
import type { RunStatus } from '@/features/spec/types/spec';
import { SectionJumpNav } from '@/shared/ui/section-jump-nav';
import { scrollToAnchor } from '@/shared/utils/scroll-to-anchor';

const JUMP_ITEMS = [
  { id: SPEC_SECTION_IDS.summary, label: '요약' },
  { id: SPEC_SECTION_IDS.compare, label: '대조' },
  { id: SPEC_SECTION_IDS.common, label: '공통 과제' },
  { id: SPEC_SECTION_IDS.slots, label: '확장 슬롯' },
  { id: SPEC_SECTION_IDS.verify, label: '경험 검증' },
] as const;

interface RunStickyBarProps {
  title: string;
  status: RunStatus;
  reviewCount: number;
}

export function RunStickyBar({ title, status, reviewCount }: RunStickyBarProps) {
  return (
    <div className="sticky top-0 z-20 -mx-6 border-b bg-background/95 px-6 py-2 backdrop-blur">
      <div className="flex flex-wrap items-center gap-2">
        <span className="max-w-xs truncate text-sm font-semibold">{title}</span>
        <RunStatusBadge status={status} />
        {reviewCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              scrollToAnchor(REVIEW_CHECKLIST_ID);
            }}
          >
            검토할 것 {reviewCount}건
          </Button>
        )}
        <SectionJumpNav label="명세 안에서 이동" items={JUMP_ITEMS} />
        <Button
          size="sm"
          className="ml-auto"
          variant={status === 'awaiting_approval' ? 'default' : 'outline'}
          onClick={() => {
            scrollToAnchor(SPEC_SECTION_IDS.decision);
          }}
        >
          {status === 'awaiting_approval' ? '승인하러 가기' : '승인 칸'}
        </Button>
      </div>
    </div>
  );
}
