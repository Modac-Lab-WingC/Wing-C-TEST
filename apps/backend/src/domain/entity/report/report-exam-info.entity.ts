export interface ReportJob {
  readonly postingId: string;
  readonly company: string;
  readonly title: string;
}

export interface ReportTask {
  readonly examId: string;
  readonly title: string;
  readonly stageOneMinutes: number;
  readonly stageTwoMinutes: number;
  readonly assistantModel: string;
}

export interface ReportExamInfo {
  readonly job: ReportJob;
  readonly task: ReportTask;
}

export function createUnknownExamInfo(examId: string): ReportExamInfo {
  return {
    job: { postingId: '', company: '', title: '알 수 없는 직무' },
    task: { examId, title: examId, stageOneMinutes: 0, stageTwoMinutes: 0, assistantModel: '' },
  };
}
