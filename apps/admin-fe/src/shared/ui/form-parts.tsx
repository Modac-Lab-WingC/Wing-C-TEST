import { cn } from '@wing/ui/lib/utils';
import type { ReactNode } from 'react';

export interface FormMessageValue {
  kind: 'error' | 'ok';
  text: string;
}

export function FormMessage({ message }: { message: FormMessageValue | null }) {
  if (message === null) {
    return null;
  }
  return (
    <p role="status" className={cn('text-sm', message.kind === 'error' ? 'text-destructive' : 'text-muted-foreground')}>
      {message.text}
    </p>
  );
}

export function LabeledField({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn('flex flex-col gap-1 text-xs text-muted-foreground', className)}>
      {label}
      {children}
    </label>
  );
}

export function NativeSelect({ className, ...props }: React.ComponentProps<'select'>) {
  return (
    <select className={cn('h-8 rounded-md border bg-background px-2 text-sm text-foreground', className)} {...props} />
  );
}
