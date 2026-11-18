import type { AcceptanceCoverage, AssistantTrap } from '#domain/entity/exam/exam-package.entity.js';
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

const ACCEPTANCE_ID = /^p(\d+)$/i;

export function parseAcceptanceCoverage(kit: unknown): AcceptanceCoverage[] {
  const stage = asRecord(asRecord(kit).stage1);
  const facts = asArray(stage.facts).map(asRecord);
  return asArray(stage.acceptance_public)
    .map(asRecord)
    .map((item, index) => {
      const acceptanceId = asString(item.ac_id);
      const number = ACCEPTANCE_ID.exec(acceptanceId)?.[1];
      return {
        checkNumber: number === undefined ? index + 1 : Number(number),
        factIds: facts
          .filter((fact) => asArray(fact.covers).map(asString).includes(acceptanceId))
          .map((fact) => asString(fact.fact_id))
          .filter((id) => id !== ''),
      };
    })
    .filter((coverage) => coverage.factIds.length > 0);
}
