import { Button } from '@wing/ui/components/button';

import { chooseIncidentSource } from '@/features/interview/api/interviews';
import { IncidentSourcesPanel } from '@/features/interview/components/incident-sources-panel';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import type { InterviewStage } from '@/features/interview/types/interview';

const SWITCH_STAGES: ReadonlySet<InterviewStage> = new Set(['incident_review', 'competencies', 'task_review']);
const KEEP_NOTE = '인터뷰 사례로 돌아가면 ③ 사례 대화를 이어서 합니다(대화는 남아 있습니다).';
const CLEAR_NOTE = '바꾸거나 돌아가면 고른 역량과 만든 과제는 비워집니다.';
const BACK_CONFIRM =
  '인터뷰 사례로 돌아갑니다 — 고른 역량과 만든 과제가 비워집니다. 사례 대화는 남아 있습니다. 계속할까요?';
const SWITCH_CONFIRM = '다른 사례로 바꿉니다 — 고른 역량과 만든 과제가 비워집니다. 계속할까요?';

export function ReturnToInterviewButton({
  controller,
  confirmText,
}: {
  controller: InterviewController;
  confirmText: string | null;
}) {
  const disabled = controller.busy !== null || controller.readOnly;
  const back = () => {
    if (confirmText !== null && !window.confirm(confirmText)) {
      return;
    }
    void controller.run('인터뷰 사례로 돌아가는 중', (revision) =>
      chooseIncidentSource(controller.interview.interview_id, { revision, source: 'known_problem' }),
    );
  };
  return (
    <Button type="button" variant="outline" size="sm" className="w-fit" disabled={disabled} onClick={back}>
      인터뷰 사례로 돌아가기
    </Button>
  );
}

export function PickedCaseSwitch({ controller }: { controller: InterviewController }) {
  const { interview } = controller;
  if (interview.incident_source === 'known_problem' || !SWITCH_STAGES.has(interview.stage)) {
    return null;
  }
  const clears = interview.stage !== 'incident_review';
  return (
    <div className="flex flex-col gap-2 rounded-lg border p-3">
      <p className="text-sm font-medium">
        고른 사례 바꾸기
        {interview.incident_draft !== null && (
          <span className="font-normal text-muted-foreground"> — 지금 사례: {interview.incident_draft.title}</span>
        )}
      </p>
      <p className="text-xs text-muted-foreground">
        {KEEP_NOTE}
        {clears && ` ${CLEAR_NOTE}`}
      </p>
      <ReturnToInterviewButton controller={controller} confirmText={clears ? BACK_CONFIRM : null} />
      <IncidentSourcesPanel
        controller={controller}
        summary="다른 사례로 바꾸기"
        confirmText={clears ? SWITCH_CONFIRM : null}
      />
    </div>
  );
}
