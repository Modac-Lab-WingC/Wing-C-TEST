import { Button } from '@wing/ui/components/button';
import { type ReactNode, useEffect, useState } from 'react';

import { resumeGeneration } from '@/features/interview/api/interviews';
import { CaseChangePanel } from '@/features/interview/components/case-change-panel';
import { GENERATION_PHASES } from '@/features/interview/constants/generation-phases';
import { useGenerationProgress } from '@/features/interview/hooks/use-generation-progress';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import type { InterviewGeneration } from '@/features/interview/types/interview';
import {
  generationFinishedCount,
  generationNodeState,
  generationTimeLabel,
  needsCaseChange,
  stoppedReason,
} from '@/features/interview/utils/generation-progress';
import { PipelineProgress } from '@/shared/ui/pipeline-progress';
import { formatShortDuration } from '@/shared/utils/format-duration';
import { formatKst } from '@/shared/utils/format-kst';
import { Notice } from '@/shared/ui/notice';

const TICK_MS = 1000;

function ElapsedSince({ since }: { since: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, TICK_MS);
    return () => {
      window.clearInterval(id);
    };
  }, []);
  return <span className="tabular-nums">{formatShortDuration(Math.max(0, now - Date.parse(since)))}</span>;
}

interface GenerationProgressViewProps {
  controller: InterviewController;
  generation: InterviewGeneration;
  actions: (reason: string) => ReactNode;
}

function GenerationProgressView({ controller, generation, actions }: GenerationProgressViewProps) {
  const progress = useGenerationProgress(controller, generation);
  const { view } = progress;
  const running = view.status === 'running';
  const reason = stoppedReason(view);
  const startedAt = view.started_at ?? generation.started_at;
  const durationOf = (key: string): string | null => {
    const ms = progress.durations[key];
    return ms === undefined ? null : formatShortDuration(ms);
  };
  return (
    <div className="flex flex-col gap-3">
      {running && (
        <p className="text-sm text-muted-foreground">
          시작 {formatKst(startedAt)} · <ElapsedSince since={startedAt} />
        </p>
      )}
      {reason !== null && (
        <Notice tone="risk" title="과제를 만들지 못했습니다">
          {reason}
        </Notice>
      )}
      <PipelineProgress
        phases={GENERATION_PHASES}
        live={running}
        finishedCount={generationFinishedCount(view)}
        stateOf={(key) => generationNodeState(view, key)}
        timeOf={(key, state) => generationTimeLabel(state, durationOf(key))}
      />
      {reason !== null && actions(reason)}
    </div>
  );
}

interface GenerationStageProps {
  controller: InterviewController;
  generation: InterviewGeneration;
  competencyStep: ReactNode | null;
}

export function GenerationStage({ controller, generation, competencyStep }: GenerationStageProps) {
  const [attempt, setAttempt] = useState(0);
  const [picking, setPicking] = useState(false);
  const disabled = controller.busy !== null || controller.readOnly;
  const resume = () => {
    void controller
      .run('이어서 만들기를 시작하는 중', (revision) =>
        resumeGeneration(controller.interview.interview_id, { revision }),
      )
      .then((resumed) => {
        if (resumed) {
          setAttempt((previous) => previous + 1);
        }
      });
  };
  const resumeActions = (
    <div className="flex flex-wrap gap-2">
      <Button type="button" disabled={disabled} onClick={resume}>
        이어서 하기
      </Button>
      {competencyStep !== null && (
        <Button
          type="button"
          variant="outline"
          disabled={disabled || picking}
          onClick={() => {
            setPicking(true);
          }}
        >
          역량 다시 고르기
        </Button>
      )}
    </div>
  );
  const actions = (reason: string) =>
    needsCaseChange(reason) ? <CaseChangePanel controller={controller} /> : resumeActions;
  return (
    <div className="flex flex-col gap-4">
      <GenerationProgressView key={String(attempt)} controller={controller} generation={generation} actions={actions} />
      {picking && generation.status !== 'running' && (
        <div className="flex flex-col gap-2 border-t pt-4">
          <p className="text-sm text-muted-foreground">
            역량을 다시 골라 과제를 처음부터 만듭니다. 멈춘 과제 만들기는 버립니다.
          </p>
          {competencyStep}
        </div>
      )}
    </div>
  );
}
