import type {
  CaseCatalog,
  CaseCatalogSource,
  CatalogAcceptedDesign,
  CatalogHiddenCase,
  CatalogPublicCase,
} from '#domain/entity/evaluation/case-catalog.entity.js';
import { type JsonObject, asArray, asRecord, asString } from '#domain/model/common/json-value.js';

const HIDDEN_KIND = 'hidden';
const PUBLIC_KIND = 'public';

function textOrNull(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value : null;
}

function textList(value: unknown): string[] {
  if (typeof value === 'string') {
    return value.trim() === '' ? [] : [value];
  }
  return asArray(value)
    .map(asString)
    .filter((item) => item !== '');
}

function acceptanceTexts(root: JsonObject): Map<string, JsonObject> {
  const items = [...asArray(root.acceptance_hidden), ...asArray(root.acceptance_public)].map(asRecord);
  return new Map(items.map((item) => [asString(item.ac_id), item]));
}

function acceptanceOf(item: JsonObject, acceptances: Map<string, JsonObject>): JsonObject | undefined {
  const acId = asString(item.ac_id);
  if (acId !== '') {
    return acceptances.get(acId);
  }
  const trapId = asString(item.trap_id);
  return trapId === '' ? undefined : [...acceptances.values()].find((entry) => asString(entry.trap_id) === trapId);
}

function toHiddenCase(item: JsonObject, acceptances: Map<string, JsonObject>): CatalogHiddenCase {
  const acceptance = acceptanceOf(item, acceptances);
  return {
    id: asString(item.id),
    title: textOrNull(item.title),
    scenario: textOrNull(item.scenario),
    expect: textOrNull(item.expect) ?? textOrNull(item.hidden_requirement),
    setup: textList(item.setup),
    acceptanceId: textOrNull(acceptance?.ac_id) ?? textOrNull(item.ac_id),
    acceptanceText: textOrNull(acceptance?.text),
    trapId: textOrNull(item.trap_id),
    intendedReason: textOrNull(item.intended_reason),
  };
}

function toPublicCase(item: JsonObject, acceptances: Map<string, JsonObject>): CatalogPublicCase {
  const acceptance = acceptanceOf(item, acceptances);
  return {
    id: asString(item.id),
    acceptanceId: textOrNull(acceptance?.ac_id) ?? textOrNull(item.ac_id),
    acceptanceText: textOrNull(acceptance?.text),
    title: textOrNull(item.title),
    criterion: textOrNull(item.expect) ?? textOrNull(item.criterion),
  };
}

function toDesign(item: JsonObject): CatalogAcceptedDesign {
  const trapIds = textList(item.trap_ids);
  return {
    id: asString(item.design_id) || asString(item.id),
    trapId: textOrNull(item.trap_id) ?? trapIds[0] ?? null,
    trapIds,
    text: asString(item.summary) || asString(item.text),
    condition: textOrNull(item.conditions) ?? textOrNull(item.condition),
  };
}

function kindOf(item: JsonObject): string {
  const kind = asString(item.kind);
  if (kind !== '') {
    return kind;
  }
  return asString(item.id).startsWith('pt') ? PUBLIC_KIND : HIDDEN_KIND;
}

export function parseCaseCatalog(body: unknown, source: CaseCatalogSource): CaseCatalog | null {
  const root = asRecord(body);
  const cases = asArray(root.cases).map(asRecord);
  if (cases.length === 0) {
    return null;
  }
  const acceptances = acceptanceTexts(root);
  return {
    source,
    publicCases: cases.filter((item) => kindOf(item) === PUBLIC_KIND).map((item) => toPublicCase(item, acceptances)),
    hiddenCases: cases.filter((item) => kindOf(item) === HIDDEN_KIND).map((item) => toHiddenCase(item, acceptances)),
    acceptedDesigns: asArray(root.accepted_designs).map(asRecord).map(toDesign),
  };
}
