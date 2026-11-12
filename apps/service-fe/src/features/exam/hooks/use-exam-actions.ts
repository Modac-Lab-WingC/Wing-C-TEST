import { useState } from 'react';

import { checkPublicCriteria, submitFinal, submitStage } from '@/features/exam/api/exam-api';
import type { WorkspaceState } from '@/features/exam/hooks/use-workspace';
import type { ExamStage, PublicCheckReport } from '@/features/exam/types/exam';
import { toErrorMessage } from '@/features/exam/utils/error-message';

export type CheckKind = 'test' | 'submit';

export interface CheckResult {
  kind: CheckKind;
  report: PublicCheckReport;
  finishedAt: string;
}

export interface ExamActions {
  result: CheckResult | null;
  running: string | null;
  error: string | null;
  save: () => Promise<void>;
  test: () => Promise<void>;
  submit: (stage: ExamStage) => Promise<void>;
}

const SUBMIT_CONFIRM: Record<ExamStage, string> = {
  stage1:
    '현재 코드로 1단계를 제출합니다. 제출하면 채점이 진행되고 2단계가 열립니다(1단계는 나중에 다시 제출할 수 있습니다). 계속할까요?',
  stage2:
    '최종 제출합니다.\n\n제출하면 응시가 끝나고 코드·파일·자료·질문·AI 도우미를 더 이상 사용할 수 없습니다. 되돌릴 수 없습니다.\n\n계속할까요?',
};

export function useExamActions(sessionId: string, workspace: WorkspaceState, onSubmitted: () => void): ExamActions {
  const [result, setResult] = useState<CheckResult | null>(null);
  const [running, setRunning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const track = async (label: string, work: () => Promise<void>) => {
    setRunning(label);
    setError(null);
    try {
      await work();
    } catch (reason) {
      setError(toErrorMessage(reason));
    } finally {
      setRunning(null);
    }
  };

  const save = () => track('저장 중…', workspace.saveAll);

  const test = () =>
    track('공개 수용 기준 검사 중…', async () => {
      await workspace.saveAll();
      const report = await checkPublicCriteria(sessionId);
      setResult({ kind: 'test', report, finishedAt: new Date().toISOString() });
    });

  const submit = async (stage: ExamStage) => {
    if (!window.confirm(SUBMIT_CONFIRM[stage])) {
      return;
    }
    const isFinal = stage === 'stage2';
    await track(isFinal ? '최종 제출 중…' : '제출·채점 중…', async () => {
      await workspace.saveAll();
      if (isFinal) {
        await submitFinal(sessionId);
      } else {
        const report = await submitStage(sessionId, stage);
        setResult({ kind: 'submit', report, finishedAt: new Date().toISOString() });
      }
      onSubmitted();
    });
  };

  return { result, running, error, save, test, submit };
}
