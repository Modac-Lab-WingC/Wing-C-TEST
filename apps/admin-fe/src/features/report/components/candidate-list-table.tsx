import { Link } from '@tanstack/react-router';

import { CandidateListHeader } from '@/features/report/components/candidate-list-header';
import { HELD_SCORE_LABEL, STATUS_LABEL } from '@/features/report/constants/report-labels';
import type { CriterionColumns, SortKey, SortState } from '@/features/report/types/candidate-list';
import type { CandidateSummary, ReportStatus } from '@/features/report/types/report';
import { findScore } from '@/features/report/utils/candidate-list-view';

const SCORE_SOURCE_LABEL: Record<ReportStatus, string> = {
  in_progress: '채점 전',
  submitted: '채점 전',
  scored: 'AI 초안',
  confirmed: '확정',
};

const FIXED_COLUMN_COUNT = 6;

function ScoreCell({ summary, criterionId }: { summary: CandidateSummary; criterionId: string }) {
  const found = findScore(summary, criterionId);
  if (!found) {
    return <td className="px-2 py-3 text-center text-muted-foreground">-</td>;
  }
  if (found.score === null) {
    return (
      <td className="px-2 py-3 text-center">
        <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">{HELD_SCORE_LABEL}</span>
      </td>
    );
  }
  return <td className="px-2 py-3 text-center font-semibold tabular-nums">{found.score}</td>;
}

interface CandidateListTableProps {
  columns: CriterionColumns;
  rows: CandidateSummary[];
  sort: SortState;
  onToggleSort: (key: SortKey) => void;
}

function TotalCell({ value }: { value: number | null }) {
  if (value === null) {
    return <td className="px-4 py-3 text-muted-foreground">-</td>;
  }
  return <td className="px-4 py-3 font-semibold whitespace-nowrap tabular-nums">{value} / 100</td>;
}

export function CandidateListTable({ columns, rows, sort, onToggleSort }: CandidateListTableProps) {
  const criterionColumns = [...columns.result, ...columns.process];
  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <table className="w-full text-sm">
        <CandidateListHeader columns={columns} sort={sort} onToggleSort={onToggleSort} />
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td
                colSpan={FIXED_COLUMN_COUNT + criterionColumns.length}
                className="px-4 py-8 text-center text-muted-foreground"
              >
                조건에 맞는 지원자가 없습니다.
              </td>
            </tr>
          )}
          {rows.map((summary) => (
            <tr key={summary.sessionId} className="border-b last:border-b-0 hover:bg-muted/50">
              <td className="px-4 py-3">
                <Link
                  to="/candidates/$sessionId"
                  params={{ sessionId: summary.sessionId }}
                  className="flex flex-col gap-1 underline-offset-4 hover:underline"
                >
                  <span className="text-sm font-semibold break-all text-foreground">{summary.candidateId}</span>
                  <span className="w-fit rounded bg-secondary px-1.5 py-0.5 text-xs font-medium text-secondary-foreground">
                    {summary.displayId}
                  </span>
                </Link>
              </td>
              <td className="px-4 py-3">
                <div>{summary.jobTitle}</div>
                <div className="text-xs text-muted-foreground">{summary.taskTitle}</div>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">{STATUS_LABEL[summary.status]}</td>
              <TotalCell value={summary.resultTotal} />
              <TotalCell value={summary.processTotal} />
              {criterionColumns.map((column) => (
                <ScoreCell key={column.criterionId} summary={summary} criterionId={column.criterionId} />
              ))}
              <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                {SCORE_SOURCE_LABEL[summary.status]}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
