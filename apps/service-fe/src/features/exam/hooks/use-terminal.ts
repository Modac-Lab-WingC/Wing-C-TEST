import { useState } from 'react';

import { runTerminalCommand } from '@/features/exam/api/exam-api';
import { toErrorMessage } from '@/features/exam/utils/error-message';

export type TerminalLineKind = 'command' | 'output' | 'error' | 'info';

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

const WELCOME = "명령을 입력하세요. 'help' 로 사용할 수 있는 명령을 봅니다.";

let nextLineId = 0;

function line(kind: TerminalLineKind, text: string): TerminalLine {
  nextLineId += 1;
  return { id: nextLineId, kind, text };
}

export function useTerminal(sessionId: string, beforeRun: () => Promise<void>): TerminalState {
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
      append(
        line(result.exitCode === 0 ? 'output' : 'error', result.output.trimEnd() || '(출력 없음)'),
        line('info', `종료 코드 ${String(result.exitCode)} · ${String(result.durationMs)} ms`),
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
