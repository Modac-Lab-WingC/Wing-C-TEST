import { Button } from '@wing/ui/components/button';
import { type ErrorComponentProps, useRouter } from '@tanstack/react-router';

const FALLBACK_MESSAGE = '알 수 없는 오류가 났습니다.';

export function TaskApiLoadError({ error }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main className="mx-auto flex max-w-5xl flex-col items-center gap-4 p-6 text-center">
      <h1 className="text-xl font-semibold">Task API 에서 불러오지 못했습니다</h1>
      <p className="text-sm text-muted-foreground">{error instanceof Error ? error.message : FALLBACK_MESSAGE}</p>
      <Button
        variant="outline"
        onClick={() => {
          void router.invalidate();
        }}
      >
        다시 시도
      </Button>
    </main>
  );
}
