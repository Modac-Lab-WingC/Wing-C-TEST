import { Badge } from '@wing/ui/components/badge';

import { PageSection, Eyebrow, Placeholder } from '@/shared/ui/page-section';
import { ARTIFACT_ROLE_LABEL, BUILD_SECTION_IDS } from '@/features/build/constants/build-labels';
import type { Delivery, DeliveryTarget } from '@/features/build/types/build';
import { formatDateTime } from '@/features/build/utils/build-format';
import { displayName } from '@/shared/utils/display-name';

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
      <table className="w-full text-sm">
        <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium">대상</th>
            <th className="px-3 py-2 font-medium">역할</th>
            <th className="px-3 py-2 font-medium">상태</th>
            <th className="px-3 py-2 font-medium">요청</th>
            <th className="px-3 py-2 font-medium">보냄</th>
          </tr>
        </thead>
        <tbody>
          {deliveries.map((delivery) => (
            <tr key={delivery.delivery_id} className="border-b align-top last:border-b-0">
              <td className="px-3 py-2 font-mono">{delivery.target}</td>
              <td className="px-3 py-2">{ARTIFACT_ROLE_LABEL[delivery.role]}</td>
              <td className="px-3 py-2">
                {delivery.status}
                {delivery.error && <div className="text-xs text-destructive">{delivery.error}</div>}
              </td>
              <td className="px-3 py-2">
                {displayName(delivery.requested_by)}
                <div className="text-xs text-muted-foreground">{formatDateTime(delivery.requested_at)}</div>
              </td>
              <td className="px-3 py-2 whitespace-nowrap">{formatDateTime(delivery.sent_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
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
      <details className="flex flex-col gap-2 text-sm">
        <summary className="cursor-pointer text-muted-foreground">전달 대상·기록 보기</summary>
        <div className="mt-2 flex flex-col gap-2">
          <Eyebrow>전달 대상</Eyebrow>
          <TargetChips targets={targets} />
          <Eyebrow>전달 기록</Eyebrow>
          <DeliveryTable deliveries={deliveries} />
        </div>
      </details>
    </PageSection>
  );
}
