import { RunStatusBadge } from '@/features/spec/components/run-status-badge';
import type { RunPage, RunView } from '@/features/spec/types/spec';
import { postingKindLabel } from '@/features/spec/utils/posting-name';
import { runTitle } from '@/features/spec/utils/run-title';

const RUN_ID_PREVIEW_LENGTH = 8;

function metaParts(page: RunPage, view: RunView): string[] {
  const posting = page.posting;
  const total = view.approval_summary?.total_time_min;
  return [
    page.spec?.posting_id,
    total ? `응시 시간 합계 ${String(total)}분` : null,
    posting === null ? null : [postingKindLabel(posting), posting.sub, posting.industry_id].filter(Boolean).join(' · '),
  ].filter((part): part is string => Boolean(part));
}

function technicalParts(page: RunPage, view: RunView): string[] {
  const prompts = [...new Set((page.spec?.common_refs ?? []).map((ref) => ref.prompt_ref))];
  return [view.run_id, view.ontology_version, ...prompts].filter((part): part is string => Boolean(part));
}

export function RunHeader({ page, view }: { page: RunPage; view: RunView }) {
  const revision = view.revision ? `${String(view.revision)}판` : '초안 전';
  return (
    <header className="flex flex-wrap items-start gap-4 rounded-xl border bg-card p-5 text-card-foreground">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="font-mono text-xs text-muted-foreground">
          실행 {view.run_id.slice(0, RUN_ID_PREVIEW_LENGTH)} · {revision}
        </div>
        <h1 className="text-xl font-semibold">{runTitle(page, view)}</h1>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {metaParts(page, view).map((part) => (
            <span key={part}>{part}</span>
          ))}
        </div>
        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer">세부 정보</summary>
          <ul className="mt-1 flex flex-col gap-0.5 font-mono break-all">
            {technicalParts(page, view).map((part) => (
              <li key={part}>{part}</li>
            ))}
          </ul>
        </details>
      </div>
      <RunStatusBadge status={view.status} />
    </header>
  );
}
