import { NativeSelect as ShadcnNativeSelect } from '@wing/ui/components/native-select';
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
    <label className={cn('flex flex-col gap-1.5', className)}>
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}

export function NativeSelect({ className, ...props }: Omit<React.ComponentProps<'select'>, 'size'>) {
  return <ShadcnNativeSelect className={cn('text-foreground', className)} {...props} />;
}
