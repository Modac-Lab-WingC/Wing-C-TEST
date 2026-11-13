import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { Injectable } from '@nestjs/common';

import { isDirectory } from './exam-package-files.js';
import { ExamRuntimeConfig } from './exam-runtime.config.js';

const SUM_LINE_PATTERN = /^([0-9a-fA-F]{64})\s+\*?(.+)$/;

interface DeliveryFolder {
  readonly name: string;
  readonly root: string;
}

export interface DeliveryTarget {
  readonly commonId: string;
  readonly candidateHashes: readonly string[] | null;
}

async function readCandidateSums(root: string): Promise<Set<string>> {
  try {
    const text = await readFile(join(root, 'candidate', 'SHA256SUMS'), 'utf8');
    const hashes = text.split('\n').map((line) => SUM_LINE_PATTERN.exec(line.trim())?.[1]?.toLowerCase());
    return new Set(hashes.filter((hash): hash is string => hash !== undefined));
  } catch {
    return new Set();
  }
}

function namedFolders(folders: readonly DeliveryFolder[], commonId: string): DeliveryFolder[] {
  return commonId === '' ? [] : folders.filter((folder) => folder.name.startsWith(`${commonId}-r`));
}

@Injectable()
export class DeliveryFolderLocator {
  constructor(private readonly paths: ExamRuntimeConfig) {}

  async locate(target: DeliveryTarget): Promise<string | null> {
    const folders = await this.deliveryFolders();
    const hashes = target.candidateHashes ?? [];
    for (const folder of folders) {
      const sums = await readCandidateSums(folder.root);
      if (hashes.some((hash) => sums.has(hash))) {
        return folder.root;
      }
    }
    const byName = namedFolders(folders, target.commonId);
    return byName.length === 1 ? (byName[0]?.root ?? null) : null;
  }

  async hasNamedFolder(commonId: string): Promise<boolean> {
    return namedFolders(await this.deliveryFolders(), commonId).length > 0;
  }

  private async deliveryFolders(): Promise<DeliveryFolder[]> {
    if (!(await isDirectory(this.paths.packagesDir))) {
      return [];
    }
    const names = (await readdir(this.paths.packagesDir)).sort();
    const folders = await Promise.all(
      names.map(async (name) => {
        const root = join(this.paths.packagesDir, name);
        return (await isDirectory(join(root, 'candidate'))) ? { name, root } : null;
      }),
    );
    return folders.filter((folder): folder is DeliveryFolder => folder !== null);
  }
}
