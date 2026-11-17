export type CaseCatalogSource = 'task_api' | 'eval_kit' | 'none';

export interface CatalogPublicCase {
  readonly id: string;
  readonly acceptanceId: string | null;
  readonly acceptanceText: string | null;
  readonly title: string | null;
  readonly criterion: string | null;
}

export interface CatalogHiddenCase {
  readonly id: string;
  readonly title: string | null;
  readonly scenario: string | null;
  readonly expect: string | null;
  readonly setup: readonly string[];
  readonly acceptanceId: string | null;
  readonly acceptanceText: string | null;
  readonly trapId: string | null;
  readonly intendedReason: string | null;
}

export interface CatalogAcceptedDesign {
  readonly id: string;
  readonly trapId: string | null;
  readonly trapIds: readonly string[];
  readonly text: string;
  readonly condition: string | null;
}

export interface CaseCatalog {
  readonly source: CaseCatalogSource;
  readonly publicCases: readonly CatalogPublicCase[];
  readonly hiddenCases: readonly CatalogHiddenCase[];
  readonly acceptedDesigns: readonly CatalogAcceptedDesign[];
}

export const EMPTY_CASE_CATALOG: CaseCatalog = {
  source: 'none',
  publicCases: [],
  hiddenCases: [],
  acceptedDesigns: [],
};
