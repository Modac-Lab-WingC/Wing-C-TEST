import { RadioGroup, RadioGroupItem } from '@wing/ui/components/radio-group';
import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';
import { Textarea } from '@wing/ui/components/textarea';
import { cn } from '@wing/ui/lib/utils';

import { ApprovalReviseOptions } from '@/features/spec/components/approval-revise-options';
import { useRunApprovalForm } from '@/features/spec/hooks/use-run-approval-form';
import type { DecisionStatus, PostingCheck, RunView, TaskSpec } from '@/features/spec/types/spec';
import { overlapChoices } from '@/features/spec/utils/run-approval';
import { FormMessage, LabeledField } from '@/shared/ui/form-parts';
import { Notice } from '@/shared/ui/notice';

type ApprovalForm = ReturnType<typeof useRunApprovalForm>;

interface DecisionOption {
  label: string;
  description: string;
  submit: string;
  placeholder: string;
}

const DECISION_ORDER: readonly DecisionStatus[] = ['approved', 'revise', 'rejected'];

const DECISION_OPTIONS: Record<DecisionStatus, DecisionOption> = {
  approved: {
    label: '승인',
    description: '명세를 확정합니다. 승인 전 공통 과제·슬롯도 함께 승인됩니다.',
    submit: '승인하기',
    placeholder: '승인 메모 (선택)',
  },
  revise: {
    label: '수정 요청',
    description: '고칠 점을 적으면 다시 만듭니다.',
    submit: '수정 요청 보내기',
    placeholder: '예: 함정 t1 은 근거 없는 증설로 한정해 주세요.',
  },
  rejected: {
    label: '반려',
    description: '이 지원자 명세를 만들지 않습니다.',
    submit: '반려하기',
    placeholder: '반려 사유 (선택)',
  },
};

function DecisionChoice({
  selected,
  onSelect,
}: {
  selected: DecisionStatus;
  onSelect: (value: DecisionStatus) => void;
}) {
  return (
    <RadioGroup
      aria-label="결정"
      value={selected}
      onValueChange={(value) => {
        const next = DECISION_ORDER.find((status) => status === value);
        if (next) {
          onSelect(next);
        }
      }}
      className="grid gap-2 @lg:col-span-2 @lg:grid-cols-3"
    >
      {DECISION_ORDER.map((status) => (
        <label
          key={status}
          className={cn(
            'flex cursor-pointer flex-col gap-1 rounded-lg border p-3 text-sm',
            status === selected && 'border-primary',
          )}
        >
          <span className="flex items-center gap-2 font-medium">
            <RadioGroupItem value={status} />
            {DECISION_OPTIONS[status].label}
          </span>
          <span className="text-xs text-muted-foreground">{DECISION_OPTIONS[status].description}</span>
        </label>
      ))}
    </RadioGroup>
  );
}

function ApprovalErrorNotice({ error }: { error: string | null | undefined }) {
  return error ? (
    <div className="@lg:col-span-2">
      <Notice tone="risk" title="직전 결정이 거부되었습니다">
        {error}
      </Notice>
    </div>
  ) : null;
}

function CommentField({ form }: { form: ApprovalForm }) {
  const { status, comment } = form.draft;
  return (
    <LabeledField label={status === 'revise' ? '고칠 점 (필수)' : '메모'} className="@lg:col-span-2">
      <Textarea
        rows={3}
        maxLength={4000}
        placeholder={DECISION_OPTIONS[status].placeholder}
        value={comment}
        onChange={(event) => {
          form.change({ comment: event.target.value });
        }}
      />
    </LabeledField>
  );
}

function SubmitRow({ form }: { form: ApprovalForm }) {
  return (
    <div className="flex flex-wrap items-center gap-3 @lg:col-span-2">
      <Button type="submit" disabled={form.submitting}>
        {form.submitting ? '보내는 중…' : DECISION_OPTIONS[form.draft.status].submit}
      </Button>
      <FormMessage message={form.message} />
    </div>
  );
}

function postingChecksOf(view: RunView): PostingCheck[] {
  return view.approval_summary?.comparison?.posting_checks ?? [];
}

export function RunApprovalForm({ view, spec }: { view: RunView; spec: TaskSpec }) {
  const form = useRunApprovalForm(view.run_id);
  return (
    <form
      className="grid gap-3 @lg:grid-cols-2"
      autoComplete="off"
      onSubmit={(event) => {
        event.preventDefault();
        form.submit();
      }}
    >
      <ApprovalErrorNotice error={view.approval_error} />
      <DecisionChoice selected={form.draft.status} onSelect={form.setStatus} />
      <LabeledField label="승인자">
        <Input
          value={form.draft.reviewer}
          maxLength={200}
          onChange={(event) => {
            form.change({ reviewer: event.target.value });
          }}
        />
      </LabeledField>
      {form.draft.status === 'revise' && (
        <ApprovalReviseOptions form={form} spec={spec} choices={overlapChoices(postingChecksOf(view))} />
      )}
      <CommentField form={form} />
      <SubmitRow form={form} />
    </form>
  );
}
