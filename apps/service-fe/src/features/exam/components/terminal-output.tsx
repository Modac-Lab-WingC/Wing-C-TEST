import { cn } from '@wing/ui/lib/utils';

import type { TerminalLine, TerminalLineKind } from '@/features/exam/hooks/use-terminal';

export const TERMINAL_USER = 'candidate@wing';
export const TERMINAL_CWD = '/workspace';

const ERROR_LINE = /\b(error|failed|failure|exception)\b|^e:|FAILED|BUILD FAILED|✗|×/i;
const SUCCESS_LINE = /BUILD SUCCESSFUL|\bpassed\b|✓|√|\bPASS\b/;
const WARNING_LINE = /\bwarn(ing)?\b|deprecat/i;
const MUTED_LINE = /^> Task |^\s+at |^\s*$/;

const KIND_CLASS: Record<TerminalLineKind, string> = {
  command: 'text-terminal-foreground',
  output: 'text-terminal-foreground',
  error: 'text-terminal-error',
  info: 'text-terminal-muted',
  success: 'text-terminal-prompt',
};

function outputLineClass(text: string): string {
  if (ERROR_LINE.test(text)) {
    return 'text-terminal-error';
  }
  if (WARNING_LINE.test(text)) {
    return 'text-terminal-warning';
  }
  if (SUCCESS_LINE.test(text)) {
    return 'text-terminal-prompt';
  }
  return MUTED_LINE.test(text) ? 'text-terminal-muted' : 'text-terminal-foreground';
}

export function TerminalPrompt() {
  return (
    <span className="shrink-0 select-none">
      <span className="font-semibold text-terminal-prompt">{TERMINAL_USER}</span>
      <span className="text-terminal-foreground">:</span>
      <span className="font-semibold text-terminal-path">{TERMINAL_CWD}</span>
      <span className="text-terminal-foreground">$ </span>
    </span>
  );
}

function OutputBlock({ text }: { text: string }) {
  return (
    <div>
      {text.split('\n').map((row, index) => (
        <pre key={index} className={cn('break-words whitespace-pre-wrap', outputLineClass(row))}>
          {row === '' ? ' ' : row}
        </pre>
      ))}
    </div>
  );
}

export function TerminalLineView({ item }: { item: TerminalLine }) {
  if (item.kind === 'command') {
    return (
      <pre className="flex break-words whitespace-pre-wrap">
        <TerminalPrompt />
        <span className={KIND_CLASS.command}>{item.text}</span>
      </pre>
    );
  }
  if (item.kind === 'output') {
    return <OutputBlock text={item.text} />;
  }
  return <pre className={cn('break-words whitespace-pre-wrap', KIND_CLASS[item.kind])}>{item.text}</pre>;
}
