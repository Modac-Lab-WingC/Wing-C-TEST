import { Button } from '@wing/ui/components/button';
import { cn } from '@wing/ui/lib/utils';
import { Lightbulb } from 'lucide-react';
import { useState } from 'react';

import type { DiscoverableSection, HintBudget } from '@/features/exam/types/exam';

interface ProblemHintPickerProps {
  sections: DiscoverableSection[];
  hints: HintBudget;
  disabled: boolean;
  onTake: (section: string) => void;
}

function isExhausted(section: DiscoverableSection): boolean {
  return section.revealed.length >= section.total;
}

export function ProblemHintPicker({ sections, hints, disabled, onTake }: ProblemHintPickerProps) {
  const [chosen, setChosen] = useState<string | null>(null);
  if (sections.length === 0) {
    return null;
  }
  const selected = sections.find((section) => section.section === chosen && !isExhausted(section)) ?? null;
  const outOfHints = hints.remaining === 0;

  return (
    <div className="shrink-0 space-y-2 border-t px-3 pt-3">
      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1 font-medium text-muted-foreground">
          <Lightbulb className="size-3.5" />
          힌트
        </span>
        <span className="flex items-center gap-1" aria-label={`남은 힌트 ${String(hints.remaining)}개`}>
          {Array.from({ length: hints.limit }, (_, index) => (
            <span
              key={index}
              className={cn('size-1.5 rounded-full', index < hints.remaining ? 'bg-primary' : 'bg-border')}
            />
          ))}
          <span className="ml-1 text-muted-foreground tabular-nums">
            {hints.remaining}/{hints.limit}
          </span>
        </span>
      </div>
      <div className="flex items-stretch gap-2">
        <div
          role="radiogroup"
          aria-label="힌트 받을 항목"
          className="grid min-w-0 flex-1 auto-cols-fr grid-flow-col gap-0.5 rounded-md bg-muted p-0.5"
        >
          {sections.map((section) => {
            const exhausted = isExhausted(section);
            const active = selected?.section === section.section;
            return (
              <button
                key={section.section}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={disabled || outOfHints || exhausted}
                title={exhausted ? `${section.section}: 모두 알아냄` : section.section}
                className={cn(
                  'min-w-0 truncate rounded px-1.5 py-1 text-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40',
                  active
                    ? 'bg-background font-medium text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                  exhausted && 'line-through',
                )}
                onClick={() => {
                  setChosen(section.section);
                }}
              >
                {section.section}
              </button>
            );
          })}
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="shrink-0"
          disabled={disabled || outOfHints || selected === null}
          onClick={() => {
            if (selected !== null) {
              onTake(selected.section);
            }
          }}
        >
          받기
        </Button>
      </div>
    </div>
  );
}
