import type {
  CaseCatalog,
  CatalogHiddenCase,
  CatalogPublicCase,
} from '#domain/entity/evaluation/case-catalog.entity.js';
import type {
  EvaluationHiddenCase,
  EvaluationPublicCase,
  EvaluationSubmission,
} from '#domain/entity/evaluation/evaluation-record.entity.js';

export type CaseOutcome = 'passed' | 'failed' | 'error';

export interface AnnotatedPublicCase extends EvaluationPublicCase {
  readonly acceptanceId: string | null;
  readonly acceptanceText: string | null;
  readonly checks: string | null;
  readonly outcome: CaseOutcome;
}

export interface AnnotatedHiddenCase extends EvaluationHiddenCase {
  readonly title: string | null;
  readonly scenario: string | null;
  readonly expect: string | null;
  readonly setup: readonly string[] | null;
  readonly acceptanceId: string | null;
  readonly acceptanceText: string | null;
  readonly outcome: CaseOutcome;
  readonly fellIntoTrap: boolean;
}

export interface AnnotatedSubmission extends Omit<EvaluationSubmission, 'publicCases' | 'hiddenCases'> {
  readonly publicCases: readonly AnnotatedPublicCase[];
  readonly hiddenCases: readonly AnnotatedHiddenCase[];
}

const EXECUTION_ERROR_REASON = /(^|_)(err|error|timeout|crash)$/;
const MESSAGE_TITLE_SEPARATOR = ' — ';

export function decideCaseOutcome(passed: boolean, reason: string | null): CaseOutcome {
  if (passed) {
    return 'passed';
  }
  return reason !== null && EXECUTION_ERROR_REASON.test(reason) ? 'error' : 'failed';
}

export function titleFromGradeMessage(message: string | null): string | null {
  if (!message?.includes(MESSAGE_TITLE_SEPARATOR)) {
    return null;
  }
  const title = message.slice(0, message.indexOf(MESSAGE_TITLE_SEPARATOR)).trim();
  return title === '' ? null : title;
}

function annotatePublic(item: EvaluationPublicCase, definition: CatalogPublicCase | undefined): AnnotatedPublicCase {
  return {
    ...item,
    acceptanceId: definition?.acceptanceId ?? null,
    acceptanceText: definition?.acceptanceText ?? null,
    checks: definition?.criterion ?? null,
    outcome: decideCaseOutcome(item.passed, item.reason),
  };
}

type HiddenDefinitionFields = Pick<
  AnnotatedHiddenCase,
  'scenario' | 'expect' | 'setup' | 'acceptanceId' | 'acceptanceText'
>;

function hiddenDefinitionFields(definition: CatalogHiddenCase | undefined): HiddenDefinitionFields {
  if (definition === undefined) {
    return { scenario: null, expect: null, setup: null, acceptanceId: null, acceptanceText: null };
  }
  const { scenario, expect, setup, acceptanceId, acceptanceText } = definition;
  return { scenario, expect, setup: [...setup], acceptanceId, acceptanceText };
}

function fellIntoTrap(item: EvaluationHiddenCase, intendedReason: string | null): boolean {
  return !item.passed && item.reason !== null && item.reason === intendedReason;
}

function annotateHidden(item: EvaluationHiddenCase, definition: CatalogHiddenCase | undefined): AnnotatedHiddenCase {
  const intendedReason = item.intendedReason ?? definition?.intendedReason ?? null;
  return {
    ...item,
    intendedReason,
    trapId: item.trapId ?? definition?.trapId ?? null,
    title: definition?.title ?? titleFromGradeMessage(item.message),
    ...hiddenDefinitionFields(definition),
    outcome: decideCaseOutcome(item.passed, item.reason),
    fellIntoTrap: fellIntoTrap(item, intendedReason),
  };
}

export function annotateSubmission(submission: EvaluationSubmission, catalog: CaseCatalog): AnnotatedSubmission {
  const publicById = new Map(catalog.publicCases.map((item) => [item.id, item]));
  const hiddenById = new Map(catalog.hiddenCases.map((item) => [item.id, item]));
  return {
    ...submission,
    publicCases: submission.publicCases.map((item) => annotatePublic(item, publicById.get(item.id))),
    hiddenCases: submission.hiddenCases.map((item) => annotateHidden(item, hiddenById.get(item.id))),
  };
}

function firstKnown<T>(values: ReadonlyArray<T | null>): T | null {
  return values.find((value) => value !== null) ?? null;
}

export function completeCatalogTitles(catalog: CaseCatalog, submissions: readonly EvaluationSubmission[]): CaseCatalog {
  const publicCases = submissions.flatMap((submission) => submission.publicCases);
  const hiddenCases = submissions.flatMap((submission) => submission.hiddenCases);
  return {
    ...catalog,
    publicCases: catalog.publicCases.map((item) => ({
      ...item,
      title:
        item.title ??
        firstKnown(publicCases.filter((graded) => graded.id === item.id && graded.title !== '').map((g) => g.title)),
    })),
    hiddenCases: catalog.hiddenCases.map((item) => ({
      ...item,
      title:
        item.title ??
        firstKnown(hiddenCases.filter((graded) => graded.id === item.id).map((g) => titleFromGradeMessage(g.message))),
    })),
  };
}
