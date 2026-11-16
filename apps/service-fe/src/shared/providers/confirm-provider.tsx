import { useCallback, useState, type ReactNode } from 'react';

import { ConfirmContext, type ConfirmFn, type ConfirmOptions } from '@/shared/providers/confirm-context';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';

interface PendingConfirm {
  options: ConfirmOptions;
  resolve: (confirmed: boolean) => void;
}

interface ConfirmRequest {
  options: ConfirmOptions;
  returnFocus: HTMLElement | null;
}

function currentFocus(): HTMLElement | null {
  const active = document.activeElement;
  return active instanceof HTMLElement && active !== document.body ? active : null;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingConfirm | null>(null);
  const [lastRequest, setLastRequest] = useState<ConfirmRequest | null>(null);

  const confirm = useCallback<ConfirmFn>(
    (options) =>
      new Promise<boolean>((resolve) => {
        setLastRequest({ options, returnFocus: currentFocus() });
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
      <ConfirmDialog
        open={pending !== null}
        options={lastRequest?.options ?? null}
        returnFocus={lastRequest?.returnFocus ?? null}
        onSettle={settle}
      />
    </ConfirmContext>
  );
}
