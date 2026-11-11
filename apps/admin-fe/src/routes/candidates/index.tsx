import { createFileRoute } from '@tanstack/react-router';

import { getReportSummaries } from '@/features/report/api/get-reports';
import { CandidateList } from '@/features/report/components/candidate-list';

export const Route = createFileRoute('/candidates/')({
  loader: () => getReportSummaries(),
  component: RouteComponent,
});

function RouteComponent() {
  const summaries = Route.useLoaderData();
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">지원자</h1>
        <p className="text-sm text-muted-foreground">
          지금은 샘플 데이터입니다. 서버를 연결하면 실제 지원자로 바뀝니다. 지원자는 번호로만 보이고, 결과 평가와 과정
          평가는 합치지 않고 따로 봅니다.
        </p>
      </div>
      <CandidateList summaries={summaries} />
    </main>
  );
}
