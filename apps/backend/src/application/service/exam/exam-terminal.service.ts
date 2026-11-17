import { Inject, Injectable } from '@nestjs/common';

import {
  buildTerminalAllowlist,
  parseTerminalCommand,
  terminalHelp,
  type TerminalResult,
} from '#domain/model/exam/terminal-commands.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';

import { ExamPreviewService } from './exam-preview.service.js';
import { requireSessionContext } from './session-access.js';
import { SessionRunner } from './session-runner.js';

const SERVER_READY_MESSAGE =
  '서버를 실행했습니다. 아래 "미리보기" 탭에서 확인하세요. 코드를 고친 뒤에는 같은 명령으로 다시 실행하면 반영됩니다.';

function failureText(error: unknown): string {
  return `서버를 실행하지 못했습니다.\n${error instanceof Error ? error.message : String(error)}`;
}

@Injectable()
export class ExamTerminalService {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    private readonly runner: SessionRunner,
    private readonly previews: ExamPreviewService,
  ) {}

  async run(sessionId: string, input: string): Promise<TerminalResult> {
    const { exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    const command = input.trim();
    const allowlist = buildTerminalAllowlist(exam.workspace, await this.previews.jarRun(sessionId));
    const help = terminalHelp(allowlist);
    if (command === 'help') {
      return { command, exitCode: 0, output: help, durationMs: 0, serverStarted: false };
    }
    const parsed = parseTerminalCommand(allowlist, command);
    if (parsed === null) {
      const output = `허용되지 않은 명령입니다: ${command}\n\n${help}`;
      return { command, exitCode: 127, output, durationMs: 0, serverStarted: false };
    }
    if (parsed.serve) {
      return this.serve(sessionId, command);
    }
    const outcome = await this.runner.exec(exam, sessionId, parsed.argv);
    const output = parsed.notice === null ? outcome.output : `${parsed.notice}\n\n${outcome.output}`;
    return { command, exitCode: outcome.exitCode, output, durationMs: outcome.durationMs, serverStarted: false };
  }

  private async serve(sessionId: string, command: string): Promise<TerminalResult> {
    const startedAt = Date.now();
    try {
      await this.previews.start(sessionId);
      return {
        command,
        exitCode: 0,
        output: SERVER_READY_MESSAGE,
        durationMs: Date.now() - startedAt,
        serverStarted: true,
      };
    } catch (error) {
      return {
        command,
        exitCode: 1,
        output: failureText(error),
        durationMs: Date.now() - startedAt,
        serverStarted: false,
      };
    }
  }
}
