import { createFileRoute } from '@tanstack/react-router';

import { ExamList } from '@/features/exam/components/exam-list';
import { HealthStatus } from '@/features/health-check/components/health-status';

export const Route = createFileRoute('/')({
  component: RouteComponent,
});

// ! 화면은 라우트 파일에서 features 를 조합해 만든다(cs admin-fe 와 같은 방식).
function RouteComponent() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">코딩 테스트</h1>
      <ExamList />
      <footer className="pt-6">
        <HealthStatus />
      </footer>
    </main>
  );
}
