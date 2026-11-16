import type { ExamAvailability } from '#domain/entity/exam/exam-catalog.entity.js';
import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';

export function assertExamReady(availability: ExamAvailability): void {
  if (availability === 'warming') {
    throw new ExamRuleViolationError('응시 환경을 준비하는 중입니다. 잠시 후 다시 시도해 주세요.');
  }
  if (availability !== 'ready') {
    throw new ExamRuleViolationError('아직 응시 환경이 준비되지 않은 과제입니다.');
  }
}
