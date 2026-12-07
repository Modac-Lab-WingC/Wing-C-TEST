import { Badge } from '@wing/ui/components/badge';
import { type ReactNode, useState } from 'react';

import { getPosting } from '@/features/spec/api/runs';
import { POSTING_SECTION_LABEL, POSTING_SECTIONS } from '@/features/spec/constants/spec-labels';
import type { PostingCompetency, PostingLine, PostingProfile } from '@/features/spec/types/spec';
import { postingKindLabel } from '@/features/spec/utils/posting-name';
import { type AsyncResource, useAsyncResource } from '@/shared/hooks/use-async-resource';
import { CareerLevelBadge } from '@/shared/ui/career-level-badge';
import { Disclosure } from '@/shared/ui/disclosure';
import { LoadingBlock } from '@/shared/ui/loading-block';
import { Notice } from '@/shared/ui/notice';

const CHIP_NOTE =
  '문장 옆 칩은 그 문장에서 잡힌 역량입니다. 채운 칩은 주 역량, 빈 칩은 우대사항에만 나온 보조 역량입니다.';
const NO_LINES_NOTE = '과제 서버가 아직 공고 문장을 보내지 않아 잡힌 역량만 보입니다.';

type CompetenciesByLine = ReadonlyMap<string, readonly PostingCompetency[]>;

function competenciesByLine(posting: PostingProfile): CompetenciesByLine {
  const byLine = new Map<string, PostingCompetency[]>();
  for (const competency of posting.competencies ?? []) {
    for (const lineId of competency.line_ids ?? []) {
      byLine.set(lineId, [...(byLine.get(lineId) ?? []), competency]);
    }
  }
  return byLine;
}

function CompetencyChip({ competency }: { competency: PostingCompetency }) {
  return (
    <Badge
      variant={competency.primary ? 'secondary' : 'outline'}
      className="font-normal"
      title={competency.primary ? '주 역량' : '보조 역량 — 우대사항에만 나옵니다'}
    >
      {competency.label}
    </Badge>
  );
}

function SectionLines({ label, lines, byLine }: { label: string; lines: PostingLine[]; byLine: CompetenciesByLine }) {
  return (
    <section className="flex flex-col gap-1">
      <h4 className="text-xs font-medium text-muted-foreground">
        {label} {lines.length}
      </h4>
      <ul className="flex flex-col gap-1">
        {lines.map((line) => (
          <li key={line.line_id} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span>{line.text}</span>
            {(byLine.get(line.line_id) ?? []).map((competency) => (
              <CompetencyChip key={competency.competency_id} competency={competency} />
            ))}
          </li>
        ))}
      </ul>
    </section>
  );
}

function PostingLines({ posting, lines }: { posting: PostingProfile; lines: PostingLine[] }) {
  const byLine = competenciesByLine(posting);
  return (
    <>
      <p className="text-xs text-muted-foreground">{CHIP_NOTE}</p>
      {POSTING_SECTIONS.map((section) => {
        const sectionLines = lines.filter((line) => line.section === section);
        return sectionLines.length === 0 ? null : (
          <SectionLines key={section} label={POSTING_SECTION_LABEL[section]} lines={sectionLines} byLine={byLine} />
        );
      })}
    </>
  );
}

function CompetenciesOnly({ posting }: { posting: PostingProfile }) {
  const competencies = posting.competencies ?? [];
  return (
    <>
      <p className="text-xs text-muted-foreground">{NO_LINES_NOTE}</p>
      {competencies.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {competencies.map((competency) => (
            <CompetencyChip key={competency.competency_id} competency={competency} />
          ))}
        </div>
      )}
    </>
  );
}

function PostingMeta({ posting }: { posting: PostingProfile }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      <CareerLevelBadge info={posting} />
      <span>{postingKindLabel(posting)}</span>
      <span>{[posting.sub, posting.secondary_sub, posting.industry_id].filter(Boolean).join(' · ')}</span>
    </div>
  );
}

interface PostingDetailBodyProps {
  posting: PostingProfile;
  withMeta?: boolean;
}

export function PostingDetailBody({ posting, withMeta = true }: PostingDetailBodyProps) {
  const lines = posting.lines ?? [];
  const tools = (posting.tools ?? []).map((tool) => tool.label);
  return (
    <div className="flex flex-col gap-2 rounded-md bg-muted/40 p-3 text-foreground">
      {withMeta && <PostingMeta posting={posting} />}
      {lines.length > 0 ? <PostingLines posting={posting} lines={lines} /> : <CompetenciesOnly posting={posting} />}
      {tools.length > 0 && <p className="text-xs text-muted-foreground">도구: {tools.join(' · ')}</p>}
    </div>
  );
}

function PostingDetailState({ posting, withMeta }: { posting: AsyncResource<PostingProfile>; withMeta: boolean }) {
  if (posting.error !== null) {
    return (
      <Notice tone="risk" title="공고를 불러오지 못했습니다">
        {posting.error}
      </Notice>
    );
  }
  if (posting.data === null) {
    return <LoadingBlock label="공고를 불러오는 중" rows={2} />;
  }
  return <PostingDetailBody posting={posting.data} withMeta={withMeta} />;
}

interface PostingDetailToggleProps {
  postingId: string;
  summary?: ReactNode;
  className?: string;
  withMeta?: boolean;
}

export function PostingDetailToggle({
  postingId,
  summary = '공고 내용 보기',
  className,
  withMeta = true,
}: PostingDetailToggleProps) {
  const [open, setOpen] = useState(false);
  const posting = useAsyncResource(open ? postingId : null, (signal) => getPosting(postingId, signal));
  return (
    <Disclosure
      open={open}
      onOpenChange={setOpen}
      className={className}
      summary={summary}
      summaryClassName="w-fit text-xs text-muted-foreground"
    >
      <div className="mt-2">
        <PostingDetailState posting={posting} withMeta={withMeta} />
      </div>
    </Disclosure>
  );
}
