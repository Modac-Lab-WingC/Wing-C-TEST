import { BUILD_SECTION_IDS } from '@/features/build/constants/build-labels';
import { type JumpItem, SectionJumpNav } from '@/shared/ui/section-jump-nav';

function jumpItems(status: string): JumpItem[] {
  const decision =
    status === 'review' || status === 'failed'
      ? [{ id: BUILD_SECTION_IDS.decision, label: status === 'review' ? '승인' : '다시 요청' }]
      : [];
  return [
    { id: BUILD_SECTION_IDS.verify, label: '검증' },
    { id: BUILD_SECTION_IDS.cases, label: '테스트' },
    { id: BUILD_SECTION_IDS.flags, label: '검토 표시' },
    ...decision,
    { id: BUILD_SECTION_IDS.artifacts, label: '이미지 묶음' },
    { id: BUILD_SECTION_IDS.deliveries, label: '전달' },
  ];
}

export function BuildJumpNav({ status }: { status: string }) {
  return <SectionJumpNav label="빌드 안에서 이동" items={jumpItems(status)} />;
}
