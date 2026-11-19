import type {
  ArtifactView,
  BuildCases,
  BuildCasesResult,
  BuildDetail,
  BuildPage,
  BuildSummary,
  Delivery,
  DeliveryTarget,
  FacilitatorView,
  ReadmeView,
} from '@/features/build/types/build';
import { isTaskApiNotFound, isTaskApiUnauthorized, taskApiErrorCode, taskApiGet } from '@/shared/api/task-api-client';
import { hasBuildContent } from '@/features/build/utils/build-format';
import { messageOf } from '@/shared/utils/error-message';

const CASES_ERROR = '테스트 정보를 읽지 못했습니다.';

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

async function casesOf(build: BuildDetail): Promise<BuildCasesResult> {
  if (!hasBuildContent(build.status)) {
    return { kind: 'not_available', status: build.status };
  }
  try {
    return { kind: 'ok', cases: await taskApiGet<BuildCases>(buildPath(build.build_id, '/cases')) };
  } catch (error) {
    if (taskApiErrorCode(error) === 'cases_not_available') {
      return { kind: 'not_available', status: build.status };
    }
    if (isTaskApiUnauthorized(error)) {
      throw error;
    }
    return { kind: 'error', message: messageOf(error, CASES_ERROR) };
  }
}

export async function getBuildPage(buildId: string): Promise<BuildPage | null> {
  try {
    const buildRequest = getBuild(buildId);
    const [build, cases, artifacts, deliveries, targets] = await Promise.all([
      buildRequest,
      buildRequest.then(casesOf),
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
