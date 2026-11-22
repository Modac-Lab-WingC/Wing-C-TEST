import { SidebarMenuButton, SidebarMenuItem } from '@wing/ui/components/sidebar';
import { LogOut } from 'lucide-react';

import { clearAdminCredentials } from '@/shared/api/admin-credentials';

export function LogoutButton() {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip="로그아웃"
        onClick={() => {
          clearAdminCredentials();
        }}
      >
        <LogOut />
        <span>로그아웃</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
