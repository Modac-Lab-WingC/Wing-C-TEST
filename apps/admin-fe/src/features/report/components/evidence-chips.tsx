import type { TimelineEvent } from '@/features/report/types/report';
import { describeEvidence, timelineAnchorId } from '@/features/report/utils/report-format';

interface EvidenceChipsProps {
  evidenceIds: string[];
  timeline: TimelineEvent[];
}

export function EvidenceChips({ evidenceIds, timeline }: EvidenceChipsProps) {
  if (evidenceIds.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-wrap gap-1">
      {evidenceIds.map((eventId) => (
        <a
          key={eventId}
          href={`#${timelineAnchorId(eventId)}`}
          className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground hover:bg-muted"
        >
          {describeEvidence(eventId, timeline)}
        </a>
      ))}
    </div>
  );
}
