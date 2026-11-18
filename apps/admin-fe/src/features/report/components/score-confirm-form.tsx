import { Button } from '@wing/ui/components/button';
import { cn } from '@wing/ui/lib/utils';
import { useState } from 'react';

import { ReportSection } from '@/features/report/components/report-section';
import { ScoreConfirmDialog } from '@/features/report/components/score-confirm-dialog';
import { CONFIRM_GRID_CLASS_NAME, ScoreConfirmRow } from '@/features/report/components/score-confirm-row';
import { type ConfirmNotice, useScoreConfirm } from '@/features/report/hooks/use-score-confirm';
import type { CandidateReport } from '@/features/report/types/report';
import { type WeightedTotal, weightedTotal } from '@/features/report/utils/process-total';

interface ScoreConfirmFormProps {
  report: CandidateReport;
}

function totalLabel(total: WeightedTotal | null): string {
  if (total?.score == null) {
    return '–';
  }
  return `${String(total.score)} / 100`;
}

function TotalCard({ title, total, emphasis }: { title: string; total: WeightedTotal | null; emphasis?: boolean }) {
  return (
    <div className={cn('flex flex-1 flex-col gap-1 rounded-lg border p-4', emphasis && 'border-primary bg-primary/5')}>
      <span className="text-xs text-muted-foreground">{title}</span>
      <span className="text-3xl font-semibold tabular-nums">{totalLabel(total)}</span>
      {total !== null && total.heldCount > 0 && (
        <span className="text-xs text-muted-foreground">판정 보류 {total.heldCount}개는 총점에서 제외</span>
      )}
    </div>
  );
}

function HeaderRow() {
  return (
    <div className={cn(CONFIRM_GRID_CLASS_NAME, 'border-b px-2 pb-2 text-xs text-muted-foreground')}>
      <span>역량</span>
      <span>가중치</span>
      <span>AI 점수</span>
      <span>확정 점수</span>
      <span>환산</span>
    </div>
  );
}

function NoticeText({ notice }: { notice: ConfirmNotice | null }) {
  if (notice === null) {
    return null;
  }
  return (
    <p className={cn('text-sm', notice.kind === 'error' ? 'text-destructive' : 'text-muted-foreground')}>
      {notice.text}
    </p>
  );
}

function LastConfirmation({ report }: { report: CandidateReport }) {
  if (report.confirmation === null) {
    return null;
  }
  return (
    <p className="mt-3 text-xs text-muted-foreground">
      마지막 확정: {report.confirmation.version}회차 ·{' '}
      {new Date(report.confirmation.confirmedAt).toLocaleString('ko-KR')} · 확정 총점{' '}
      {totalLabel(report.confirmedTotal)}
    </p>
  );
}

export function ScoreConfirmForm({ report }: ScoreConfirmFormProps) {
  const form = useScoreConfirm(report);
  const [dialogOpen, setDialogOpen] = useState(false);
  if (form.criteria.length === 0) {
    return (
      <ReportSection title="점수 확정" source="면접관">
        <p className="text-sm text-muted-foreground">AI 채점이 끝나면 점수를 확정할 수 있습니다.</p>
      </ReportSection>
    );
  }
  const draftTotal = weightedTotal(
    report.processScores.map((criterion) => ({
      weight: criterion.weight ?? 0,
      score: form.drafts[criterion.criterionId]?.score ?? null,
    })),
  );
  const changedCount = report.processScores.filter(
    (criterion) => form.drafts[criterion.criterionId]?.score !== criterion.aiScore,
  ).length;
  return (
    <ReportSection title="점수 확정" source="면접관">
      <div className="mb-4 flex flex-wrap gap-3">
        <TotalCard title="AI 총점" total={report.processTotal} />
        <TotalCard title="확정 총점 (지금 고른 점수 기준)" total={draftTotal} emphasis />
      </div>
      <p className="mb-2 text-xs text-muted-foreground">
        환산 점수 = (점수 − 1) ÷ 4 × 가중치. 총점 = 환산 점수 합 ÷ 판정 보류를 뺀 가중치 합 × 100.
      </p>
      <HeaderRow />
      <div className="divide-y">
        {form.criteria.map((criterion) => {
          const draft = form.drafts[criterion.criterionId];
          return draft ? (
            <ScoreConfirmRow
              key={criterion.criterionId}
              criterion={criterion}
              draft={draft}
              isMissingReason={form.missingReasonIds.includes(criterion.criterionId)}
              onChange={form.updateDraft}
            />
          ) : null;
        })}
      </div>
      <LastConfirmation report={report} />
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button size="lg" disabled={form.isSaving} onClick={() => form.checkReady() && setDialogOpen(true)}>
          점수 확정
        </Button>
        <Button variant="outline" onClick={form.requestRescore}>
          다시 채점
        </Button>
        <NoticeText notice={form.notice} />
      </div>
      <ScoreConfirmDialog
        open={dialogOpen}
        saving={form.isSaving}
        changedCount={changedCount}
        totalLabel={totalLabel(draftTotal)}
        nextVersion={(report.confirmation?.version ?? 0) + 1}
        onOpenChange={setDialogOpen}
        onConfirm={() => {
          void form.confirm().then(() => {
            setDialogOpen(false);
          });
        }}
      />
    </ReportSection>
  );
}
