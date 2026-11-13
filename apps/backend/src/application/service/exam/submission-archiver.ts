import { Inject, Injectable } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import { SUBMISSION_GRADE_FAILED_SETUP } from '#domain/entity/exam/exam-record.entity.js';
import type { ExamStage } from '#domain/entity/exam/exam-session.entity.js';
import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';
import { asNumber, asRecord } from '#domain/model/common/json-value.js';
import { isHiddenWorkspacePath } from '#domain/model/exam/workspace-file-rules.js';
import { EXAM_RECORD_REPOSITORY, type ExamRecordRepository } from '#domain/repository/exam/exam-record.repository.js';
import type { GradeOutcome } from '#domain/repository/exam/exam-runner.repository.js';

const SOURCE_ROOT = 'src/';

function hiddenSummary(result: unknown): { passed: number; total: number } {
  const summary = asRecord(asRecord(result).summary);
  return { passed: asNumber(summary.hidden_passed), total: asNumber(summary.hidden_total) };
}

export interface SubmissionContext {
  readonly sessionId: string;
  readonly exam: ExamPackage;
  readonly stage: ExamStage;
  readonly files: readonly WorkspaceFile[];
  readonly isFinal: boolean;
}

@Injectable()
export class SubmissionArchiver {
  constructor(@Inject(EXAM_RECORD_REPOSITORY) private readonly records: ExamRecordRepository) {}

  open(context: SubmissionContext, submittedAt: Date): Promise<string> {
    const decoder = new TextDecoder();
    const code = context.files
      .filter((file) => file.path.startsWith(SOURCE_ROOT) && !isHiddenWorkspacePath(file.path))
      .map((file) => ({ path: file.path, content: decoder.decode(file.content) }));
    return this.records.openSubmission({
      sessionId: context.sessionId,
      examId: context.exam.id,
      stage: context.stage,
      isFinal: context.isFinal,
      submittedAt,
      code,
    });
  }

  async recordGrade(submissionId: string, outcome: GradeOutcome): Promise<void> {
    const checks = outcome.publicChecks;
    const hidden = hiddenSummary(outcome.result);
    await this.records.recordGrade(submissionId, {
      setup: checks.setup,
      publicPassed: checks.checks.filter((check) => check.passed).length,
      publicTotal: checks.checks.length,
      hiddenPassed: hidden.passed,
      hiddenTotal: hidden.total,
      publicChecks: checks,
      gradeResult: outcome.result,
    });
  }

  async markGradeFailed(submissionId: string): Promise<void> {
    await this.records.recordGrade(submissionId, {
      setup: SUBMISSION_GRADE_FAILED_SETUP,
      publicPassed: 0,
      publicTotal: 0,
      hiddenPassed: 0,
      hiddenTotal: 0,
      publicChecks: { setup: SUBMISSION_GRADE_FAILED_SETUP, checks: [] },
      gradeResult: {},
    });
  }
}
