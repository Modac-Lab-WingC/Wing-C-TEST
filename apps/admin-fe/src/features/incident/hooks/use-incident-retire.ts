import { useState } from 'react';

import { retireIncident } from '@/features/incident/api/incidents';
import { incidentErrorText } from '@/features/incident/utils/incident-format';
import type { FormMessageValue } from '@/shared/ui/form-parts';
import { loadRememberedName, rememberName, REVIEWER_NAME_KEY } from '@/shared/utils/remembered-name';

const FALLBACK_ERROR = '보관하지 못했습니다.';

export function useIncidentRetire(incidentId: string, onRetired: () => void) {
  const [open, setOpen] = useState(false);
  const [reviewer, setReviewer] = useState(() => loadRememberedName(REVIEWER_NAME_KEY));
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<FormMessageValue | null>(null);

  const retire = () => {
    if (reviewer.trim() === '' || reason.trim() === '') {
      setMessage({ kind: 'error', text: '보관한 사람과 보관 사유를 모두 적으세요.' });
      return;
    }
    rememberName(REVIEWER_NAME_KEY, reviewer.trim());
    setSubmitting(true);
    setMessage(null);
    retireIncident(incidentId, { reviewer: reviewer.trim(), reason: reason.trim(), at: new Date().toISOString() })
      .then(() => {
        setOpen(false);
        onRetired();
      })
      .catch((error: unknown) => {
        setMessage({ kind: 'error', text: incidentErrorText(error, FALLBACK_ERROR) });
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  return { open, setOpen, reviewer, setReviewer, reason, setReason, submitting, message, retire };
}

export type IncidentRetireState = ReturnType<typeof useIncidentRetire>;
