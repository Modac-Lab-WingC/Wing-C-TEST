import { Checkbox } from '@wing/ui/components/checkbox';
import type { useRunApprovalForm } from '@/features/spec/hooks/use-run-approval-form';
import {
  REVISE_TARGET_OPTIONS,
  SELECT_ONLY_LABEL,
  SOURCE_LABEL,
  TASK_KIND_LABEL,
} from '@/features/spec/constants/spec-labels';
import type { PostingCheck, ReviseTarget, TaskKind, TaskSpec } from '@/features/spec/types/spec';
import { NO_SLOT, type OverlapChoices } from '@/features/spec/utils/run-approval';
import { LabeledField, NativeSelect } from '@/shared/ui/form-parts';

type ApprovalForm = ReturnType<typeof useRunApprovalForm>;

const TASK_KINDS = Object.keys(TASK_KIND_LABEL) as TaskKind[];
const SLOT_TITLE_PREVIEW = 28;

function isReviseTarget(value: string): value is ReviseTarget {
  return REVISE_TARGET_OPTIONS.some((option) => option.value === value);
}

function isTaskKind(value: string): value is TaskKind {
  return (TASK_KINDS as string[]).includes(value);
}

interface OverlapGroupProps {
  title: string;
  checks: PostingCheck[];
  tag: (check: PostingCheck) => string;
  selected: string[];
  onToggle: (competencyId: string, checked: boolean) => void;
}

function OverlapGroup({ title, checks, tag, selected, onToggle }: OverlapGroupProps) {
  if (checks.length === 0) {
    return null;
  }
  return (
    <fieldset className="flex flex-col gap-1 @lg:col-span-2">
      <legend className="text-xs font-medium text-muted-foreground">{title}</legend>
      {checks.map((check) => (
        <label key={check.competency_id} className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={selected.includes(check.competency_id)}
            onCheckedChange={(checked) => {
              onToggle(check.competency_id, checked === true);
            }}
          />
          {check.label}
          <span className="text-xs text-muted-foreground">{tag(check)}</span>
        </label>
      ))}
    </fieldset>
  );
}

function ReassignOptions({ form, spec }: { form: ApprovalForm; spec: TaskSpec }) {
  const assignments = spec.slot_assignments ?? [];
  const slots = (spec.common_tasks ?? []).flatMap((task) => task.slots ?? []);
  if (assignments.length === 0) {
    return null;
  }
  return (
    <fieldset className="flex flex-col gap-1 @lg:col-span-2">
      <legend className="text-xs font-medium text-muted-foreground">슬롯 배정 바꾸기 (선택)</legend>
      {assignments.map((assignment) => (
        <label key={assignment.claim_id} className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-mono text-xs">{assignment.claim_id}</span>
          <NativeSelect
            value={form.draft.reassign[assignment.claim_id] ?? ''}
            onChange={(event) => {
              form.reassign(assignment.claim_id, event.target.value);
            }}
          >
            <option value="">규칙대로 ({assignment.slot_id ?? '슬롯 없음'})</option>
            {slots.map((slot) => (
              <option key={slot.task_id} value={slot.task_id}>
                {slot.task_id} · {(slot.title ?? '').slice(0, SLOT_TITLE_PREVIEW)}
              </option>
            ))}
            <option value={NO_SLOT}>슬롯 없이 면접 질문만</option>
          </NativeSelect>
        </label>
      ))}
    </fieldset>
  );
}

interface ReviseOptionsProps {
  form: ApprovalForm;
  spec: TaskSpec;
  choices: OverlapChoices;
}

export function ApprovalReviseOptions({ form, spec, choices }: ReviseOptionsProps) {
  const currentKind = spec.common_tasks?.[0]?.task_kind ?? 'incident';
  return (
    <>
      <LabeledField label="무엇을 다시 만들까">
        <NativeSelect
          value={form.draft.reviseTarget}
          onChange={(event) => {
            if (isReviseTarget(event.target.value)) {
              form.change({ reviseTarget: event.target.value });
            }
          }}
        >
          {REVISE_TARGET_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
      </LabeledField>
      <LabeledField label="공통 과제 유형">
        <NativeSelect
          value={form.draft.taskKind}
          onChange={(event) => {
            form.change({ taskKind: isTaskKind(event.target.value) ? event.target.value : '' });
          }}
        >
          <option value="">유지 (지금: {TASK_KIND_LABEL[currentKind]})</option>
          {TASK_KINDS.filter((kind) => kind !== currentKind).map((kind) => (
            <option key={kind} value={kind}>
              {TASK_KIND_LABEL[kind]}으로 바꾸기 (공고 단위 새 판)
            </option>
          ))}
        </NativeSelect>
      </LabeledField>
      <ReassignOptions form={form} spec={spec} />
      <OverlapGroup
        title="겹침 낮추기 (선택) — 관련 경험으로 내리고 경험 검증을 다시 만듭니다"
        checks={choices.lowerable}
        tag={(check) => (check.source ? SOURCE_LABEL[check.source] : '선택 경로')}
        selected={form.draft.lower}
        onToggle={(id, checked) => {
          form.toggleOverlap('lower', id, checked);
        }}
      />
      <OverlapGroup
        title="다시 겹침으로 (선택) — 낮춘 역량을 대조 규칙대로 되돌리고 경험 검증을 다시 만듭니다"
        checks={choices.restorable}
        tag={() => '승인자가 내림'}
        selected={form.draft.restore}
        onToggle={(id, checked) => {
          form.toggleOverlap('restore', id, checked);
        }}
      />
      <OverlapGroup
        title="겹침으로 올리기 (선택) — 선택만 일치한 역량을 겹침으로 두고 경험 검증을 다시 만듭니다"
        checks={choices.promotable}
        tag={() => SELECT_ONLY_LABEL}
        selected={form.draft.promote}
        onToggle={(id, checked) => {
          form.toggleOverlap('promote', id, checked);
        }}
      />
    </>
  );
}
