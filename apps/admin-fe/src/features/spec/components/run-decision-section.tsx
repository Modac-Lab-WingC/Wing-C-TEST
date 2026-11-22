import { Button } from '@wing/ui/components/button';
import type { ReactNode } from 'react';

import { RunApprovalForm } from '@/features/spec/components/run-approval-form';
import { RunStoppedPanel } from '@/features/spec/components/run-stopped-panel';
import { RESUMABLE_RUN_STATUSES, SPEC_SECTION_IDS } from '@/features/spec/constants/spec-labels';
import type { RunView, TaskSpec } from '@/features/spec/types/spec';
import { displayName } from '@/shared/utils/display-name';
import { downloadJson } from '@/shared/utils/download-json';
import { Notice } from '@/shared/ui/notice';
import { PageSection } from '@/shared/ui/page-section';

const DATE_TIME_FORMAT = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short' });

function ApprovedPanel({ spec, buildRequests }: { spec: TaskSpec; buildRequests: ReactNode }) {
  const approval = spec.approval;
  const detail = approval
    ? [displayName(approval.reviewer), DATE_TIME_FORMAT.format(new Date(approval.at)), approval.comment]
        .filter(Boolean)
        .join(' · ')
    : '';
  return (
    <>
      <Notice tone="ok" title="승인되어 확정되었습니다">
        {detail}
      </Notice>
      <div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            downloadJson(`${spec.spec_id || 'task_spec'}.json`, spec);
          }}
        >
          명세 JSON 내려받기
        </Button>
      </div>
      {buildRequests}
    </>
  );
}

function DecisionBody({
  view,
  spec,
  buildRequests,
}: {
  view: RunView;
  spec: TaskSpec | null;
  buildRequests: ReactNode;
}) {
  if (view.status === 'done' && spec?.approval) {
    return <ApprovedPanel spec={spec} buildRequests={buildRequests} />;
  }
  if (view.status === 'rejected') {
    return (
      <Notice tone="risk" title="반려되었습니다">
        이 실행은 더 진행하지 않습니다.
      </Notice>
    );
  }
  if (RESUMABLE_RUN_STATUSES.includes(view.status)) {
    return <RunStoppedPanel view={view} />;
  }
  if (view.status !== 'awaiting_approval' || spec === null) {
    return (
      <Notice tone="info" title="아직 승인할 단계가 아닙니다">
        명세 초안이 나오면 여기서 승인하거나 수정을 요청합니다.
      </Notice>
    );
  }
  return <RunApprovalForm view={view} spec={spec} />;
}

interface RunDecisionSectionProps {
  view: RunView;
  spec: TaskSpec | null;
  buildRequests: ReactNode;
}

export function RunDecisionSection({ view, spec, buildRequests }: RunDecisionSectionProps) {
  return (
    <PageSection id={SPEC_SECTION_IDS.decision} title="승인">
      <DecisionBody view={view} spec={spec} buildRequests={buildRequests} />
    </PageSection>
  );
}
