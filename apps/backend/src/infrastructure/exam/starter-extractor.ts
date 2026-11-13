import { pipeDockerIntoTar } from './docker-cli.js';
import { readFilesFrom, withStagingDir } from './workspace-staging.js';
import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';

export function extractStarterFiles(image: string, platform: string): Promise<WorkspaceFile[]> {
  return withStagingDir(async (dir) => {
    await pipeDockerIntoTar(
      [
        'run',
        '--rm',
        '--network',
        'none',
        '--platform',
        platform,
        image,
        'tar',
        '-C',
        '/workspace',
        '--exclude=./node_modules',
        '-cf',
        '-',
        '.',
      ],
      dir,
    );
    return readFilesFrom(dir);
  });
}
