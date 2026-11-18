import { cn } from '@wing/ui/lib/utils';

import { SPEC_SECTION_IDS } from '@/features/spec/constants/spec-labels';
import type { NodeError, RunView, TaskSpec } from '@/features/spec/types/spec';
import { collectFlags, type PlacedFlag, splitErrors } from '@/features/spec/utils/run-flags';
import { PageSection, Placeholder } from '@/shared/ui/page-section';

function Fact({
  value,
  unit,
  label,
  attention = false,
}: {
  value: number;
  unit: string;
  label: string;
  attention?: boolean;
}) {
  return (
    <div className={cn('flex flex-col rounded-lg border p-3', attention && 'border-destructive')}>
      <span className="text-xl font-semibold tabular-nums">
        {value}
        <small className="ml-0.5 text-xs font-normal text-muted-foreground">{unit}</small>
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

function errorText(error: NodeError): string {
  const message = error.message ? ` — ${error.message}` : '';
  const ref = error.ref_id ? ` (${error.ref_id})` : '';
  return `${error.code}${message}${ref}`;
}

function AttentionList({ failed, flags }: { failed: NodeError[]; flags: PlacedFlag[] }) {
  return (
    <ul className="flex flex-col gap-1.5 text-sm">
      {failed.map((error, index) => (
        <li key={`error-${String(index)}`} className="flex gap-2 text-destructive">
          <span className="shrink-0 font-mono text-xs">{error.node}</span>
          <span>{errorText(error)}</span>
        </li>
      ))}
      {flags.map((flag, index) => (
        <li key={`flag-${String(index)}`} className="flex gap-2">
          <span className="shrink-0 font-mono text-xs text-muted-foreground">{flag.where}</span>
          <span>{flag.text}</span>
        </li>
      ))}
    </ul>
  );
}

function RetryNotes({ retries }: { retries: NodeError[] }) {
  if (retries.length === 0) {
    return null;
  }
  return (
    <details className="text-sm">
      <summary className="cursor-pointer text-muted-foreground">
        실행 기록 {retries.length}건 (자동 검사 후 재요청 — 최종 결과는 위 검토 표시에 반영)
      </summary>
      <ul className="mt-2 flex flex-col gap-1">
        {retries.map((error, index) => (
          <li key={String(index)} className="flex gap-2">
            <span className="shrink-0 font-mono text-xs text-muted-foreground">{error.node}</span>
            <span>{error.message || error.code}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function RunSummarySection({ view, spec }: { view: RunView; spec: TaskSpec | null }) {
  const flags = collectFlags(view, spec);
  const { failed, retries } = splitErrors(view.errors);
  const common = spec?.common_tasks ?? [];
  const slots = common.flatMap((task) => task.slots ?? []);
  const commonMinutes = common.reduce((sum, task) => sum + task.time_limit_min, 0);
  const attention = flags.length + failed.length;
  return (
    <PageSection id={SPEC_SECTION_IDS.summary} title="요약">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <Fact
          value={common.length}
          unit="개"
          label={commonMinutes ? `공통 과제 · ${String(commonMinutes)}분` : '공통 과제'}
        />
        <Fact value={slots.length} unit="개" label="확장 슬롯" />
        <Fact value={spec?.slot_assignments?.length ?? 0} unit="건" label="검증할 주장" />
        <Fact value={attention} unit="건" label="검토 표시" attention={attention > 0} />
      </div>
      {attention > 0 && <AttentionList failed={failed} flags={flags} />}
      {attention === 0 && spec !== null && <Placeholder>검토 표시가 없습니다.</Placeholder>}
      <RetryNotes retries={retries} />
    </PageSection>
  );
}
