import { Button } from '@wing/ui/components/button';

import { deleteInterview } from '@/features/interview/api/interviews';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import { canDeleteInterview, INTERVIEW_DELETE_CONFIRM } from '@/features/interview/utils/interview-delete';
import { isTaskApiNotFound } from '@/shared/api/task-api-client';

function ignoreRetry(): undefined {
  return undefined;
}

interface DeleteInterviewButtonProps {
  controller: InterviewController;
  onDeleted: () => void;
}

export function DeleteInterviewButton({ controller, onDeleted }: DeleteInterviewButtonProps) {
  const { interview } = controller;
  if (!canDeleteInterview(interview.stage) || controller.generating) {
    return null;
  }
  const remove = () => {
    if (!window.confirm(INTERVIEW_DELETE_CONFIRM)) {
      return;
    }
    controller.setBusy({ label: '삭제하는 중', since: Date.now() });
    deleteInterview(interview.interview_id).then(onDeleted, (reason: unknown) => {
      controller.setBusy(null);
      if (isTaskApiNotFound(reason)) {
        onDeleted();
        return;
      }
      controller.fail(reason, ignoreRetry);
    });
  };
  return (
    <Button type="button" variant="ghost" size="sm" disabled={controller.busy !== null} onClick={remove}>
      인터뷰 삭제
    </Button>
  );
}
