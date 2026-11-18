import { Badge } from '@wing/ui/components/badge';
import { cn } from '@wing/ui/lib/utils';
import type { ReactNode } from 'react';

import { RefList } from '@/features/spec/components/task-ref';
import type { TaskContext } from '@/features/spec/utils/task-refs';
import type { HiddenAcceptance, TaskItem } from '@/features/spec/types/spec';
import { refAnchor } from '@/features/spec/utils/spec-anchors';
import { ANCHOR_CLASS } from '@/shared/utils/scroll-to-anchor';

type Trap = NonNullable<TaskItem['traps']>[number];
type Design = NonNullable<TaskItem['accepted_designs']>[number];

function faultText(item: HiddenAcceptance): string | null {
  const faults = item.faults ?? [];
  if (faults.length === 0) {
    return null;
  }
  const parts = faults.map((fault) => {
    const result = fault.status ? `${String(fault.status)} 응답` : '연결 실패';
    return `${fault.operation} — ${fault.item} 처음 ${String(fault.times)}번 → ${result}`;
  });
  return `실패 지정: ${parts.join(' · ')}`;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 text-sm md:grid-cols-[9rem_1fr]">
      <span className="text-xs font-medium text-muted-foreground md:pt-0.5">{label}</span>
      <div className="flex min-w-0 flex-col gap-1.5">{children}</div>
    </div>
  );
}

function Anchored({ id, context, children }: { id: string; context: TaskContext; children: ReactNode }) {
  return (
    <div id={refAnchor(context.taskId, id)} className={cn('flex gap-2 rounded-md', ANCHOR_CLASS)}>
      <span className="shrink-0 font-mono text-xs text-muted-foreground">{id}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function HiddenCriteria({ items, context }: { items: HiddenAcceptance[]; context: TaskContext }) {
  return items.map((item) => (
    <Anchored key={item.ac_id} id={item.ac_id} context={context}>
      {item.text}
      {faultText(item) && <span className="block text-xs text-muted-foreground">{faultText(item)}</span>}
    </Anchored>
  ));
}

function Designs({ items, context }: { items: Design[]; context: TaskContext }) {
  return items.map((design) => (
    <Anchored key={design.design_id} id={design.design_id} context={context}>
      {design.summary}
      <span className="block text-xs text-muted-foreground">조건: {design.conditions}</span>
    </Anchored>
  ));
}

function TrapCard({ trap, task, context }: { trap: Trap; task: TaskItem; context: TaskContext }) {
  const hidden = (task.acceptance_hidden ?? []).filter((item) => item.trap_id === trap.trap_id);
  const designs = (task.accepted_designs ?? []).filter((design) => design.trap_ids.includes(trap.trap_id));
  const clues = (task.clarifications ?? [])
    .filter((item) => (item.reveals ?? []).includes(trap.trap_id))
    .map((item) => item.clarification_id);
  const inDebug = task.debug_stage?.trap_ids.includes(trap.trap_id) ?? false;
  return (
    <article
      id={refAnchor(context.taskId, trap.trap_id)}
      className={cn('flex flex-col gap-3 rounded-lg border bg-background p-3', ANCHOR_CLASS)}
    >
      <div className="flex flex-wrap items-start gap-2">
        <span className="font-mono text-xs text-muted-foreground">{trap.trap_id}</span>
        <p className="max-w-3xl flex-1 text-sm font-medium">{trap.description}</p>
        {inDebug && <Badge variant="secondary">2단계 증상의 원인</Badge>}
      </div>
      <Row label="AI 가 틀리는 이유">
        <p className="max-w-3xl">{trap.why_ai_fails}</p>
      </Row>
      {hidden.length > 0 && (
        <Row label="채점 (숨김 기준)">
          <HiddenCriteria items={hidden} context={context} />
        </Row>
      )}
      {designs.length > 0 && (
        <Row label="통과로 인정하는 설계">
          <Designs items={designs} context={context} />
        </Row>
      )}
      {clues.length > 0 && (
        <Row label="단서를 주는 추가 요구">
          <div className="flex flex-wrap items-center gap-1">
            <RefList ids={clues} context={context} />
          </div>
        </Row>
      )}
    </article>
  );
}

export function TrapCards({ task, context }: { task: TaskItem; context: TaskContext }) {
  const traps = task.traps ?? [];
  const trapIds = new Set(traps.map((trap) => trap.trap_id));
  const loose = (task.acceptance_hidden ?? []).filter((item) => !trapIds.has(item.trap_id));
  return (
    <div className="flex flex-col gap-2">
      {traps.map((trap) => (
        <TrapCard key={trap.trap_id} trap={trap} task={task} context={context} />
      ))}
      {loose.length > 0 && (
        <div className="flex flex-col gap-1.5 rounded-lg border bg-background p-3">
          <span className="text-xs font-medium text-muted-foreground">함정과 연결되지 않은 숨김 기준</span>
          <HiddenCriteria items={loose} context={context} />
        </div>
      )}
    </div>
  );
}
