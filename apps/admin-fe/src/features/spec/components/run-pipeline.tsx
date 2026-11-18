import { cn } from '@wing/ui/lib/utils';
import { Fragment } from 'react';

import { NODE_ORDER, type PipelineNode, RUN_PHASES } from '@/features/spec/constants/run-pipeline';
import type { RunStatus } from '@/features/spec/types/spec';
import type { RunProgressState } from '@/features/spec/utils/run-progress';
import {
  currentNodeIndex,
  finishedNodeCount,
  type NodeState,
  nodeState,
  nodeTimeLabel,
} from '@/features/spec/utils/run-pipeline';

const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;

const DOT_CLASS: Record<NodeState, string> = {
  wait: 'border bg-background',
  done: 'bg-foreground',
  active: 'animate-pulse bg-primary',
  failed: 'bg-destructive',
};

function formatShortDuration(ms: number): string {
  const seconds = Math.round(ms / MS_PER_SECOND);
  return seconds < SECONDS_PER_MINUTE
    ? `${String(seconds)}초`
    : `${String(Math.floor(seconds / SECONDS_PER_MINUTE))}분 ${String(seconds % SECONDS_PER_MINUTE)}초`;
}

interface NodeRowProps {
  node: PipelineNode;
  state: NodeState;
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

export function RunPipeline({ progress }: { progress: RunProgressState }) {
  const status: RunStatus = progress.view.status;
  const current = currentNodeIndex(progress.view.current_node, status);
  const durationOf = (key: string): string | null => {
    const ms = progress.durations[key];
    return ms === undefined ? null : formatShortDuration(ms);
  };
  const grid = (
    <div className="grid gap-4 md:grid-cols-4">
      {RUN_PHASES.map((phase) => (
        <div key={phase.no} className="flex flex-col gap-1.5">
          <div className="text-xs font-medium">
            {phase.no} {phase.name}
          </div>
          {phase.nodes.map((node) => {
            const state = nodeState(NODE_ORDER.indexOf(node.key), current, status);
            return (
              <Fragment key={node.key}>
                {phase.llmFrom === node.key && (
                  <div className="border-t border-dashed pt-1 text-[11px] text-muted-foreground">여기부터 외부 LLM</div>
                )}
                <NodeRow
                  node={node}
                  state={state}
                  time={nodeTimeLabel(node.key, state, status, durationOf(node.key))}
                />
              </Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
  const summary = `${String(NODE_ORDER.length)}단계 중 ${String(finishedNodeCount(current, status))}단계 끝남`;
  if (status !== 'running') {
    return (
      <details className="rounded-xl border bg-card px-5 py-3 text-card-foreground">
        <summary className="cursor-pointer text-sm">
          <span className="font-semibold">진행</span>{' '}
          <span className="text-muted-foreground">{summary} · 단계 보기</span>
        </summary>
        <div className="mt-3">{grid}</div>
      </details>
    );
  }
  return (
    <section className="flex flex-col gap-3 rounded-xl border bg-card p-5 text-card-foreground">
      <div className="flex items-baseline gap-2">
        <h2 className="text-base font-semibold">진행</h2>
        <span className="text-xs text-muted-foreground">{summary}</span>
      </div>
      {grid}
    </section>
  );
}
