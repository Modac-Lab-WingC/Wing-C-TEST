import { Inject, Injectable, Logger } from '@nestjs/common';

import type { ExamStage, SubmissionRecord } from '#domain/entity/exam/exam-session.entity.js';
import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import {
  appendSubmissionRecord,
  applyFinalSubmission,
  applyStageSubmission,
  assertCanSubmit,
  withLastCheck,
} from '#domain/model/exam/session-rules.js';
import { parseTerminalCommand, TERMINAL_HELP, type TerminalResult } from '#domain/model/exam/terminal-commands.js';
import type { PublicCheckReport, TestRunReport } from '#domain/model/exam/test-report.js';
import type { GradeOutcome } from '#domain/repository/exam/exam-runner.repository.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import { EXAM_RUNNER, type ExamRunner } from '#domain/repository/exam/exam-runner.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';

import { nowIso, requireSessionContext } from './session-access.js';
import { SubmissionArchiver } from './submission-archiver.js';

export interface FinalSubmissionReceipt {
  readonly finishedAt: string;
}

export interface SubmitRequest {
  readonly stage: ExamStage | null;
  readonly final: boolean;
}

function runLabel(kind: string): string {
  return `${kind}-${nowIso().replace(/[:.]/g, '-')}`;
}

function submissionRecord(stage: ExamStage, outcome: GradeOutcome): SubmissionRecord {
  return { stage, submittedAt: nowIso(), setup: outcome.publicChecks.setup, resultPath: outcome.resultPath };
}

@Injectable()
export class ExamRunService {
  private readonly logger = new Logger(ExamRunService.name);

  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    @Inject(EXAM_RUNNER) private readonly runner: ExamRunner,
    private readonly archiver: SubmissionArchiver,
  ) {}

  async runTests(sessionId: string): Promise<TestRunReport> {
    const { exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    const outDir = await this.sessions.outputDir(sessionId, runLabel('test'));
    return this.runner.runTests(exam, this.sessions.workspaceDir(sessionId), outDir);
  }

  async runCommand(sessionId: string, input: string): Promise<TerminalResult> {
    const { exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    const command = input.trim();
    if (command === 'help') {
      return { command, exitCode: 0, output: TERMINAL_HELP, durationMs: 0 };
    }
    const parsed = parseTerminalCommand(command);
    if (parsed === null) {
      return {
        command,
        exitCode: 127,
        output: `허용되지 않은 명령입니다: ${command}\n\n${TERMINAL_HELP}`,
        durationMs: 0,
      };
    }
    const outcome = await this.runner.exec(exam, this.sessions.workspaceDir(sessionId), parsed.argv);
    const output = parsed.notice === null ? outcome.output : `${parsed.notice}\n\n${outcome.output}`;
    return { command, exitCode: outcome.exitCode, output, durationMs: outcome.durationMs };
  }

  async checkPublic(sessionId: string): Promise<PublicCheckReport> {
    const { exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    const outDir = await this.sessions.outputDir(sessionId, runLabel('public-check'));
    const outcome = await this.runner.grade(exam, this.sessions.workspaceDir(sessionId), outDir);
    const latest = await this.sessions.findById(sessionId);
    if (latest !== null) {
      await this.sessions.save(
        withLastCheck(latest, { kind: 'test', finishedAt: nowIso(), report: outcome.publicChecks }),
      );
    }
    return outcome.publicChecks;
  }

  async submit(sessionId: string, request: SubmitRequest): Promise<PublicCheckReport | FinalSubmissionReceipt> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    const stage = request.stage ?? session.stage;
    assertCanSubmit(session, stage, request.final);
    if (request.final) {
      const finishedAt = nowIso();
      await this.sessions.save(applyFinalSubmission(session, finishedAt));
      await this.archiver.markFinished(sessionId, new Date(finishedAt));
      void this.gradeFinalInBackground(sessionId, exam);
      return { finishedAt };
    }
    return this.gradeStage(sessionId, exam, stage);
  }

  private async gradeAndArchive(
    sessionId: string,
    exam: ExamPackage,
    stage: ExamStage,
    isFinal: boolean,
  ): Promise<GradeOutcome> {
    const workspaceDir = this.sessions.workspaceDir(sessionId);
    const outDir = await this.sessions.outputDir(sessionId, runLabel(`grade-${stage}${isFinal ? '-final' : ''}`));
    const outcome = await this.runner.grade(exam, workspaceDir, outDir);
    await this.archiver.archive({ sessionId, exam, stage, workspaceDir, isFinal }, outcome);
    return outcome;
  }

  private async gradeStage(sessionId: string, exam: ExamPackage, stage: ExamStage): Promise<PublicCheckReport> {
    const outcome = await this.gradeAndArchive(sessionId, exam, stage, false);
    const latest = await this.sessions.findById(sessionId);
    if (latest !== null) {
      await this.sessions.save(
        applyStageSubmission(latest, { record: submissionRecord(stage, outcome), report: outcome.publicChecks }),
      );
    }
    return outcome.publicChecks;
  }

  private async gradeFinalInBackground(sessionId: string, exam: ExamPackage): Promise<void> {
    try {
      const outcome = await this.gradeAndArchive(sessionId, exam, 'stage2', true);
      const latest = await this.sessions.findById(sessionId);
      if (latest !== null) {
        await this.sessions.save(appendSubmissionRecord(latest, submissionRecord('stage2', outcome)));
      }
    } catch (error) {
      this.logger.error(`최종 제출 채점 실패: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
