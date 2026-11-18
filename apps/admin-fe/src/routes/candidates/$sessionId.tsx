import { createFileRoute, Link } from '@tanstack/react-router';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@wing/ui/components/tabs';
import { useState } from 'react';

import { getReport } from '@/features/report/api/get-reports';
import { FinalScoreSection } from '@/features/report/components/final-score-section';
import { InterviewQuestionSection } from '@/features/report/components/interview-question-section';
import { ProblemInfoTab } from '@/features/report/components/problem-info-tab';
import { ProcessScoreSummary } from '@/features/report/components/process-score-summary';
import { ProcessTimeline } from '@/features/report/components/process-timeline';
import { ReportHeader } from '@/features/report/components/report-header';
import { ReportLoadError } from '@/features/report/components/report-load-error';
import { ResultEvaluationSection } from '@/features/report/components/result-evaluation-section';
import { RubricScoreSection } from '@/features/report/components/rubric-score-section';
import { ScoreConfirmForm } from '@/features/report/components/score-confirm-form';
import { ScoreEditSection } from '@/features/report/components/score-edit-section';
import { SubmissionSection } from '@/features/report/components/submission-section';
import type { CandidateReport } from '@/features/report/types/report';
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
  return <ReportPage key={report.sessionId} report={report} />;
}

function ReportPage({ report }: { report: CandidateReport }) {
  const [tab, setTab] = useState('report');
  const printReport = () => {
    setTab('report');
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        window.print();
      });
    });
  };
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 p-6 print:max-w-none print:p-0">
      <Link to="/candidates" className="text-sm text-muted-foreground hover:text-foreground print:hidden">
        ← 지원자 목록
      </Link>
      <ReportHeader report={report} onPrint={printReport} />
      <Tabs value={tab} onValueChange={setTab} className="flex flex-col gap-4">
        <TabsList className="print:hidden">
          <TabsTrigger value="report">리포트</TabsTrigger>
          <TabsTrigger value="confirm">점수 확정</TabsTrigger>
          <TabsTrigger value="problem">문제 정보</TabsTrigger>
        </TabsList>
        <TabsContent value="report" className="flex flex-col gap-4">
          <FinalScoreSection report={report} />
          <ResultEvaluationSection result={report.resultEvaluation} />
          <RubricScoreSection
            title="② 과정 평가 (AI 활용)"
            source="기준: 평가팀 · 점수: AI"
            scores={report.processScores}
            timeline={report.timeline}
            summary={<ProcessScoreSummary total={report.processTotal} communication={report.aiCommunication} />}
          />
          <ScoreEditSection report={report} />
          <InterviewQuestionSection report={report} />
          <SubmissionSection submissions={report.submissions} />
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
