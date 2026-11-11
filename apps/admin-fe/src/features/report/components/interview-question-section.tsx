import { EvidenceChips } from '@/features/report/components/evidence-chips';
import { ReportSection } from '@/features/report/components/report-section';
import type { CandidateReport } from '@/features/report/types/report';

interface InterviewQuestionSectionProps {
  report: CandidateReport;
}

export function InterviewQuestionSection({ report }: InterviewQuestionSectionProps) {
  return (
    <ReportSection title="④ 면접 질문" source="평가팀 AI">
      <h3 className="mb-2 text-sm font-medium">꼬리질문과 답</h3>
      {report.followUps.length === 0 && <p className="text-sm text-muted-foreground">아직 없습니다.</p>}
      <ol className="flex flex-col gap-4">
        {report.followUps.map((followUp, index) => (
          <li key={followUp.question} className="flex flex-col gap-1 text-sm">
            <p className="font-medium">
              {index + 1}. {followUp.question}
            </p>
            <p className="text-muted-foreground">{followUp.answer ?? '(답 없음)'}</p>
            <EvidenceChips evidenceIds={followUp.evidenceIds} timeline={report.timeline} />
          </li>
        ))}
      </ol>

      <h3 className="mt-6 mb-2 text-sm font-medium">이 지원자에게 물어볼 질문</h3>
      {report.interviewQuestions.length === 0 && <p className="text-sm text-muted-foreground">아직 없습니다.</p>}
      <ol className="flex list-decimal flex-col gap-3 pl-5 text-sm">
        {report.interviewQuestions.map((interviewQuestion) => (
          <li key={interviewQuestion.question}>
            <p className="mb-1">{interviewQuestion.question}</p>
            <EvidenceChips evidenceIds={interviewQuestion.evidenceIds} timeline={report.timeline} />
          </li>
        ))}
      </ol>
    </ReportSection>
  );
}
