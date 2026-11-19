import { Inject, Injectable } from '@nestjs/common';

import { problemDocumentOf } from '#application/service/exam/problem-view.js';
import { requireSessionContext } from '#application/service/exam/session-access.js';
import type { AssistantTrap, StageTwoScript } from '#domain/entity/exam/exam-package.entity.js';
import { distinctTraps } from '#domain/model/exam/distinct-traps.js';
import type { ProblemDocument } from '#domain/model/exam/problem-document.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';
import {
  REPORT_POSTING_READER,
  type ReportPosting,
  type ReportPostingReader,
} from '#domain/repository/report/report-posting.repository.js';

export interface ReportProblemView {
  readonly examId: string;
  readonly title: string;
  readonly posting: ReportPosting | null;
  readonly document: ProblemDocument;
  readonly stageOneMinutes: number;
  readonly stageTwo: StageTwoScript;
  readonly traps: readonly AssistantTrap[];
}

@Injectable()
export class ReportProblemService {
  constructor(
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(REPORT_POSTING_READER) private readonly postings: ReportPostingReader,
  ) {}

  async getProblem(sessionId: string): Promise<ReportProblemView> {
    const { exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    return {
      examId: exam.id,
      title: exam.title,
      posting: await this.postings.postingOf(exam.id),
      document: problemDocumentOf(exam),
      stageOneMinutes: exam.stageOne.timeLimitMin,
      stageTwo: exam.stageTwo,
      traps: distinctTraps(exam.evaluationTraps),
    };
  }
}
