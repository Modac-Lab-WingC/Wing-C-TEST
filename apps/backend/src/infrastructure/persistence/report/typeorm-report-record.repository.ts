import { Inject, Injectable } from '@nestjs/common';

import type { ReportSessionRecord, ReportSessionRecords } from '#domain/entity/report/report-record.entity.js';
import {
  REFLECTION_QUESTION_READER,
  type ReflectionQuestionReader,
} from '#domain/repository/evaluation/reflection-question.repository.js';
import type { ReportRecordRepository } from '#domain/repository/report/report-record.repository.js';
import { ExamLogRowsLoader } from '#infrastructure/persistence/evaluation/exam-log-rows.loader.js';

import { ExamBuildLookup } from './exam-build-lookup.js';
import {
  toReflectionActivities,
  toReportActivities,
  toReportSession,
  toReportSubmission,
} from './report-activity.mapper.js';

@Injectable()
export class TypeOrmReportRecordRepository implements ReportRecordRepository {
  constructor(
    private readonly loader: ExamLogRowsLoader,
    private readonly builds: ExamBuildLookup,
    @Inject(REFLECTION_QUESTION_READER) private readonly reflections: ReflectionQuestionReader,
  ) {}

  async listSessions(): Promise<ReportSessionRecord[]> {
    const rows = await this.loader.listSessions({ examId: null });
    return rows.map(toReportSession);
  }

  async findSessionRecords(sessionId: string): Promise<ReportSessionRecords | null> {
    const rows = await this.loader.load(sessionId);
    if (rows === null) {
      return null;
    }
    const build = (await this.builds.loadIndex()).find(rows.session.examId);
    const reflections = await this.reflections.listForSessions([sessionId]);
    return {
      session: toReportSession(rows.session),
      submissions: rows.submissions.map(toReportSubmission),
      activities: [
        ...toReportActivities(rows, build?.materialTitles ?? new Map()),
        ...toReflectionActivities(reflections),
      ],
      followUps: [...reflections]
        .sort((left, right) => left.position - right.position)
        .map(({ position, kind, question, answer }) => ({ position, kind, question, answer })),
    };
  }
}
