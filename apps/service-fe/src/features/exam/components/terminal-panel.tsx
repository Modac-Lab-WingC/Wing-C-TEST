import { Button } from '@wing/ui/components/button';
import { cn } from '@wing/ui/lib/utils';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

import type { TerminalLine, TerminalState } from '@/features/exam/hooks/use-terminal';

const BUILT_IN_COMMANDS = new Set(['help', 'clear']);

function quickCommandsOf(commands: string[]): string[] {
  return commands.filter((command) => !BUILT_IN_COMMANDS.has(command) && !command.includes('<'));
}

const LINE_CLASS: Record<TerminalLine['kind'], string> = {
  command: 'text-primary',
  output: 'text-foreground',
  error: 'text-destructive',
  info: 'text-muted-foreground',
};

interface QuickCommandsProps {
  commands: string[];
  running: boolean;
  onRun: (command: string) => void;
}

function QuickCommands({ commands, running, onRun }: QuickCommandsProps) {
  return (
    <div className="flex shrink-0 items-center gap-1 border-b px-2 py-1">
      {quickCommandsOf(commands).map((command) => (
        <Button
          key={command}
          size="xs"
          variant="outline"
          className="font-mono"
          disabled={running}
          onClick={() => {
            onRun(command);
          }}
        >
          {command}
        </Button>
      ))}
      <span className="ml-auto text-xs text-muted-foreground">응시 컨테이너 · 네트워크 차단 · 허용된 명령만</span>
    </div>
  );
}

function useHistoryCursor(history: string[], setDraft: (value: string) => void) {
  const [cursor, setCursor] = useState<number | null>(null);
  const move = (step: number) => {
    if (history.length === 0) {
      return;
    }
    const start = cursor ?? history.length;
    const next = Math.min(history.length, Math.max(0, start + step));
    setCursor(next === history.length ? null : next);
    setDraft(history[next] ?? '');
  };
  return { move, reset: () => setCursor(null) };
}

export function TerminalPanel({ terminal, commands }: { terminal: TerminalState; commands: string[] }) {
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const historyCursor = useHistoryCursor(terminal.history, setDraft);
  const example = quickCommandsOf(commands)[0];
  const placeholder = example === undefined ? '명령 입력 (예: help)' : `명령 입력 (예: ${example}, help)`;

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
    if (terminal.running === null) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [terminal.lines.length, terminal.running]);

  const submit = (command: string) => {
    if (terminal.running !== null) {
      return;
    }
    setDraft('');
    historyCursor.reset();
    void terminal.run(command);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit(draft);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      historyCursor.move(event.key === 'ArrowUp' ? -1 : 1);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <QuickCommands commands={commands} running={terminal.running !== null} onRun={submit} />
      <div
        className="min-h-0 flex-1 cursor-text overflow-y-auto bg-muted/40 p-3 font-mono text-xs"
        onClick={() => {
          if (window.getSelection()?.toString() === '') {
            inputRef.current?.focus();
          }
        }}
      >
        {terminal.lines.map((item) => (
          <pre key={item.id} className={cn('break-words whitespace-pre-wrap', LINE_CLASS[item.kind])}>
            {item.kind === 'command' ? `$ ${item.text}` : item.text}
          </pre>
        ))}
        {terminal.running !== null && <pre className="text-muted-foreground">실행 중… ({terminal.running})</pre>}
        <div className="flex items-center gap-1 pt-1">
          <span className="text-primary">$</span>
          <input
            ref={inputRef}
            autoFocus
            value={draft}
            placeholder={terminal.running === null ? placeholder : ''}
            aria-label="터미널 명령"
            spellCheck={false}
            disabled={terminal.running !== null}
            className="h-5 flex-1 bg-transparent caret-primary outline-none placeholder:text-muted-foreground/60"
            onChange={(event) => {
              setDraft(event.target.value);
            }}
            onKeyDown={onKeyDown}
          />
        </div>
        <div ref={endRef} />
      </div>
    </div>
  );
}
