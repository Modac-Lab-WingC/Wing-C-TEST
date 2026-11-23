import { ServerCrash } from 'lucide-react';

import { PageState, RetryButton } from '@/shared/ui/page-state';

export function ReportLoadError() {
  return (
    <PageState
      icon={ServerCrash}
      title="리포트를 불러오지 못했습니다"
      description="백엔드 서버가 켜져 있는지 확인한 뒤 다시 시도하세요."
      action={<RetryButton />}
    />
  );
}
