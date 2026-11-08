import { createFileRoute } from '@tanstack/react-router';

import { HealthStatus } from '@/features/health-check/components/health-status';

export const Route = createFileRoute('/')({
  component: RouteComponent,
});

// ! 화면은 라우트 파일에서 features 를 조합해 만든다(cs admin-fe 와 같은 방식).
function RouteComponent() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col items-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">서비스 홈</h1>
      <HealthStatus />
    </main>
  );
}
