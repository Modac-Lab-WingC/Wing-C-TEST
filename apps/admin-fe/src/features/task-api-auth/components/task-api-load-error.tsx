import { Button } from '@wing/ui/components/button';
import { type ErrorComponentProps, useRouter } from '@tanstack/react-router';

import { TaskApiLoginForm } from '@/features/task-api-auth/components/task-api-login-form';
import { isTaskApiUnauthorized } from '@/shared/api/task-api-client';

const FALLBACK_MESSAGE = '알 수 없는 오류가 났습니다.';

export function TaskApiLoadError({ error }: ErrorComponentProps) {
  const router = useRouter();
  const reload = () => {
    void router.invalidate();
  };

  if (isTaskApiUnauthorized(error)) {
    return (
      <main className="mx-auto flex max-w-5xl justify-center p-6">
        <TaskApiLoginForm onLoggedIn={reload} />
      </main>
    );
  }
  return (
    <main className="mx-auto flex max-w-5xl flex-col items-center gap-4 p-6 text-center">
      <h1 className="text-xl font-semibold">Task API 에서 불러오지 못했습니다</h1>
      <p className="text-sm text-muted-foreground">{error instanceof Error ? error.message : FALLBACK_MESSAGE}</p>
      <Button variant="outline" onClick={reload}>
        다시 시도
      </Button>
    </main>
  );
}
