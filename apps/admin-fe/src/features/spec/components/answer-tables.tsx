import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@wing/ui/components/table';
import { cn } from '@wing/ui/lib/utils';
import type { ReactNode } from 'react';

import { FlagMark, RefList } from '@/features/spec/components/task-ref';
import type { TaskContext } from '@/features/spec/utils/task-refs';
import type { Fact, TaskClarification } from '@/features/spec/types/spec';
import { refAnchor } from '@/features/spec/utils/spec-anchors';
import { ROW_ANCHOR_CLASS } from '@/shared/utils/scroll-to-anchor';

const CELL = 'align-top whitespace-normal';
const HEADS = [
  { label: '주제', width: 'w-[22%]' },
  { label: '여는 조건', width: 'w-[26%]' },
  { label: '구체 답', width: 'w-[32%]' },
  { label: '모호한 답', width: 'w-[20%]' },
] as const;

function AnswerTable({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-lg border bg-background">
      <Table className="table-fixed">
        <TableHeader className="bg-muted/40">
          <TableRow>
            {HEADS.map((head) => (
              <TableHead key={head.label} className={cn(head.width)}>
                {head.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>{children}</TableBody>
      </Table>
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
    <TableCell className={cn(CELL, 'break-words whitespace-normal')}>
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
    </TableCell>
  );
}

export function FactsTable({ facts, context }: { facts: Fact[]; context: TaskContext }) {
  return (
    <AnswerTable>
      {facts.map((fact) => (
        <TableRow key={fact.fact_id} id={refAnchor(context.taskId, fact.fact_id)} className={cn(ROW_ANCHOR_CLASS)}>
          <TopicCell id={fact.fact_id} topic={fact.topic} arrow="드러내는 요구" links={fact.covers} context={context} />
          <TableCell className={CELL}>{fact.ask_when}</TableCell>
          <TableCell className={CELL}>{fact.answer}</TableCell>
          <TableCell className={cn(CELL, 'whitespace-normal text-muted-foreground')}>
            {fact.answer_hint ?? '없음'}
          </TableCell>
        </TableRow>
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
        <TableRow
          key={item.clarification_id}
          id={refAnchor(context.taskId, item.clarification_id)}
          className={cn(ROW_ANCHOR_CLASS)}
        >
          <TopicCell
            id={item.clarification_id}
            topic={item.topic}
            arrow="단서"
            links={item.reveals ?? []}
            context={context}
          />
          <TableCell className={CELL}>{item.answer_hint ? openCondition(item) : '— (늘 구체 답)'}</TableCell>
          <TableCell className={CELL}>{item.answer}</TableCell>
          <TableCell className={cn(CELL, 'whitespace-normal text-muted-foreground')}>
            {item.answer_hint ?? '—'}
          </TableCell>
        </TableRow>
      ))}
    </AnswerTable>
  );
}
