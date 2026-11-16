import { useCallback, useState } from 'react';

import { checkPublicCriteria, submitFinal, submitStage } from '@/features/exam/api/exam-api';
import type { WorkspaceState } from '@/features/exam/hooks/use-workspace';
import type { ExamStage, PublicCheckReport } from '@/features/exam/types/exam';
import { toErrorMessage, toSaveErrorMessage } from '@/features/exam/utils/error-message';
import { submitConfirm, submitKind } from '@/features/exam/utils/submit-confirm';
import { useConfirm } from '@/shared/providers/confirm-context';

export type CheckKind = 'test' | 'submit';

export interface CheckResult {
  kind: CheckKind;
  report: PublicCheckReport;
  finishedAt: string;
}

interface ActionFailure {
  message: string;
  fromSave: boolean;
}

export interface ExamActions {
  result: CheckResult | null;
  running: string | null;
  error: string | null;
  notice: string | null;
  clearSaveError: () => void;
  save: () => Promise<void>;
  test: () => Promise<void>;
  submit: (stage: ExamStage, submittedStages: readonly ExamStage[]) => Promise<void>;
}

export function useExamActions(sessionId: string, workspace: WorkspaceState, onSubmitted: () => void): ExamActions {
  const [result, setResult] = useState<CheckResult | null>(null);
  const [running, setRunning] = useState<string | null>(null);
  const [failure, setFailure] = useState<ActionFailure | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const confirm = useConfirm();

  const track = async (label: string, work: () => Promise<void>, fromSave = false) => {
    setRunning(label);
    setFailure(null);
    try {
      await work();
    } catch (reason) {
      setFailure({ message: fromSave ? toSaveErrorMessage(reason) : toErrorMessage(reason), fromSave });
    } finally {
      setRunning(null);
    }
  };

  const clearSaveError = useCallback(() => {
    setFailure((current) => (current?.fromSave === true ? null : current));
  }, []);

  const save = () => track('저장 중…', workspace.saveAll, true);

  const test = () =>
    track('공개 수용 기준 검사 중…', async () => {
      await workspace.saveAll();
      const report = await checkPublicCriteria(sessionId);
      setResult({ kind: 'test', report, finishedAt: new Date().toISOString() });
    });

  const submit = async (stage: ExamStage, submittedStages: readonly ExamStage[]) => {
    const kind = submitKind(stage, submittedStages);
    if (!(await confirm(submitConfirm(kind)))) {
      return;
    }
    await track(kind === 'final' ? '최종 제출 중…' : '제출 중…', async () => {
      await workspace.saveAll();
      if (kind === 'final') {
        await submitFinal(sessionId);
      } else {
        await submitStage(sessionId, stage);
        setNotice(kind === 'stage1' ? null : '1단계를 다시 제출했습니다.');
      }
      onSubmitted();
    });
  };

  return { result, running, error: failure?.message ?? null, notice, clearSaveError, save, test, submit };
}
