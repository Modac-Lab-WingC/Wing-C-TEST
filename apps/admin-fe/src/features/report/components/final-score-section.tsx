import { cn } from '@wing/ui/lib/utils';

import { ReportSection } from '@/features/report/components/report-section';
import type { CandidateReport, ConfirmedScore, RubricScore } from '@/features/report/types/report';
import { formatPoints, weightedPoints } from '@/features/report/utils/process-total';
import { formatScore } from '@/features/report/utils/report-format';

function totalText(score: number | null | undefined): string {
  return score == null ? '–' : `${String(score)} / 100`;
}

function ScoreCard({
  title,
  value,
  note,
  emphasis,
}: {
  title: string;
  value: string;
  note: string;
  emphasis?: boolean;
}) {
  return (
    <div className={cn('flex flex-1 flex-col gap-1 rounded-lg border p-4', emphasis && 'border-primary bg-primary/5')}>
      <span className="text-xs text-muted-foreground">{title}</span>
      <span className="text-3xl font-semibold tabular-nums">{value}</span>
      <span className="text-xs text-muted-foreground">{note}</span>
    </div>
  );
}

function FinalRow({ criterion, confirmed }: { criterion: RubricScore; confirmed: ConfirmedScore | undefined }) {
  const weight = criterion.weight ?? 0;
  const finalScore = confirmed ? confirmed.score : criterion.aiScore;
  const changed = confirmed !== undefined && confirmed.score !== criterion.aiScore;
  return (
    <li
      className={cn(
        'grid grid-cols-[minmax(0,1fr)_3.5rem_3.5rem_3.5rem_5.5rem] items-center gap-3 px-2 py-2 text-sm',
        changed && 'bg-muted/50',
      )}
    >
      <span className="font-medium">{criterion.label}</span>
      <span className="text-muted-foreground tabular-nums">{weight}</span>
      <span className="text-muted-foreground">{formatScore(criterion.aiScore)}</span>
      <span className={cn('font-semibold', changed && 'text-primary')}>{formatScore(finalScore)}</span>
      <span className="tabular-nums">{formatPoints(weightedPoints(finalScore, weight), weight)}</span>
    </li>
  );
}

export function FinalScoreSection({ report }: { report: CandidateReport }) {
  const confirmation = report.confirmation;
  const processTotal = confirmation ? report.confirmedTotal : report.processTotal;
  const source = confirmation
    ? `평가자 확정 ${String(confirmation.version)}회차 · ${new Date(confirmation.confirmedAt).toLocaleString('ko-KR')}`
    : 'AI 초안 · 아직 확정 전';
  return (
    <ReportSection title="최종 점수" source={source}>
      <div className="mb-3 grid gap-3 sm:grid-cols-2">
        <ScoreCard title="결과 점수" value={totalText(report.resultEvaluation?.score)} note="테스트 케이스 통과율" />
        <ScoreCard
          title={confirmation ? '과정 총점 (확정)' : '과정 총점 (AI 초안)'}
          value={totalText(processTotal?.score)}
          note={
            processTotal && processTotal.heldCount > 0
              ? `판정 보류 ${String(processTotal.heldCount)}개 제외`
              : '가중치 반영'
          }
          emphasis
        />
      </div>
      {report.processScores.length > 0 && (
        <>
          <div className="grid grid-cols-[minmax(0,1fr)_3.5rem_3.5rem_3.5rem_5.5rem] gap-3 border-b px-2 pb-1 text-xs text-muted-foreground">
            <span>역량</span>
            <span>가중치</span>
            <span>AI</span>
            <span>최종</span>
            <span>환산</span>
          </div>
          <ul className="divide-y">
            {report.processScores.map((criterion) => (
              <FinalRow
                key={criterion.criterionId}
                criterion={criterion}
                confirmed={report.confirmedScores?.find((item) => item.criterionId === criterion.criterionId)}
              />
            ))}
          </ul>
        </>
      )}
    </ReportSection>
  );
}
