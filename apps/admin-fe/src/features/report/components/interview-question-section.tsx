import { EvidenceChips } from '@/features/report/components/evidence-chips';
import { ReportSection } from '@/features/report/components/report-section';
import type { CandidateReport } from '@/features/report/types/report';
import { Placeholder } from '@/shared/ui/page-section';

interface InterviewQuestionSectionProps {
  report: CandidateReport;
}

function SubHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-3">
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
  );
}

export function InterviewQuestionSection({ report }: InterviewQuestionSectionProps) {
  return (
    <ReportSection title="면접 질문" source="평가팀 AI">
      <div className="rounded-lg border p-4">
        <SubHeading title="후속 질문 답변" description="응시 마지막에 지원자가 받은 후속 질문과 직접 쓴 답입니다." />
        {report.followUps.length === 0 && <Placeholder>아직 없습니다.</Placeholder>}
        <ol className="flex flex-col gap-4">
          {report.followUps.map((followUp) => (
            <li key={followUp.position} className="flex flex-col gap-1 text-sm">
              <p className="font-medium">
                {followUp.position}.{' '}
                <span className="mr-1 rounded bg-secondary px-1.5 py-0.5 text-xs font-medium text-secondary-foreground">
                  {followUp.label}
                </span>
                {followUp.question}
              </p>
              <p className="rounded-md bg-muted/50 px-3 py-2 whitespace-pre-wrap">
                {followUp.answer ?? <span className="text-muted-foreground">(답하지 않음)</span>}
              </p>
              <EvidenceChips evidenceIds={followUp.evidenceIds} timeline={report.timeline} />
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-4 rounded-lg border border-dashed p-4">
        <SubHeading
          title="이 지원자에게 물어볼 질문 (예시)"
          description="AI 가 응시 기록을 보고 만든 면접 질문 예시입니다. 지원자는 아직 답하지 않았습니다."
        />
        {report.interviewQuestions.length === 0 && <Placeholder>아직 없습니다.</Placeholder>}
        <ol className="flex list-decimal flex-col gap-3 pl-5 text-sm">
          {report.interviewQuestions.map((interviewQuestion) => (
            <li key={interviewQuestion.question}>
              <p className="mb-1">{interviewQuestion.question}</p>
              <EvidenceChips evidenceIds={interviewQuestion.evidenceIds} timeline={report.timeline} />
            </li>
          ))}
        </ol>
      </div>
    </ReportSection>
  );
}
