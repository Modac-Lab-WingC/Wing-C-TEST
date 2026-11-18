import { createFileRoute, Link } from '@tanstack/react-router';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@wing/ui/components/tabs';

import { getReport } from '@/features/report/api/get-reports';
import { InterviewQuestionSection } from '@/features/report/components/interview-question-section';
import { ProblemInfoTab } from '@/features/report/components/problem-info-tab';
import { ProcessScoreSummary } from '@/features/report/components/process-score-summary';
import { ProcessTimeline } from '@/features/report/components/process-timeline';
import { ReportHeader } from '@/features/report/components/report-header';
import { ReportLoadError } from '@/features/report/components/report-load-error';
import { RubricScoreSection } from '@/features/report/components/rubric-score-section';
import { ScoreConfirmForm } from '@/features/report/components/score-confirm-form';
import { SubmissionSection } from '@/features/report/components/submission-section';
import { RouteNotFound } from '@/shared/ui/route-not-found';

export const Route = createFileRoute('/candidates/$sessionId')({
  loader: ({ params }) => getReport(params.sessionId),
  component: RouteComponent,
  errorComponent: ReportLoadError,
});

function RouteComponent() {
  const report = Route.useLoaderData();
  if (!report) {
    return <RouteNotFound />;
  }
  return (
    <main key={report.sessionId} className="mx-auto flex max-w-5xl flex-col gap-4 p-6">
      <Link to="/candidates" className="text-sm text-muted-foreground hover:text-foreground">
        ← 지원자 목록
      </Link>
      <ReportHeader report={report} />
      <Tabs defaultValue="report" className="flex flex-col gap-4">
        <TabsList>
          <TabsTrigger value="report">리포트</TabsTrigger>
          <TabsTrigger value="confirm">점수 확정</TabsTrigger>
          <TabsTrigger value="problem">문제 정보</TabsTrigger>
        </TabsList>
        <TabsContent value="report" className="flex flex-col gap-4">
          <SubmissionSection submissions={report.submissions} />
          <RubricScoreSection
            title="① 결과 평가"
            source="기준: 생성팀 · 점수: AI"
            scores={report.resultScores}
            timeline={report.timeline}
          />
          <RubricScoreSection
            title="② 과정 평가 (AI 활용)"
            source="기준: 평가팀 · 점수: AI"
            scores={report.processScores}
            timeline={report.timeline}
            summary={<ProcessScoreSummary total={report.processTotal} communication={report.aiCommunication} />}
          />
          <InterviewQuestionSection report={report} />
          <ProcessTimeline timeline={report.timeline} />
        </TabsContent>
        <TabsContent value="confirm">
          <ScoreConfirmForm
            key={`${String(report.aiScoring?.version ?? 0)}-${String(report.confirmation?.version ?? 0)}`}
            report={report}
          />
        </TabsContent>
        <TabsContent value="problem">
          <ProblemInfoTab sessionId={report.sessionId} />
        </TabsContent>
      </Tabs>
    </main>
  );
}
