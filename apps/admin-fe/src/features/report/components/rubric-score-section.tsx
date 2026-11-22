import { cn } from '@wing/ui/lib/utils';
import type { ReactNode } from 'react';

import { EvidenceChips } from '@/features/report/components/evidence-chips';
import { ReportSection } from '@/features/report/components/report-section';
import type { RubricScore, TimelineEvent } from '@/features/report/types/report';
import { formatScore } from '@/features/report/utils/report-format';
import { Placeholder } from '@/shared/ui/page-section';

interface RubricScoreSectionProps {
  title: string;
  source: string;
  scores: RubricScore[];
  timeline: TimelineEvent[];
  summary?: ReactNode;
}

export function RubricScoreSection({ title, source, scores, timeline, summary }: RubricScoreSectionProps) {
  if (scores.length === 0) {
    return (
      <ReportSection title={title} source={source} isAssumption>
        <Placeholder>아직 채점 전입니다.</Placeholder>
      </ReportSection>
    );
  }
  return (
    <ReportSection title={title} source={source} isAssumption>
      {summary}
      <ul className="divide-y">
        {scores.map((score) => (
          <li
            key={score.criterionId}
            className="grid grid-cols-[minmax(0,11rem)_3.5rem_minmax(0,1fr)] gap-3 py-3 text-sm"
          >
            <span className="font-medium">{score.label}</span>
            <span className={cn('text-xl font-semibold', score.aiScore === null && 'text-base text-muted-foreground')}>
              {formatScore(score.aiScore)}
            </span>
            <div className="flex flex-col gap-1.5">
              <p className="text-muted-foreground">{score.reason}</p>
              <EvidenceChips evidenceIds={score.evidenceIds} timeline={timeline} />
            </div>
          </li>
        ))}
      </ul>
    </ReportSection>
  );
}
