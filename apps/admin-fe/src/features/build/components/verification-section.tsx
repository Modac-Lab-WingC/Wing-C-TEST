import { cn } from '@wing/ui/lib/utils';

import { BuildSection, Placeholder } from '@/features/build/components/build-section';
import { BUILD_SECTION_IDS } from '@/features/build/constants/build-labels';
import type { BuildDetail } from '@/features/build/types/build';
import { shortHash } from '@/features/build/utils/build-format';
import { mustFailHidden, TARGET_KIND_LABEL, type VerifyRow, verifyRows } from '@/features/build/utils/verify-targets';

function VerifyTableRow({ row }: { row: VerifyRow }) {
  return (
    <tr className="border-b last:border-b-0">
      <td className="px-3 py-2">
        <span className="font-medium">{row.name}</span>{' '}
        <span className="text-xs text-muted-foreground">{TARGET_KIND_LABEL[row.kind]}</span>
      </td>
      <td className={cn('px-3 py-2 text-right tabular-nums', !row.hiddenOk && 'text-destructive')}>
        {row.hiddenOk ? '✓ ' : ''}
        {row.summary.hidden_passed}/{row.summary.hidden_total}
      </td>
      <td className={cn('px-3 py-2 text-right tabular-nums', !row.publicOk && 'text-destructive')}>
        {row.summary.public_passed}/{row.summary.public_total}
      </td>
      <td className="px-3 py-2 text-xs text-muted-foreground">
        {mustFailHidden(row.kind) ? '숨은 테스트에서 떨어져야 함' : '모두 통과해야 함'}
        {row.extraFailures.length > 0 && <div className="text-destructive">{row.extraFailures.join(', ')}</div>}
      </td>
    </tr>
  );
}

function VerifyTable({ rows }: { rows: VerifyRow[] }) {
  if (rows.length === 0) {
    return <Placeholder>검증 결과가 없습니다.</Placeholder>;
  }
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium">대상</th>
            <th className="px-3 py-2 text-right font-medium">숨은</th>
            <th className="px-3 py-2 text-right font-medium">공개</th>
            <th className="px-3 py-2 font-medium">기대</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <VerifyTableRow key={row.name} row={row} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function overlayFiles(files: Record<string, number> | undefined): string {
  const entries = Object.entries(files ?? {});
  return entries.length === 0 ? '–' : entries.map(([kind, count]) => `${kind} ${String(count)}`).join(' · ');
}

interface BuildFact {
  label: string;
  value: string;
  mono: boolean;
}

export function VerificationSection({ build }: { build: BuildDetail }) {
  const facts: BuildFact[] = [
    { label: '오버레이 파일', value: overlayFiles(build.files), mono: false },
    { label: '수리', value: `${String(build.repairs)}건`, mono: false },
    { label: '시작 코드 해시', value: shortHash(build.tree_sha256), mono: true },
    { label: '채점 내용 해시', value: shortHash(build.grader_sha256), mono: true },
    { label: '온톨로지', value: build.ontology_version, mono: true },
  ];
  return (
    <BuildSection id={BUILD_SECTION_IDS.verify} title="검증 결과" aside="채점용 이미지로 채점한 구현별 통과 수">
      <VerifyTable rows={verifyRows(build.verification ?? {})} />
      <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-xs">
        {facts.map(({ label, value, mono }) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className={cn('font-medium', mono && 'font-mono')}>{value}</dd>
          </div>
        ))}
      </dl>
    </BuildSection>
  );
}
