import type {
  ReportActivityKind,
  ReportEventTag,
  ReportSessionRecords,
  ReportStage,
  ReportSubmissionRecord,
} from '#domain/entity/report/report-record.entity.js';

const MILLISECONDS_PER_SECOND = 1000;
const EVENT_NUMBER_WIDTH = 2;

export type ReportTimelineKind = ReportActivityKind | 'session_start' | 'submit';

export interface ReportTimelineEvent {
  readonly eventId: string;
  readonly t: number;
  readonly stage: ReportStage;
  readonly kind: ReportTimelineKind;
  readonly title: string;
  readonly detail: string | null;
  readonly tag: ReportEventTag | null;
}

export interface ReportSubmissionEntry extends ReportSubmissionRecord {
  readonly eventId: string;
  readonly t: number;
}

export interface ReportTimeline {
  readonly events: ReportTimelineEvent[];
  readonly submissions: ReportSubmissionEntry[];
}

interface TimelineEntry {
  readonly occurredAt: Date;
  readonly stage: ReportStage;
  readonly kind: ReportTimelineKind;
  readonly title: string;
  readonly detail: string | null;
  readonly tag: ReportEventTag | null;
  readonly submission: ReportSubmissionRecord | null;
}

function submissionTitle(submission: ReportSubmissionRecord): string {
  if (submission.isFinal) {
    return '최종 제출';
  }
  return submission.stage === 'stage1' ? '1단계 제출' : '2단계 제출';
}

function toSubmissionEntry(submission: ReportSubmissionRecord): TimelineEntry {
  return {
    occurredAt: submission.submittedAt,
    stage: submission.stage,
    kind: 'submit',
    title: submissionTitle(submission),
    detail: null,
    tag: null,
    submission,
  };
}

function toEntries(records: ReportSessionRecords): TimelineEntry[] {
  const start: TimelineEntry = {
    occurredAt: records.session.startedAt,
    stage: 'stage1',
    kind: 'session_start',
    title: '1단계 시작',
    detail: null,
    tag: null,
    submission: null,
  };
  const activities = records.activities.map((activity): TimelineEntry => ({ ...activity, submission: null }));
  const submissions = records.submissions.map(toSubmissionEntry);
  return [start, ...activities, ...submissions].sort(
    (left, right) => left.occurredAt.getTime() - right.occurredAt.getTime(),
  );
}

function secondsBetween(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / MILLISECONDS_PER_SECOND);
}

function eventIdAt(index: number): string {
  return `e-${String(index + 1).padStart(EVENT_NUMBER_WIDTH, '0')}`;
}

export function buildReportTimeline(records: ReportSessionRecords): ReportTimeline {
  const events: ReportTimelineEvent[] = [];
  const submissions: ReportSubmissionEntry[] = [];
  toEntries(records).forEach((entry, index) => {
    const eventId = eventIdAt(index);
    const t = secondsBetween(records.session.startedAt, entry.occurredAt);
    events.push({
      eventId,
      t,
      stage: entry.stage,
      kind: entry.kind,
      title: entry.title,
      detail: entry.detail,
      tag: entry.tag,
    });
    if (entry.submission !== null) {
      submissions.push({ ...entry.submission, eventId, t });
    }
  });
  return { events, submissions };
}
