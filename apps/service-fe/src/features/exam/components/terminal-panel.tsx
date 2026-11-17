import { Button } from '@wing/ui/components/button';
import { useEffect, useRef } from 'react';

import { TerminalInput } from '@/features/exam/components/terminal-input';
import { TerminalLineView } from '@/features/exam/components/terminal-output';
import type { TerminalState } from '@/features/exam/hooks/use-terminal';

const BUILT_IN_COMMANDS = new Set(['help', 'clear']);

function quickCommandsOf(commands: string[]): string[] {
  return commands.filter((command) => !BUILT_IN_COMMANDS.has(command) && !command.includes('<'));
}

function completionsOf(commands: string[]): string[] {
  return commands.map((command) => command.split(' <')[0] ?? command);
}

interface QuickCommandsProps {
  commands: string[];
  running: boolean;
  onRun: (command: string) => void;
}

function QuickCommands({ commands, running, onRun }: QuickCommandsProps) {
  return (
    <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b px-2 py-1">
      {quickCommandsOf(commands).map((command) => (
        <Button
          key={command}
          size="xs"
          variant="outline"
          className="shrink-0 font-mono"
          disabled={running}
          onClick={() => {
            onRun(command);
          }}
        >
          {command}
        </Button>
      ))}
      <span className="ml-auto shrink-0 pl-2 text-xs whitespace-nowrap text-muted-foreground">
        응시 컨테이너 · 네트워크 차단 · 허용된 명령만
      </span>
    </div>
  );
}

function RunningLine({ command }: { command: string }) {
  return (
    <pre className="text-terminal-muted">
      실행 중… ({command}) <span className="inline-block w-2 animate-pulse bg-terminal-foreground">&nbsp;</span>
    </pre>
  );
}

export function TerminalPanel({ terminal, commands }: { terminal: TerminalState; commands: string[] }) {
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const example = quickCommandsOf(commands)[0];
  const placeholder = example === undefined ? 'help' : `${example} · help`;

  useEffect(() => {
    const output = outputRef.current;
    if (output !== null) {
      output.scrollTop = output.scrollHeight;
    }
    const active = document.activeElement;
    const focusIsFree = active === null || active === document.body || output?.parentElement?.contains(active) === true;
    if (terminal.running === null && focusIsFree) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [terminal.lines.length, terminal.running]);

  const run = (command: string) => {
    if (terminal.running === null) {
      void terminal.run(command);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <QuickCommands commands={commands} running={terminal.running !== null} onRun={run} />
      <div
        ref={outputRef}
        className="min-h-0 flex-1 cursor-text overflow-y-auto bg-terminal p-3 font-mono text-xs leading-5 text-terminal-foreground"
        onClick={() => {
          if (window.getSelection()?.toString() === '') {
            inputRef.current?.focus();
          }
        }}
      >
        {terminal.lines.map((item) => (
          <TerminalLineView key={item.id} item={item} />
        ))}
        {terminal.running !== null ? (
          <RunningLine command={terminal.running} />
        ) : (
          <TerminalInput
            ref={inputRef}
            history={terminal.history}
            completions={completionsOf(commands)}
            disabled={false}
            placeholder={placeholder}
            onSubmit={run}
            onClear={() => {
              run('clear');
            }}
            onCancel={(draft) => {
              terminal.print('command', `${draft}^C`);
            }}
          />
        )}
      </div>
    </div>
  );
}
