import { useRouter } from '@tanstack/react-router';
import { type ReactNode, useSyncExternalStore } from 'react';

import { AdminLoginForm } from '@/features/admin-auth/components/admin-login-form';
import { loadAdminCredentials, subscribeAdminCredentials } from '@/shared/api/admin-credentials';

interface AdminAuthGateProps {
  children: ReactNode;
}

export function AdminAuthGate({ children }: AdminAuthGateProps) {
  const credentials = useSyncExternalStore(subscribeAdminCredentials, loadAdminCredentials);
  const router = useRouter();

  if (credentials === null) {
    return (
      <main className="flex min-h-svh items-center justify-center p-6">
        <AdminLoginForm
          onLoggedIn={() => {
            void router.invalidate();
          }}
        />
      </main>
    );
  }
  return children;
}
