import { BuildApprovalForm } from '@/features/build/components/build-approval-form';
import { BuildDeleteButton } from '@/features/build/components/build-delete-button';
import { BuildRequestAgain } from '@/features/build/components/build-request-again';
import { BUILD_SECTION_IDS } from '@/features/build/constants/build-labels';
import type { BuildDetail } from '@/features/build/types/build';
import { PageSection } from '@/shared/ui/page-section';

export function BuildDecisionSection({ build }: { build: BuildDetail }) {
  if (build.status === 'review') {
    return (
      <PageSection
        id={BUILD_SECTION_IDS.decision}
        title="승인"
        aside="검토 표시마다 판단한 뒤 승인하거나 반려합니다. 결과 요약과 테스트를 보면서 정하세요."
      >
        <BuildApprovalForm buildId={build.build_id} />
      </PageSection>
    );
  }
  if (build.status === 'failed') {
    return (
      <PageSection
        id={BUILD_SECTION_IDS.decision}
        title="다시 요청"
        aside="실패·반려된 빌드는 같은 공통 과제로 새로 만들 수 있습니다 (LLM 비용 발생) · 필요 없으면 목록에서 지웁니다"
      >
        <BuildRequestAgain commonId={build.common_id} />
        <BuildDeleteButton buildId={build.build_id} />
      </PageSection>
    );
  }
  return null;
}
