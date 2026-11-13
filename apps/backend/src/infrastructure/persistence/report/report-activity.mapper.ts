import type {
  ReportActivityRecord,
  ReportSessionRecord,
  ReportStage,
  ReportSubmissionRecord,
} from '#domain/entity/report/report-record.entity.js';
import { asArray, asRecord, asString } from '#domain/model/common/json-value.js';
import type { ExamLogRows } from '#infrastructure/persistence/evaluation/exam-log-rows.loader.js';
import type { ExamAssistantTurnOrmEntity } from '#infrastructure/persistence/exam/exam-assistant-turn.orm-entity.js';
import type { ExamSessionOrmEntity } from '#infrastructure/persistence/exam/exam-session.orm-entity.js';
import type { ExamSubmissionOrmEntity } from '#infrastructure/persistence/exam/exam-submission.orm-entity.js';

const TITLE_LENGTH = 120;
const DETAIL_LENGTH = 400;
const CODING_CHANNEL = 'coding';

function toStage(value: string): ReportStage {
  return value === 'stage2' ? 'stage2' : 'stage1';
}

function clip(text: string, length: number): string {
  const trimmed = text.trim();
  return trimmed.length > length ? `${trimmed.slice(0, length)}…` : trimmed;
}

function firstLine(text: string): string {
  return text.split('\n').find((line) => line.trim() !== '') ?? '';
}

function optionalDetail(text: string): string | null {
  return text.trim() === '' ? null : clip(text, DETAIL_LENGTH);
}

function stageAt(session: ExamSessionOrmEntity, at: Date): ReportStage {
  const stageTwoStartedAt = session.stageTwoStartedAt;
  return stageTwoStartedAt !== null && at.getTime() >= stageTwoStartedAt.getTime() ? 'stage2' : 'stage1';
}

function replyActivities(turn: ExamAssistantTurnOrmEntity, response: Record<string, unknown>): ReportActivityRecord[] {
  const base = { stage: toStage(turn.stage), occurredAt: turn.createdAt };
  const reply = asString(response.reply);
  if (turn.blocked) {
    const reason = asString(response.blockReason);
    return [
      { ...base, kind: 'assistant_blocked', title: 'AI 도우미 응답 차단', detail: optionalDetail(reason || reply) },
    ];
  }
  const edits = asArray(response.edits).map((value): ReportActivityRecord => {
    const edit = asRecord(value);
    return {
      ...base,
      kind: 'assistant_code_edit',
      title: clip(asString(edit.path), TITLE_LENGTH),
      detail: optionalDetail(asString(edit.summary)),
    };
  });
  const answer: ReportActivityRecord = {
    ...base,
    kind: 'assistant_reply',
    title: clip(firstLine(reply), TITLE_LENGTH),
    detail: optionalDetail(reply),
  };
  return [answer, ...edits];
}

function turnActivities(turn: ExamAssistantTurnOrmEntity): ReportActivityRecord[] {
  const payload = asRecord(turn.payload);
  const message = asString(asRecord(payload.request).message);
  const question: ReportActivityRecord = {
    kind: 'candidate_message',
    stage: toStage(turn.stage),
    occurredAt: turn.createdAt,
    title: clip(firstLine(message), TITLE_LENGTH),
    detail: message.includes('\n') ? optionalDetail(message) : null,
  };
  return [question, ...replyActivities(turn, asRecord(payload.response))];
}

export function toReportActivities(
  rows: ExamLogRows,
  materialTitles: ReadonlyMap<string, string>,
): ReportActivityRecord[] {
  const materials = rows.materials.map((row): ReportActivityRecord => ({
    kind: 'material_request',
    stage: toStage(row.stage),
    occurredAt: row.requestedAt,
    title: `${row.materialId} ${materialTitles.get(row.materialId) ?? ''}`.trim(),
    detail: null,
  }));
  const questions = rows.questions.map((row): ReportActivityRecord => ({
    kind: 'facilitator_question',
    stage: stageAt(rows.session, row.askedAt),
    occurredAt: row.askedAt,
    title: clip(row.question, TITLE_LENGTH),
    detail: optionalDetail(row.answer),
  }));
  const turns = rows.turns.filter((turn) => turn.channel === CODING_CHANNEL).flatMap(turnActivities);
  return [...materials, ...questions, ...turns];
}

export function toReportSession(row: ExamSessionOrmEntity): ReportSessionRecord {
  return {
    sessionId: row.id,
    examId: row.examId,
    candidateId: row.candidateId,
    startedAt: row.startedAt,
    finishedAt: row.finishedAt,
  };
}

export function toReportSubmission(row: ExamSubmissionOrmEntity): ReportSubmissionRecord {
  return {
    stage: toStage(row.stage),
    isFinal: row.isFinal,
    submittedAt: row.submittedAt,
    publicPassed: row.publicPassed,
    publicTotal: row.publicTotal,
    hiddenPassed: row.hiddenPassed,
    hiddenTotal: row.hiddenTotal,
  };
}
