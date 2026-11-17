import type { WorkspaceCommands } from '#domain/entity/exam/exam-package.entity.js';
import { asRecord, asString } from '#domain/model/common/json-value.js';

export interface WorkspaceManifest {
  readonly templateRef: string;
  readonly commands: WorkspaceCommands;
}

function commandOf(commands: Record<string, unknown>, key: string): string | null {
  const value = asString(commands[key]).trim();
  return value === '' ? null : value;
}

export function readWorkspaceManifest(manifest: unknown): WorkspaceManifest {
  const root = asRecord(manifest);
  const commands = asRecord(root.commands);
  return {
    templateRef: asString(root.template_ref).trim(),
    commands: {
      build: commandOf(commands, 'build'),
      test: commandOf(commands, 'test'),
      run: commandOf(commands, 'run'),
      testCompile: commandOf(commands, 'test_compile'),
    },
  };
}
