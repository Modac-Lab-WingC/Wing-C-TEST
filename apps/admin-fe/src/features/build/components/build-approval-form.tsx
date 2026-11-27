import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';
import { Textarea } from '@wing/ui/components/textarea';
import { useRouter } from '@tanstack/react-router';

import { getBuildApproval } from '@/features/build/api/build-actions';
import { FLAG_VERDICT_LABEL } from '@/features/build/constants/build-labels';
import { useBuildApprovalForm } from '@/features/build/hooks/use-build-approval-form';
import { NotATrapBadge, NotATrapGuide } from '@/features/build/components/not-a-trap-guide';
import { useBuildDelete } from '@/features/build/hooks/use-build-delete';
import type { BuildApprovalView, FlagVerdict } from '@/features/build/types/build';
import { allowedVerdicts, type BuildDecisionStatus, type FlagInput } from '@/features/build/utils/build-approval';
import { isNotATrap } from '@/features/build/utils/not-a-trap';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';
import { FormMessage, LabeledField, NativeSelect } from '@/shared/ui/form-parts';
import { Placeholder } from '@/shared/ui/page-section';
import { LoadingBlock } from '@/shared/ui/loading-block';
import { Notice } from '@/shared/ui/notice';

const VERDICTS = Object.keys(FLAG_VERDICT_LABEL) as FlagVerdict[];

function isVerdict(value: string): value is FlagVerdict {
  return (VERDICTS as string[]).includes(value);
}

interface FlagVerdictRowProps {
  text: string;
  input: FlagInput;
  onChange: (change: Partial<FlagInput>) => void;
}

function FlagVerdictRow({ text, input, onChange }: FlagVerdictRowProps) {
  const notATrap = isNotATrap(text);
  return (
    <li className="flex flex-col gap-2 rounded-lg border p-3 text-sm">
      {notATrap && <NotATrapBadge text={text} />}
      <p>{text}</p>
      {notATrap && <NotATrapGuide text={text} />}
      <div className="flex flex-wrap gap-2">
        <NativeSelect
          aria-label="판단"
          value={input.verdict}
          disabled={notATrap}
          title={notATrap ? "이 표시는 '알고 받아들임'으로만 승인합니다" : undefined}
          onChange={(event) => {
            onChange({ verdict: isVerdict(event.target.value) ? event.target.value : '' });
          }}
        >
          {!notATrap && <option value="">판단 선택</option>}
          {allowedVerdicts(text, VERDICTS).map((verdict) => (
            <option key={verdict} value={verdict}>
              {FLAG_VERDICT_LABEL[verdict]}
            </option>
          ))}
        </NativeSelect>
        <Input
          className="h-8 max-w-sm"
          placeholder="메모 (선택)"
          value={input.note}
          onChange={(event) => {
            onChange({ note: event.target.value });
          }}
        />
      </div>
    </li>
  );
}

interface DecisionButtonsProps {
  busy: boolean;
  canRejectAndDelete: boolean;
  onDecide: (status: BuildDecisionStatus) => void;
  onRejectAndDelete: () => void;
}

function DecisionButtons({ busy, canRejectAndDelete, onDecide, onRejectAndDelete }: DecisionButtonsProps) {
  return (
    <div className="flex gap-2">
      <Button
        disabled={busy}
        onClick={() => {
          onDecide('approved');
        }}
      >
        승인
      </Button>
      <Button
        variant="outline"
        disabled={busy}
        onClick={() => {
          onDecide('rejected');
        }}
      >
        반려
      </Button>
      <Button
        variant="outline"
        disabled={busy || !canRejectAndDelete}
        title={canRejectAndDelete ? undefined : '반려 사유를 적어야 합니다'}
        onClick={onRejectAndDelete}
      >
        반려하고 지우기
      </Button>
    </div>
  );
}

function AwaitingApprovalForm({ buildId, view }: { buildId: string; view: BuildApprovalView }) {
  const router = useRouter();
  const flags = view.flags ?? [];
  const form = useBuildApprovalForm(buildId, flags, () => {
    void router.invalidate();
  });
  const removal = useBuildDelete(buildId);
  const busy = form.submitting || removal.deleting;
  return (
    <div className="flex flex-col gap-3">
      {view.error && <p className="text-sm text-destructive">{view.error}</p>}
      {flags.length > 0 && (
        <span className="text-sm font-medium">
          검토 표시 판단 {flags.filter((flag) => form.inputOf(flag.flag_id).verdict !== '').length}/{flags.length}
          <span className="ml-2 text-xs font-normal text-muted-foreground">
            승인하려면 표시마다 확인 · 고침 · 알고 받아들임 중 하나를 고릅니다
          </span>
        </span>
      )}
      {flags.length === 0 ? (
        <Placeholder>검토 표시가 없습니다 — 테스트 절을 보고 승인하세요.</Placeholder>
      ) : (
        <ul className="flex flex-col gap-2">
          {flags.map((flag) => (
            <FlagVerdictRow
              key={flag.flag_id}
              text={flag.text}
              input={form.inputOf(flag.flag_id)}
              onChange={(change) => {
                form.changeInput(flag.flag_id, change);
              }}
            />
          ))}
        </ul>
      )}
      <LabeledField label="승인자" className="max-w-xs">
        <Input
          value={form.reviewer}
          autoComplete="name"
          onChange={(event) => {
            form.setReviewer(event.target.value);
          }}
        />
      </LabeledField>
      <Textarea
        placeholder="메모 — 반려할 때는 사유가 필요합니다"
        value={form.comment}
        onChange={(event) => {
          form.setComment(event.target.value);
        }}
      />
      <DecisionButtons
        busy={busy}
        canRejectAndDelete={form.comment.trim() !== ''}
        onDecide={form.submit}
        onRejectAndDelete={() => {
          form.rejectAndDelete(removal.remove);
        }}
      />
      <FormMessage message={form.message} />
    </div>
  );
}

export function BuildApprovalForm({ buildId }: { buildId: string }) {
  const approval = useAsyncResource(`approval:${buildId}`, (signal) => getBuildApproval(buildId, signal));
  if (approval.error !== null) {
    return (
      <Notice tone="risk" title="승인 정보를 불러오지 못했습니다">
        {approval.error}
      </Notice>
    );
  }
  if (approval.data === null) {
    return <LoadingBlock label="승인 정보를 불러오는 중" rows={4} />;
  }
  if (approval.data.state !== 'awaiting') {
    return <Placeholder>승인 대기가 아닙니다 ({approval.data.state}).</Placeholder>;
  }
  return <AwaitingApprovalForm buildId={buildId} view={approval.data} />;
}
