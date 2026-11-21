import { Button } from '@wing/ui/components/button';

import { clearAdminCredentials } from '@/shared/api/admin-credentials';

export function LogoutButton() {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => {
        clearAdminCredentials();
      }}
    >
      로그아웃
    </Button>
  );
}
