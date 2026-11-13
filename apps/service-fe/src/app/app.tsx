import { RouterProvider } from '@tanstack/react-router';

import { ConfirmProvider } from '@/shared/providers/confirm-provider';

import { router } from './router';

export function App() {
  return (
    <ConfirmProvider>
      <RouterProvider router={router} />
    </ConfirmProvider>
  );
}
