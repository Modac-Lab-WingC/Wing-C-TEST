import { HELD_SCORE_LABEL, SECONDS_PER_MINUTE } from '@/features/report/constants/report-labels';
import type { TimelineEvent } from '@/features/report/types/report';

export function formatScore(score: number | null): string {
  return score === null ? HELD_SCORE_LABEL : String(score);
}

export function minuteOf(seconds: number): number {
  return Math.floor(seconds / SECONDS_PER_MINUTE);
}

export function formatClock(seconds: number): string {
  const restSeconds = seconds % SECONDS_PER_MINUTE;
  return `${String(minuteOf(seconds))}:${String(restSeconds).padStart(2, '0')}`;
}

export function timelineAnchorId(eventId: string): string {
  return `ev-${eventId}`;
}

export function describeEvidence(eventId: string, timeline: TimelineEvent[]): string {
  const event = timeline.find((item) => item.eventId === eventId);
  if (!event) {
    return eventId;
  }
  return `${String(minuteOf(event.t))}분 · ${event.title}`;
}
