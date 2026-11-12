import { cn } from '@wing/ui/lib/utils';
import { FileCode } from 'lucide-react';
import type { FocusEvent, KeyboardEvent } from 'react';

import type { FileOperations } from '@/features/exam/hooks/use-file-operations';

interface InlineNameInputProps {
  operations: FileOperations;
  paddingRem: number;
}

function selectStem(event: FocusEvent<HTMLInputElement>) {
  const input = event.currentTarget;
  const dot = input.value.lastIndexOf('.');
  input.setSelectionRange(0, dot > 0 ? dot : input.value.length);
}

export function InlineNameInput({ operations, paddingRem }: InlineNameInputProps) {
  const prompt = operations.prompt;
  if (prompt === null) {
    return null;
  }
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    event.stopPropagation();
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void operations.submitPrompt();
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      operations.cancelPrompt();
    }
  };
  return (
    <div style={{ paddingLeft: `${String(paddingRem)}rem` }} className="py-0.5 pr-2">
      <div className="flex items-center gap-1.5">
        <FileCode className="size-3.5 shrink-0 text-muted-foreground" />
        <input
          autoFocus
          value={prompt.value}
          disabled={operations.pending}
          aria-label={prompt.kind === 'create' ? '새 파일 이름' : '새 이름'}
          placeholder={prompt.kind === 'create' ? '파일 이름 (예: Card.tsx)' : ''}
          spellCheck={false}
          className={cn(
            'h-6 w-full rounded-sm border bg-background px-1.5 text-xs outline-none focus:border-ring',
            operations.error !== null && 'border-destructive',
          )}
          onFocus={selectStem}
          onChange={(event) => {
            operations.editPrompt(event.target.value);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => {
            if (!operations.pending) {
              void operations.submitPrompt();
            }
          }}
        />
      </div>
      {operations.error !== null && <p className="pt-0.5 pl-5 text-[11px] text-destructive">{operations.error}</p>}
    </div>
  );
}
