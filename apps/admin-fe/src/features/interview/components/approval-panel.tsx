import { Checkbox } from '@wing/ui/components/checkbox';
import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';
import { Textarea } from '@wing/ui/components/textarea';
import { useState } from 'react';

import type { InterviewController } from '@/features/interview/hooks/use-interview';
import { type Decision, useInterviewApproval } from '@/features/interview/hooks/use-interview-approval';
import type { ApprovalCurrent, ApprovalView } from '@/features/interview/types/interview';
import { LabeledField } from '@/shared/ui/form-parts';
import { loadRememberedName, rememberName, REVIEWER_NAME_KEY } from '@/shared/utils/remembered-name';
import { Disclosure } from '@/shared/ui/disclosure';
import { LoadingBlock } from '@/shared/ui/loading-block';
import { Notice } from '@/shared/ui/notice';

const COMMENT_MAX = 2000;
const NAME_MAX = 50;

function AwaitingSummary({ view }: { view: ApprovalView }) {
  const problems = view.problems ?? [];
  return (
    <div className="flex flex-col gap-2 text-sm">
      <span className="font-mono text-xs text-muted-foreground">
        {[view.common_id, view.incident_id, view.company_id].filter(Boolean).join(' · ')}
      </span>
      <span>검토 표시 {String(view.review_flag_count ?? 0)}건 — 위 "승인자가 꼭 볼 표시"를 확인했는지 보세요.</span>
      {problems.length > 0 && (
        <Notice tone="risk" title="승인할 수 없습니다 — 반려는 할 수 있습니다">
          <ul className="mt-1 list-disc pl-5">
            {problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        </Notice>
      )}
      {view.error && <p className="text-destructive">{view.error}</p>}
    </div>
  );
}

function ReplaceConfirm({
  current,
  checked,
  onChange,
}: {
  current: ApprovalCurrent;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-2 rounded-lg border border-destructive/50 p-3 text-sm">
      <Checkbox
        checked={checked}
        onCheckedChange={(next) => {
          onChange(next === true);
        }}
      />
      <span>
        이 공고에 이미 승인된 인터뷰 과제가 있습니다 (<span className="font-mono">{current.common_id}</span>
        {current.approved_by ? ` · ${current.approved_by}` : ''}). 이 과제로 <strong>교체</strong>합니다.
      </span>
    </label>
  );
}

function DecisionForm({
  view,
  disabled,
  onDecide,
}: {
  view: ApprovalView;
  disabled: boolean;
  onDecide: (decision: Decision) => void;
}) {
  const [reviewer, setReviewer] = useState(() => loadRememberedName(REVIEWER_NAME_KEY));
  const [comment, setComment] = useState('');
  const [replace, setReplace] = useState(false);
  const current = view.current ?? null;
  const named = reviewer.trim() !== '';
  const canApprove = named && (view.problems ?? []).length === 0 && (current === null || replace);
  const send = (status: Decision['status']) => {
    rememberName(REVIEWER_NAME_KEY, reviewer.trim());
    onDecide({
      status,
      reviewer: reviewer.trim(),
      comment: comment.trim() === '' ? null : comment.trim(),
      replaces: status === 'approved' && current !== null ? current.common_id : null,
    });
  };
  return (
    <div className="flex flex-col gap-3">
      {current !== null && <ReplaceConfirm current={current} checked={replace} onChange={setReplace} />}
      <LabeledField label="승인자">
        <Input
          className="w-48 text-foreground"
          maxLength={NAME_MAX}
          value={reviewer}
          onChange={(event) => {
            setReviewer(event.target.value);
          }}
        />
      </LabeledField>
      <LabeledField label="사유 (반려면 필수 — 다음 과제 생성의 수정 요청이 됩니다)">
        <Textarea
          rows={3}
          maxLength={COMMENT_MAX}
          className="text-foreground"
          value={comment}
          onChange={(event) => {
            setComment(event.target.value);
          }}
        />
      </LabeledField>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={disabled || !canApprove}
          onClick={() => {
            send('approved');
          }}
        >
          승인 — 이 공고 지원자 전원이 받을 과제로 확정
        </Button>
        <Button
          type="button"
          variant="destructive"
          disabled={disabled || !named || comment.trim() === ''}
          onClick={() => {
            send('rejected');
          }}
        >
          반려
        </Button>
      </div>
    </div>
  );
}

function ApprovalBody({ controller }: { controller: InterviewController }) {
  const approval = useInterviewApproval(controller, true);
  const { data, error } = approval.view;
  const disabled = controller.busy !== null || controller.readOnly;
  return (
    <div className="flex flex-col gap-3">
      {approval.message !== null && <p className="text-sm text-destructive">{approval.message}</p>}
      {error !== null && <p className="text-sm text-destructive">{error}</p>}
      {data === null && error === null && <LoadingBlock label="승인 대기를 시작하는 중" rows={2} />}
      {data !== null && <AwaitingSummary view={data} />}
      {data?.state === 'awaiting' && <DecisionForm view={data} disabled={disabled} onDecide={approval.decide} />}
      <div>
        <Button type="button" size="xs" variant="ghost" disabled={disabled} onClick={approval.refresh}>
          승인 상태 다시 보기
        </Button>
      </div>
    </div>
  );
}

export function ApprovalPanel({ controller }: { controller: InterviewController }) {
  const [open, setOpen] = useState(false);
  return (
    <Disclosure
      id="interview-approval"
      className="rounded-lg border-2 border-primary/40 p-3"
      onOpenChange={setOpen}
      summaryClassName="text-sm font-semibold"
      summary="⑨ 승인하기"
    >
      <div className="mt-3">{open && <ApprovalBody controller={controller} />}</div>
    </Disclosure>
  );
}
