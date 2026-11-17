import { createContext, use, type ReactNode } from 'react';

export interface ConfirmOptions {
  title: string;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
}

export type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

export const ConfirmContext = createContext<ConfirmFn | null>(null);

export function useConfirm(): ConfirmFn {
  const confirm = use(ConfirmContext);
  if (confirm === null) {
    throw new Error('ConfirmProvider 안에서만 useConfirm 을 쓸 수 있습니다.');
  }
  return confirm;
}
