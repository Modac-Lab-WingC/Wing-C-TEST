function safe(id: string): string {
  return id.replace(/[^A-Za-z0-9_-]/g, '_');
}

export function taskAnchor(taskId: string): string {
  return `task-${safe(taskId)}`;
}

export function leaksAnchor(taskId: string): string {
  return `task-${safe(taskId)}-leaks`;
}

export function refAnchor(taskId: string, refId: string): string {
  return `task-${safe(taskId)}-${safe(refId)}`;
}

export function slotAnchor(slotId: string): string {
  return `slot-${safe(slotId)}`;
}

export function claimAnchor(claimId: string): string {
  return `claim-${safe(claimId)}`;
}
