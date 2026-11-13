import { Button } from '@wing/ui/components/button';
import { UserRound } from 'lucide-react';

interface CandidateBadgeProps {
  candidateId: string;
  onChange: () => void;
}

export function CandidateBadge({ candidateId, onChange }: CandidateBadgeProps) {
  return (
    <div className="flex min-w-0 items-center gap-1.5 text-sm">
      <UserRound className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      <span className="text-muted-foreground">응시자 ID</span>
      <span className="truncate font-medium" title={candidateId}>
        {candidateId}
      </span>
      <Button size="xs" variant="ghost" onClick={onChange}>
        변경
      </Button>
    </div>
  );
}
