import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';

export const EXAM_PACKAGE_REPOSITORY = Symbol('ExamPackageRepository');

export interface ExamPackageRepository {
  list(): Promise<ExamPackage[]>;
  findById(id: string): Promise<ExamPackage | null>;
}
