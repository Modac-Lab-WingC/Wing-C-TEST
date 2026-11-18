import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';

import { requestBuild } from '@/features/build/api/build-actions';
import type { BuildRequestOut } from '@/features/build/types/build';
import { FormMessage, type FormMessageValue, LabeledField } from '@/shared/ui/form-parts';
import { messageOf } from '@/shared/utils/error-message';
import { loadRememberedName, rememberName, REVIEWER_NAME_KEY } from '@/shared/utils/remembered-name';

const FALLBACK_ERROR = '요청하지 못했습니다.';

export function BuildRequestAgain({ commonId }: { commonId: string }) {
  const [requester, setRequester] = useState(() => loadRememberedName(REVIEWER_NAME_KEY));
  const [message, setMessage] = useState<FormMessageValue | null>(null);
  const [result, setResult] = useState<BuildRequestOut | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const request = () => {
    const by = requester.trim();
    if (by === '') {
      setMessage({ kind: 'error', text: '요청자 이름을 적으세요.' });
      return;
    }
    rememberName(REVIEWER_NAME_KEY, by);
    setSubmitting(true);
    setMessage(null);
    requestBuild(commonId, by)
      .then(setResult, (reason: unknown) => {
        setMessage({ kind: 'error', text: messageOf(reason, FALLBACK_ERROR) });
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-2">
        <LabeledField label="요청자" className="max-w-xs">
          <Input
            value={requester}
            autoComplete="name"
            onChange={(event) => {
              setRequester(event.target.value);
            }}
          />
        </LabeledField>
        <Button variant="outline" disabled={submitting} onClick={request}>
          같은 공통 과제로 다시 요청
        </Button>
      </div>
      {result !== null && (
        <p role="status" className="text-sm text-muted-foreground">
          {result.created ? '요청했습니다 — ' : '이미 진행 중인 빌드가 있습니다 — '}
          <Link
            to="/builds/$buildId"
            params={{ buildId: result.build.build_id }}
            className="font-mono underline-offset-4 hover:underline"
          >
            {result.build.build_id}
          </Link>
        </p>
      )}
      <FormMessage message={message} />
    </div>
  );
}
