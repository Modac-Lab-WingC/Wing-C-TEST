import { Badge } from '@wing/ui/components/badge';

import { RUN_STATUS_LABEL } from '@/features/spec/constants/spec-labels';
import type { RunStatus } from '@/features/spec/types/spec';

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline';

const STATUS_VARIANT: Record<RunStatus, BadgeVariant> = {
  running: 'secondary',
  awaiting_approval: 'default',
  done: 'secondary',
  rejected: 'outline',
  failed: 'destructive',
  interrupted: 'destructive',
};

export function RunStatusBadge({ status }: { status: RunStatus }) {
  return <Badge variant={STATUS_VARIANT[status]}>{RUN_STATUS_LABEL[status]}</Badge>;
}
