import { Injectable } from '@nestjs/common';

import type { AssistantLogRecord } from '#domain/entity/exam/exam-session.entity.js';
import type { LlmToolExecutor } from '#domain/repository/assistant/llm-client.repository.js';

import { nowIso } from '../exam/session-access.js';
import { WorkspaceService } from '../exam/workspace.service.js';

import type { EditGuard } from './implementation-guard.service.js';

export interface FileEdit {
  readonly path: string;
  readonly content: string;
  readonly summary: string;
}

export interface ToolboxRun {
  readonly execute: LlmToolExecutor;
  edits(): FileEdit[];
  logs(): AssistantLogRecord[];
}

interface RunState {
  readonly sessionId: string;
  readonly guard: EditGuard;
  readonly edits: FileEdit[];
  readonly logs: AssistantLogRecord[];
}

const MAX_LOGGED_ARGS_LENGTH = 300;

function text(args: Record<string, unknown>, key: string): string {
  const value = args[key];
  return typeof value === 'string' ? value : '';
}

function toErrorResult(error: unknown): { error: string } {
  return { error: error instanceof Error ? error.message : '도구 실행 실패' };
}

@Injectable()
export class AssistantToolbox {
  constructor(private readonly workspace: WorkspaceService) {}

  async readForContext(sessionId: string, path: string | null): Promise<string | null> {
    if (path === null) {
      return null;
    }
    try {
      return (await this.workspace.read(sessionId, path)).content;
    } catch {
      return null;
    }
  }

  begin(sessionId: string, guard: EditGuard): ToolboxRun {
    const state: RunState = { sessionId, guard, edits: [], logs: [] };
    return {
      execute: async (name, args) => {
        state.logs.push({
          role: 'tool',
          text: `${name} ${JSON.stringify(args).slice(0, MAX_LOGGED_ARGS_LENGTH)}`,
          at: nowIso(),
        });
        try {
          return await this.dispatch(state, name, args);
        } catch (error) {
          return toErrorResult(error);
        }
      },
      edits: () => state.edits,
      logs: () => state.logs,
    };
  }

  private async dispatch(state: RunState, name: string, args: Record<string, unknown>): Promise<unknown> {
    switch (name) {
      case 'list_files':
        return this.workspace.list(state.sessionId);
      case 'read_file':
        return this.workspace.read(state.sessionId, text(args, 'path'));
      case 'write_file':
        return this.writeFile(state, args);
      default:
        return { error: `알 수 없는 도구: ${name}` };
    }
  }

  private async writeFile(state: RunState, args: Record<string, unknown>): Promise<unknown> {
    const edit = { path: text(args, 'path'), content: text(args, 'content'), summary: text(args, 'summary') };
    const rejection = await state.guard(edit.path, await this.readForContext(state.sessionId, edit.path), edit.content);
    if (rejection !== null) {
      state.logs.push({ role: 'tool', text: `write_file rejected ${edit.path}: ${rejection}`, at: nowIso() });
      return { error: rejection };
    }
    await this.workspace.write(state.sessionId, edit.path, edit.content);
    state.edits.push(edit);
    return { ok: true, path: edit.path };
  }
}
