import { Button } from '@wing/ui/components/button';
import { useRouter } from '@tanstack/react-router';

export function ReportLoadError() {
  const router = useRouter();
  return (
    <main className="mx-auto flex max-w-5xl flex-col items-center gap-4 p-6 text-center">
      <h1 className="text-xl font-semibold">리포트를 불러오지 못했습니다</h1>
      <p className="text-sm text-muted-foreground">백엔드 서버가 켜져 있는지 확인한 뒤 다시 시도하세요.</p>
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
