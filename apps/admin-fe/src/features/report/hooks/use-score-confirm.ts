import { useRouter } from '@tanstack/react-router';
import { useState } from 'react';

import { confirmScores } from '@/features/report/api/get-reports';
import type { CandidateReport, ConfirmedScore, RubricScore } from '@/features/report/types/report';

export interface ScoreDraft {
  score: number | null;
  editReason: string;
}

export interface ConfirmNotice {
  kind: 'error' | 'info';
  text: string;
}

const MISSING_REASON_NOTICE: ConfirmNotice = {
  kind: 'error',
  text: 'AI 점수와 다르게 고른 역량에는 수정 사유를 적어 주세요.',
};

const NOT_SCORED_NOTICE: ConfirmNotice = {
  kind: 'error',
  text: 'AI 채점 결과가 없어 확정할 수 없습니다.',
};

const SAVED_NOTICE: ConfirmNotice = {
  kind: 'info',
  text: '확정 점수를 저장했습니다.',
};

const RESCORE_NOTICE: ConfirmNotice = {
  kind: 'info',
  text: '다시 채점은 아직 연결되지 않았습니다.',
};

function draftFor(criterion: RubricScore, confirmedScores: ConfirmedScore[] | null): ScoreDraft {
  const confirmed = confirmedScores?.find((item) => item.criterionId === criterion.criterionId);
  if (confirmed) {
    return { score: confirmed.score, editReason: confirmed.editReason };
  }
  return { score: criterion.aiScore, editReason: '' };
}

function needsReason(criterion: RubricScore, draft: ScoreDraft | undefined): boolean {
  if (!draft) {
    return false;
  }
  return draft.score !== criterion.aiScore && draft.editReason.trim() === '';
}

export function useScoreConfirm(report: CandidateReport) {
  const router = useRouter();
  const criteria = [...report.resultScores, ...report.processScores];
  const [drafts, setDrafts] = useState<Record<string, ScoreDraft | undefined>>(() =>
    Object.fromEntries(
      criteria.map((criterion) => [criterion.criterionId, draftFor(criterion, report.confirmedScores)]),
    ),
  );
  const [missingReasonIds, setMissingReasonIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<ConfirmNotice | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const updateDraft = (criterionId: string, patch: Partial<ScoreDraft>) => {
    setDrafts((previous) => {
      const current = previous[criterionId] ?? { score: null, editReason: '' };
      return { ...previous, [criterionId]: { ...current, ...patch } };
    });
    setMissingReasonIds((previous) => previous.filter((id) => id !== criterionId));
    setNotice(null);
  };

  const save = async (scoringVersion: number) => {
    setIsSaving(true);
    try {
      await confirmScores(report.sessionId, {
        scoringVersion,
        scores: report.processScores.map((criterion) => ({
          criterionId: criterion.criterionId,
          score: drafts[criterion.criterionId]?.score ?? null,
          editReason: drafts[criterion.criterionId]?.editReason ?? '',
        })),
      });
      setNotice(SAVED_NOTICE);
      await router.invalidate();
    } catch (error) {
      setNotice({ kind: 'error', text: error instanceof Error ? error.message : String(error) });
    } finally {
      setIsSaving(false);
    }
  };

  const checkReady = (): boolean => {
    const missing = criteria
      .filter((criterion) => needsReason(criterion, drafts[criterion.criterionId]))
      .map((criterion) => criterion.criterionId);
    setMissingReasonIds(missing);
    if (missing.length > 0) {
      setNotice(MISSING_REASON_NOTICE);
      return false;
    }
    if (report.aiScoring?.status !== 'scored') {
      setNotice(NOT_SCORED_NOTICE);
      return false;
    }
    return true;
  };

  const confirm = async () => {
    if (report.aiScoring?.status === 'scored') {
      await save(report.aiScoring.version);
    }
  };

  const requestRescore = () => {
    setNotice(RESCORE_NOTICE);
  };

  return { criteria, drafts, missingReasonIds, notice, isSaving, updateDraft, checkReady, confirm, requestRescore };
}
