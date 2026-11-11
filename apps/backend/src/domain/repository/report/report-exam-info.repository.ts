import type { ReportExamInfo } from '#domain/entity/report/report-exam-info.entity.js';

export const REPORT_EXAM_INFO_REPOSITORY = Symbol('ReportExamInfoRepository');

export interface ReportExamInfoRepository {
  findByExamId(examId: string): Promise<ReportExamInfo | null>;
}
