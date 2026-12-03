import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';
import { useState } from 'react';

import { confirmIncident, validateIncident } from '@/features/interview/api/interviews';
import { AnswerValidationPanel } from '@/features/interview/components/answer-validation-panel';
import {
  IncidentChecks,
  IncidentNotes,
  IncidentReviewFields,
  KnownCaseAnswers,
} from '@/features/interview/components/incident-review-fields';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import { useStepDraft } from '@/features/interview/hooks/use-step-draft';
import type { PublicIncident } from '@/features/interview/types/interview';
import { applyIncidentValues, incidentEdited, incidentValues } from '@/features/interview/utils/incident-edit';
import { LabeledField } from '@/shared/ui/form-parts';
import { Placeholder } from '@/shared/ui/page-section';
import { loadRememberedName, rememberName, REVIEWER_NAME_KEY } from '@/shared/utils/remembered-name';

const REVIEW_STEP = 6;
const NAME_MAX = 50;

function confirmBlocker(picked: boolean, edited: boolean, passed: boolean, reviewer: string): string | null {
  if (edited) {
    return '고친 내용은 다시 검증한 뒤에 확인할 수 있습니다.';
  }
  if (!picked && !passed) {
    return '검증을 통과해야 확인할 수 있습니다. 내용을 고치고 다시 검증하세요.';
  }
  return reviewer.trim() === '' ? '확인한 사람 이름을 적으세요.' : null;
}

function EditActions({
  disabled,
  edited,
  onValidate,
  onReset,
}: {
  disabled: boolean;
  edited: boolean;
  onValidate: () => void;
  onReset: () => void;
}) {
  return (
    <>
      <Button type="button" variant="outline" disabled={disabled} onClick={onValidate}>
        다시 검증
      </Button>
      <Button type="button" variant="ghost" disabled={disabled || !edited} onClick={onReset}>
        고친 것 되돌리기
      </Button>
    </>
  );
}

function ReviewBody({ controller, incident }: { controller: InterviewController; incident: PublicIncident }) {
  const { interview } = controller;
  const picked = interview.incident_source !== 'known_problem';
  const draft = useStepDraft(controller, REVIEW_STEP, incidentValues(incident));
  const [reviewer, setReviewer] = useState(() => loadRememberedName(REVIEWER_NAME_KEY));
  const disabled = controller.busy !== null || controller.readOnly;
  const locked = disabled || picked;
  const edited = !picked && incidentEdited(incident, draft.values);
  const blocker = confirmBlocker(picked, edited, interview.answer_validation?.passed === true, reviewer);
  const validate = () => {
    void controller.run('사례·답안을 다시 검증하는 중', (revision) =>
      validateIncident(interview.interview_id, { revision, incident: applyIncidentValues(incident, draft.values) }),
    );
  };
  const confirm = () => {
    draft.cancelSave();
    rememberName(REVIEWER_NAME_KEY, reviewer.trim());
    void controller.run('사례를 확인하는 중', (revision) =>
      confirmIncident(interview.interview_id, { revision, incident, reviewer: reviewer.trim() }),
    );
  };
  const change = (key: string, value: string) => {
    draft.change(key, value);
  };
  return (
    <div className="flex flex-col gap-4">
      {picked && <p className="text-sm text-muted-foreground">고른 사례는 고칠 수 없습니다. 받은 그대로 확인합니다.</p>}
      <IncidentChecks checks={interview.incident_checks} />
      <IncidentReviewFields values={draft.values} disabled={locked} onChange={change} />
      <IncidentNotes notes={incident.notes} />
      <KnownCaseAnswers incident={incident} values={draft.values} disabled={locked} onChange={change} />
      {!picked && <AnswerValidationPanel validation={interview.answer_validation} />}
      <div className="flex flex-wrap items-end gap-3">
        {!picked && (
          <EditActions
            disabled={disabled}
            edited={edited}
            onValidate={validate}
            onReset={() => {
              draft.reset(incidentValues(incident));
            }}
          />
        )}
        <LabeledField label="확인한 사람">
          <Input
            className="w-40 text-foreground"
            maxLength={NAME_MAX}
            value={reviewer}
            onChange={(event) => {
              setReviewer(event.target.value);
            }}
          />
        </LabeledField>
        <Button type="button" disabled={disabled || blocker !== null} onClick={confirm}>
          이 사례·답안으로 확인
        </Button>
      </div>
      {blocker !== null && <p className="text-xs text-muted-foreground">{blocker}</p>}
    </div>
  );
}

export function IncidentReviewStep({ controller }: { controller: InterviewController }) {
  const incident = controller.interview.incident_draft;
  if (incident === null) {
    return <Placeholder>정리된 사례가 없습니다. 페이지를 다시 불러오세요.</Placeholder>;
  }
  return <ReviewBody key={incident.incident_id} controller={controller} incident={incident} />;
}
