import { Badge } from '@wing/ui/components/badge';

import { PostingDetailBody } from '@/features/spec/components/posting-detail';
import { RunStatusBadge } from '@/features/spec/components/run-status-badge';
import type { RunPage, RunView } from '@/features/spec/types/spec';
import { postingKindLabel } from '@/features/spec/utils/posting-name';
import { runTitle } from '@/features/spec/utils/run-title';
import { Disclosure } from '@/shared/ui/disclosure';
import { PageHeader } from '@/shared/ui/page';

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
    <PageHeader
      title={runTitle(page, view)}
      badges={
        <>
          <RunStatusBadge status={view.status} />
          <Badge variant="outline">{revision}</Badge>
        </>
      }
      meta={
        <>
          {metaParts(page, view).map((part) => (
            <span key={part}>{part}</span>
          ))}
          {page.posting !== null && (
            <Disclosure className="basis-full" summary="공고 내용">
              <div className="mt-2">
                <PostingDetailBody posting={page.posting} />
              </div>
            </Disclosure>
          )}
          <Disclosure className="basis-full" summary="세부 정보">
            <ul className="mt-1 flex flex-col gap-0.5 font-mono break-all">
              {technicalParts(page, view).map((part) => (
                <li key={part}>{part}</li>
              ))}
            </ul>
          </Disclosure>
        </>
      }
    />
  );
}
