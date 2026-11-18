import { Badge } from '@wing/ui/components/badge';

import { BuildSection, Placeholder } from '@/features/build/components/build-section';
import { BUILD_SECTION_IDS, FLAG_VERDICT_LABEL } from '@/features/build/constants/build-labels';
import type { FlagView } from '@/features/build/types/build';

function FlagList({ flags }: { flags: FlagView[] }) {
  if (flags.length === 0) {
    return <Placeholder>검토 표시가 없습니다.</Placeholder>;
  }
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {flags.map((flag) => (
        <li key={flag.flag_id} className="rounded-lg border p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">{flag.flag_id}</span>
            {flag.verdict ? (
              <Badge variant="secondary">{FLAG_VERDICT_LABEL[flag.verdict]}</Badge>
            ) : (
              <Badge variant="outline">판단 전</Badge>
            )}
          </div>
          <p className="mt-1">{flag.text}</p>
        </li>
      ))}
    </ul>
  );
}

export function ReviewFlagsSection({ flags }: { flags: FlagView[] }) {
  const decided = flags.filter((flag) => flag.verdict).length;
  return (
    <BuildSection
      id={BUILD_SECTION_IDS.flags}
      title="검토 표시"
      aside={`승인 전에 표시마다 승인자 판단이 필요합니다 · ${String(decided)}/${String(flags.length)} 판단`}
    >
      <FlagList flags={flags} />
    </BuildSection>
  );
}
