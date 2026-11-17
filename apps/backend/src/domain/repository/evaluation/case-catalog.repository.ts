import type { CaseCatalog } from '#domain/entity/evaluation/case-catalog.entity.js';

export const CASE_CATALOG_READER = Symbol('CaseCatalogReader');

export interface CaseCatalogReader {
  findForExam(examId: string): Promise<CaseCatalog>;
}
