import { Badge } from '@wing/ui/components/badge';

import type { IncidentStatus } from '@/features/incident/types/incident';
import { incidentStatusLabel } from '@/features/incident/utils/incident-format';

const STATUS_VARIANT: Readonly<Record<IncidentStatus, 'default' | 'secondary' | 'outline' | 'destructive'>> = {
  pending: 'outline',
  shared: 'default',
  rejected: 'destructive',
  retired: 'secondary',
};

export function IncidentStatusBadge({ status }: { status: IncidentStatus }) {
  return <Badge variant={STATUS_VARIANT[status]}>{incidentStatusLabel(status)}</Badge>;
}
