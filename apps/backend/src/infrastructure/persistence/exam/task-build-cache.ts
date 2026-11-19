import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { asRecord } from '#domain/model/common/json-value.js';

import { ExamTaskBuildOrmEntity } from './exam-task-build.orm-entity.js';

export interface TaskBuildHeader {
  readonly buildId: string;
  readonly commonId: string;
  readonly seq: number;
  readonly status: string;
  readonly title: string;
  readonly templateRef: string;
  readonly careerLevel: string | null;
}

export interface TaskBuildContent {
  readonly readme: string;
  readonly facilitator: unknown;
}

export interface CachedTaskBuild extends TaskBuildHeader {
  readonly content: TaskBuildContent | null;
  readonly fetchedAt: Date | null;
  readonly candidateHashes: readonly string[] | null;
}

function toCached(row: ExamTaskBuildOrmEntity): CachedTaskBuild {
  return {
    buildId: row.buildId,
    commonId: row.commonId,
    seq: row.seq,
    status: row.status,
    title: row.title,
    templateRef: row.templateRef,
    careerLevel: row.careerLevel,
    content: row.readme === null ? null : { readme: row.readme, facilitator: row.facilitator },
    fetchedAt: row.fetchedAt,
    candidateHashes: row.candidateHashes,
  };
}

function headerChanged(row: CachedTaskBuild, header: TaskBuildHeader): boolean {
  return (
    row.status !== header.status ||
    row.title !== header.title ||
    row.templateRef !== header.templateRef ||
    row.careerLevel !== header.careerLevel ||
    row.seq !== header.seq
  );
}

@Injectable()
export class TaskBuildCache {
  constructor(@InjectRepository(ExamTaskBuildOrmEntity) private readonly builds: Repository<ExamTaskBuildOrmEntity>) {}

  async find(buildId: string): Promise<CachedTaskBuild | null> {
    const row = await this.builds.findOneBy({ buildId });
    return row === null ? null : toCached(row);
  }

  async findAll(): Promise<CachedTaskBuild[]> {
    const rows = await this.builds.find({ order: { buildId: 'ASC' } });
    return rows.map(toCached);
  }

  async syncHeaders(headers: readonly TaskBuildHeader[]): Promise<CachedTaskBuild[]> {
    const rows = await this.builds.findBy({ buildId: In(headers.map((header) => header.buildId)) });
    const known = new Map(rows.map((row) => [row.buildId, toCached(row)]));
    const changed = headers.filter((header) => {
      const row = known.get(header.buildId);
      return row === undefined || headerChanged(row, header);
    });
    if (changed.length > 0) {
      const cachedAt = new Date();
      await this.builds.upsert(
        changed.map((header) => ({ ...header, cachedAt })),
        ['buildId'],
      );
    }
    return headers.map((header) => {
      const row = known.get(header.buildId);
      return row === undefined
        ? { ...header, content: null, fetchedAt: null, candidateHashes: null }
        : { ...row, ...header };
    });
  }

  async saveContent(buildId: string, content: TaskBuildContent): Promise<void> {
    const row = await this.builds.findOneBy({ buildId });
    if (row === null) {
      return;
    }
    const now = new Date();
    Object.assign(row, {
      readme: content.readme,
      facilitator: asRecord(content.facilitator),
      fetchedAt: now,
      cachedAt: now,
    });
    await this.builds.save(row);
  }

  async saveCandidateHashes(buildId: string, hashes: readonly string[]): Promise<void> {
    await this.builds.update({ buildId }, { candidateHashes: [...hashes], cachedAt: new Date() });
  }
}
