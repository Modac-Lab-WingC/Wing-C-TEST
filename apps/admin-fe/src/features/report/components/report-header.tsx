import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';

import { RescoreButton } from '@/features/report/components/rescore-button';
import { STATUS_LABEL } from '@/features/report/constants/report-labels';
import type { CandidateReport } from '@/features/report/types/report';
import { PageHeader } from '@/shared/ui/page';

function aiScoringLabel(aiScoring: CandidateReport['aiScoring']): string {
  if (aiScoring === null) {
    return 'AI 채점 전';
  }
  const meta = `버전 ${String(aiScoring.version)} · ${aiScoring.model} · ${aiScoring.promptVersion}`;
  return aiScoring.status === 'failed' ? `AI 채점 실패 (${meta}) · 다시 채점이 필요합니다` : `AI 채점 ${meta}`;
}

interface ReportHeaderProps {
  report: CandidateReport;
  onPrint: () => void;
}

export function ReportHeader({ report, onPrint }: ReportHeaderProps) {
  const { job, task, aiScoring } = report;
  return (
    <div className="flex flex-col gap-2">
      <p className="hidden text-xs text-muted-foreground print:block">
        평가 리포트 · 출력 {new Date().toLocaleString('ko-KR')}
      </p>
      <PageHeader
        title={report.candidateId}
        badges={
          <>
            <Badge variant="secondary" className="tabular-nums">
              {report.displayId}
            </Badge>
            <Badge variant="outline">{STATUS_LABEL[report.status]}</Badge>
          </>
        }
        description={[[job.company, job.title].filter(Boolean).join(' · '), task.title].filter(Boolean).join(' — ')}
        meta={
          <>
            <span>
              1단계 {task.stageOneMinutes}분 + 2단계 {task.stageTwoMinutes}분
            </span>
            <span>AI 도우미 {task.assistantModel}</span>
            <span>{aiScoringLabel(aiScoring)}</span>
            <span className="font-mono">세션 {report.sessionId}</span>
          </>
        }
        actions={
          <>
            {report.status !== 'in_progress' && (
              <RescoreButton sessionId={report.sessionId} hasConfirmation={report.confirmation !== null} />
            )}
            <Button variant="outline" size="sm" onClick={onPrint}>
              리포트 인쇄
            </Button>
          </>
        }
      />
    </div>
  );
}
