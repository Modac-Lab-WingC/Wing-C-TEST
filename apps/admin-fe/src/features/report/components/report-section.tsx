import type { ReactNode } from 'react';

interface ReportSectionProps {
  title: string;
  source: string;
  isAssumption?: boolean;
  children: ReactNode;
}

export function ReportSection({ title, source, isAssumption = false, children }: ReportSectionProps) {
  return (
    <section className="rounded-xl border bg-card p-5 text-card-foreground print:break-inside-avoid-page print:rounded-none print:border-x-0 print:px-0">
      <header className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="flex-1 text-base font-semibold">{title}</h2>
        <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">{source}</span>
        {isAssumption && (
          <span className="rounded-md border border-dashed px-2 py-0.5 text-xs text-muted-foreground">
            가정 · 팀 확인 필요
          </span>
        )}
      </header>
      {children}
    </section>
  );
}
