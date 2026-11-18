import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { Injectable } from '@nestjs/common';

import { isDirectory } from './exam-package-files.js';
import { ExamRuntimeConfig } from './exam-runtime.config.js';
import { parseSha256Sums } from './file-digests.js';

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
    return new Set(parseSha256Sums(text).values());
  } catch {
    return new Set();
  }
}

const DELIVERY_FOLDER_SUFFIXES = ['-r', '-b'] as const;

function namedFolders(folders: readonly DeliveryFolder[], commonId: string): DeliveryFolder[] {
  if (commonId === '') {
    return [];
  }
  const prefixes = DELIVERY_FOLDER_SUFFIXES.map((suffix) => `${commonId}${suffix}`);
  return folders.filter((folder) => prefixes.some((prefix) => folder.name.startsWith(prefix)));
}

@Injectable()
export class DeliveryFolderLocator {
  constructor(private readonly paths: ExamRuntimeConfig) {}

  async locate(target: DeliveryTarget): Promise<string | null> {
    const folders = await this.deliveryFolders();
    const hashes = target.candidateHashes ?? [];
    for (const folder of namedFolders(folders, target.commonId)) {
      const sums = await readCandidateSums(folder.root);
      if (hashes.some((hash) => sums.has(hash))) {
        return folder.root;
      }
    }
    return null;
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
