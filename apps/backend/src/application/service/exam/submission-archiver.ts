import { Inject, Injectable, Logger } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamStage } from '#domain/entity/exam/exam-session.entity.js';
import { asNumber, asRecord } from '#domain/model/common/json-value.js';
import { isHiddenWorkspacePath } from '#domain/model/exam/workspace-file-rules.js';
import { EXAM_RECORD_REPOSITORY, type ExamRecordRepository } from '#domain/repository/exam/exam-record.repository.js';
import type { GradeOutcome } from '#domain/repository/exam/exam-runner.repository.js';
import { WORKSPACE_FILES, type WorkspaceFiles } from '#domain/repository/exam/workspace-files.repository.js';

const SOURCE_ROOT = 'src/';

function hiddenSummary(result: unknown): { passed: number; total: number } {
  const summary = asRecord(asRecord(result).summary);
  return { passed: asNumber(summary.hidden_passed), total: asNumber(summary.hidden_total) };
}

export interface SubmissionContext {
  readonly sessionId: string;
  readonly exam: ExamPackage;
  readonly stage: ExamStage;
  readonly workspaceDir: string;
  readonly isFinal: boolean;
}

@Injectable()
export class SubmissionArchiver {
  private readonly logger = new Logger(SubmissionArchiver.name);

  constructor(
    @Inject(WORKSPACE_FILES) private readonly files: WorkspaceFiles,
    @Inject(EXAM_RECORD_REPOSITORY) private readonly records: ExamRecordRepository,
  ) {}

  async markFinished(sessionId: string, finishedAt: Date): Promise<void> {
    try {
      await this.records.markSessionFinished(sessionId, finishedAt);
    } catch (error) {
      this.logger.error(`최종 제출 DB 기록 실패: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async archive(context: SubmissionContext, outcome: GradeOutcome): Promise<void> {
    const paths = (await this.files.list(context.workspaceDir)).filter(
      (path) => path.startsWith(SOURCE_ROOT) && !isHiddenWorkspacePath(path),
    );
    const code = await Promise.all(
      paths.map(async (path) => ({ path, content: (await this.files.read(context.workspaceDir, path)) ?? '' })),
    );
    const checks = outcome.publicChecks;
    const hidden = hiddenSummary(outcome.result);
    try {
      await this.records.saveSubmission({
        sessionId: context.sessionId,
        examId: context.exam.id,
        stage: context.stage,
        isFinal: context.isFinal,
        submittedAt: new Date(),
        setup: checks.setup,
        publicPassed: checks.checks.filter((check) => check.passed).length,
        publicTotal: checks.checks.length,
        hiddenPassed: hidden.passed,
        hiddenTotal: hidden.total,
        code,
        publicChecks: checks,
        gradeResult: outcome.result,
      });
    } catch (error) {
      this.logger.error(`제출 DB 기록 실패: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
