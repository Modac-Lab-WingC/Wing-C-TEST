import { Textarea } from '@wing/ui/components/textarea';
import { cn } from '@wing/ui/lib/utils';

import {
  LIST_FIELDS,
  TEXT_FIELDS,
  TEXT_MAX,
  type ListFieldSpec,
  type TextFieldSpec,
} from '@/features/incident/constants/incident-fields';
import type { IncidentFormState } from '@/features/incident/hooks/use-incident-form';
import { splitLines } from '@/features/incident/utils/incident-format';

const TEXT_ROWS = 3;
const LIST_ROWS = 3;

function FieldLabel({ label, required, note }: { label: string; required: boolean; note: string }) {
  return (
    <span className="flex flex-wrap items-baseline gap-x-2 text-sm">
      <span className="font-medium">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </span>
      <span className="text-xs text-muted-foreground">{note}</span>
    </span>
  );
}

function TextField({ form, spec }: { form: IncidentFormState; spec: TextFieldSpec }) {
  const value = form.draft.texts[spec.key];
  const blocked = form.blockedFields.includes(spec.key);
  return (
    <label className="flex flex-col gap-1">
      <FieldLabel label={spec.label} required note={`${spec.hint} · ${String(value.length)}/${String(TEXT_MAX)}자`} />
      <Textarea
        rows={TEXT_ROWS}
        maxLength={TEXT_MAX}
        placeholder={`예: ${spec.example}`}
        aria-invalid={blocked}
        className={cn(blocked && 'border-destructive')}
        value={value}
        onChange={(event) => {
          form.changeText(spec.key, event.target.value);
        }}
      />
      {blocked && <span className="text-xs text-destructive">연락처·주소로 보이는 표현이 있습니다.</span>}
    </label>
  );
}

function ListField({ form, spec }: { form: IncidentFormState; spec: ListFieldSpec }) {
  const value = form.draft.lists[spec.key];
  const blocked = form.blockedFields.includes(spec.key);
  const count = splitLines(value).length;
  return (
    <label className="flex flex-col gap-1">
      <FieldLabel
        label={spec.label}
        required={false}
        note={`${spec.hint} · 한 줄에 하나, ${String(count)}/${String(spec.maxItems)}개`}
      />
      <Textarea
        rows={LIST_ROWS}
        placeholder={`예:\n${spec.example}`}
        aria-invalid={blocked}
        className={cn(blocked && 'border-destructive')}
        value={value}
        onChange={(event) => {
          form.changeList(spec.key, event.target.value);
        }}
      />
      {blocked && <span className="text-xs text-destructive">연락처·주소로 보이는 표현이 있습니다.</span>}
    </label>
  );
}

export function IncidentTextFields({ form }: { form: IncidentFormState }) {
  return (
    <div className="flex flex-col gap-3">
      {TEXT_FIELDS.map((spec) => (
        <TextField key={spec.key} form={form} spec={spec} />
      ))}
    </div>
  );
}

export function IncidentListFields({ form }: { form: IncidentFormState }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {LIST_FIELDS.map((spec) => (
        <ListField key={spec.key} form={form} spec={spec} />
      ))}
    </div>
  );
}
