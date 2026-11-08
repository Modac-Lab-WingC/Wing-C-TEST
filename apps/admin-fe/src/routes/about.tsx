import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/about')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-2 p-6">
      <h1 className="text-2xl font-semibold">소개</h1>
      <p className="text-muted-foreground">admin-fe 는 /admin 아래에서 동작하는 관리자 SPA 입니다.</p>
    </main>
  );
}
