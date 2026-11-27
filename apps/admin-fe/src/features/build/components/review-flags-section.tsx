import { Badge } from '@wing/ui/components/badge';

import { NotATrapBadge } from '@/features/build/components/not-a-trap-guide';
import { BUILD_SECTION_IDS, FLAG_VERDICT_LABEL } from '@/features/build/constants/build-labels';
import type { FlagView } from '@/features/build/types/build';
import { isNotATrap } from '@/features/build/utils/not-a-trap';
import { PageSection, Placeholder } from '@/shared/ui/page-section';

function FlagList({ flags }: { flags: FlagView[] }) {
  if (flags.length === 0) {
    return <Placeholder>검토 표시가 없습니다.</Placeholder>;
  }
  return (
    <ul className="flex flex-col gap-1.5 text-sm">
      {flags.map((flag) => (
        <li key={flag.flag_id} title={flag.flag_id} className="flex items-start gap-3 rounded-lg border px-3 py-2">
          {flag.verdict ? (
            <Badge variant="secondary" className="mt-0.5 shrink-0">
              {FLAG_VERDICT_LABEL[flag.verdict]}
            </Badge>
          ) : (
            <Badge variant="outline" className="mt-0.5 shrink-0">
              판단 없음
            </Badge>
          )}
          {isNotATrap(flag.text) && <NotATrapBadge text={flag.text} />}
          <span className="max-w-3xl">{flag.text}</span>
        </li>
      ))}
    </ul>
  );
}

export function ReviewFlagsSection({ flags }: { flags: FlagView[] }) {
  const decided = flags.filter((flag) => flag.verdict).length;
  return (
    <PageSection
      id={BUILD_SECTION_IDS.flags}
      title="검토 표시"
      aside={`승인 때 내린 판단 · ${String(decided)}/${String(flags.length)}`}
    >
      <FlagList flags={flags} />
    </PageSection>
  );
}
