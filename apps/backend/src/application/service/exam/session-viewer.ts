import { Inject, Injectable } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamSession } from '#domain/entity/exam/exam-session.entity.js';
import { editableRootsOf, type SourceLayout } from '#domain/model/exam/source-layout.js';
import { EXAM_RUNNER, type ExamRunner } from '#domain/repository/exam/exam-runner.repository.js';

import { toSessionView, type ExamSessionView, type WorkspaceView } from './exam-views.js';
import { StageOneResolution } from './stage-one-resolution.js';

export type SessionWorkspaceView = WorkspaceView & { readonly editableRoots: readonly string[] };

export type SessionView = Omit<ExamSessionView, 'workspace'> & { readonly workspace: SessionWorkspaceView };

export function withSourceLayout(view: ExamSessionView, layout: SourceLayout): SessionView {
  return { ...view, workspace: { ...view.workspace, editableRoots: editableRootsOf(layout) } };
}

@Injectable()
export class SessionViewer {
  constructor(
    private readonly stageOne: StageOneResolution,
    @Inject(EXAM_RUNNER) private readonly runner: ExamRunner,
  ) {}

  async view(session: ExamSession, exam: ExamPackage): Promise<SessionView> {
    const recovered = await this.stageOne.recoverOrphan(session);
    return withSourceLayout(toSessionView(recovered, exam), await this.runner.sourceLayout(exam));
  }
}
