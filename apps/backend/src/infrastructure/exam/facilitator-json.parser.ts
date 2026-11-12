import type {
  ClarificationItem,
  MaterialItem,
  StageOneScript,
  StageTwoScript,
} from '#domain/entity/exam/exam-package.entity.js';
import { asArray, asNumber, asRecord, asString } from '#domain/model/common/json-value.js';

function toMaterial(value: unknown): MaterialItem {
  const item = asRecord(value);
  return { id: asString(item.id), title: asString(item.title), content: asString(item.content) };
}

function toClarification(value: unknown): ClarificationItem {
  const item = asRecord(value);
  const hint = item.answer_hint;
  return {
    id: asString(item.id),
    topic: asString(item.topic),
    matchTerms: asArray(item.match_terms).map(asString),
    answer: asString(item.answer),
    answerHint: typeof hint === 'string' ? hint : null,
  };
}

export function parseStageOne(facilitator: unknown): StageOneScript {
  const stage = asRecord(asRecord(facilitator).stage1);
  const materials = asRecord(stage.materials);
  const clarifications = asRecord(stage.clarifications);
  return {
    timeLimitMin: asNumber(stage.time_limit_min),
    maxMaterialRequests: asNumber(materials.max_requests),
    materials: asArray(materials.items).map(toMaterial),
    maxQuestions: asNumber(clarifications.max_questions),
    clarifications: asArray(clarifications.items).map(toClarification),
  };
}

export function parseStageTwo(facilitator: unknown): StageTwoScript {
  const stage = asRecord(asRecord(facilitator).stage2);
  const materials = asRecord(stage.materials);
  return {
    timeLimitMin: asNumber(stage.time_limit_min),
    scenario: asString(stage.scenario),
    deliverables: asArray(stage.deliverables).map(asString),
    maxMaterialRequests: asNumber(materials.max_requests),
    materials: asArray(materials.items).map(toMaterial),
  };
}

export function readImage(manifest: unknown): { file: string; name: string } {
  const image = asRecord(asRecord(manifest).image);
  return { file: asString(image.file), name: asString(image.name) };
}

export function readTitle(manifest: unknown): string {
  return asString(asRecord(manifest).title);
}
