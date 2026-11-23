import { Button } from '@wing/ui/components/button';
import { Link } from '@tanstack/react-router';
import { SearchX } from 'lucide-react';

import { PageState } from '@/shared/ui/page-state';

export function RouteNotFound() {
  return (
    <PageState
      icon={SearchX}
      title="페이지를 찾을 수 없습니다"
      description="주소가 바뀌었거나 지워진 항목입니다. 대시보드에서 다시 찾아 주세요."
      action={
        <Button asChild variant="outline">
          <Link to="/">대시보드로 가기</Link>
        </Button>
      }
    />
  );
}
