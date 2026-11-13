import type { ExamAvailability, ExamCatalogEntry } from '#domain/entity/exam/exam-catalog.entity.js';
import type { ExamPackage, ExamReadme } from '#domain/entity/exam/exam-package.entity.js';

export const EXAM_PACKAGE_REPOSITORY = Symbol('ExamPackageRepository');

export interface ExamPackageRepository {
  list(): Promise<ExamCatalogEntry[]>;
  availabilityOf(id: string): Promise<ExamAvailability | null>;
  readmeOf(id: string): Promise<ExamReadme | null>;
  findById(id: string): Promise<ExamPackage | null>;
}
