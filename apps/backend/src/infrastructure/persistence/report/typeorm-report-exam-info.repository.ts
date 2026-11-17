import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { ReportExamInfo } from '#domain/entity/report/report-exam-info.entity.js';
import type { ReportExamInfoRepository } from '#domain/repository/report/report-exam-info.repository.js';

import { ExamBuildLookup } from './exam-build-lookup.js';

const DEFAULT_ASSISTANT_MODEL = 'gemini-3.8-flash';
const ROLE_BY_TEMPLATE_KIND: ReadonlyMap<string, string> = new Map([
  ['frontend', '프론트엔드 개발자'],
  ['backend', '백엔드 개발자'],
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
  ) {
    this.assistantModel = config.get<string>('GEMINI_MODEL', DEFAULT_ASSISTANT_MODEL);
  }

  async findByExamId(examId: string): Promise<ReportExamInfo | null> {
    const build = (await this.builds.loadIndex()).find(examId);
    if (build === null) {
      return null;
    }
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
