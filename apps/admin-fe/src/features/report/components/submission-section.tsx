import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@wing/ui/components/table';

import { ReportSection } from '@/features/report/components/report-section';
import { STAGE_LABEL } from '@/features/report/constants/report-labels';
import type { SubmissionResult } from '@/features/report/types/report';
import { minuteOf, timelineAnchorId } from '@/features/report/utils/report-format';
import { Placeholder } from '@/shared/ui/page-section';

function submissionTitle(submission: SubmissionResult): string {
  return submission.isFinal ? '최종 제출' : `${STAGE_LABEL[submission.stage]} 제출`;
}

interface SubmissionSectionProps {
  submissions: SubmissionResult[];
}

export function SubmissionSection({ submissions }: SubmissionSectionProps) {
  return (
    <ReportSection title="제출 기록" source="응시 기록">
      {submissions.length === 0 ? (
        <Placeholder>아직 제출하지 않았습니다.</Placeholder>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>제출</TableHead>
              <TableHead>시각</TableHead>
              <TableHead className="text-right">공개 테스트</TableHead>
              <TableHead className="text-right">숨은 테스트</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {submissions.map((submission) => (
              <TableRow key={`${submission.stage}-${String(submission.t)}`}>
                <TableCell className="font-medium">
                  {submission.eventId === null ? (
                    submissionTitle(submission)
                  ) : (
                    <a href={`#${timelineAnchorId(submission.eventId)}`} className="underline-offset-4 hover:underline">
                      {submissionTitle(submission)}
                    </a>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground tabular-nums">{minuteOf(submission.t)}분</TableCell>
                <TableCell className="text-right tabular-nums">
                  {submission.publicPassed} / {submission.publicTotal}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {submission.hiddenPassed} / {submission.hiddenTotal}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </ReportSection>
  );
}
