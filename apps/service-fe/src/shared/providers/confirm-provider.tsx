import { useCallback, useState, type ReactNode } from 'react';

import { ConfirmContext, type ConfirmFn, type ConfirmOptions } from '@/shared/providers/confirm-context';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';

interface PendingConfirm {
  options: ConfirmOptions;
  resolve: (confirmed: boolean) => void;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingConfirm | null>(null);

  const confirm = useCallback<ConfirmFn>(
    (options) =>
      new Promise<boolean>((resolve) => {
        setPending({ options, resolve });
      }),
    [],
  );

  const settle = (confirmed: boolean) => {
    pending?.resolve(confirmed);
    setPending(null);
  };

  return (
    <ConfirmContext value={confirm}>
      {children}
      <ConfirmDialog options={pending?.options ?? null} onSettle={settle} />
    </ConfirmContext>
  );
}
