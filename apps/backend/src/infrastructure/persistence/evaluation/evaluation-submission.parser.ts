import type {
  EvaluationCodeFile,
  EvaluationHiddenCase,
  EvaluationPublicCase,
  EvaluationStage,
  EvaluationSubmission,
} from '#domain/entity/evaluation/evaluation-record.entity.js';
import { type JsonObject, asArray, asRecord, asString } from '#domain/model/common/json-value.js';
import type { ExamSubmissionOrmEntity } from '#infrastructure/persistence/exam/exam-submission.orm-entity.js';

const HIDDEN_KIND = 'hidden';
const PUBLIC_KIND = 'public';

function textOrNull(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null;
}

function numberOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function firstPresent(item: JsonObject, keys: readonly string[]): unknown {
  return keys.map((key) => item[key]).find((value) => value !== undefined && value !== null) ?? null;
}

function gradeCases(gradeResult: unknown, kind: string): JsonObject[] {
  return asArray(asRecord(gradeResult).cases)
    .map(asRecord)
    .filter((item) => item.kind === kind);
}

function toHiddenCase(item: JsonObject): EvaluationHiddenCase {
  return {
    id: asString(item.id),
    passed: item.passed === true,
    reason: textOrNull(item.reason),
    intendedReason: textOrNull(firstPresent(item, ['intended_reason', 'intendedReason'])),
    trapId: textOrNull(firstPresent(item, ['trap_id', 'trapId'])),
    message: textOrNull(item.message),
  };
}

function toPublicCase(item: JsonObject, graded: JsonObject | undefined): EvaluationPublicCase {
  const passed = item.passed === true;
  return {
    id: asString(item.id),
    title: asString(item.title),
    criterion: asString(item.criterion),
    passed,
    durationMs: numberOrNull(firstPresent(item, ['durationMs', 'duration_ms'])),
    message: textOrNull(item.message) ?? textOrNull(graded?.message),
    reason: passed ? null : (textOrNull(graded?.reason) ?? textOrNull(item.reason)),
  };
}

export function parseHiddenCases(gradeResult: unknown): EvaluationHiddenCase[] {
  return gradeCases(gradeResult, HIDDEN_KIND).map(toHiddenCase);
}

export function parsePublicCases(publicChecks: unknown, gradeResult: unknown): EvaluationPublicCase[] {
  const checks = asArray(asRecord(publicChecks).checks).map(asRecord);
  const graded = gradeCases(gradeResult, PUBLIC_KIND);
  const gradedById = new Map(graded.map((item) => [asString(item.id), item]));
  const source = checks.length > 0 ? checks : graded;
  return source.map((item) => toPublicCase(item, gradedById.get(asString(item.id))));
}

export function parseSubmittedCode(code: unknown): EvaluationCodeFile[] {
  const files = Array.isArray(code) ? code : asArray(asRecord(code).files);
  return files.map(asRecord).map((file) => ({ path: asString(file.path), content: asString(file.content) }));
}

export function toEvaluationStage(value: string): EvaluationStage {
  return value === 'stage2' ? 'stage2' : 'stage1';
}

export function toEvaluationSubmission(row: ExamSubmissionOrmEntity): EvaluationSubmission {
  return {
    stage: toEvaluationStage(row.stage),
    isFinal: row.isFinal,
    submittedAt: row.submittedAt,
    setup: row.setup,
    publicPassed: row.publicPassed,
    publicTotal: row.publicTotal,
    hiddenPassed: row.hiddenPassed,
    hiddenTotal: row.hiddenTotal,
    code: parseSubmittedCode(row.code),
    publicCases: parsePublicCases(row.publicChecks, row.gradeResult),
    hiddenCases: parseHiddenCases(row.gradeResult),
    raw: { publicChecks: row.publicChecks, gradeResult: row.gradeResult },
  };
}
