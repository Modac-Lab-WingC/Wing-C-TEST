import { Button } from '@wing/ui/components/button';

import { CAREER_LEVELS, type CareerLevel } from '@/shared/types/career-level';

interface CareerLevelChoiceProps {
  value: CareerLevel | null;
  onChange: (value: CareerLevel) => void;
  disabled?: boolean;
}

export function CareerLevelChoice({ value, onChange, disabled = false }: CareerLevelChoiceProps) {
  return (
    <div role="group" aria-label="신입·경력" className="flex flex-wrap gap-1">
      {CAREER_LEVELS.map((level) => (
        <Button
          key={level}
          type="button"
          size="sm"
          disabled={disabled}
          variant={level === value ? 'default' : 'outline'}
          aria-pressed={level === value}
          onClick={() => {
            onChange(level);
          }}
        >
          {level}
        </Button>
      ))}
    </div>
  );
}
