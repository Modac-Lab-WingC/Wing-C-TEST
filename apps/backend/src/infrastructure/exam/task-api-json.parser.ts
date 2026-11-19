import { asArray, asNumber, asRecord, asString } from '#domain/model/common/json-value.js';

export interface TaskBuildSummary {
  readonly buildId: string;
  readonly commonId: string;
  readonly seq: number;
  readonly status: string;
  readonly title: string;
  readonly packagesFinalAt: string | null;
  readonly templateRef: string;
  readonly careerLevel: string | null;
}

export interface TaskArtifactFile {
  readonly name: string;
  readonly sha256: string;
}

export interface TaskArtifact {
  readonly role: string;
  readonly files: readonly TaskArtifactFile[];
}

const FINAL_STATUSES = new Set(['approved', 'published']);
const REVIEW_STATUS = 'review';

function toSummary(value: unknown): TaskBuildSummary {
  const item = asRecord(value);
  const finalAt = item.packages_final_at;
  const career = item.career_level;
  return {
    buildId: asString(item.build_id),
    commonId: asString(item.common_id),
    seq: asNumber(item.seq),
    status: asString(item.status),
    title: asString(item.title),
    packagesFinalAt: typeof finalAt === 'string' && finalAt !== '' ? finalAt : null,
    templateRef: asString(item.template_ref),
    careerLevel: typeof career === 'string' && career !== '' ? career : null,
  };
}

function toArtifact(value: unknown): TaskArtifact {
  const item = asRecord(value);
  return {
    role: asString(item.role),
    files: asArray(item.files)
      .map(asRecord)
      .map((file) => ({ name: asString(file.name), sha256: asString(file.sha256).toLowerCase() })),
  };
}

export function parseBuildSummaries(body: unknown): TaskBuildSummary[] {
  return asArray(body)
    .map(toSummary)
    .filter((build) => build.buildId !== '');
}

export function isFinalBuild(build: TaskBuildSummary): boolean {
  return FINAL_STATUSES.has(build.status) && build.packagesFinalAt !== null;
}

export function isReviewBuild(build: TaskBuildSummary): boolean {
  return build.status === REVIEW_STATUS;
}

export function isListedBuild(build: TaskBuildSummary, includeReview: boolean): boolean {
  return isFinalBuild(build) || (includeReview && isReviewBuild(build));
}

export function isListedStatus(status: string, includeReview: boolean): boolean {
  return FINAL_STATUSES.has(status) || (includeReview && status === REVIEW_STATUS);
}

export function isFinalStatus(status: string): boolean {
  return FINAL_STATUSES.has(status);
}

export function newestPerCommonId<T extends { readonly commonId: string; readonly seq: number }>(
  builds: readonly T[],
): T[] {
  const newest = new Map<string, T>();
  for (const build of builds) {
    const current = newest.get(build.commonId);
    if (current === undefined || build.seq > current.seq) {
      newest.set(build.commonId, build);
    }
  }
  return [...newest.values()];
}

export function parseArtifacts(body: unknown): TaskArtifact[] {
  return asArray(body).map(toArtifact);
}

export function parseReadmeContent(body: unknown): string {
  return asString(asRecord(body).content);
}

export function parseErrorBody(body: unknown): { code: string; message: string } {
  const error = asRecord(asRecord(body).error);
  return { code: asString(error.code) || 'unknown_error', message: asString(error.message) };
}

export function candidateHashes(artifacts: readonly TaskArtifact[]): string[] {
  const files = artifacts.filter((artifact) => artifact.role === 'candidate').flatMap((artifact) => artifact.files);
  const archives = files.filter((file) => file.name.endsWith('.tar.zst'));
  return (archives.length > 0 ? archives : files).map((file) => file.sha256).filter((hash) => hash !== '');
}
