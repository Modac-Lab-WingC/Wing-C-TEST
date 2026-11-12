import type { AssistantTrap } from '#domain/entity/exam/exam-package.entity.js';
import { asArray, asRecord, asString } from '#domain/model/common/json-value.js';

function designsFor(kit: Record<string, unknown>, trapId: string): string[] {
  return asArray(kit.accepted_designs)
    .map(asRecord)
    .filter((design) => asArray(design.trap_ids).map(asString).includes(trapId))
    .map((design) => [asString(design.summary), asString(design.conditions)].filter((text) => text !== '').join(' — '));
}

export function parseAssistantTraps(kit: unknown): AssistantTrap[] {
  const root = asRecord(kit);
  return asArray(root.cases)
    .map(asRecord)
    .map((item) => ({
      trapId: asString(item.trap_id),
      caseId: asString(item.id),
      intendedReason: asString(item.intended_reason),
      hiddenRequirement: asString(item.hidden_requirement),
      acceptedDesigns: designsFor(root, asString(item.trap_id)),
    }))
    .filter((trap) => trap.trapId !== '' && trap.hiddenRequirement !== '');
}
