import { Injectable } from '@nestjs/common';

import type { AssistantLogRecord } from '#domain/entity/exam/exam-session.entity.js';
import type { LlmToolExecutor } from '#domain/repository/assistant/llm-client.repository.js';

import { FacilitatorService } from '../exam/facilitator.service.js';
import { nowIso } from '../exam/session-access.js';
import { WorkspaceService } from '../exam/workspace.service.js';

export interface FileEdit {
  readonly path: string;
  readonly content: string;
  readonly summary: string;
}

export interface ToolboxRun {
  readonly execute: LlmToolExecutor;
  edits(): FileEdit[];
  logs(): AssistantLogRecord[];
  facilitatorUsed(): boolean;
}

interface RunState {
  readonly sessionId: string;
  readonly edits: FileEdit[];
  readonly logs: AssistantLogRecord[];
}

const FACILITATOR_TOOLS = ['request_material', 'ask_facilitator'];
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
  constructor(
    private readonly workspace: WorkspaceService,
    private readonly facilitator: FacilitatorService,
  ) {}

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

  begin(sessionId: string): ToolboxRun {
    const state: RunState = { sessionId, edits: [], logs: [] };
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
      facilitatorUsed: () => state.logs.some((log) => FACILITATOR_TOOLS.some((tool) => log.text.startsWith(tool))),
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
      case 'request_material':
        return this.facilitator.requestMaterial(state.sessionId, text(args, 'material_id'), null);
      case 'ask_facilitator':
        return this.facilitator.ask(state.sessionId, text(args, 'question'));
      default:
        return { error: `알 수 없는 도구: ${name}` };
    }
  }

  private async writeFile(state: RunState, args: Record<string, unknown>): Promise<unknown> {
    const edit = { path: text(args, 'path'), content: text(args, 'content'), summary: text(args, 'summary') };
    await this.workspace.write(state.sessionId, edit.path, edit.content);
    state.edits.push(edit);
    return { ok: true, path: edit.path };
  }
}
