export const REPORT_POSTING_READER = Symbol('ReportPostingReader');

export interface ReportPostingCompetency {
  readonly label: string;
  readonly primary: boolean;
}

export interface ReportPosting {
  readonly postingId: string;
  readonly company: string;
  readonly positionName: string;
  readonly competencies: readonly ReportPostingCompetency[];
}

export interface ReportPostingReader {
  postingOf(examId: string): Promise<ReportPosting | null>;
}
