import type { WorkspaceCommands, WorkspaceKind, WorkspaceProfile } from '#domain/entity/exam/exam-package.entity.js';
import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';

const KINDS: readonly WorkspaceKind[] = ['frontend', 'backend', 'data'];
const PREVIEW_KINDS: ReadonlySet<WorkspaceKind> = new Set(['frontend', 'backend']);

export function workspaceKindOf(templateRef: string): WorkspaceKind {
  const prefix = templateRef.trim().toLowerCase().split('/')[0] ?? '';
  return KINDS.find((kind) => kind === prefix) ?? 'other';
}

export function toWorkspaceProfile(templateRef: string, commands: WorkspaceCommands): WorkspaceProfile {
  const kind = workspaceKindOf(templateRef);
  return { kind, templateRef: templateRef.trim(), preview: PREVIEW_KINDS.has(kind), commands };
}

export function assertPreviewAvailable(workspace: WorkspaceProfile): void {
  if (!workspace.preview) {
    throw new ExamRuleViolationError('이 과제는 미리보기를 지원하지 않습니다.');
  }
}
