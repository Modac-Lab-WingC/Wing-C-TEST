import { Button } from '@wing/ui/components/button';
import { cn } from '@wing/ui/lib/utils';

import { ReportSection } from '@/features/report/components/report-section';
import { ScoreConfirmRow } from '@/features/report/components/score-confirm-row';
import { useScoreConfirm } from '@/features/report/hooks/use-score-confirm';
import type { CandidateReport } from '@/features/report/types/report';

interface ScoreConfirmFormProps {
  report: CandidateReport;
}

export function ScoreConfirmForm({ report }: ScoreConfirmFormProps) {
  const { criteria, drafts, missingReasonIds, notice, isSaving, updateDraft, confirm, requestRescore } =
    useScoreConfirm(report);
  if (criteria.length === 0) {
    return (
      <ReportSection title="③ 점수 확정" source="면접관">
        <p className="text-sm text-muted-foreground">AI 채점이 끝나면 점수를 확정할 수 있습니다.</p>
      </ReportSection>
    );
  }
  return (
    <ReportSection title="③ 점수 확정" source="면접관">
      <div className="grid grid-cols-[minmax(0,11rem)_3.5rem_5.5rem_minmax(0,1fr)] gap-3 border-b pb-2 text-xs text-muted-foreground">
        <span>역량</span>
        <span>AI 점수</span>
        <span>확정 점수</span>
        <span>수정 사유 (AI와 다르면 필수)</span>
      </div>
      <div className="divide-y">
        {criteria.map((criterion) => {
          const draft = drafts[criterion.criterionId];
          if (!draft) {
            return null;
          }
          return (
            <ScoreConfirmRow
              key={criterion.criterionId}
              criterion={criterion}
              draft={draft}
              isMissingReason={missingReasonIds.includes(criterion.criterionId)}
              onChange={updateDraft}
            />
          );
        })}
      </div>
      {report.confirmation && (
        <p className="mt-3 text-xs text-muted-foreground">
          확정 {report.confirmation.version}회차 · {new Date(report.confirmation.confirmedAt).toLocaleString('ko-KR')}
          {report.confirmedTotal?.score != null && ` · 확정 총점 ${String(report.confirmedTotal.score)} / 100`}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button onClick={confirm} disabled={isSaving}>
          {isSaving ? '저장 중' : '확정'}
        </Button>
        <Button variant="outline" onClick={requestRescore}>
          다시 채점
        </Button>
        {notice && (
          <p className={cn('text-sm', notice.kind === 'error' ? 'text-destructive' : 'text-muted-foreground')}>
            {notice.text}
          </p>
        )}
      </div>
    </ReportSection>
  );
}
