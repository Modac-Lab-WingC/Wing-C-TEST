import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@wing/ui/components/card';
import { cn } from '@wing/ui/lib/utils';
import { Fragment } from 'react';

import type { PipelineNode, PipelineNodeState, PipelinePhase } from '@/shared/types/pipeline';
import { Disclosure } from '@/shared/ui/disclosure';

const DOT_CLASS: Record<PipelineNodeState, string> = {
  wait: 'border bg-background',
  done: 'bg-foreground',
  active: 'animate-pulse bg-primary',
  failed: 'bg-destructive',
};

const GRID_COLUMNS = [
  'md:grid-cols-1',
  'md:grid-cols-2',
  'md:grid-cols-3',
  'md:grid-cols-4',
  'md:grid-cols-5',
  'md:grid-cols-6',
] as const;

interface NodeRowProps {
  node: PipelineNode;
  state: PipelineNodeState;
  time: string;
}

function NodeRow({ node, state, time }: NodeRowProps) {
  return (
    <div className={cn('flex items-center gap-2 text-xs', state === 'wait' && 'text-muted-foreground')}>
      <span className={cn('size-2 shrink-0 rounded-full', DOT_CLASS[state])} />
      <span className="flex-1">
        {node.label} <span className="font-mono text-muted-foreground">{node.key}</span>
      </span>
      <span className={cn('tabular-nums', state === 'failed' && 'text-destructive')}>{time}</span>
    </div>
  );
}

interface PipelineProgressProps {
  phases: readonly PipelinePhase[];
  live: boolean;
  finishedCount: number;
  stateOf: (key: string) => PipelineNodeState;
  timeOf: (key: string, state: PipelineNodeState) => string;
}

export function PipelineProgress({ phases, live, finishedCount, stateOf, timeOf }: PipelineProgressProps) {
  const total = phases.reduce((sum, phase) => sum + phase.nodes.length, 0);
  const columns = GRID_COLUMNS[Math.min(phases.length, GRID_COLUMNS.length) - 1];
  const grid = (
    <div className={cn('grid gap-4', columns)}>
      {phases.map((phase) => (
        <div key={phase.no} className="flex flex-col gap-1.5">
          <div className="text-xs font-medium">
            {phase.no} {phase.name}
          </div>
          {phase.nodes.map((node) => {
            const state = stateOf(node.key);
            return (
              <Fragment key={node.key}>
                {phase.llmFrom === node.key && (
                  <div className="border-t border-dashed pt-1 text-xs text-muted-foreground">여기부터 외부 LLM</div>
                )}
                <NodeRow node={node} state={state} time={timeOf(node.key, state)} />
              </Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
  const summary = `${String(total)}단계 중 ${String(finishedCount)}단계 끝남`;
  if (!live) {
    return (
      <Disclosure
        className="rounded-xl border bg-card px-5 py-3 text-card-foreground"
        summaryClassName="text-sm"
        summary={
          <>
            <span className="font-semibold">진행</span>{' '}
            <span className="text-muted-foreground">{summary} · 단계 보기</span>
          </>
        }
      >
        <div className="mt-3">{grid}</div>
      </Disclosure>
    );
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>진행</CardTitle>
        <CardDescription>{summary}</CardDescription>
      </CardHeader>
      <CardContent>{grid}</CardContent>
    </Card>
  );
}
