import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { cn } from '@wing/ui/lib/utils';

import { REVIEW_CHECKLIST_ID, SPEC_SECTION_IDS } from '@/features/spec/constants/spec-labels';
import type { NodeError, RunView, TaskSpec } from '@/features/spec/types/spec';
import { collectFlags, type PlacedFlag, splitErrors } from '@/features/spec/utils/run-flags';
import { PageSection, Placeholder } from '@/shared/ui/page-section';
import { Disclosure } from '@/shared/ui/disclosure';
import { revealAnchor } from '@/shared/utils/reveal-anchor';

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

function errorCode(error: NodeError): string {
  return [error.node, error.code, error.ref_id].filter(Boolean).join(' · ');
}

function FlagRow({ flag }: { flag: PlacedFlag }) {
  return (
    <li className="flex flex-wrap items-start gap-x-3 gap-y-1 rounded-lg border px-3 py-2">
      <Badge variant="outline" className="mt-0.5 shrink-0">
        {flag.where}
      </Badge>
      <span className="max-w-prose min-w-0 flex-1 basis-56">{flag.text}</span>
      {flag.target !== null && (
        <Button
          variant="ghost"
          size="xs"
          className="ml-auto shrink-0"
          onClick={() => {
            if (flag.target !== null) {
              revealAnchor(flag.target);
            }
          }}
        >
          보러 가기
        </Button>
      )}
    </li>
  );
}

function AttentionList({ failed, flags }: { failed: NodeError[]; flags: PlacedFlag[] }) {
  return (
    <div id={REVIEW_CHECKLIST_ID} className="flex flex-col gap-2">
      <span className="text-sm font-medium">검토할 것 {failed.length + flags.length}건</span>
      <ul className="flex flex-col gap-1.5 text-sm">
        {failed.map((error, index) => (
          <li
            key={`error-${String(index)}`}
            className="flex flex-col gap-0.5 rounded-lg border border-destructive/50 px-3 py-2 text-destructive"
          >
            <span>{error.message || error.code}</span>
            <span className="font-mono text-xs opacity-80">{errorCode(error)}</span>
          </li>
        ))}
        {flags.map((flag, index) => (
          <FlagRow key={`flag-${String(index)}`} flag={flag} />
        ))}
      </ul>
    </div>
  );
}

function RetryNotes({ retries }: { retries: NodeError[] }) {
  if (retries.length === 0) {
    return null;
  }
  return (
    <Disclosure
      className="text-sm"
      summaryClassName="text-muted-foreground"
      summary={<>실행 기록 {retries.length}건 (자동 검사 후 재요청 — 최종 결과는 위 검토 표시에 반영)</>}
    >
      <ul className="mt-2 flex flex-col gap-1">
        {retries.map((error, index) => (
          <li key={String(index)} className="flex gap-2">
            <span className="shrink-0 font-mono text-xs text-muted-foreground">{error.node}</span>
            <span>{error.message || error.code}</span>
          </li>
        ))}
      </ul>
    </Disclosure>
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
