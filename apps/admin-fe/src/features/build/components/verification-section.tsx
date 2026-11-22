import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@wing/ui/components/table';
import { Badge } from '@wing/ui/components/badge';
import { cn } from '@wing/ui/lib/utils';

import { BUILD_SECTION_IDS } from '@/features/build/constants/build-labels';
import type { BuildDetail } from '@/features/build/types/build';
import { shortHash } from '@/features/build/utils/build-format';
import {
  TARGET_EXPECTATION,
  TARGET_KIND_LABEL,
  type VerifyRow,
  verifyRows,
} from '@/features/build/utils/verify-targets';
import { Notice } from '@/shared/ui/notice';
import { PageSection, Placeholder } from '@/shared/ui/page-section';
import { Disclosure } from '@/shared/ui/disclosure';

function VerifySummaryLine({ rows }: { rows: VerifyRow[] }) {
  const off = rows.filter((row) => row.problems.length > 0);
  if (off.length === 0) {
    return <Notice tone="ok" title={`${String(rows.length)}개 대상 생성 완료`} />;
  }
  return (
    <Notice tone="risk" title={`${String(off.length)}개 대상이 기대와 다릅니다 — 확인이 필요합니다`}>
      {off.map((row) => `${row.name}: ${row.problems.join(', ')}`).join(' · ')}
    </Notice>
  );
}

function VerifyTableRow({ row }: { row: VerifyRow }) {
  const asExpected = row.problems.length === 0;
  return (
    <TableRow className={cn(!asExpected && 'bg-destructive/5')}>
      <TableCell className="whitespace-normal">
        <span className="font-medium">{row.name}</span>{' '}
        <span className="text-xs text-muted-foreground">{TARGET_KIND_LABEL[row.kind]}</span>
      </TableCell>
      <TableCell className={cn('whitespace-normal tabular-nums', !row.hiddenOk && 'font-medium text-destructive')}>
        통과 {row.summary.hidden_passed}/{row.summary.hidden_total}
      </TableCell>
      <TableCell className={cn('whitespace-normal tabular-nums', !row.publicOk && 'font-medium text-destructive')}>
        통과 {row.summary.public_passed}/{row.summary.public_total}
      </TableCell>
      <TableCell className="hidden text-xs whitespace-normal text-muted-foreground md:table-cell">
        {TARGET_EXPECTATION[row.kind]}
      </TableCell>
      <TableCell className="whitespace-normal">
        {asExpected ? (
          <Badge variant="secondary">완료</Badge>
        ) : (
          <div className="flex flex-col gap-0.5">
            <Badge variant="destructive">기대 밖</Badge>
            <span className="text-sm text-destructive">{row.problems.join(', ')}</span>
          </div>
        )}
      </TableCell>
    </TableRow>
  );
}

function VerifyTable({ rows }: { rows: VerifyRow[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow>
            <TableHead>대상</TableHead>
            <TableHead>숨은 테스트</TableHead>
            <TableHead>공개 테스트</TableHead>
            <TableHead className="hidden md:table-cell">기대</TableHead>
            <TableHead>결과</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <VerifyTableRow key={row.name} row={row} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function overlayFiles(files: Record<string, number> | undefined): string {
  const entries = Object.entries(files ?? {});
  return entries.length === 0 ? '–' : entries.map(([kind, count]) => `${kind} ${String(count)}`).join(' · ');
}

function TechnicalDetails({ build }: { build: BuildDetail }) {
  const facts = [
    { label: '오버레이 파일', value: overlayFiles(build.files) },
    { label: '수리', value: `${String(build.repairs)}건` },
    { label: '시작 코드 해시', value: shortHash(build.tree_sha256) },
    { label: '채점 내용 해시', value: shortHash(build.grader_sha256) },
    { label: '온톨로지', value: build.ontology_version },
  ];
  return (
    <Disclosure
      className="text-xs"
      summaryClassName="text-muted-foreground"
      summary="세부 정보 (오버레이 파일·수리·해시·온톨로지)"
    >
      <dl className="mt-2 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1">
        {facts.map(({ label, value }) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-mono break-all">{value}</dd>
          </div>
        ))}
      </dl>
    </Disclosure>
  );
}

export function VerificationSection({ build }: { build: BuildDetail }) {
  const rows = verifyRows(build.verification ?? {});
  return (
    <PageSection id={BUILD_SECTION_IDS.verify} title="결과 요약" aside="채점용 이미지로 구현마다 채점한 결과">
      {rows.length === 0 ? (
        <Placeholder>검증 결과가 없습니다.</Placeholder>
      ) : (
        <>
          <VerifySummaryLine rows={rows} />
          <VerifyTable rows={rows} />
        </>
      )}
      <TechnicalDetails build={build} />
    </PageSection>
  );
}
