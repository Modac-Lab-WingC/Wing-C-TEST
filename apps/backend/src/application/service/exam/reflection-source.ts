import { Inject, Injectable } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { SubmittedFile } from '#domain/entity/exam/exam-record.entity.js';
import type { ExamSession } from '#domain/entity/exam/exam-session.entity.js';
import { asRecord, asString } from '#domain/model/common/json-value.js';
import { isHiddenWorkspacePath } from '#domain/model/exam/workspace-file-rules.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import { EXAM_RECORD_REPOSITORY, type ExamRecordRepository } from '#domain/repository/exam/exam-record.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';
import { WORKSPACE_FILES, type WorkspaceFiles } from '#domain/repository/exam/workspace-files.repository.js';

import { knownProblemMarkdown, toProblemView } from './problem-view.js';
import { requireSessionContext } from './session-access.js';
import { ExamSessionNotFoundError } from '#domain/entity/exam/exam-session-not-found.error.js';

const SOURCE_ROOT = 'src/';
const TEST_FILE_PATTERN = /\.(test|spec)\.[cm]?[jt]sx?$/;

export interface CodingTurnSummary {
  readonly message: string;
  readonly reply: string;
  readonly editedPaths: readonly string[];
}

export interface ReflectionSource {
  readonly session: ExamSession;
  readonly exam: ExamPackage;
  readonly knownProblem: string;
  readonly code: readonly SubmittedFile[];
  readonly codingTurns: readonly CodingTurnSummary[];
  readonly materialTitles: readonly string[];
}

function toCodingTurn(payload: Record<string, unknown>): CodingTurnSummary {
  const request = asRecord(payload.request);
  const response = asRecord(payload.response);
  const edits = Array.isArray(response.edits) ? response.edits.map(asRecord) : [];
  return {
    message: asString(request.message),
    reply: asString(response.reply),
    editedPaths: edits.map((edit) => asString(edit.path)).filter((path) => path !== ''),
  };
}

function byReadingOrder(left: SubmittedFile, right: SubmittedFile): number {
  const testOrder = Number(TEST_FILE_PATTERN.test(left.path)) - Number(TEST_FILE_PATTERN.test(right.path));
  return testOrder === 0 ? left.path.localeCompare(right.path) : testOrder;
}

function materialTitles(session: ExamSession, exam: ExamPackage): string[] {
  const titles = new Map([...exam.stageOne.materials, ...exam.stageTwo.materials].map((item) => [item.id, item.title]));
  return session.materialRequests.map((record) => titles.get(record.materialId) ?? record.materialId);
}

@Injectable()
export class ReflectionSourceLoader {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    @Inject(WORKSPACE_FILES) private readonly files: WorkspaceFiles,
    @Inject(EXAM_RECORD_REPOSITORY) private readonly records: ExamRecordRepository,
  ) {}

  async requireSession(sessionId: string): Promise<ExamSession> {
    const session = await this.sessions.findById(sessionId);
    if (session === null) {
      throw new ExamSessionNotFoundError(sessionId);
    }
    return session;
  }

  async load(sessionId: string): Promise<ReflectionSource> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    const turns = await this.records.listAssistantTurns(sessionId, 'coding');
    return {
      session,
      exam,
      knownProblem: knownProblemMarkdown(toProblemView(exam, session)),
      code: await this.finalCode(sessionId, exam),
      codingTurns: turns.filter((turn) => !turn.blocked).map((turn) => toCodingTurn(turn.payload)),
      materialTitles: materialTitles(session, exam),
    };
  }

  private async finalCode(sessionId: string, exam: ExamPackage): Promise<SubmittedFile[]> {
    const decoder = new TextDecoder();
    const locked = new Set(exam.lockedFiles);
    const snapshot = await this.files.snapshot(sessionId);
    return snapshot
      .filter(
        (file) => file.path.startsWith(SOURCE_ROOT) && !isHiddenWorkspacePath(file.path) && !locked.has(file.path),
      )
      .map((file) => ({ path: file.path, content: decoder.decode(file.content) }))
      .sort(byReadingOrder);
  }
}
