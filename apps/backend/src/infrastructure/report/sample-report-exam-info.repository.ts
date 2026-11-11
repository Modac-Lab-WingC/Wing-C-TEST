import { Injectable } from '@nestjs/common';

import type { ReportExamInfo } from '#domain/entity/report/report-exam-info.entity.js';
import type { ReportExamInfoRepository } from '#domain/repository/report/report-exam-info.repository.js';

const SAMPLE_EXAM_INFO: ReportExamInfo = {
  job: { postingId: 'smilegate_2026#004', company: '스마일게이트', title: '게임 플랫폼 백엔드 개발자' },
  task: {
    examId: 'ct-sample-r1',
    title: '길드전 점수 집계 서비스 커넥션 획득 타임아웃 진단',
    stageOneMinutes: 60,
    stageTwoMinutes: 20,
    assistantModel: 'gemini-3.8-flash',
  },
};

@Injectable()
export class SampleReportExamInfoRepository implements ReportExamInfoRepository {
  findByExamId(examId: string): Promise<ReportExamInfo | null> {
    return Promise.resolve(examId === SAMPLE_EXAM_INFO.task.examId ? SAMPLE_EXAM_INFO : null);
  }
}
