import { Badge } from '@wing/ui/components/badge';
import { Table, TableBody, TableCell, TableRow } from '@wing/ui/components/table';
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

const STATUS_VARIANT: Record<ReportStatus, 'default' | 'secondary' | 'outline'> = {
  in_progress: 'outline',
  submitted: 'secondary',
  scored: 'default',
  confirmed: 'secondary',
};

const FIXED_COLUMN_COUNT = 6;

function ScoreCell({ summary, criterionId }: { summary: CandidateSummary; criterionId: string }) {
  const found = findScore(summary, criterionId);
  if (!found) {
    return <TableCell className="hidden text-center text-muted-foreground lg:table-cell">-</TableCell>;
  }
  if (found.score === null) {
    return (
      <TableCell className="hidden text-center lg:table-cell">
        <Badge variant="outline" className="text-muted-foreground">
          {HELD_SCORE_LABEL}
        </Badge>
      </TableCell>
    );
  }
  return <TableCell className="hidden text-center font-semibold tabular-nums lg:table-cell">{found.score}</TableCell>;
}

function TotalCell({ value }: { value: number | null }) {
  if (value === null) {
    return <TableCell className="text-muted-foreground">-</TableCell>;
  }
  return <TableCell className="font-semibold tabular-nums">{value} / 100</TableCell>;
}

interface CandidateListTableProps {
  columns: CriterionColumns;
  rows: CandidateSummary[];
  sort: SortState;
  onToggleSort: (key: SortKey) => void;
}

export function CandidateListTable({ columns, rows, sort, onToggleSort }: CandidateListTableProps) {
  const criterionColumns = [...columns.result, ...columns.process];
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <CandidateListHeader columns={columns} sort={sort} onToggleSort={onToggleSort} />
        <TableBody>
          {rows.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={FIXED_COLUMN_COUNT + criterionColumns.length}
                className="h-24 text-center text-muted-foreground"
              >
                조건에 맞는 지원자가 없습니다.
              </TableCell>
            </TableRow>
          )}
          {rows.map((summary) => (
            <TableRow key={summary.sessionId} className="relative has-[a:focus-visible]:bg-muted/60">
              <TableCell className="max-w-64">
                <Link
                  to="/candidates/$sessionId"
                  params={{ sessionId: summary.sessionId }}
                  className="flex items-center gap-2 font-medium underline-offset-4 outline-none after:absolute after:inset-0 hover:underline focus-visible:underline"
                >
                  <Badge variant="secondary" className="shrink-0 tabular-nums">
                    {summary.displayId}
                  </Badge>
                  <span className="truncate">{summary.candidateId}</span>
                </Link>
              </TableCell>
              <TableCell className="hidden max-w-56 md:table-cell">
                <div className="truncate" title={`${summary.jobTitle} — ${summary.taskTitle}`}>
                  {summary.jobTitle}
                  <span className="text-muted-foreground"> / {summary.taskTitle}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant={STATUS_VARIANT[summary.status]}>{STATUS_LABEL[summary.status]}</Badge>
              </TableCell>
              <TotalCell value={summary.resultTotal} />
              <TotalCell value={summary.processTotal} />
              {criterionColumns.map((column) => (
                <ScoreCell key={column.criterionId} summary={summary} criterionId={column.criterionId} />
              ))}
              <TableCell className="hidden text-muted-foreground md:table-cell">
                {SCORE_SOURCE_LABEL[summary.status]}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
