import { Inject, Injectable } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { SubmittedFile } from '#domain/entity/exam/exam-record.entity.js';
import type { ExamSession } from '#domain/entity/exam/exam-session.entity.js';
import type { ReflectionMode } from '#domain/entity/exam/reflection-question.entity.js';
import { asRecord, asString } from '#domain/model/common/json-value.js';
import { reflectionModeOf } from '#domain/model/exam/reflection-rules.js';
import type { WorkspaceChangeSummary } from '#domain/model/exam/workspace-change-summary.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import { EXAM_RECORD_REPOSITORY, type ExamRecordRepository } from '#domain/repository/exam/exam-record.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';

import { knownProblemMarkdown, toProblemView } from './problem-view.js';
import { ReflectionWorkspaceReader } from './reflection-workspace.js';
import { requireSessionContext, type SessionContext } from './session-access.js';
import { ExamSessionNotFoundError } from '#domain/entity/exam/exam-session-not-found.error.js';

export interface CodingTurnSummary {
  readonly message: string;
  readonly reply: string;
  readonly editedPaths: readonly string[];
}

export interface ReflectionSource {
  readonly mode: ReflectionMode;
  readonly session: ExamSession;
  readonly exam: ExamPackage;
  readonly knownProblem: string;
  readonly code: readonly SubmittedFile[];
  readonly changes: WorkspaceChangeSummary | null;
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

function materialTitles(session: ExamSession, exam: ExamPackage): string[] {
  const titles = new Map([...exam.stageOne.materials, ...exam.stageTwo.materials].map((item) => [item.id, item.title]));
  return session.materialRequests.map((record) => titles.get(record.materialId) ?? record.materialId);
}

@Injectable()
export class ReflectionSourceLoader {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    private readonly workspace: ReflectionWorkspaceReader,
    @Inject(EXAM_RECORD_REPOSITORY) private readonly records: ExamRecordRepository,
  ) {}

  async requireSession(sessionId: string): Promise<ExamSession> {
    const session = await this.sessions.findById(sessionId);
    if (session === null) {
      throw new ExamSessionNotFoundError(sessionId);
    }
    return session;
  }

  requireContext(sessionId: string): Promise<SessionContext> {
    return requireSessionContext(this.sessions, this.packages, sessionId);
  }

  async load(sessionId: string): Promise<ReflectionSource> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    const turns = await this.records.listAssistantTurns(sessionId, 'coding');
    const { code, changes } = await this.workspace.read(sessionId, exam);
    return {
      mode: reflectionModeOf(session),
      session,
      exam,
      knownProblem: knownProblemMarkdown(toProblemView(exam, session)),
      code,
      changes,
      codingTurns: turns.filter((turn) => !turn.blocked).map((turn) => toCodingTurn(turn.payload)),
      materialTitles: materialTitles(session, exam),
    };
  }
}
