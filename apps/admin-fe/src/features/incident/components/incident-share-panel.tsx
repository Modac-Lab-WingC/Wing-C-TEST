import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';
import { Textarea } from '@wing/ui/components/textarea';

import { COMMENT_MAX, NAME_MAX } from '@/features/incident/constants/incident-fields';
import type { IncidentShareState } from '@/features/incident/hooks/use-incident-share';
import { ContentCheckList } from '@/shared/ui/content-check-list';
import { FormMessage, LabeledField } from '@/shared/ui/form-parts';
import { Notice } from '@/shared/ui/notice';
import { LoadingBlock } from '@/shared/ui/loading-block';
import { isContentCheck } from '@/shared/utils/content-checks';

const SHARE_CHECKS_NOTE =
  '공개 사례가 지키는 칸 규칙으로 코드가 점검한 결과입니다(낱말은 빼고 개수만). 공유를 승인하면 같은 회사의 다른 공고가 이 사례로 과제를 만듭니다 — 점검 결과를 보고 판단해 주세요. 승인을 막지는 않습니다.';

function ShareStatus({ share }: { share: IncidentShareState['share'] }) {
  if (share.loading) {
    return <LoadingBlock label="승인 대기를 여는 중" rows={2} />;
  }
  if (share.error !== null) {
    return (
      <Notice tone="risk" title="공유 승인 정보를 불러오지 못했습니다">
        {share.error}
      </Notice>
    );
  }
  if (share.data?.state === 'closed') {
    return (
      <Notice tone="info" title="이미 결정된 사례입니다">
        새로 고침하면 지금 상태가 보입니다.
      </Notice>
    );
  }
  const flags = share.data?.flags ?? [];
  const privacy = flags.filter((flag) => !isContentCheck(flag));
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground">
        {privacy.length === 0
          ? '로컬 탐지기가 찾은 개인정보·고유 이름 표현이 없습니다.'
          : `개인정보·고유 이름으로 보이는 표현 ${String(privacy.length)}건 — 아래 본문의 표시된 칸을 다시 확인하세요.`}
      </p>
      <ContentCheckList title="칸 점검" items={flags.filter(isContentCheck)} note={SHARE_CHECKS_NOTE} defaultOpen />
    </div>
  );
}

export function IncidentSharePanel({ state }: { state: IncidentShareState }) {
  const awaiting = state.share.data?.state === 'awaiting';
  return (
    <div className="flex flex-col gap-3">
      <ShareStatus share={state.share} />
      <div className="grid gap-2 md:grid-cols-[16rem_1fr]">
        <LabeledField label="승인자">
          <Input
            value={state.reviewer}
            maxLength={NAME_MAX}
            onChange={(event) => {
              state.setReviewer(event.target.value);
            }}
          />
        </LabeledField>
        <LabeledField label="반려 사유 (반려할 때 필수 — 작성자가 고쳐 다시 등록할 수 있게 구체적으로)">
          <Textarea
            rows={2}
            maxLength={COMMENT_MAX}
            value={state.comment}
            onChange={(event) => {
              state.setComment(event.target.value);
            }}
          />
        </LabeledField>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={!awaiting || state.submitting}
          onClick={() => {
            state.decide('approved');
          }}
        >
          {state.submitting ? '보내는 중…' : '공유 승인'}
        </Button>
        <Button
          type="button"
          variant="destructive"
          disabled={!awaiting || state.submitting}
          onClick={() => {
            state.decide('rejected');
          }}
        >
          반려
        </Button>
      </div>
      <FormMessage message={state.message} />
    </div>
  );
}
