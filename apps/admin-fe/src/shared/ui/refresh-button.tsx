import { Button } from '@wing/ui/components/button';
import { useRouter, useRouterState } from '@tanstack/react-router';
import { RefreshCw } from 'lucide-react';

export function RefreshButton() {
  const router = useRouter();
  const loading = useRouterState({ select: (state) => state.isLoading });
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={loading}
      onClick={() => {
        void router.invalidate();
      }}
    >
      <RefreshCw data-icon="inline-start" className={loading ? 'animate-spin' : undefined} />
      새로 고침
    </Button>
  );
}
