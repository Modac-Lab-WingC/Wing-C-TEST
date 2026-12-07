import { Checkbox } from '@wing/ui/components/checkbox';
import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';
import { cn } from '@wing/ui/lib/utils';

import { POSTING_SEARCH_LIMIT } from '@/features/spec/api/postings';
import { PostingCareerEditor } from '@/features/spec/components/posting-career-editor';
import { PostingCompanyEditor } from '@/features/spec/components/posting-company-editor';
import { PostingDetailToggle } from '@/features/spec/components/posting-detail';
import type { PickedPosting } from '@/features/spec/hooks/use-new-run';
import { usePostingSearch } from '@/features/spec/hooks/use-posting-search';
import type { PostingHit } from '@/features/spec/types/spec';
import { postingName, withoutCompany } from '@/features/spec/utils/posting-name';
import type { CareerLevelInfo } from '@/shared/types/career-level';
import { CareerLevelBadge } from '@/shared/ui/career-level-badge';
import { Placeholder } from '@/shared/ui/page-section';
import { LoadingBlock } from '@/shared/ui/loading-block';
import { Notice } from '@/shared/ui/notice';

function hitSource(hit: PostingHit): string {
  if (hit.source === 'provisional') {
    return '임시 공고';
  }
  return hit.in_pilot ? '시범' : '온톨로지';
}

function hitName(hit: PostingHit, scoped: boolean): string {
  return scoped ? withoutCompany(postingName(hit), hit.company) : postingName(hit);
}

function toPicked(hit: PostingHit, scoped: boolean): PickedPosting {
  return {
    id: hit.posting_id,
    label: hitName(hit, scoped),
    meta: [hit.sub, hit.industry_id].filter(Boolean).join(' · '),
    career: { career_level: hit.career_level, career_level_source: hit.career_level_source },
    company: hit.company ?? null,
  };
}

function HitList({
  hits,
  picked,
  onPick,
  scoped,
}: {
  hits: PostingHit[];
  picked: PickedPosting | null;
  onPick: (posting: PickedPosting) => void;
  scoped: boolean;
}) {
  return (
    <ul className="flex max-h-120 flex-col gap-1 overflow-y-auto">
      {hits.map((hit) => (
        <li
          key={hit.posting_id}
          className={cn('flex flex-col rounded-lg border', picked?.id === hit.posting_id && 'border-primary')}
        >
          <button
            type="button"
            aria-pressed={picked?.id === hit.posting_id}
            onClick={() => {
              onPick(toPicked(hit, scoped));
            }}
            className="flex w-full flex-col items-start gap-0.5 rounded-t-lg px-3 pt-2 pb-1 text-left text-sm hover:bg-muted/50"
          >
            <span className="font-medium">{hitName(hit, scoped)}</span>
            <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <CareerLevelBadge info={hit} />
              <span>{hitSource(hit)}</span>
              <span>{[hit.sub, hit.industry_id].filter(Boolean).join(' · ')}</span>
              <span className="font-mono">{hit.posting_id}</span>
            </span>
          </button>
          <PostingDetailToggle postingId={hit.posting_id} className="px-3 pb-2" withMeta={false} />
        </li>
      ))}
    </ul>
  );
}

function SearchStatus({
  hits,
  loading,
  error,
  scoped,
}: {
  hits: PostingHit[] | null;
  loading: boolean;
  error: string | null;
  scoped: boolean;
}) {
  if (error !== null) {
    return (
      <Notice tone="risk" title="공고를 찾지 못했습니다">
        {error}
      </Notice>
    );
  }
  if (loading || hits === null) {
    return <LoadingBlock label="공고를 찾는 중" rows={2} />;
  }
  if (hits.length === 0) {
    return <Placeholder>찾은 공고가 없습니다.</Placeholder>;
  }
  if (scoped) {
    return <p className="text-sm text-muted-foreground">이 회사 공고 {hits.length}건</p>;
  }
  return hits.length === POSTING_SEARCH_LIMIT ? (
    <p className="text-sm text-muted-foreground">
      앞의 {POSTING_SEARCH_LIMIT}건만 보입니다. 검색어를 더 넣어 좁히세요.
    </p>
  ) : null;
}

interface PostingSearchProps {
  picked: PickedPosting | null;
  onPick: (posting: PickedPosting | null) => void;
  onCareerSaved: (career: CareerLevelInfo) => void;
  onCompanySaved: (company: string | null) => void;
  company?: string;
}

export function PostingSearch({ picked, onPick, onCareerSaved, onCompanySaved, company }: PostingSearchProps) {
  const search = usePostingSearch(true, company);
  const scoped = company !== undefined;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          className="max-w-sm"
          value={search.query}
          maxLength={100}
          placeholder={scoped ? '이 회사 공고에서 찾기 (직무명·직군)' : '예: 네이버 백엔드'}
          onChange={(event) => {
            search.setQuery(event.target.value);
          }}
        />
        {!scoped && (
          <label className="flex items-center gap-1.5 text-sm">
            <Checkbox
              checked={search.pilotOnly}
              onCheckedChange={(checked) => {
                search.setPilotOnly(checked === true);
              }}
            />
            시범 공고만
          </label>
        )}
      </div>
      {picked !== null && (
        <div className="flex flex-col gap-0.5 rounded-lg border border-primary/40 p-3 text-sm">
          <span className="text-xs text-muted-foreground">고른 공고</span>
          <div className="flex flex-wrap items-center gap-2">
            <strong>{picked.label}</strong>
            <Button
              variant="link"
              size="xs"
              onClick={() => {
                onPick(null);
              }}
            >
              다시 고르기
            </Button>
          </div>
          <span className="font-mono text-xs text-muted-foreground">
            {[picked.id, picked.meta].filter(Boolean).join(' · ')}
          </span>
          <PostingCareerEditor postingId={picked.id} career={picked.career} onSaved={onCareerSaved} />
          <PostingCompanyEditor postingId={picked.id} company={picked.company} onSaved={onCompanySaved} />
        </div>
      )}
      <SearchStatus hits={search.hits.data} loading={search.hits.loading} error={search.hits.error} scoped={scoped} />
      {search.hits.data !== null && <HitList hits={search.hits.data} picked={picked} onPick={onPick} scoped={scoped} />}
    </div>
  );
}
