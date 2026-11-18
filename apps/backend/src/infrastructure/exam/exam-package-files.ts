import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

import type {
  AcceptanceCoverage,
  AssistantTrap,
  ContainerImage,
  ExamPackage,
  WorkspaceProfile,
} from '#domain/entity/exam/exam-package.entity.js';
import { toWorkspaceProfile } from '#domain/model/exam/workspace-profile.js';

import { readWorkspaceManifest } from './candidate-json.parser.js';
import { parseAcceptanceCoverage, parseAssistantTraps } from './eval-kit-json.parser.js';
import { ExamRuntimeConfig } from './exam-runtime.config.js';
import { parseStageOne, parseStageTwo, readImage } from './facilitator-json.parser.js';

const SCREEN_PATH_PATTERN = /^###\s*화면\s*`(\/[^`\s]*)`/m;

export interface LocalDelivery {
  readonly candidateImage: ContainerImage;
  readonly graderImage: ContainerImage;
  readonly assistantTraps: readonly AssistantTrap[];
  readonly evaluationTraps: readonly AssistantTrap[];
  readonly acceptanceCoverage: readonly AcceptanceCoverage[];
  readonly workspace: WorkspaceProfile;
}

export interface ExamContent {
  readonly id: string;
  readonly title: string;
  readonly readme: string;
  readonly facilitator: unknown;
}

export function previewPathOf(readme: string): string {
  return SCREEN_PATH_PATTERN.exec(readme)?.[1] ?? '/';
}

export async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(path, 'utf8')) as unknown;
}

async function readOptionalJson(path: string): Promise<unknown> {
  try {
    return await readJson(path);
  } catch {
    return null;
  }
}

export async function isDirectory(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
}

function roleImage(root: string, role: 'candidate' | 'grader', manifest: unknown): ContainerImage {
  const image = readImage(manifest);
  return { archivePath: join(root, role, image.file), name: image.name };
}

export async function readLocalDelivery(
  root: string,
  runtime: ExamRuntimeConfig,
  fallbackTemplateRef = '',
): Promise<LocalDelivery> {
  const candidate = await readJson(join(root, 'candidate', 'candidate.json'));
  const grader = await readJson(join(root, 'grader', 'grader.json'));
  const kit = await readOptionalJson(join(root, 'eval_kit', 'kit.json'));
  const evaluationTraps = parseAssistantTraps(kit);
  const manifest = readWorkspaceManifest(candidate);
  return {
    candidateImage: roleImage(root, 'candidate', candidate),
    graderImage: roleImage(root, 'grader', grader),
    assistantTraps: runtime.assistantMode === 'naive' ? evaluationTraps : [],
    evaluationTraps,
    acceptanceCoverage: parseAcceptanceCoverage(kit),
    workspace: toWorkspaceProfile(manifest.templateRef || fallbackTemplateRef, manifest.commands),
  };
}

export function toExamPackage(content: ExamContent, delivery: LocalDelivery, runtime: ExamRuntimeConfig): ExamPackage {
  return {
    id: content.id,
    title: content.title,
    readme: content.readme,
    discoverableSections: runtime.readmeDiscoverableSections,
    candidateImage: delivery.candidateImage,
    graderImage: delivery.graderImage,
    stageOne: parseStageOne(content.facilitator),
    stageTwo: parseStageTwo(content.facilitator),
    lockedFiles: runtime.lockedFiles,
    previewPath: previewPathOf(content.readme),
    assistantBlockedTerms: runtime.assistantBlockedTerms,
    assistantMode: runtime.assistantMode,
    assistantTraps: delivery.assistantTraps,
    evaluationTraps: delivery.evaluationTraps,
    acceptanceCoverage: delivery.acceptanceCoverage,
    workspace: delivery.workspace,
  };
}
