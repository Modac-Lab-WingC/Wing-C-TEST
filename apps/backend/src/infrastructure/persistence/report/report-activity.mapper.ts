import type { ReflectionQuestionRecord } from '#domain/entity/evaluation/reflection-question.entity.js';
import type {
  ReportActivityRecord,
  ReportEventTag,
  ReportSessionRecord,
  ReportStage,
  ReportSubmissionRecord,
} from '#domain/entity/report/report-record.entity.js';
import { asArray, asRecord, asString } from '#domain/model/common/json-value.js';
import { BLOCKED_TOPIC_ID, HINT_TOPIC_ID, TRAP_TOPIC_ID } from '#domain/model/exam/question-topics.js';
import type { ExamLogRows } from '#infrastructure/persistence/evaluation/exam-log-rows.loader.js';
import type { ExamAssistantTurnOrmEntity } from '#infrastructure/persistence/exam/exam-assistant-turn.orm-entity.js';
import type { ExamSessionOrmEntity } from '#infrastructure/persistence/exam/exam-session.orm-entity.js';
import type { ExamSubmissionOrmEntity } from '#infrastructure/persistence/exam/exam-submission.orm-entity.js';

const SUMMARY_LENGTH = 100;
const PATH_SEPARATOR = /[\\/]/u;
const MARKDOWN_LINE_PREFIX = /^(?:#{1,6}\s+|>\s+|[-*+]\s+|\d+[.)]\s+)+/u;
const MARKDOWN_EMPHASIS = /[*`]/gu;
const FIRST_SENTENCE = /^(?<sentence>.+?[.?!])(?:\s|$)/u;
const CODING_CHANNEL = 'coding';
const REFLECTION_STAGE: ReportStage = 'stage2';
const REFLECTION_KIND_LABELS: Readonly<Partial<Record<string, string>>> = {
  diagnosis: '원인 진단',
  design: '설계 이유',
  ai_collaboration: 'AI 활용',
  prevention: '장애 예방',
};

const QUESTION_TAGS: Readonly<Partial<Record<string, ReportEventTag>>> = {
  [HINT_TOPIC_ID]: 'hint',
  [TRAP_TOPIC_ID]: 'trap_answer',
  [BLOCKED_TOPIC_ID]: 'blocked',
};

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

function firstSentence(text: string): string {
  const line = firstLine(text).trim().replace(MARKDOWN_LINE_PREFIX, '').replace(MARKDOWN_EMPHASIS, '').trim();
  return FIRST_SENTENCE.exec(line)?.groups?.sentence ?? line;
}

function summaryLine(text: string): string {
  return clip(firstSentence(text), SUMMARY_LENGTH);
}

function fileName(path: string): string {
  return path.split(PATH_SEPARATOR).at(-1) ?? path;
}

function codeEditActivity(edit: Record<string, unknown>): Pick<ReportActivityRecord, 'title' | 'detail'> {
  const path = asString(edit.path).trim();
  const summary = asString(edit.summary).trim();
  if (summary === '') {
    return { title: clip(fileName(path), SUMMARY_LENGTH), detail: path === '' ? null : `파일: ${path}` };
  }
  return {
    title: clip(`${fileName(path)}: ${firstSentence(summary)}`, SUMMARY_LENGTH),
    detail: `파일: ${path}\n요약: ${summary}`,
  };
}

function optionalDetail(text: string): string | null {
  const trimmed = text.trim();
  return trimmed === '' ? null : trimmed;
}

function textBeyondTitle(title: string, text: string): string | null {
  const trimmed = text.trim();
  return trimmed === title ? null : optionalDetail(trimmed);
}

function questionWithAnswer(title: string, question: string, answer: string): string | null {
  const fullQuestion = textBeyondTitle(title, question);
  if (fullQuestion === null) {
    return optionalDetail(answer);
  }
  const answerText = answer.trim();
  return answerText === '' ? `질문: ${fullQuestion}` : `질문: ${fullQuestion}\n\n답변: ${answerText}`;
}

function stageAt(session: ExamSessionOrmEntity, at: Date): ReportStage {
  const stageTwoStartedAt = session.stageTwoStartedAt;
  return stageTwoStartedAt !== null && at.getTime() >= stageTwoStartedAt.getTime() ? 'stage2' : 'stage1';
}

function replyActivities(turn: ExamAssistantTurnOrmEntity, response: Record<string, unknown>): ReportActivityRecord[] {
  const base = { stage: toStage(turn.stage), occurredAt: turn.createdAt, tag: null };
  const reply = asString(response.reply);
  if (turn.blocked) {
    const reason = asString(response.blockReason);
    return [
      { ...base, kind: 'assistant_blocked', title: 'AI 도우미 응답 차단', detail: optionalDetail(reason || reply) },
    ];
  }
  const edits = asArray(response.edits).map((value): ReportActivityRecord => ({
    ...base,
    kind: 'assistant_code_edit',
    ...codeEditActivity(asRecord(value)),
  }));
  const answer: ReportActivityRecord = {
    ...base,
    kind: 'assistant_reply',
    title: summaryLine(reply),
    detail: optionalDetail(reply),
  };
  return [answer, ...edits];
}

function turnActivities(turn: ExamAssistantTurnOrmEntity): ReportActivityRecord[] {
  const payload = asRecord(turn.payload);
  const message = asString(asRecord(payload.request).message);
  const title = summaryLine(message);
  const question: ReportActivityRecord = {
    kind: 'candidate_message',
    stage: toStage(turn.stage),
    occurredAt: turn.createdAt,
    title,
    detail: textBeyondTitle(title, message),
    tag: null,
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
    tag: null,
  }));
  const questions = rows.questions.map((row): ReportActivityRecord => {
    const title = summaryLine(row.question);
    return {
      kind: 'facilitator_question',
      stage: stageAt(rows.session, row.askedAt),
      occurredAt: row.askedAt,
      title,
      detail: questionWithAnswer(title, row.question, row.answer),
      tag: row.topicId === null ? null : (QUESTION_TAGS[row.topicId] ?? null),
    };
  });
  const turns = rows.turns.filter((turn) => turn.channel === CODING_CHANNEL).flatMap(turnActivities);
  return [...materials, ...questions, ...turns];
}

function reflectionTitle(record: ReflectionQuestionRecord): string {
  const heading = `후속 질문 ${String(record.position)} · ${REFLECTION_KIND_LABELS[record.kind] ?? record.kind}`;
  const answerLine = summaryLine(record.answer ?? '');
  return answerLine === '' ? heading : `${heading}: ${answerLine}`;
}

function toReflectionActivity(record: ReflectionQuestionRecord, answeredAt: Date): ReportActivityRecord {
  const title = reflectionTitle(record);
  return {
    kind: 'reflection_answer',
    stage: REFLECTION_STAGE,
    occurredAt: answeredAt,
    title,
    detail: questionWithAnswer(title, record.question, record.answer ?? ''),
    tag: null,
  };
}

export function toReflectionActivities(records: readonly ReflectionQuestionRecord[]): ReportActivityRecord[] {
  return [...records]
    .sort((left, right) => left.position - right.position)
    .flatMap((record) => (record.answeredAt === null ? [] : [toReflectionActivity(record, record.answeredAt)]));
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
