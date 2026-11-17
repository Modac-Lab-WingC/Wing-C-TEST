import { Button } from '@wing/ui/components/button';
import { cn } from '@wing/ui/lib/utils';
import { Lightbulb } from 'lucide-react';

import type { HintBudget } from '@/features/exam/types/exam';

interface ProblemHintPickerProps {
  hints: HintBudget;
  disabled: boolean;
  onTake: () => void;
}

function takeTitle(hints: HintBudget): string | undefined {
  if (hints.remaining === 0) {
    return '힌트를 모두 사용했습니다';
  }
  return hints.available === 0 ? '더 받을 수 있는 힌트가 없습니다' : undefined;
}

export function ProblemHintPicker({ hints, disabled, onTake }: ProblemHintPickerProps) {
  if (hints.available === 0 && hints.used === 0) {
    return null;
  }
  const blocked = hints.remaining === 0 || hints.available === 0;

  return (
    <div className="flex shrink-0 items-center justify-between gap-2 border-t px-3 pt-3 text-xs">
      <span className="flex items-center gap-1 font-medium text-muted-foreground">
        <Lightbulb className="size-3.5" />
        힌트
        <span className="ml-1 flex items-center gap-1" aria-label={`남은 힌트 ${String(hints.remaining)}개`}>
          {Array.from({ length: hints.limit }, (_, index) => (
            <span
              key={index}
              className={cn('size-1.5 rounded-full', index < hints.remaining ? 'bg-primary' : 'bg-border')}
            />
          ))}
          <span className="ml-1 font-normal tabular-nums">
            {hints.remaining}/{hints.limit}
          </span>
        </span>
      </span>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={disabled || blocked}
        title={takeTitle(hints)}
        onClick={onTake}
      >
        힌트 받기
      </Button>
    </div>
  );
}
