import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { ReportExamInfo } from '#domain/entity/report/report-exam-info.entity.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import type { ReportExamInfoRepository } from '#domain/repository/report/report-exam-info.repository.js';

import { type ExamBuildSummary, ExamBuildLookup } from './exam-build-lookup.js';

const DEFAULT_ASSISTANT_MODEL = 'gemini-3.8-flash';
const ROLE_BY_TEMPLATE_KIND: ReadonlyMap<string, string> = new Map([
  ['frontend', '프론트엔드 개발자'],
  ['backend', '백엔드 개발자'],
  ['data', '데이터 엔지니어'],
]);
const UNKNOWN_ROLE = '개발자';

function roleOf(templateRef: string | null): string {
  const kind = templateRef?.split('/')[0] ?? '';
  return ROLE_BY_TEMPLATE_KIND.get(kind) ?? UNKNOWN_ROLE;
}

@Injectable()
export class TypeOrmReportExamInfoRepository implements ReportExamInfoRepository {
  private readonly assistantModel: string;

  constructor(
    private readonly builds: ExamBuildLookup,
    config: ConfigService,
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
  ) {
    this.assistantModel = config.get<string>('GEMINI_MODEL', DEFAULT_ASSISTANT_MODEL);
  }

  async findByExamId(examId: string): Promise<ReportExamInfo | null> {
    const build = (await this.builds.loadIndex()).find(examId);
    if (build === null || build.stageOneMinutes === 0) {
      const exam = await this.packages.findById(examId).catch(() => null);
      if (exam !== null) {
        return this.fromPackage(exam);
      }
    }
    return build === null ? null : this.fromBuild(examId, build);
  }

  private fromPackage(exam: ExamPackage): ReportExamInfo {
    return {
      job: { postingId: '', company: '', title: roleOf(exam.workspace.templateRef) },
      task: {
        examId: exam.id,
        title: exam.title,
        stageOneMinutes: exam.stageOne.timeLimitMin,
        stageTwoMinutes: exam.stageTwo.timeLimitMin,
        assistantModel: this.assistantModel,
      },
    };
  }

  private fromBuild(examId: string, build: ExamBuildSummary): ReportExamInfo {
    return {
      job: { postingId: '', company: '', title: roleOf(build.templateRef) },
      task: {
        examId,
        title: build.title,
        stageOneMinutes: build.stageOneMinutes,
        stageTwoMinutes: build.stageTwoMinutes,
        assistantModel: this.assistantModel,
      },
    };
  }
}
