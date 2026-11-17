import type { WorkspaceKind } from './exam-package.entity.js';

export type ExamAvailability = 'ready' | 'preparing' | 'warming';

export interface ExamCatalogEntry {
  readonly id: string;
  readonly title: string;
  readonly kind: WorkspaceKind;
  readonly timeLimitMin: number | null;
  readonly stageTwoTimeLimitMin: number | null;
  readonly availability: ExamAvailability;
}
