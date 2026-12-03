import { Badge } from '@wing/ui/components/badge';
import type { ReactNode } from 'react';

import type { TaskItem } from '@/features/interview/types/interview';
import { slotFlagCount } from '@/features/interview/utils/slot-flags';
import { Disclosure } from '@/shared/ui/disclosure';

const SLOTS_NOTE =
  '공통 과제가 다루지 않은 역량을 확인하는 추가 문항입니다. 표시 끝의 "(확장 슬롯 …)"이 가리키는 문항입니다.';

interface ExtensionSlotsProps {
  slots: readonly TaskItem[];
  flags: readonly string[];
  renderTask: (task: TaskItem) => ReactNode;
}

function SlotItem({
  slot,
  flagCount,
  renderTask,
}: {
  slot: TaskItem;
  flagCount: number;
  renderTask: ExtensionSlotsProps['renderTask'];
}) {
  const competencies = slot.target_competencies.map((competency) => competency.label).join(', ');
  return (
    <Disclosure
      defaultOpen={flagCount > 0}
      className="rounded-lg border p-3"
      summaryClassName="text-sm"
      summary={
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-medium">
            확장 슬롯 {slot.task_id} · {competencies}
          </span>
          {slot.title !== null && <span className="text-muted-foreground">{slot.title}</span>}
          {flagCount > 0 && <Badge variant="destructive">표시 {String(flagCount)}건</Badge>}
        </span>
      }
    >
      <div className="mt-3">{renderTask(slot)}</div>
    </Disclosure>
  );
}

export function ExtensionSlots({ slots, flags, renderTask }: ExtensionSlotsProps) {
  if (slots.length === 0) {
    return null;
  }
  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <h4 className="text-sm font-semibold">확장 문항 {String(slots.length)}개</h4>
        <span className="text-xs text-muted-foreground">{SLOTS_NOTE}</span>
      </div>
      {slots.map((slot) => (
        <SlotItem
          key={slot.task_id}
          slot={slot}
          flagCount={slotFlagCount(flags, slot.task_id)}
          renderTask={renderTask}
        />
      ))}
    </section>
  );
}
