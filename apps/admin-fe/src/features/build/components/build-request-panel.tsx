import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';

import { requestBuild } from '@/features/build/api/build-actions';
import { BuildStageProgress } from '@/features/build/components/build-stage-progress';
import { BuildStatusBadge } from '@/features/build/components/build-status-badge';
import { useLatestBuild } from '@/features/build/hooks/use-latest-build';
import type { BuildTaskRef } from '@/features/build/types/build';
import { Eyebrow } from '@/shared/ui/page-section';
import { FormMessage, type FormMessageValue, LabeledField } from '@/shared/ui/form-parts';
import { messageOf } from '@/shared/utils/error-message';
import { loadRememberedName, rememberName, REVIEWER_NAME_KEY } from '@/shared/utils/remembered-name';

const FALLBACK_ERROR = '요청하지 못했습니다.';

function LatestBuildState({ commonId }: { commonId: string }) {
  const latest = useLatestBuild(commonId);
  if (!latest.loaded) {
    return <span className="text-xs text-muted-foreground">읽는 중…</span>;
  }
  if (latest.error !== null) {
    return <span className="text-xs text-destructive">{latest.error}</span>;
  }
  if (latest.build === null) {
    return <span className="text-xs text-muted-foreground">아직 만든 빌드 없음</span>;
  }
  const { build } = latest;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Link
          to="/builds/$buildId"
          params={{ buildId: build.build_id }}
          className="font-mono underline-offset-4 hover:underline"
        >
          {build.build_id}
        </Link>
        <BuildStatusBadge status={build.status} />
        {build.stage && <span className="text-muted-foreground">{build.stage}</span>}
        {build.error && <span className="text-destructive">{build.error}</span>}
      </div>
      <BuildStageProgress build={build} now={latest.checkedAt} />
    </div>
  );
}

interface BuildRequestRowProps {
  task: BuildTaskRef;
  requester: string;
  onMessage: (message: FormMessageValue) => void;
}

function BuildRequestRow({ task, requester, onMessage }: BuildRequestRowProps) {
  const [submitting, setSubmitting] = useState(false);
  const [stateKey, setStateKey] = useState(0);

  const request = () => {
    const by = requester.trim();
    if (by === '') {
      onMessage({ kind: 'error', text: '요청자 이름을 적으세요.' });
      return;
    }
    rememberName(REVIEWER_NAME_KEY, by);
    setSubmitting(true);
    requestBuild(task.commonId, by)
      .then(
        (result) => {
          const text = result.created
            ? `요청했습니다 (${result.build.build_id}) — builder 가 가져가면 진행됩니다.`
            : `이미 진행 중인 빌드가 있습니다 (${result.build.build_id}).`;
          onMessage({ kind: 'ok', text });
          setStateKey((value) => value + 1);
        },
        (reason: unknown) => {
          onMessage({ kind: 'error', text: messageOf(reason, FALLBACK_ERROR) });
        },
      )
      .finally(() => {
        setSubmitting(false);
      });
  };

  return (
    <li className="flex flex-col gap-2 rounded-lg border p-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{task.title}</span>
        <span className="font-mono text-xs text-muted-foreground">{task.commonId}</span>
        <Button size="sm" variant="outline" className="ml-auto" disabled={submitting} onClick={request}>
          {submitting ? '요청 중…' : '과제 생성'}
        </Button>
      </div>
      <LatestBuildState key={stateKey} commonId={task.commonId} />
    </li>
  );
}

export function BuildRequestPanel({ tasks }: { tasks: BuildTaskRef[] }) {
  const [requester, setRequester] = useState(() => loadRememberedName(REVIEWER_NAME_KEY));
  const [message, setMessage] = useState<FormMessageValue | null>(null);
  if (tasks.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline gap-2">
        <Eyebrow>과제 생성</Eyebrow>
        <span className="text-xs text-muted-foreground">
          명세 승인과 따로 — 시작 코드·테스트·이미지는 요청할 때만 만듭니다 (LLM 비용 발생)
        </span>
      </div>
      <LabeledField label="요청자" className="max-w-xs">
        <Input
          value={requester}
          autoComplete="name"
          onChange={(event) => {
            setRequester(event.target.value);
          }}
        />
      </LabeledField>
      <ul className="flex flex-col gap-2">
        {tasks.map((task) => (
          <BuildRequestRow key={task.commonId} task={task} requester={requester} onMessage={setMessage} />
        ))}
      </ul>
      <FormMessage message={message} />
    </div>
  );
}
