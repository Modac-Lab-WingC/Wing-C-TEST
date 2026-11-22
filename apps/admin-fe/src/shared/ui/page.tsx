import { cn } from '@wing/ui/lib/utils';
import type { ReactNode } from 'react';

const PAGE_WIDTH = {
  wide: 'max-w-screen-2xl',
  form: 'max-w-4xl',
} as const;

interface PageProps {
  width?: keyof typeof PAGE_WIDTH;
  className?: string;
  children: ReactNode;
}

export function Page({ width = 'wide', className, children }: PageProps) {
  return <main className={cn('mx-auto flex w-full flex-col gap-6 p-6', PAGE_WIDTH[width], className)}>{children}</main>;
}

interface PageHeaderProps {
  title: ReactNode;
  badges?: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ title, badges, description, meta, actions, className }: PageHeaderProps) {
  return (
    <header className={cn('flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4', className)}>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight break-words">{title}</h1>
          {badges}
        </div>
        {description && <p className="max-w-3xl text-sm text-muted-foreground">{description}</p>}
        {meta && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">{meta}</div>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2 print:hidden">{actions}</div>}
    </header>
  );
}
