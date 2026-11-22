import { ReportSection } from '@/features/report/components/report-section';
import { useReportProblem } from '@/features/report/hooks/use-report-problem';
import type { ReportProblem } from '@/features/report/types/report-problem';
import { MarkdownView } from '@/shared/ui/markdown-view';
import { Disclosure } from '@/shared/ui/disclosure';
import { LoadingBlock } from '@/shared/ui/loading-block';
import { Notice } from '@/shared/ui/notice';
import { Placeholder } from '@/shared/ui/page-section';

const LEADING_HEADING = /^#{1,6}\s+[^\n]*\n+/u;

interface ProblemInfoTabProps {
  sessionId: string;
}

function PostingSection({ problem }: { problem: ReportProblem }) {
  const { posting } = problem;
  return (
    <ReportSection title="공고 · 과제" source="과제 서버">
      <dl className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
        <dt className="text-muted-foreground">회사</dt>
        <dd>{posting?.company ?? '정보 없음'}</dd>
        <dt className="text-muted-foreground">포지션</dt>
        <dd>{posting?.positionName ?? '정보 없음'}</dd>
        <dt className="text-muted-foreground">과제</dt>
        <dd>
          {problem.title} ({problem.examId}) · 1단계 {problem.stageOneMinutes}분 + 2단계 {problem.stageTwo.minutes}분
        </dd>
      </dl>
      {posting !== null && posting.competencies.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {posting.competencies.map((competency) => (
            <span key={competency.label} className="rounded-md bg-secondary px-2 py-0.5 text-xs">
              {competency.label}
            </span>
          ))}
        </div>
      )}
    </ReportSection>
  );
}

function DocumentSection({ problem }: { problem: ReportProblem }) {
  return (
    <ReportSection title="과제 문서" source="지원자에게 처음부터 보이는 내용">
      <MarkdownView source={problem.intro} />
      {problem.visibleSections.map((section) => (
        <Disclosure
          key={section.title}
          className="mt-3 rounded-md border px-3 py-2"
          summaryClassName="text-sm font-medium"
          summary={section.title}
        >
          <MarkdownView source={section.markdown.replace(LEADING_HEADING, '')} className="mt-2" />
        </Disclosure>
      ))}
    </ReportSection>
  );
}

function DiscoverableSection({ problem }: { problem: ReportProblem }) {
  return (
    <ReportSection title="지원자가 알아내야 하는 내용" source="질문·힌트로 공개">
      {problem.discoverableSections.map((section) => (
        <div key={section.title} className="mb-3">
          <h3 className="mb-1 text-sm font-medium">{section.title}</h3>
          <ul className="flex flex-col gap-1.5">
            {section.units.map((unit) => (
              <li key={unit.id} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-2 text-sm">
                <span className="text-xs text-muted-foreground tabular-nums">{unit.id}</span>
                <MarkdownView source={unit.markdown} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </ReportSection>
  );
}

function StageTwoSection({ problem }: { problem: ReportProblem }) {
  const { stageTwo } = problem;
  return (
    <ReportSection title="2단계 장애 상황" source="과제 데이터">
      <MarkdownView source={stageTwo.scenario} />
      <h3 className="mt-4 mb-1 text-sm font-medium">요청할 수 있는 자료</h3>
      <ul className="list-disc pl-5 text-sm">
        {stageTwo.materials.map((material) => (
          <li key={material.id}>
            {material.id} {material.title}
          </li>
        ))}
      </ul>
      <h3 className="mt-4 mb-1 text-sm font-medium">서면 제출물</h3>
      <ul className="list-disc pl-5 text-sm">
        {stageTwo.deliverables.map((deliverable) => (
          <li key={deliverable}>{deliverable}</li>
        ))}
      </ul>
    </ReportSection>
  );
}

function TrapSection({ problem }: { problem: ReportProblem }) {
  return (
    <ReportSection title="함정" source="평가자 전용 · 지원자에게 공개 금지">
      {problem.traps.length === 0 && <Placeholder>없음</Placeholder>}
      <ul className="flex flex-col gap-3 text-sm">
        {problem.traps.map((trap) => (
          <li key={trap.trapId}>
            <p className="font-medium">
              {trap.trapId} · {trap.hiddenRequirement}
            </p>
            <p className="mt-1 text-muted-foreground">통과로 인정하는 설계</p>
            <ul className="list-disc pl-5 text-muted-foreground">
              {trap.acceptedDesigns.map((design) => (
                <li key={design}>{design}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </ReportSection>
  );
}

export function ProblemInfoTab({ sessionId }: ProblemInfoTabProps) {
  const state = useReportProblem(sessionId);
  if (state.status === 'loading') {
    return <LoadingBlock label="문제 정보를 불러오는 중" rows={5} />;
  }
  if (state.status === 'missing') {
    return (
      <Placeholder>
        이 응시에 연결된 과제 빌드 정보를 찾지 못해 문제 정보를 보여 줄 수 없습니다. 예전 샘플 응시이거나 과제 빌드가
        지워졌을 수 있습니다.
      </Placeholder>
    );
  }
  if (state.status === 'error') {
    return (
      <Notice tone="risk" title="문제 정보를 불러오지 못했습니다">
        {state.message} — 잠시 뒤 탭을 다시 열어 보세요.
      </Notice>
    );
  }
  const { problem } = state;
  return (
    <div className="flex flex-col gap-4">
      <PostingSection problem={problem} />
      <DocumentSection problem={problem} />
      <DiscoverableSection problem={problem} />
      <StageTwoSection problem={problem} />
      <TrapSection problem={problem} />
    </div>
  );
}
