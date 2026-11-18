import { RescoreButton } from '@/features/report/components/rescore-button';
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
  const { job, task, aiScoring } = report;
  return (
    <section className="rounded-xl border bg-card p-5 text-card-foreground">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-semibold break-all">{report.candidateId}</h1>
        <span className="rounded-md bg-secondary px-2 py-0.5 text-sm font-medium text-secondary-foreground">
          {report.displayId}
        </span>
        <span className="rounded-md border px-2 py-0.5 text-sm">{STATUS_LABEL[report.status]}</span>
      </div>
      <dl className="mt-3 grid grid-cols-[5rem_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
        <dt className="text-muted-foreground">세션 ID</dt>
        <dd className="font-mono text-xs break-all">{report.sessionId}</dd>
      </dl>
      <p className="mt-2 text-sm text-muted-foreground">
        {job.company} · {job.title}
      </p>
      <p className="text-sm text-muted-foreground">
        {task.title} · 1단계 {task.stageOneMinutes}분 + 2단계 {task.stageTwoMinutes}분 · AI 도우미 {task.assistantModel}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <p className="text-xs text-muted-foreground">{aiScoringLabel(aiScoring)}</p>
        {report.status !== 'in_progress' && (
          <RescoreButton sessionId={report.sessionId} hasConfirmation={report.confirmation !== null} />
        )}
      </div>
    </section>
  );
}
