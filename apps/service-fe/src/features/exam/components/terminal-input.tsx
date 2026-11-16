import { useState, type KeyboardEvent, type Ref } from 'react';

import { TerminalPrompt } from '@/features/exam/components/terminal-output';

interface TerminalInputProps {
  ref: Ref<HTMLInputElement>;
  history: string[];
  completions: string[];
  disabled: boolean;
  placeholder: string;
  onSubmit: (command: string) => void;
  onClear: () => void;
  onCancel: (draft: string) => void;
}

function commonPrefix(values: readonly string[]): string {
  const [first = '', ...rest] = values;
  let prefix = first;
  for (const value of rest) {
    while (!value.startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
    }
  }
  return prefix;
}

function complete(draft: string, completions: readonly string[]): string {
  const matches = completions.filter((command) => command.startsWith(draft.trimStart()));
  if (matches.length === 1) {
    return `${matches[0] ?? draft} `;
  }
  const prefix = commonPrefix(matches);
  return prefix.length > draft.length ? prefix : draft;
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

type TerminalKeyAction = 'submit' | 'previous' | 'next' | 'complete' | 'clear' | 'cancel';

function keyActionOf(event: KeyboardEvent<HTMLInputElement>): TerminalKeyAction | null {
  const key = event.key.toLowerCase();
  if ((event.ctrlKey || event.metaKey) && key === 'l') {
    return 'clear';
  }
  if (event.ctrlKey && key === 'c' && window.getSelection()?.toString() === '') {
    return 'cancel';
  }
  const plain: Record<string, TerminalKeyAction> = {
    enter: 'submit',
    arrowup: 'previous',
    arrowdown: 'next',
    tab: 'complete',
  };
  return plain[key] ?? null;
}

export function TerminalInput({
  ref,
  history,
  completions,
  disabled,
  placeholder,
  onSubmit,
  onClear,
  onCancel,
}: TerminalInputProps) {
  const [draft, setDraft] = useState('');
  const cursor = useHistoryCursor(history, setDraft);

  const resetDraft = () => {
    cursor.reset();
    setDraft('');
  };

  const handlers: Record<TerminalKeyAction, () => void> = {
    submit: () => {
      resetDraft();
      onSubmit(draft);
    },
    previous: () => {
      cursor.move(-1);
    },
    next: () => {
      cursor.move(1);
    },
    complete: () => {
      setDraft(complete(draft, completions));
    },
    clear: onClear,
    cancel: () => {
      resetDraft();
      onCancel(draft);
    },
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const action = event.nativeEvent.isComposing ? null : keyActionOf(event);
    if (action !== null) {
      event.preventDefault();
      handlers[action]();
    }
  };

  return (
    <div className="flex items-center">
      <TerminalPrompt />
      <input
        ref={ref}
        value={draft}
        placeholder={disabled ? '' : placeholder}
        aria-label="터미널 명령"
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        disabled={disabled}
        className="h-5 min-w-0 flex-1 bg-transparent text-terminal-foreground caret-terminal-prompt outline-none placeholder:text-terminal-muted/60"
        onChange={(event) => {
          setDraft(event.target.value);
        }}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
