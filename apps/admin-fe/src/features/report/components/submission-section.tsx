import { ReportSection } from '@/features/report/components/report-section';
import { STAGE_LABEL } from '@/features/report/constants/report-labels';
import type { SubmissionResult } from '@/features/report/types/report';
import { minuteOf, timelineAnchorId } from '@/features/report/utils/report-format';

function submissionTitle(submission: SubmissionResult): string {
  return submission.isFinal ? '최종 제출' : `${STAGE_LABEL[submission.stage]} 제출`;
}

interface SubmissionSectionProps {
  submissions: SubmissionResult[];
}

export function SubmissionSection({ submissions }: SubmissionSectionProps) {
  return (
    <ReportSection title="제출 기록" source="응시 기록">
      {submissions.length === 0 && <p className="text-sm text-muted-foreground">아직 제출하지 않았습니다.</p>}
      <ul className="divide-y">
        {submissions.map((submission) => (
          <li
            key={`${submission.stage}-${String(submission.t)}`}
            className="grid grid-cols-[minmax(0,8rem)_4rem_minmax(0,1fr)_minmax(0,1fr)] items-center gap-3 py-2 text-sm"
          >
            <span className="font-medium">
              {submission.eventId === null ? (
                submissionTitle(submission)
              ) : (
                <a href={`#${timelineAnchorId(submission.eventId)}`} className="underline-offset-4 hover:underline">
                  {submissionTitle(submission)}
                </a>
              )}
            </span>
            <span className="text-muted-foreground">{minuteOf(submission.t)}분</span>
            <span>
              공개 테스트 {submission.publicPassed} / {submission.publicTotal}
            </span>
            <span>
              숨은 테스트 {submission.hiddenPassed} / {submission.hiddenTotal}
            </span>
          </li>
        ))}
      </ul>
    </ReportSection>
  );
}
