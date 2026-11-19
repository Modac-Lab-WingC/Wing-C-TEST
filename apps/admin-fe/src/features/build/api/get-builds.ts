import type {
  ArtifactView,
  BuildCases,
  BuildDetail,
  BuildPage,
  BuildSummary,
  Delivery,
  DeliveryTarget,
  FacilitatorView,
  ReadmeView,
} from '@/features/build/types/build';
import { isTaskApiNotFound, taskApiGet } from '@/shared/api/task-api-client';

function buildPath(buildId: string, resource = ''): string {
  return `/builds/${encodeURIComponent(buildId)}${resource}`;
}

export function getBuilds(company?: string): Promise<BuildSummary[]> {
  return taskApiGet<BuildSummary[]>(
    company === undefined ? '/builds' : `/builds?company=${encodeURIComponent(company)}`,
  );
}

export function getBuild(buildId: string, signal?: AbortSignal): Promise<BuildDetail> {
  return taskApiGet<BuildDetail>(buildPath(buildId), signal);
}

const DELIVERY_TARGETS_TTL_MS = 300_000;

let deliveryTargets: { fetchedAt: number; value: Promise<DeliveryTarget[]> } | null = null;

export function getDeliveryTargets(): Promise<DeliveryTarget[]> {
  const now = Date.now();
  if (deliveryTargets === null || now - deliveryTargets.fetchedAt > DELIVERY_TARGETS_TTL_MS) {
    const value = taskApiGet<DeliveryTarget[]>('/delivery-targets');
    deliveryTargets = { fetchedAt: now, value };
    value.catch(() => {
      if (deliveryTargets?.value === value) {
        deliveryTargets = null;
      }
    });
  }
  return deliveryTargets.value;
}

export async function getBuildPage(buildId: string): Promise<BuildPage | null> {
  try {
    const [build, cases, artifacts, deliveries, targets] = await Promise.all([
      getBuild(buildId),
      taskApiGet<BuildCases>(buildPath(buildId, '/cases')).catch(() => null),
      taskApiGet<ArtifactView[]>(buildPath(buildId, '/artifacts')),
      taskApiGet<Delivery[]>(buildPath(buildId, '/deliveries')),
      getDeliveryTargets(),
    ]);
    return { build, cases, artifacts, deliveries, targets, loadedAt: Date.now() };
  } catch (error) {
    if (isTaskApiNotFound(error)) {
      return null;
    }
    throw error;
  }
}

export function getBuildReadme(buildId: string, signal?: AbortSignal): Promise<ReadmeView> {
  return taskApiGet<ReadmeView>(buildPath(buildId, '/readme'), signal);
}

export function getBuildFacilitator(buildId: string, signal?: AbortSignal): Promise<FacilitatorView> {
  return taskApiGet<FacilitatorView>(buildPath(buildId, '/facilitator'), signal);
}
