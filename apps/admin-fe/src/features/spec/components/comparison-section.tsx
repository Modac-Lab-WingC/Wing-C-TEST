import { Badge } from '@wing/ui/components/badge';

import { ClaimsToVerifyTable, PostingChecksTable } from '@/features/spec/components/posting-checks-table';
import { CHECK_STATUS_NOTE, RELATEDNESS_LABEL, SPEC_SECTION_IDS } from '@/features/spec/constants/spec-labels';
import type { ComparisonBrief, PostingCheck, RunStatus } from '@/features/spec/types/spec';
import { PageSection, Placeholder } from '@/shared/ui/page-section';
import { Disclosure } from '@/shared/ui/disclosure';

function ChipGroup({ title, labels }: { title: string; labels: string[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h3 className="text-sm font-medium">{title}</h3>
      {labels.length === 0 ? (
        <span className="text-sm text-muted-foreground">없음</span>
      ) : (
        <div className="flex flex-wrap gap-1">
          {labels.map((label) => (
            <Badge key={label} variant="outline">
              {label}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

function applicantOnlyLabels(comparison: ComparisonBrief): string[] {
  return (comparison.applicant_only ?? []).map((item) =>
    item.relatedness ? `${item.label} · ${RELATEDNESS_LABEL[item.relatedness]}` : item.label,
  );
}

function CheckStatusNote({ comparison }: { comparison: ComparisonBrief }) {
  const note = comparison.check_status ? CHECK_STATUS_NOTE[comparison.check_status] : undefined;
  return note ? (
    <p className="rounded-lg border bg-muted/50 p-3 text-sm">
      <b className="font-semibold">확인 경로</b> {note}
    </p>
  ) : null;
}

const PLACE_ORDER: Record<PostingCheck['status'], number> = { overlap: 0, related: 1, posting_only: 2 };

function MatchedChecks({ comparison }: { comparison: ComparisonBrief }) {
  const checks = comparison.posting_checks ?? [];
  if (checks.length === 0) {
    return (
      <div className="grid gap-3 md:grid-cols-2">
        <ChipGroup title="겹침" labels={comparison.overlap ?? []} />
        <ChipGroup title="관련 경험" labels={comparison.related ?? []} />
      </div>
    );
  }
  const matched = checks
    .filter((check) => check.status !== 'posting_only')
    .sort((a, b) => PLACE_ORDER[a.status] - PLACE_ORDER[b.status]);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">지원자와 맞는 공고 역량 {matched.length}개</span>
      {matched.length > 0 ? (
        <PostingChecksTable checks={matched} />
      ) : (
        <Placeholder>겹침·관련 경험이 없습니다.</Placeholder>
      )}
    </div>
  );
}

function PostingOnly({ comparison }: { comparison: ComparisonBrief }) {
  const labels = comparison.posting_only ?? [];
  if (labels.length === 0) {
    return null;
  }
  return (
    <Disclosure className="text-sm" summaryClassName="font-medium" summary={<>공고에만 있는 역량 {labels.length}개</>}>
      <div className="mt-2 flex flex-wrap gap-1">
        {labels.map((label) => (
          <Badge key={label} variant="outline">
            {label}
          </Badge>
        ))}
      </div>
    </Disclosure>
  );
}

function ComparisonBody({ comparison }: { comparison: ComparisonBrief }) {
  const claims = comparison.claims_to_verify ?? [];
  return (
    <>
      <CheckStatusNote comparison={comparison} />
      <MatchedChecks comparison={comparison} />
      <ChipGroup title="지원자에게만 있는 역량" labels={applicantOnlyLabels(comparison)} />
      <PostingOnly comparison={comparison} />
      {comparison.uncovered_claims > 0 && (
        <p className="text-sm text-muted-foreground">역량에 맞지 않은 주장 {comparison.uncovered_claims}건</p>
      )}
      {claims.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">면접에서 확인할 주장 {claims.length}건</span>
          <ClaimsToVerifyTable claims={claims} />
        </div>
      )}
    </>
  );
}

export function ComparisonSection({ comparison, status }: { comparison: ComparisonBrief | null; status: RunStatus }) {
  return (
    <PageSection id={SPEC_SECTION_IDS.compare} title="대조">
      {comparison === null ? (
        <Placeholder>
          {status === 'running'
            ? '명세 초안이 나오면 대조 결과가 나옵니다.'
            : '대조 결과가 없습니다 (주장을 뽑지 못했거나 중간에 멈춘 실행).'}
        </Placeholder>
      ) : (
        <ComparisonBody comparison={comparison} />
      )}
    </PageSection>
  );
}
