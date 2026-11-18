import type { AiCommunication, ProcessTotal } from '@/features/report/types/report';

interface ProcessScoreSummaryProps {
  total: ProcessTotal | null;
  communication: AiCommunication | null;
}

function communicationLabel(communication: AiCommunication | null): string {
  const pass = communication?.pass ?? null;
  if (pass === null) {
    return '판정 보류';
  }
  return pass ? '통과' : '미통과';
}

export function ProcessScoreSummary({ total, communication }: ProcessScoreSummaryProps) {
  if (total === null) {
    return null;
  }
  return (
    <div className="mb-2 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
      <span>
        총점{' '}
        <span className="text-xl font-semibold">{total.score === null ? '–' : `${String(total.score)} / 100`}</span>
      </span>
      {total.heldCount > 0 && (
        <span className="text-muted-foreground">판정 보류 {total.heldCount}개 (총점에서 제외)</span>
      )}
      <span className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
        AI 소통: {communicationLabel(communication)}
      </span>
      {communication !== null && <span className="text-xs text-muted-foreground">{communication.reason}</span>}
    </div>
  );
}
