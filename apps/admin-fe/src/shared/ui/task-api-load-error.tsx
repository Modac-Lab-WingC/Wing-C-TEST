import type { ErrorComponentProps } from '@tanstack/react-router';
import { CloudAlert } from 'lucide-react';

import { PageState, RetryButton } from '@/shared/ui/page-state';

const FALLBACK_MESSAGE = '알 수 없는 오류가 났습니다.';

export function TaskApiLoadError({ error }: ErrorComponentProps) {
  return (
    <PageState
      icon={CloudAlert}
      title="Task API 에서 불러오지 못했습니다"
      description={error instanceof Error ? error.message : FALLBACK_MESSAGE}
      action={<RetryButton />}
    />
  );
}
