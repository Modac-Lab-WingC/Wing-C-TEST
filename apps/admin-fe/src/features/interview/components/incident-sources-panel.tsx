import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { cn } from '@wing/ui/lib/utils';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';

import { chooseIncidentSource, getIncidentSources } from '@/features/interview/api/interviews';
import { SourcePreview } from '@/features/interview/components/incident-source-preview';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import type { IncidentSourceItem, IncidentSources } from '@/features/interview/types/interview';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';
import { Placeholder } from '@/shared/ui/page-section';
import { Disclosure } from '@/shared/ui/disclosure';
import { LoadingBlock } from '@/shared/ui/loading-block';
import { Notice } from '@/shared/ui/notice';

type ChosenSource = IncidentSources['incident_source'];

const UNUSABLE_FALLBACK = '코딩 과제 재료가 없어 고를 수 없습니다.';

function UnusableNote({ item, detailCompanyId }: { item: IncidentSourceItem; detailCompanyId: string | null }) {
  return (
    <div className="flex flex-col gap-0.5 text-xs text-muted-foreground">
      <span>{item.unusable_reason ?? UNUSABLE_FALLBACK}</span>
      {item.reask != null && item.reask !== '' && <span>{item.reask}</span>}
      {detailCompanyId !== null && (
        <Link
          to="/companies/$companyId/incidents/$incidentId"
          params={{ companyId: detailCompanyId, incidentId: item.incident_id }}
          className="w-fit underline"
        >
          회사 사례 상세 보기 (보관)
        </Link>
      )}
    </div>
  );
}

function SourceRow({
  item,
  detailCompanyId,
  disabled,
  onChoose,
}: {
  item: IncidentSourceItem;
  detailCompanyId: string | null;
  disabled: boolean;
  onChoose: () => void;
}) {
  const shared = (item.used_by_postings ?? 0) > 0;
  return (
    <li className={cn('flex flex-col gap-1 rounded-lg border px-3 py-2 text-sm', !item.usable && 'opacity-50')}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{item.title}</span>
        {item.tech.map((tech) => (
          <Badge key={tech} variant="outline">
            {tech}
          </Badge>
        ))}
        {item.from_interview === true && <Badge variant="secondary">인터뷰로 모은 사례</Badge>}
        <Button type="button" size="xs" className="ml-auto" disabled={disabled || !item.usable} onClick={onChoose}>
          이 사례로 하기
        </Button>
      </div>
      {!item.usable && <UnusableNote item={item} detailCompanyId={detailCompanyId} />}
      {shared && (
        <span className="text-sm text-destructive">
          이미 다른 공고 {String(item.used_by_postings)}곳이 이 사례를 씁니다 — 두 공고에 모두 지원한 사람은 정답을 알
          수 있어요.
        </span>
      )}
      {item.preview !== undefined && <SourcePreview preview={item.preview} />}
    </li>
  );
}

function SourceList({
  title,
  items,
  detailCompanyId,
  disabled,
  onChoose,
}: {
  title: string;
  items: IncidentSourceItem[];
  detailCompanyId: string | null;
  disabled: boolean;
  onChoose: (item: IncidentSourceItem) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <h4 className="text-sm font-medium">{title}</h4>
      {items.length === 0 ? (
        <Placeholder>없습니다.</Placeholder>
      ) : (
        <ul className="flex flex-col gap-1">
          {items.map((item) => (
            <SourceRow
              key={item.incident_id}
              item={item}
              detailCompanyId={detailCompanyId}
              disabled={disabled}
              onChoose={() => {
                onChoose(item);
              }}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

interface SourceChoicesProps {
  controller: InterviewController;
  sources: IncidentSources;
  confirmText: string | null;
}

function SourceChoices({ controller, sources, confirmText }: SourceChoicesProps) {
  const id = controller.interview.interview_id;
  const disabled = controller.busy !== null || controller.readOnly;
  const choose = (source: ChosenSource, incidentId?: string) => {
    if (confirmText !== null && !window.confirm(confirmText)) {
      return;
    }
    void controller.run('사례를 고르는 중', (revision) =>
      chooseIncidentSource(id, { revision, source, incident_id: incidentId }),
    );
  };
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">
        고른 사례는 고칠 수 없고 ④·⑤ 단계를 건너뜁니다. 대화는 남아 있어 인터뷰로 돌아오면 이어서 할 수 있습니다.
      </p>
      <SourceList
        title={`회사 사례 (${sources.company_id ?? '회사 없음'})`}
        items={sources.company}
        detailCompanyId={sources.company_id}
        disabled={disabled}
        onChoose={(item) => {
          choose('company', item.incident_id);
        }}
      />
      <SourceList
        title={`공개 사례 (${sources.sub})`}
        items={sources.public}
        detailCompanyId={null}
        disabled={disabled}
        onChoose={(item) => {
          choose('public_fixed', item.incident_id);
        }}
      />
      <div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => {
            choose('public_fixed');
          }}
        >
          직군 기본 공개 사례로 하기
        </Button>
      </div>
    </div>
  );
}

const DEFAULT_SUMMARY = '인터뷰할 사례가 없나요? 이미 있는 사례로 하기';

export function IncidentSourcesPanel({
  controller,
  summary = DEFAULT_SUMMARY,
  confirmText = null,
}: {
  controller: InterviewController;
  summary?: string;
  confirmText?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const id = controller.interview.interview_id;
  const sources = useAsyncResource(open ? id : null, (signal) => getIncidentSources(id, signal));
  return (
    <Disclosure
      className="rounded-lg border p-3"
      onOpenChange={setOpen}
      summaryClassName="text-sm font-medium"
      summary={summary}
    >
      <div className="mt-3">
        {sources.error !== null && (
          <Notice tone="risk" title="사례를 불러오지 못했습니다">
            {sources.error}
          </Notice>
        )}
        {sources.loading && <LoadingBlock label="사례를 불러오는 중" />}
        {sources.data !== null && (
          <SourceChoices controller={controller} sources={sources.data} confirmText={confirmText} />
        )}
      </div>
    </Disclosure>
  );
}
