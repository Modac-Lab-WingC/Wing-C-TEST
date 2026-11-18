import { Button } from '@wing/ui/components/button';

import { BuildStatusBadge } from '@/features/build/components/build-status-badge';
import { BUILD_SECTION_IDS } from '@/features/build/constants/build-labels';
import { type JumpItem, SectionJumpNav } from '@/shared/ui/section-jump-nav';
import { scrollToAnchor } from '@/shared/utils/scroll-to-anchor';

const ACTION_LABEL: Partial<Record<string, string>> = { review: '승인하러 가기', failed: '다시 요청하러 가기' };

function jumpItems(status: string): JumpItem[] {
  return [
    { id: BUILD_SECTION_IDS.verify, label: '결과 요약' },
    { id: BUILD_SECTION_IDS.cases, label: '테스트' },
    ...(status === 'review' ? [] : [{ id: BUILD_SECTION_IDS.flags, label: '검토 표시' }]),
    { id: BUILD_SECTION_IDS.problem, label: '문제' },
    { id: BUILD_SECTION_IDS.artifacts, label: '이미지 묶음' },
    { id: BUILD_SECTION_IDS.deliveries, label: '전달' },
  ];
}

interface BuildStickyBarProps {
  title: string;
  status: string;
  flagCount: number;
}

export function BuildStickyBar({ title, status, flagCount }: BuildStickyBarProps) {
  const action = ACTION_LABEL[status];
  return (
    <div className="sticky top-0 z-20 -mx-6 border-b bg-background/95 px-6 py-2 backdrop-blur">
      <div className="flex flex-wrap items-center gap-2">
        <span className="max-w-xs truncate text-sm font-semibold">{title}</span>
        <BuildStatusBadge status={status} />
        {status === 'review' && flagCount > 0 && (
          <span className="text-xs text-muted-foreground">검토 표시 {flagCount}건 판단 필요</span>
        )}
        <SectionJumpNav label="빌드 안에서 이동" items={jumpItems(status)} />
        {action && (
          <Button
            size="sm"
            className="ml-auto"
            onClick={() => {
              scrollToAnchor(BUILD_SECTION_IDS.decision);
            }}
          >
            {action}
          </Button>
        )}
      </div>
    </div>
  );
}
