import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';

import { createIncident, listSubs } from '@/features/incident/api/incidents';
import type { IncidentListField, IncidentTextField } from '@/features/incident/types/incident';
import {
  blockedFieldsOf,
  draftProblem,
  emptyDraft,
  type IncidentDraft,
  toCreateRequest,
} from '@/features/incident/utils/incident-draft';
import { incidentErrorText } from '@/features/incident/utils/incident-format';
import { taskApiErrorCode } from '@/shared/api/task-api-client';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';
import type { FormMessageValue } from '@/shared/ui/form-parts';
import { messageOf } from '@/shared/utils/error-message';
import { loadRememberedName, rememberName, REVIEWER_NAME_KEY } from '@/shared/utils/remembered-name';

const FALLBACK_ERROR = '사례를 등록하지 못했습니다.';

export type IncidentFormStep = 'edit' | 'review';

export function useIncidentForm(companyId: string) {
  const navigate = useNavigate();
  const subs = useAsyncResource('posting-subs', (signal) => listSubs(signal));
  const [draft, setDraft] = useState<IncidentDraft>(() => emptyDraft(loadRememberedName(REVIEWER_NAME_KEY)));
  const [step, setStep] = useState<IncidentFormStep>('edit');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<FormMessageValue | null>(null);
  const [blockedFields, setBlockedFields] = useState<string[]>([]);

  const change = (patch: Partial<Pick<IncidentDraft, 'sub' | 'title' | 'submittedBy'>>) => {
    setDraft((previous) => ({ ...previous, ...patch }));
  };
  const changeText = (key: IncidentTextField, value: string) => {
    setDraft((previous) => ({ ...previous, texts: { ...previous.texts, [key]: value } }));
  };
  const changeList = (key: IncidentListField, value: string) => {
    setDraft((previous) => ({ ...previous, lists: { ...previous.lists, [key]: value } }));
  };

  const review = () => {
    const problem = draftProblem(draft);
    setMessage(problem === null ? null : { kind: 'error', text: problem });
    if (problem === null) {
      setStep('review');
    }
  };

  const submit = () => {
    rememberName(REVIEWER_NAME_KEY, draft.submittedBy.trim());
    setSubmitting(true);
    setMessage(null);
    createIncident(toCreateRequest(draft, companyId))
      .then((created) => {
        void navigate({
          to: '/companies/$companyId/incidents/$incidentId',
          params: { companyId, incidentId: created.incident_id },
        });
      })
      .catch((reason: unknown) => {
        const blocked = taskApiErrorCode(reason) === 'incident_content_blocked';
        setBlockedFields(blocked ? blockedFieldsOf(messageOf(reason, '')) : []);
        setMessage({ kind: 'error', text: incidentErrorText(reason, FALLBACK_ERROR) });
        setStep('edit');
        setSubmitting(false);
      });
  };

  return {
    subs,
    draft,
    change,
    changeText,
    changeList,
    step,
    backToEdit: () => {
      setStep('edit');
    },
    review,
    submit,
    submitting,
    message,
    blockedFields,
  };
}

export type IncidentFormState = ReturnType<typeof useIncidentForm>;
