import { Checkbox } from '@wing/ui/components/checkbox';
import { Button } from '@wing/ui/components/button';
import { useEffect, useRef } from 'react';

import { sendTrap } from '@/features/interview/api/interviews';
import { DraftField } from '@/features/interview/components/draft-field';
import { PseudonymText } from '@/features/interview/components/interview-parts';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import { useStepDraft } from '@/features/interview/hooks/use-step-draft';
import type { Interview, TrapRequest } from '@/features/interview/types/interview';
import { Notice } from '@/shared/ui/notice';

const TRAP_STEP = 4;

const TRAP_FIELDS = [
  { key: 'attempted_fix', label: '처음에 시도한 대응', hint: '예: 앱의 자동 재시도를 껐다' },
  { key: 'observed_result', label: '그때 본 결과', hint: '예: 통신 실패 뒤 주문이 완료되지 않았다' },
  { key: 'why_failed', label: '통하지 않은 이유', hint: '예: 실제 통신 실패에서 복구가 막혔다' },
] as const;

type TrapValues = ReturnType<typeof trapValues>;

function trapValues(saved: Interview['trap_answers']) {
  return {
    attempted_fix: saved?.attempted_fix ?? '',
    observed_result: saved?.observed_result ?? '',
    why_failed: saved?.why_failed ?? '',
    unknown: saved?.unknown ?? false,
  };
}

function trapRequest(revision: number, values: TrapValues): TrapRequest {
  return {
    revision,
    attempted_fix: values.attempted_fix.trim(),
    observed_result: values.observed_result.trim(),
    why_failed: values.why_failed.trim(),
    unknown: values.unknown,
  };
}

function sentBackReason(interview: Interview): string | null {
  if (interview.trap_answers == null) {
    return null;
  }
  const last = interview.incident_messages?.at(-1);
  return last?.role === 'assistant' ? last.text : null;
}

export function TrapStep({ controller }: { controller: InterviewController }) {
  const { interview } = controller;
  const draft = useStepDraft(controller, TRAP_STEP, trapValues(interview.trap_answers));
  const { values } = draft;
  const latestValues = useRef(values);
  useEffect(() => {
    latestValues.current = values;
  }, [values]);
  const disabled = controller.busy !== null || controller.readOnly;
  const complete = values.unknown || TRAP_FIELDS.every((field) => values[field.key].trim() !== '');
  const reason = sentBackReason(interview);
  const submit = () => {
    void controller.run('처음 대응을 저장하는 중', (revision) => {
      draft.cancelSave();
      return sendTrap(interview.interview_id, trapRequest(revision, latestValues.current));
    });
  };
  return (
    <div className="flex flex-col gap-3">
      {reason !== null && (
        <Notice tone="info" title="사례 대화에서 처음 대응 단계로 돌아왔습니다">
          <PseudonymText text={reason} />
        </Notice>
      )}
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
          다음
        </Button>
      </div>
    </div>
  );
}
