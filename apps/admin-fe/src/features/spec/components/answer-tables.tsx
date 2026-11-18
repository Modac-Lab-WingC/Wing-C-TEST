import { cn } from '@wing/ui/lib/utils';
import type { ReactNode } from 'react';

import { FlagMark, RefList } from '@/features/spec/components/task-ref';
import type { TaskContext } from '@/features/spec/utils/task-refs';
import type { Fact, TaskClarification } from '@/features/spec/types/spec';
import { refAnchor } from '@/features/spec/utils/spec-anchors';
import { ROW_ANCHOR_CLASS } from '@/shared/utils/scroll-to-anchor';

const CELL = 'px-3 py-2 align-top';
const HEADS = [
  { label: '주제', width: 'w-[22%]' },
  { label: '여는 조건', width: 'w-[26%]' },
  { label: '구체 답', width: 'w-[32%]' },
  { label: '모호한 답', width: 'w-[20%]' },
] as const;

function AnswerTable({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-lg border bg-background">
      <table className="w-full table-fixed text-sm">
        <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            {HEADS.map((head) => (
              <th key={head.label} className={cn('px-3 py-2 font-medium', head.width)}>
                {head.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

interface TopicCellProps {
  id: string;
  topic: string;
  arrow: string;
  links: readonly string[];
  context: TaskContext;
}

function TopicCell({ id, topic, arrow, links, context }: TopicCellProps) {
  return (
    <td className={cn(CELL, 'break-words')}>
      <div className="flex flex-wrap items-center gap-1">
        <span className="font-mono text-xs text-muted-foreground">{id}</span>
        <b className="font-semibold">{topic}</b>
        <FlagMark id={id} context={context} />
      </div>
      {links.length > 0 && (
        <div className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
          {arrow} <RefList ids={links} context={context} />
        </div>
      )}
    </td>
  );
}

export function FactsTable({ facts, context }: { facts: Fact[]; context: TaskContext }) {
  return (
    <AnswerTable>
      {facts.map((fact) => (
        <tr
          key={fact.fact_id}
          id={refAnchor(context.taskId, fact.fact_id)}
          className={cn('border-b last:border-b-0', ROW_ANCHOR_CLASS)}
        >
          <TopicCell id={fact.fact_id} topic={fact.topic} arrow="드러내는 요구" links={fact.covers} context={context} />
          <td className={CELL}>{fact.ask_when}</td>
          <td className={CELL}>{fact.answer}</td>
          <td className={cn(CELL, 'text-muted-foreground')}>{fact.answer_hint ?? '없음'}</td>
        </tr>
      ))}
    </AnswerTable>
  );
}

function openCondition(item: TaskClarification): string {
  if (item.ask_when) {
    return item.ask_when;
  }
  const terms = item.match_terms ?? [];
  return terms.length > 0 ? `이 낱말을 짚으면: ${terms.join(', ')}` : '조건 없음 — 늘 모호한 답';
}

export function ClarificationsTable({ items, context }: { items: TaskClarification[]; context: TaskContext }) {
  return (
    <AnswerTable>
      {items.map((item) => (
        <tr
          key={item.clarification_id}
          id={refAnchor(context.taskId, item.clarification_id)}
          className={cn('border-b last:border-b-0', ROW_ANCHOR_CLASS)}
        >
          <TopicCell
            id={item.clarification_id}
            topic={item.topic}
            arrow="단서"
            links={item.reveals ?? []}
            context={context}
          />
          <td className={CELL}>{item.answer_hint ? openCondition(item) : '— (늘 구체 답)'}</td>
          <td className={CELL}>{item.answer}</td>
          <td className={cn(CELL, 'text-muted-foreground')}>{item.answer_hint ?? '—'}</td>
        </tr>
      ))}
    </AnswerTable>
  );
}
