import type { ExamAvailability } from '#domain/entity/exam/exam-catalog.entity.js';
import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';

export function assertExamReady(availability: ExamAvailability): void {
  if (availability !== 'ready') {
    throw new ExamRuleViolationError('아직 응시 환경이 준비되지 않은 과제입니다.');
  }
}
