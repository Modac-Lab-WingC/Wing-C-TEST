import { Injectable } from '@nestjs/common';

import { type CaseCatalog, EMPTY_CASE_CATALOG } from '#domain/entity/evaluation/case-catalog.entity.js';
import type { CaseCatalogReader } from '#domain/repository/evaluation/case-catalog.repository.js';
import { ExamBuildLookup, REVISION_SUFFIX } from '#infrastructure/persistence/report/exam-build-lookup.js';

import { EvalKitCaseReader } from './eval-kit-case.reader.js';
import { TaskApiCaseClient } from './task-api-case.client.js';

@Injectable()
export class ResolvingCaseCatalogReader implements CaseCatalogReader {
  constructor(
    private readonly builds: ExamBuildLookup,
    private readonly taskApi: TaskApiCaseClient,
    private readonly evalKit: EvalKitCaseReader,
  ) {}

  async findForExam(examId: string): Promise<CaseCatalog> {
    const build = (await this.builds.loadIndex()).find(examId);
    const fromTaskApi = build === null ? null : await this.taskApi.find(build.buildId);
    if (fromTaskApi !== null) {
      return fromTaskApi;
    }
    const commonId = build?.commonId ?? REVISION_SUFFIX.exec(examId)?.[1] ?? null;
    return (await this.evalKit.find(examId, commonId)) ?? EMPTY_CASE_CATALOG;
  }
}
