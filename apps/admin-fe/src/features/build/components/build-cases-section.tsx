import { BuildCasesTable } from '@/features/build/components/build-cases-table';
import { BuildSection, Eyebrow, Placeholder } from '@/features/build/components/build-section';
import { BUILD_SECTION_IDS } from '@/features/build/constants/build-labels';
import type { BuildCases } from '@/features/build/types/build';
import { hasCaseResults } from '@/features/build/utils/case-results';

interface CriterionItem {
  id: string;
  tag: string;
  text: string;
  note?: string;
}

function CriterionList({ items }: { items: CriterionItem[] }) {
  if (items.length === 0) {
    return <Placeholder>없음</Placeholder>;
  }
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {items.map((item) => (
        <li key={item.id} className="rounded-lg border p-3">
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="font-mono">{item.id}</span>
            <span className="text-muted-foreground">{item.tag}</span>
          </div>
          <p className="mt-1">{item.text}</p>
          {item.note && <p className="mt-0.5 text-xs text-muted-foreground">{item.note}</p>}
        </li>
      ))}
    </ul>
  );
}

function acceptanceItems(cases: BuildCases): CriterionItem[] {
  const tagged = [
    ...cases.acceptance_hidden.map((item) => ({ item, kind: '숨김' })),
    ...cases.acceptance_public.map((item) => ({ item, kind: '공개' })),
  ];
  return tagged.map(({ item, kind }) => ({
    id: item.ac_id,
    tag: item.trap_id ? `${kind} · ${item.trap_id}` : kind,
    text: item.text,
  }));
}

function designItems(cases: BuildCases): CriterionItem[] {
  return cases.accepted_designs.map((design) => ({
    id: design.design_id,
    tag: design.trap_ids.join(', '),
    text: design.summary,
    note: design.conditions,
  }));
}

function CasesBody({ cases }: { cases: BuildCases | null }) {
  if (cases === null) {
    return <Placeholder>테스트 정보를 읽지 못했습니다.</Placeholder>;
  }
  return (
    <>
      <BuildCasesTable cases={cases} />
      {!hasCaseResults(cases) && (
        <Placeholder>이 빌드는 케이스별 결과를 저장하기 전에 적재돼 결과 칸이 없습니다.</Placeholder>
      )}
      <Eyebrow>수용 기준</Eyebrow>
      <CriterionList items={acceptanceItems(cases)} />
      <Eyebrow>허용 설계 (통과로 인정하는 구현 방향)</Eyebrow>
      <CriterionList items={designItems(cases)} />
    </>
  );
}

export function BuildCasesSection({ cases }: { cases: BuildCases | null }) {
  return (
    <BuildSection
      id={BUILD_SECTION_IDS.cases}
      title="테스트"
      aside="문제를 쓸지 정할 때 — 케이스마다 무엇을 확인하고 누가 통과했나 (칸에 마우스를 올리면 실패 메시지)"
    >
      <CasesBody cases={cases} />
    </BuildSection>
  );
}
