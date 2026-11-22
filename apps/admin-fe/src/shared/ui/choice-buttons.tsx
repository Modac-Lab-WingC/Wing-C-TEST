import { ToggleGroup, ToggleGroupItem } from '@wing/ui/components/toggle-group';

export interface Choice<T extends string> {
  value: T;
  label: string;
}

interface ChoiceButtonsProps<T extends string> {
  label: string;
  choices: ReadonlyArray<Choice<T>>;
  value: T;
  onChange: (value: T) => void;
}

export function ChoiceButtons<T extends string>({ label, choices, value, onChange }: ChoiceButtonsProps<T>) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      spacing={0}
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        const picked = choices.find((choice) => choice.value === next);
        if (picked) {
          onChange(picked.value);
        }
      }}
      className="flex-wrap"
    >
      {choices.map((choice) => (
        <ToggleGroupItem key={choice.value} value={choice.value}>
          {choice.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
