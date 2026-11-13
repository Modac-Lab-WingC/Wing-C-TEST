import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { parseStageOne, parseStageTwo } from '#infrastructure/exam/facilitator-json.parser.js';
import { ExamTaskBuildOrmEntity } from '#infrastructure/persistence/exam/exam-task-build.orm-entity.js';

export interface ExamBuildSummary {
  readonly buildId: string;
  readonly commonId: string;
  readonly title: string;
  readonly templateRef: string | null;
  readonly stageOneMinutes: number;
  readonly stageTwoMinutes: number;
  readonly materialTitles: ReadonlyMap<string, string>;
}

export interface ExamBuildIndex {
  find(examId: string): ExamBuildSummary | null;
}

export const REVISION_SUFFIX = /^(.+)-[a-z]+\d+$/;

function toSummary(row: ExamTaskBuildOrmEntity): ExamBuildSummary {
  const stageOne = parseStageOne(row.facilitator);
  const stageTwo = parseStageTwo(row.facilitator);
  const materials = [...stageOne.materials, ...stageTwo.materials].filter((item) => item.id !== '');
  return {
    buildId: row.buildId,
    commonId: row.commonId,
    title: row.title,
    templateRef: row.templateRef === '' ? null : row.templateRef,
    stageOneMinutes: stageOne.timeLimitMin,
    stageTwoMinutes: stageTwo.timeLimitMin,
    materialTitles: new Map(materials.map((item) => [item.id, item.title])),
  };
}

function latestByCommonId(rows: readonly ExamTaskBuildOrmEntity[]): Map<string, ExamTaskBuildOrmEntity> {
  const latest = new Map<string, ExamTaskBuildOrmEntity>();
  for (const row of rows) {
    const known = latest.get(row.commonId);
    if (known === undefined || known.seq < row.seq) {
      latest.set(row.commonId, row);
    }
  }
  return latest;
}

function createIndex(rows: readonly ExamTaskBuildOrmEntity[]): ExamBuildIndex {
  const byBuildId = new Map(rows.map((row) => [row.buildId, row]));
  const byCommonId = latestByCommonId(rows);
  return {
    find(examId: string): ExamBuildSummary | null {
      const commonId = REVISION_SUFFIX.exec(examId)?.[1] ?? examId;
      const row = byBuildId.get(examId) ?? byCommonId.get(commonId);
      return row === undefined ? null : toSummary(row);
    },
  };
}

@Injectable()
export class ExamBuildLookup {
  constructor(@InjectRepository(ExamTaskBuildOrmEntity) private readonly builds: Repository<ExamTaskBuildOrmEntity>) {}

  async loadIndex(): Promise<ExamBuildIndex> {
    const rows = await this.builds.find({ order: { buildId: 'ASC' } });
    return createIndex(rows);
  }
}
