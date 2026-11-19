import { Button } from '@wing/ui/components/button';

import { discardInterview } from '@/features/interview/api/interviews';
import type { InterviewController } from '@/features/interview/hooks/use-interview';

export function DiscardButton({ controller }: { controller: InterviewController }) {
  if (controller.readOnly) {
    return null;
  }
  const discard = () => {
    if (
      !window.confirm('인터뷰를 폐기합니다. 이름 대응표·임시 저장·과제 초안이 지워지고 되돌릴 수 없습니다. 계속할까요?')
    ) {
      return;
    }
    void controller.run('폐기하는 중', () => discardInterview(controller.interview.interview_id));
  };
  return (
    <Button type="button" variant="ghost" size="sm" disabled={controller.busy !== null} onClick={discard}>
      인터뷰 폐기
    </Button>
  );
}
