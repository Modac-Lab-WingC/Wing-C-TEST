import { Checkbox } from '@wing/ui/components/checkbox';
import { Button } from '@wing/ui/components/button';

import { sendTrap } from '@/features/interview/api/interviews';
import { DraftField } from '@/features/interview/components/draft-field';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import { useStepDraft } from '@/features/interview/hooks/use-step-draft';
import type { Interview } from '@/features/interview/types/interview';

const TRAP_STEP = 4;

const TRAP_FIELDS = [
  { key: 'attempted_fix', label: '처음에 시도한 대응', hint: '예: 앱의 자동 재시도를 껐다' },
  { key: 'observed_result', label: '그때 본 결과', hint: '예: 통신 실패 뒤 주문이 완료되지 않았다' },
  { key: 'why_failed', label: '통하지 않은 이유', hint: '예: 실제 통신 실패에서 복구가 막혔다' },
] as const;

function trapValues(saved: Interview['trap_answers']) {
  return {
    attempted_fix: saved?.attempted_fix ?? '',
    observed_result: saved?.observed_result ?? '',
    why_failed: saved?.why_failed ?? '',
    unknown: saved?.unknown ?? false,
  };
}

export function TrapStep({ controller }: { controller: InterviewController }) {
  const draft = useStepDraft(controller, TRAP_STEP, trapValues(controller.interview.trap_answers));
  const { values } = draft;
  const disabled = controller.busy !== null || controller.readOnly;
  const complete = values.unknown || TRAP_FIELDS.every((field) => values[field.key].trim() !== '');
  const submit = () => {
    draft.cancelSave();
    void controller.run('처음 대응을 저장하는 중', (revision) =>
      sendTrap(controller.interview.interview_id, {
        revision,
        attempted_fix: values.attempted_fix.trim(),
        observed_result: values.observed_result.trim(),
        why_failed: values.why_failed.trim(),
        unknown: values.unknown,
      }),
    );
  };
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        처음에 했다가 통하지 않은 대응을 적습니다. 지원자가 빠지기 쉬운 함정이 됩니다.
      </p>
      {TRAP_FIELDS.map((field) => (
        <DraftField
          key={field.key}
          label={field.label}
          hint={field.hint}
          value={values[field.key]}
          disabled={disabled || values.unknown}
          onChange={(value) => {
            draft.change(field.key, value);
          }}
        />
      ))}
      <label className="flex items-center gap-1.5 text-sm">
        <Checkbox
          checked={values.unknown}
          disabled={disabled}
          onCheckedChange={(checked) => {
            draft.change('unknown', checked === true);
          }}
        />
        모릅니다 (칸을 비워도 됩니다)
      </label>
      <div>
        <Button type="button" disabled={disabled || !complete} onClick={submit}>
          다음 — 성공 기준
        </Button>
      </div>
    </div>
  );
}
