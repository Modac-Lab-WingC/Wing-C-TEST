import type {
  BuildApprovalDecision,
  BuildApprovalView,
  BuildRequestOut,
  BuildSummary,
} from '@/features/build/types/build';
import { taskApiDelete, taskApiGet, taskApiPostJson } from '@/shared/api/task-api-client';

export function getBuildApproval(buildId: string, signal?: AbortSignal): Promise<BuildApprovalView> {
  return taskApiGet<BuildApprovalView>(`/builds/${encodeURIComponent(buildId)}/approval`, signal);
}

export function approveBuild(buildId: string, decision: BuildApprovalDecision): Promise<BuildApprovalView> {
  return taskApiPostJson<BuildApprovalView>(`/builds/${encodeURIComponent(buildId)}/approve`, decision);
}

export function deleteBuild(buildId: string): Promise<void> {
  return taskApiDelete(`/builds/${encodeURIComponent(buildId)}`);
}

export function requestBuild(commonId: string, requestedBy: string): Promise<BuildRequestOut> {
  return taskApiPostJson<BuildRequestOut>(`/common-tasks/${encodeURIComponent(commonId)}/builds`, {
    requested_by: requestedBy,
  });
}

export function getCommonTaskBuilds(commonId: string, signal?: AbortSignal): Promise<BuildSummary[]> {
  return taskApiGet<BuildSummary[]>(`/builds?common_id=${encodeURIComponent(commonId)}`, signal);
}
