import { Badge } from '@wing/ui/components/badge';

import type { BuildStatus } from '@/features/build/types/build';
import { buildStatusLabel, isBuildStatus } from '@/features/build/utils/build-format';

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline';

const STATUS_VARIANT: Record<BuildStatus, BadgeVariant> = {
  pending: 'outline',
  generating: 'secondary',
  verifying: 'secondary',
  review: 'default',
  approved: 'secondary',
  published: 'secondary',
  failed: 'destructive',
};

export function BuildStatusBadge({ status }: { status: string }) {
  return <Badge variant={isBuildStatus(status) ? STATUS_VARIANT[status] : 'outline'}>{buildStatusLabel(status)}</Badge>;
}
