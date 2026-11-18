import { Inject, Injectable } from '@nestjs/common';

import { problemDocumentOf } from '#application/service/exam/problem-view.js';
import { ScoringExamContextLoader } from '#application/service/scoring/scoring-exam-context.js';
import { ScoringSourceReader } from '#application/service/scoring/scoring-source-reader.js';
import { ReportSessionNotFoundError } from '#domain/entity/report/report-session-not-found.error.js';
import { distinctTraps } from '#domain/model/exam/distinct-traps.js';
import { buildReportTimeline } from '#domain/model/report/report-timeline.js';
import type { ScoringInput } from '#domain/model/scoring/scoring-input.js';
import {
  REPORT_RECORD_REPOSITORY,
  type ReportRecordRepository,
} from '#domain/repository/report/report-record.repository.js';

@Injectable()
export class ScoringInputCollector {
  constructor(
    private readonly contexts: ScoringExamContextLoader,
    @Inject(REPORT_RECORD_REPOSITORY) private readonly records: ReportRecordRepository,
    private readonly sources: ScoringSourceReader,
  ) {}

  async collect(sessionId: string): Promise<ScoringInput> {
    const { exam, level, stageTwoSkipped } = await this.contexts.load(sessionId);
    const records = await this.records.findSessionRecords(sessionId);
    if (records === null) {
      throw new ReportSessionNotFoundError(sessionId);
    }
    return {
      sessionId,
      examId: exam.id,
      level,
      timeline: buildReportTimeline(records).events,
      requirements: problemDocumentOf(exam),
      stageTwo: {
        skipped: stageTwoSkipped,
        scenario: exam.stageTwo.scenario,
        deliverables: exam.stageTwo.deliverables,
        maxMaterialRequests: exam.stageTwo.maxMaterialRequests,
        materials: exam.stageTwo.materials.map(({ id, title }) => ({ id, title })),
      },
      traps: distinctTraps(exam.evaluationTraps),
      assistantMode: exam.assistantMode,
      changedFiles: await this.sources.changedFiles(sessionId, exam),
    };
  }
}
