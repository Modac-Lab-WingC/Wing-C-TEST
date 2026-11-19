import { Textarea } from '@wing/ui/components/textarea';

import { LabeledField } from '@/shared/ui/form-parts';

const FIELD_MAX = 4000;

interface DraftFieldProps {
  label: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
  hint?: string;
  rows?: number;
}

export function DraftField({ label, value, disabled, onChange, hint, rows = 3 }: DraftFieldProps) {
  return (
    <LabeledField label={label}>
      <Textarea
        rows={rows}
        maxLength={FIELD_MAX}
        disabled={disabled}
        value={value}
        className="text-sm text-foreground"
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
      {hint !== undefined && <span className="text-xs text-muted-foreground">{hint}</span>}
    </LabeledField>
  );
}
