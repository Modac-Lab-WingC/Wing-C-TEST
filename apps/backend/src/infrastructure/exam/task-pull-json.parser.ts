import { asArray, asNumber, asRecord, asString } from '#domain/model/common/json-value.js';

export interface PullFile {
  readonly name: string;
  readonly sha256: string;
  readonly sizeBytes: number;
}

export interface PullBuild {
  readonly buildId: string;
  readonly commonId: string;
  readonly role: string;
  readonly files: readonly PullFile[];
  readonly sumsSha256: string;
  readonly delivered: boolean;
}

const BUILD_SEQ_PATTERN = /-b(\d+)$/;
const SAFE_NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const ROLES = new Set(['candidate', 'grader', 'eval_kit']);

function toFile(value: unknown): PullFile {
  const item = asRecord(value);
  return {
    name: asString(item.name),
    sha256: asString(item.sha256).toLowerCase(),
    sizeBytes: asNumber(item.size_bytes),
  };
}

function toBuild(value: unknown): PullBuild {
  const item = asRecord(value);
  return {
    buildId: asString(item.build_id),
    commonId: asString(item.common_id),
    role: asString(item.role),
    files: asArray(item.files).map(toFile),
    sumsSha256: asString(item.sha256sums_sha256).toLowerCase(),
    delivered: item.delivered === true,
  };
}

export function isSafeFileName(name: string): boolean {
  return SAFE_NAME_PATTERN.test(name) && name !== 'SHA256SUMS';
}

function isUsable(build: PullBuild): boolean {
  return (
    SAFE_NAME_PATTERN.test(build.buildId) &&
    SAFE_NAME_PATTERN.test(build.commonId) &&
    ROLES.has(build.role) &&
    build.files.length > 0 &&
    build.files.every((file) => isSafeFileName(file.name))
  );
}

export function parsePullBuilds(body: unknown): PullBuild[] {
  return asArray(body).map(toBuild).filter(isUsable);
}

export function deliveryFolderName(build: PullBuild): string {
  const seq = BUILD_SEQ_PATTERN.exec(build.buildId)?.[1] ?? build.buildId;
  return `${build.commonId}-rb${seq}`;
}
