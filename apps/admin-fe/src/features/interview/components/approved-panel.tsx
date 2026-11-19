import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';

import { requestInterviewBuild } from '@/features/interview/api/interviews';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import type { InterviewBuild } from '@/features/interview/types/interview';
import { interviewFailure } from '@/features/interview/utils/interview-errors';
import { LabeledField } from '@/shared/ui/form-parts';
import { formatKst } from '@/shared/utils/format-kst';
import { loadRememberedName, rememberName, REVIEWER_NAME_KEY } from '@/shared/utils/remembered-name';

const NAME_MAX = 50;

export function ApprovedPanel({ controller }: { controller: InterviewController }) {
  const { approval, interview_id: id } = controller.interview;
  const [name, setName] = useState(() => loadRememberedName(REVIEWER_NAME_KEY));
  const [build, setBuild] = useState<InterviewBuild | null>(null);
  const [requesting, setRequesting] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const request = () => {
    rememberName(REVIEWER_NAME_KEY, name.trim());
    setRequesting(true);
    setFailure(null);
    requestInterviewBuild(id, { revision: controller.revision(), requested_by: name.trim() })
      .then(setBuild)
      .catch((reason: unknown) => {
        setFailure(interviewFailure(reason).text);
      })
      .finally(() => {
        setRequesting(false);
      });
  };
  return (
    <div className="flex flex-col gap-3 rounded-lg border-2 border-primary/40 p-3 text-sm">
      <strong>승인됨 — 이 공고 지원자 전원이 받을 과제로 확정했습니다.</strong>
      {approval !== null && (
        <span className="text-muted-foreground">
          {approval.reviewer} · {formatKst(approval.at)}
        </span>
      )}
      <span className="text-muted-foreground">
        인터뷰 사례는 회사 사례로 등록되어 공유 승인을 기다립니다(회사 화면 맨 위). 승인한 인터뷰는 더 고칠 수 없습니다.
      </span>
      <div className="flex flex-wrap items-end gap-3">
        <LabeledField label="요청자">
          <Input
            className="w-40 text-foreground"
            maxLength={NAME_MAX}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
            }}
          />
        </LabeledField>
        <Button type="button" disabled={requesting || name.trim() === ''} onClick={request}>
          {requesting ? '요청하는 중…' : '빌드(시작 코드) 요청'}
        </Button>
      </div>
      <span className="text-xs text-muted-foreground">빌드에는 AI 비용과 시간이 듭니다.</span>
      {failure !== null && <p className="text-destructive">{failure}</p>}
      {build !== null && (
        <p>
          {build.created ? '빌드를 요청했습니다.' : '이미 있는 빌드입니다.'}{' '}
          <Link to="/builds/$buildId" params={{ buildId: build.build_id }} className="font-medium underline">
            {build.build_id} 보러 가기
          </Link>
        </p>
      )}
    </div>
  );
}
