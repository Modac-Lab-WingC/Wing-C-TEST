import { CRITERION_SHORT_LABEL, REPORT_STATUSES } from '@/features/report/constants/report-labels';
import type {
  CriterionColumn,
  CriterionColumns,
  CriterionSortKey,
  ListFilters,
  SortKey,
  SortState,
} from '@/features/report/types/candidate-list';
import type { CandidateSummary, SummaryScore } from '@/features/report/types/report';

const CRITERION_SORT_PREFIX = 'criterion:';

export const DEFAULT_FILTERS: ListFilters = {
  query: '',
  status: 'all',
  minimumCriterionId: null,
  minimumScore: null,
  onlyHeld: false,
};

export function criterionSortKey(criterionId: string): CriterionSortKey {
  return `${CRITERION_SORT_PREFIX}${criterionId}`;
}

export function findScore(summary: CandidateSummary, criterionId: string): SummaryScore | undefined {
  return [...summary.resultScores, ...summary.processScores].find((score) => score.criterionId === criterionId);
}

function hasHeldScore(summary: CandidateSummary): boolean {
  return [...summary.resultScores, ...summary.processScores].some((score) => score.score === null);
}

function matchesQuery(summary: CandidateSummary, query: string): boolean {
  if (query === '') {
    return true;
  }
  return [summary.displayId, summary.candidateId, summary.sessionId, summary.jobTitle, summary.taskTitle].some((text) =>
    text.toLowerCase().includes(query),
  );
}

function meetsCriterionMinimum(summary: CandidateSummary, filters: ListFilters): boolean {
  const { minimumCriterionId, minimumScore } = filters;
  if (minimumCriterionId === null || minimumScore === null) {
    return true;
  }
  const score = findScore(summary, minimumCriterionId)?.score ?? null;
  return score !== null && score >= minimumScore;
}

export function filterSummaries(summaries: CandidateSummary[], filters: ListFilters): CandidateSummary[] {
  const query = filters.query.trim().toLowerCase();
  return summaries.filter(
    (summary) =>
      matchesQuery(summary, query) &&
      (filters.status === 'all' || summary.status === filters.status) &&
      meetsCriterionMinimum(summary, filters) &&
      (!filters.onlyHeld || hasHeldScore(summary)),
  );
}

function sortValue(summary: CandidateSummary, key: SortKey): string | number | null {
  if (key === 'displayId') {
    return summary.displayId;
  }
  if (key === 'status') {
    return REPORT_STATUSES.indexOf(summary.status);
  }
  if (key === 'resultTotal' || key === 'processTotal') {
    return summary[key];
  }
  return findScore(summary, key.slice(CRITERION_SORT_PREFIX.length))?.score ?? null;
}

function compareValues(left: string | number, right: string | number): number {
  if (typeof left === 'string' && typeof right === 'string') {
    return left.localeCompare(right, 'ko', { numeric: true });
  }
  return Number(left) - Number(right);
}

export function sortSummaries(summaries: CandidateSummary[], sort: SortState): CandidateSummary[] {
  if (sort === null) {
    return summaries;
  }
  const sign = sort.direction === 'asc' ? 1 : -1;
  return summaries.toSorted((leftSummary, rightSummary) => {
    const left = sortValue(leftSummary, sort.key);
    const right = sortValue(rightSummary, sort.key);
    if (left === null || right === null) {
      return Number(left === null) - Number(right === null);
    }
    return compareValues(left, right) * sign;
  });
}

export function nextSortState(current: SortState, key: SortKey): SortState {
  if (current?.key !== key) {
    return { key, direction: 'asc' };
  }
  if (current.direction === 'asc') {
    return { key, direction: 'desc' };
  }
  return null;
}

function uniqueColumns(scoreLists: SummaryScore[][]): CriterionColumn[] {
  const columns = new Map<string, CriterionColumn>();
  for (const score of scoreLists.flat()) {
    if (!columns.has(score.criterionId)) {
      columns.set(score.criterionId, {
        criterionId: score.criterionId,
        label: score.label,
        shortLabel: CRITERION_SHORT_LABEL[score.criterionId] ?? score.label,
      });
    }
  }
  return [...columns.values()];
}

export function collectCriterionColumns(summaries: CandidateSummary[]): CriterionColumns {
  return {
    result: uniqueColumns(summaries.map((summary) => summary.resultScores)),
    process: uniqueColumns(summaries.map((summary) => summary.processScores)),
  };
}
