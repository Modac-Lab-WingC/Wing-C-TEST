import { Badge } from '@wing/ui/components/badge';

import type { CareerLevelInfo } from '@/shared/types/career-level';
import { careerLevelOf } from '@/shared/utils/career-level';

export function CareerLevelBadge({ info }: { info: CareerLevelInfo }) {
  const level = careerLevelOf(info);
  if (level === null) {
    return (
      <Badge variant="outline" className="text-muted-foreground" title="신입·경력이 정해지지 않은 공고입니다">
        미정
      </Badge>
    );
  }
  if (info.career_level_source === 'posting_text') {
    return (
      <Badge variant="outline" title="공고 문구(직무명·자격요건)로 추정한 값입니다. 공고에서 정해 주세요.">
        {level} · 추정
      </Badge>
    );
  }
  return <Badge variant="secondary">{level}</Badge>;
}
