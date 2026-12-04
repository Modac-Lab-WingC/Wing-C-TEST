import { IncidentSourcesPanel } from '@/features/interview/components/incident-sources-panel';
import { ReturnToInterviewButton } from '@/features/interview/components/picked-case-switch';
import { type BackTarget, RevisePanel } from '@/features/interview/components/revise-panel';
import type { InterviewController } from '@/features/interview/hooks/use-interview';

const INTERVIEW_CASE_TARGETS: readonly BackTarget[] = ['incident', 'project'];
const PICKED_CASE_TARGETS: readonly BackTarget[] = ['project'];

export function CaseChangePanel({ controller }: { controller: InterviewController }) {
  const picked = controller.interview.incident_source !== 'known_problem';
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground">
        같은 사례로는 이어서 해도 결과가 같습니다. 사례를 바꾼 뒤 다시 만드세요 — 바꾸면 멈춘 과제 만들기는 버립니다.
      </p>
      {picked && <ReturnToInterviewButton controller={controller} confirmText={null} />}
      <IncidentSourcesPanel controller={controller} summary="이미 있는 사례로 바꾸기" />
      <RevisePanel
        controller={controller}
        only={picked ? PICKED_CASE_TARGETS : INTERVIEW_CASE_TARGETS}
        summary="인터뷰 사례를 고치거나 처음부터 다시 하기"
      />
    </div>
  );
}
