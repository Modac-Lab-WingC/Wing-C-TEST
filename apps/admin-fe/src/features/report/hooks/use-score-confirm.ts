import { useState } from 'react';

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

const SAVED_NOTICE: ConfirmNotice = {
  kind: 'info',
  text: '확정했습니다. 지금은 화면에만 반영되고, 서버를 연결하면 저장됩니다.',
};

const RESCORE_NOTICE: ConfirmNotice = {
  kind: 'info',
  text: '다시 채점은 서버를 연결한 뒤에 동작합니다.',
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
  const criteria = [...report.resultScores, ...report.processScores];
  const [drafts, setDrafts] = useState<Record<string, ScoreDraft | undefined>>(() =>
    Object.fromEntries(
      criteria.map((criterion) => [criterion.criterionId, draftFor(criterion, report.confirmedScores)]),
    ),
  );
  const [missingReasonIds, setMissingReasonIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<ConfirmNotice | null>(null);

  const updateDraft = (criterionId: string, patch: Partial<ScoreDraft>) => {
    setDrafts((previous) => {
      const current = previous[criterionId] ?? { score: null, editReason: '' };
      return { ...previous, [criterionId]: { ...current, ...patch } };
    });
    setMissingReasonIds((previous) => previous.filter((id) => id !== criterionId));
    setNotice(null);
  };

  const confirm = () => {
    const missing = criteria
      .filter((criterion) => needsReason(criterion, drafts[criterion.criterionId]))
      .map((criterion) => criterion.criterionId);
    setMissingReasonIds(missing);
    setNotice(missing.length > 0 ? MISSING_REASON_NOTICE : SAVED_NOTICE);
  };

  const requestRescore = () => {
    setNotice(RESCORE_NOTICE);
  };

  return { criteria, drafts, missingReasonIds, notice, updateDraft, confirm, requestRescore };
}
