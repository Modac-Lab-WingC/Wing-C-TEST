import { Button } from '@wing/ui/components/button';
import { useRouter } from '@tanstack/react-router';

import { clearTaskApiCredentials } from '@/shared/api/task-api-credentials';

export function TaskApiLogoutButton() {
  const router = useRouter();
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => {
        clearTaskApiCredentials();
        void router.invalidate();
      }}
    >
      Task API 로그아웃
    </Button>
  );
}
