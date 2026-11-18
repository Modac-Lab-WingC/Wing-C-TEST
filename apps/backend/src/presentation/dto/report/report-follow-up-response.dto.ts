import type { ReportFollowUpRecord } from '#domain/entity/report/report-record.entity.js';
import { reflectionKindLabel } from '#domain/model/report/reflection-kind-label.js';
import type { ReportTimelineEvent } from '#domain/model/report/report-timeline.js';
import type { FollowUpResponse } from '#presentation/dto/report/report-score-response.dto.js';

function answerEventId(position: number, events: readonly ReportTimelineEvent[]): string | null {
  const prefix = `후속 질문 ${String(position)} ·`;
  return events.find((event) => event.kind === 'reflection_answer' && event.title.startsWith(prefix))?.eventId ?? null;
}

export function toFollowUps(
  followUps: readonly ReportFollowUpRecord[],
  events: readonly ReportTimelineEvent[],
): FollowUpResponse[] {
  return followUps.map((followUp) => {
    const eventId = answerEventId(followUp.position, events);
    return {
      position: followUp.position,
      label: reflectionKindLabel(followUp.kind),
      question: followUp.question,
      answer: followUp.answer,
      evidenceIds: eventId === null ? [] : [eventId],
    };
  });
}
