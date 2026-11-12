import { execFile, spawn } from 'node:child_process';

const MAX_OUTPUT_BYTES = 67_108_864;

function exitCodeOf(error: { code?: unknown } | null): number {
  if (error === null) {
    return 0;
  }
  return typeof error.code === 'number' ? error.code : 1;
}

export interface CommandResult {
  readonly code: number;
  readonly stdout: string;
  readonly stderr: string;
}

export function runDocker(args: readonly string[], timeoutMs: number): Promise<CommandResult> {
  return new Promise((resolve) => {
    execFile('docker', [...args], { timeout: timeoutMs, maxBuffer: MAX_OUTPUT_BYTES }, (error, stdout, stderr) => {
      const code = exitCodeOf(error);
      resolve({ code, stdout, stderr: error !== null && stderr === '' ? error.message : stderr });
    });
  });
}

export function pipeDockerIntoTar(dockerArgs: readonly string[], targetDir: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const docker = spawn('docker', [...dockerArgs], { stdio: ['ignore', 'pipe', 'pipe'] });
    const tar = spawn('tar', ['-xf', '-', '-C', targetDir], { stdio: ['pipe', 'ignore', 'pipe'] });
    let errors = '';
    docker.stderr.on('data', (chunk: Buffer) => (errors += chunk.toString()));
    tar.stderr.on('data', (chunk: Buffer) => (errors += chunk.toString()));
    docker.stdout.pipe(tar.stdin);
    tar.on('close', (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(`시작 코드 추출 실패: ${errors}`));
    });
  });
}
