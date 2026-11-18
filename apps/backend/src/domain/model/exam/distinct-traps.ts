import type { AssistantTrap } from '#domain/entity/exam/exam-package.entity.js';

export function distinctTraps(traps: readonly AssistantTrap[]): AssistantTrap[] {
  const seen = new Set<string>();
  return traps.filter((trap) => {
    if (seen.has(trap.trapId)) {
      return false;
    }
    seen.add(trap.trapId);
    return true;
  });
}
