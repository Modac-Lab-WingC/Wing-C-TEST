import { Button } from '@wing/ui/components/button';
import { Link } from '@tanstack/react-router';

export function RouteNotFound() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col items-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">페이지를 찾을 수 없습니다</h1>
      <Button asChild variant="outline">
        <Link to="/">홈으로</Link>
      </Button>
    </main>
  );
}
