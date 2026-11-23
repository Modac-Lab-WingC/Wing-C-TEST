import { BuildCasesTable } from '@/features/build/components/build-cases-table';
import { BUILD_SECTION_IDS } from '@/features/build/constants/build-labels';
import type { AcceptanceView, BuildCases, BuildCasesResult, DesignView } from '@/features/build/types/build';
import { buildStatusLabel } from '@/features/build/utils/build-format';
import { hasCaseResults, looseAcceptance, unexpectedCount } from '@/features/build/utils/case-results';
import { PageSection, Placeholder } from '@/shared/ui/page-section';
import { Notice } from '@/shared/ui/notice';

function LooseAcceptance({ items }: { items: AcceptanceView[] }) {
  if (items.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-medium">케이스와 연결되지 않은 수용 기준</span>
      <ul className="flex flex-col gap-1 text-sm">
        {items.map((item) => (
          <li key={item.ac_id} className="flex gap-2">
            <span className="shrink-0 font-mono text-xs text-muted-foreground">{item.ac_id}</span>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Designs({ designs }: { designs: DesignView[] }) {
  if (designs.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-medium">통과로 인정하는 설계</span>
      <ul className="flex flex-col gap-1.5 text-sm">
        {designs.map((design) => (
          <li key={design.design_id} className="flex gap-2">
            <span className="shrink-0 font-mono text-xs text-muted-foreground">{design.design_id}</span>
            <span className="flex flex-col">
              <span>{design.summary}</span>
              <span className="text-xs text-muted-foreground">
                함정 {design.trap_ids.join(', ')} · 조건: {design.conditions}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CasesBody({ cases }: { cases: BuildCases }) {
  return (
    <>
      <p className="text-xs text-muted-foreground">
        시작 코드·흔한 구현은 숨은 케이스에서 실패해야 정상입니다. 기대와 다른 칸만 빨갛게 표시합니다 (칸에 마우스를
        올리면 실패 메시지).
      </p>
      <BuildCasesTable cases={cases} />
      {!hasCaseResults(cases) && (
        <Placeholder>이 빌드는 케이스별 결과를 저장하기 전에 적재돼 결과 칸이 없습니다.</Placeholder>
      )}
      <LooseAcceptance items={looseAcceptance(cases)} />
      <Designs designs={cases.accepted_designs} />
    </>
  );
}

function asideOf(cases: BuildCases | null): string {
  if (cases === null || !hasCaseResults(cases)) {
    return '케이스마다 무엇을 확인하고 누가 통과했나';
  }
  const count = unexpectedCount(cases);
  return count === 0 ? '모든 칸이 기대대로입니다' : `기대와 다른 칸 ${String(count)}개`;
}

function CasesResultBody({ result }: { result: BuildCasesResult }) {
  switch (result.kind) {
    case 'ok':
      return <CasesBody cases={result.cases} />;
    case 'not_available':
      return <Placeholder>아직 테스트 정보가 없는 상태입니다 ({buildStatusLabel(result.status)}).</Placeholder>;
    case 'error':
      return (
        <Notice tone="risk" title="테스트 정보를 불러오지 못했습니다">
          {result.message}
        </Notice>
      );
  }
}

export function BuildCasesSection({ result }: { result: BuildCasesResult }) {
  return (
    <PageSection
      id={BUILD_SECTION_IDS.cases}
      title="테스트"
      aside={asideOf(result.kind === 'ok' ? result.cases : null)}
    >
      <CasesResultBody result={result} />
    </PageSection>
  );
}
