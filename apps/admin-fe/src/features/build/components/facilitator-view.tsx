import { Eyebrow, Placeholder } from '@/features/build/components/build-section';
import { ClarificationList, FactList, MaterialList } from '@/features/build/components/facilitator-items';
import type { FacilitatorStage1, FacilitatorStage2, FacilitatorView } from '@/features/build/types/build';

function questionLimit(stage1: FacilitatorStage1): string {
  return `질문 상한 ${String(stage1.clarifications.max_questions ?? '없음')}`;
}

function Rule({ stage1 }: { stage1: FacilitatorStage1 }) {
  return stage1.clarifications.rule ? (
    <p className="text-xs text-muted-foreground">{stage1.clarifications.rule}</p>
  ) : null;
}

function Stage2Block({ stage2 }: { stage2: FacilitatorStage2 | null }) {
  if (stage2 === null) {
    return (
      <>
        <h3 className="text-sm font-semibold">2단계</h3>
        <Placeholder>없음</Placeholder>
      </>
    );
  }
  return (
    <>
      <h3 className="text-sm font-semibold">
        2단계 · {stage2.time_limit_min}분{' '}
        <span className="font-normal text-muted-foreground">(1단계 제출 뒤 공개)</span>
      </h3>
      <p className="text-sm whitespace-pre-wrap">{stage2.scenario}</p>
      <Eyebrow>제출물</Eyebrow>
      <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
        {stage2.deliverables.map((deliverable) => (
          <li key={deliverable}>{deliverable}</li>
        ))}
      </ul>
      <MaterialList materials={stage2.materials} />
    </>
  );
}

function ClassicStage1({ stage1 }: { stage1: FacilitatorStage1 }) {
  return (
    <>
      <MaterialList materials={stage1.materials} />
      <Eyebrow>질문 답 ({questionLimit(stage1)})</Eyebrow>
      <Rule stage1={stage1} />
      <ClarificationList items={stage1.clarifications.items} />
    </>
  );
}

function AnalysisStage1({ stage1 }: { stage1: FacilitatorStage1 }) {
  return (
    <>
      <Eyebrow>지원자가 받은 글</Eyebrow>
      <div className="flex flex-col gap-2 text-sm">
        {stage1.background && <p className="whitespace-pre-wrap">{stage1.background}</p>}
        {stage1.request && <p className="rounded-lg border-l-4 bg-muted/50 p-3">{stage1.request}</p>}
      </div>
      <Eyebrow>답하는 규칙 ({questionLimit(stage1)})</Eyebrow>
      <Rule stage1={stage1} />
      <Eyebrow>사실 — 물으면 주는 답</Eyebrow>
      <FactList facts={stage1.facts} />
      <Eyebrow>추가 요구</Eyebrow>
      <ClarificationList items={stage1.clarifications.items} />
      <MaterialList materials={stage1.materials} />
    </>
  );
}

export function FacilitatorViewBlock({ view }: { view: FacilitatorView }) {
  const { stage1 } = view;
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold">1단계 · {stage1.time_limit_min}분</h3>
      {stage1.facts.length > 0 ? <AnalysisStage1 stage1={stage1} /> : <ClassicStage1 stage1={stage1} />}
      <Stage2Block stage2={view.stage2} />
    </div>
  );
}
