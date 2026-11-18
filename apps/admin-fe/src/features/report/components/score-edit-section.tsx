import { ReportSection } from '@/features/report/components/report-section';
import type { CandidateReport } from '@/features/report/types/report';
import { formatScore } from '@/features/report/utils/report-format';

const GRID_CLASS_NAME = 'grid grid-cols-[minmax(0,9rem)_3.5rem_1rem_3.5rem_minmax(0,1fr)] items-start gap-3';

export function ScoreEditSection({ report }: { report: CandidateReport }) {
  const confirmation = report.confirmation;
  if (confirmation === null) {
    return null;
  }
  const edits = report.processScores.flatMap((criterion) => {
    const confirmed = report.confirmedScores?.find((item) => item.criterionId === criterion.criterionId);
    return confirmed !== undefined && confirmed.score !== criterion.aiScore ? [{ criterion, confirmed }] : [];
  });
  const source = `평가자 확정 ${String(confirmation.version)}회차 · ${new Date(confirmation.confirmedAt).toLocaleString('ko-KR')}`;
  return (
    <ReportSection title="평가자 점수 수정 내역" source={source}>
      {edits.length === 0 ? (
        <p className="text-sm text-muted-foreground">AI 점수를 바꾸지 않고 그대로 확정했습니다.</p>
      ) : (
        <>
          <div className={`${GRID_CLASS_NAME} border-b pb-1 text-xs text-muted-foreground`}>
            <span>역량</span>
            <span>AI</span>
            <span />
            <span>수정</span>
            <span>사유</span>
          </div>
          <ul className="divide-y">
            {edits.map(({ criterion, confirmed }) => (
              <li key={criterion.criterionId} className={`${GRID_CLASS_NAME} py-2 text-sm`}>
                <span className="font-medium">{criterion.label}</span>
                <span className="text-muted-foreground">{formatScore(criterion.aiScore)}</span>
                <span className="text-muted-foreground">→</span>
                <span className="font-semibold text-primary">{formatScore(confirmed.score)}</span>
                <span className="break-words">{confirmed.editReason}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </ReportSection>
  );
}
