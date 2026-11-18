import { Button } from '@wing/ui/components/button';

import { BUILD_SECTION_IDS } from '@/features/build/constants/build-labels';

const JUMP_ITEMS = [
  { id: BUILD_SECTION_IDS.verify, label: '검증' },
  { id: BUILD_SECTION_IDS.cases, label: '테스트' },
  { id: BUILD_SECTION_IDS.flags, label: '검토 표시' },
  { id: BUILD_SECTION_IDS.artifacts, label: '이미지 묶음' },
  { id: BUILD_SECTION_IDS.deliveries, label: '전달' },
] as const;

export function BuildJumpNav() {
  return (
    <nav aria-label="빌드 안에서 이동" className="flex flex-wrap gap-1">
      {JUMP_ITEMS.map((item) => (
        <Button
          key={item.id}
          variant="ghost"
          size="sm"
          onClick={() => {
            document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        >
          {item.label}
        </Button>
      ))}
    </nav>
  );
}
