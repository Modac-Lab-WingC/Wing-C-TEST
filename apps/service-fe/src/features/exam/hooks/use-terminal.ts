import { useState } from 'react';

import { runTerminalCommand } from '@/features/exam/api/exam-api';
import { toErrorMessage } from '@/features/exam/utils/error-message';

export type TerminalLineKind = 'command' | 'output' | 'error' | 'info' | 'success';

export interface TerminalLine {
  id: number;
  kind: TerminalLineKind;
  text: string;
}

export interface TerminalState {
  lines: TerminalLine[];
  running: string | null;
  history: string[];
  run: (command: string) => Promise<void>;
  print: (kind: TerminalLineKind, text: string) => void;
}

const WELCOME = "Wing 응시 셸 · 'help' 로 쓸 수 있는 명령을 봅니다. Tab 자동 완성 · ↑↓ 이력 · Ctrl+L 지우기";

let nextLineId = 0;

function line(kind: TerminalLineKind, text: string): TerminalLine {
  nextLineId += 1;
  return { id: nextLineId, kind, text };
}

export function useTerminal(
  sessionId: string,
  beforeRun: () => Promise<void>,
  onServerStarted: () => void,
): TerminalState {
  const [lines, setLines] = useState<TerminalLine[]>(() => [line('info', WELCOME)]);
  const [running, setRunning] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  const append = (...added: TerminalLine[]) => {
    setLines((prev) => [...prev, ...added]);
  };

  const run = async (raw: string) => {
    const command = raw.trim();
    if (command === '') {
      return;
    }
    setHistory((prev) => [...prev.filter((item) => item !== command), command]);
    if (command === 'clear') {
      setLines([]);
      return;
    }
    append(line('command', command));
    setRunning(command);
    try {
      await beforeRun();
      const result = await runTerminalCommand(sessionId, command);
      if (result.serverStarted) {
        onServerStarted();
      }
      const output = result.output.trimEnd();
      append(
        ...(output === '' ? [] : [line('output', output)]),
        line(
          result.exitCode === 0 ? 'success' : 'error',
          `[exit ${String(result.exitCode)} · ${String(result.durationMs)} ms]`,
        ),
      );
    } catch (error) {
      append(line('error', toErrorMessage(error)));
    } finally {
      setRunning(null);
    }
  };

  const print = (kind: TerminalLineKind, text: string) => {
    append(line(kind, text));
  };

  return { lines, running, history, run, print };
}
