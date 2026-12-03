const SLOT_TAIL_HEAD = '(확장 슬롯 ';

export function slotFlagCount(flags: readonly string[], slotId: string): number {
  const tail = `${SLOT_TAIL_HEAD}${slotId} · `;
  const path = `slots[${slotId}]`;
  return flags.filter((flag) => flag.includes(tail) || flag.includes(path)).length;
}
