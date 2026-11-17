import { Button } from '@wing/ui/components/button';
import { useState } from 'react';

import { STATUS_LABEL } from '@/features/report/constants/report-labels';
import type { CandidateReport } from '@/features/report/types/report';

function aiScoringLabel(aiScoring: CandidateReport['aiScoring']): string {
  if (aiScoring === null) {
    return 'AI 채점 전';
  }
  const meta = `버전 ${String(aiScoring.version)} · ${aiScoring.model} · ${aiScoring.promptVersion}`;
  return aiScoring.status === 'failed' ? `AI 채점 실패 (${meta}) · 다시 채점이 필요합니다` : `AI 채점 ${meta}`;
}

interface ReportHeaderProps {
  report: CandidateReport;
}

export function ReportHeader({ report }: ReportHeaderProps) {
  const [isCandidateIdShown, setIsCandidateIdShown] = useState(false);
  const { job, task, aiScoring } = report;
  return (
    <section className="rounded-xl border bg-card p-5 text-card-foreground">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-semibold">{report.displayId}</h1>
        <span className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
          {STATUS_LABEL[report.status]}
        </span>
        <Button
          variant="ghost"
          size="xs"
          onClick={() => {
            setIsCandidateIdShown((previous) => !previous);
          }}
        >
          {isCandidateIdShown ? '응시자 ID 숨기기' : '응시자 ID 보기'}
        </Button>
        {isCandidateIdShown && <span className="text-sm text-muted-foreground">{report.candidateId}</span>}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {job.company} · {job.title}
      </p>
      <p className="text-sm text-muted-foreground">
        {task.title} · 1단계 {task.stageOneMinutes}분 + 2단계 {task.stageTwoMinutes}분 · AI 도우미 {task.assistantModel}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">{aiScoringLabel(aiScoring)}</p>
    </section>
  );
}
