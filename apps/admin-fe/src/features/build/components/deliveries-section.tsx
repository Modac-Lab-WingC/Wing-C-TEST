import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@wing/ui/components/table';
import { Badge } from '@wing/ui/components/badge';

import { PageSection, Eyebrow, Placeholder } from '@/shared/ui/page-section';
import { ARTIFACT_ROLE_LABEL, BUILD_SECTION_IDS } from '@/features/build/constants/build-labels';
import type { Delivery, DeliveryTarget } from '@/features/build/types/build';
import { formatDateTime } from '@/features/build/utils/build-format';
import { displayName } from '@/shared/utils/display-name';
import { Disclosure } from '@/shared/ui/disclosure';

function TargetChips({ targets }: { targets: DeliveryTarget[] }) {
  if (targets.length === 0) {
    return <Placeholder>등록된 전달 대상이 없습니다.</Placeholder>;
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {targets.map((target) => (
        <Badge key={target.name} variant="outline">
          {target.name} → {ARTIFACT_ROLE_LABEL[target.role]}
        </Badge>
      ))}
    </div>
  );
}

function DeliveryTable({ deliveries }: { deliveries: Delivery[] }) {
  if (deliveries.length === 0) {
    return <Placeholder>전달 기록이 없습니다. 전달은 승인된 빌드만 할 수 있습니다.</Placeholder>;
  }
  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow>
            <TableHead>대상</TableHead>
            <TableHead>역할</TableHead>
            <TableHead>상태</TableHead>
            <TableHead>요청</TableHead>
            <TableHead>보냄</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {deliveries.map((delivery) => (
            <TableRow key={delivery.delivery_id} className="align-top">
              <TableCell className="font-mono whitespace-normal">{delivery.target}</TableCell>
              <TableCell className="whitespace-normal">{ARTIFACT_ROLE_LABEL[delivery.role]}</TableCell>
              <TableCell className="whitespace-normal">
                {delivery.status}
                {delivery.error && <div className="text-sm text-destructive">{delivery.error}</div>}
              </TableCell>
              <TableCell className="whitespace-normal">
                {displayName(delivery.requested_by)}
                <div className="text-xs text-muted-foreground">{formatDateTime(delivery.requested_at)}</div>
              </TableCell>
              <TableCell>{formatDateTime(delivery.sent_at)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function DeliveriesSection({ deliveries, targets }: { deliveries: Delivery[]; targets: DeliveryTarget[] }) {
  return (
    <PageSection
      id={BUILD_SECTION_IDS.deliveries}
      title="전달"
      aside={`전달 대상 ${String(targets.length)}곳 · 기록 ${String(deliveries.length)}건`}
    >
      <Disclosure
        className="flex flex-col gap-2 text-sm"
        summaryClassName="text-muted-foreground"
        summary="전달 대상·기록 보기"
      >
        <div className="mt-2 flex flex-col gap-2">
          <Eyebrow>전달 대상</Eyebrow>
          <TargetChips targets={targets} />
          <Eyebrow>전달 기록</Eyebrow>
          <DeliveryTable deliveries={deliveries} />
        </div>
      </Disclosure>
    </PageSection>
  );
}
