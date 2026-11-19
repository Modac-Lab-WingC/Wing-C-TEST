import { LIST_FIELDS, TEXT_FIELDS } from '@/features/incident/constants/incident-fields';
import type { IncidentContent } from '@/features/incident/types/incident';

function flagsFor(flags: readonly string[], key: string): string[] {
  return flags.filter((flag) => flag.startsWith(`${key}:`) || flag.startsWith(`${key} `));
}

function FlagNotes({ flags }: { flags: readonly string[] }) {
  if (flags.length === 0) {
    return null;
  }
  return (
    <ul className="flex flex-col gap-0.5 text-xs text-destructive">
      {flags.map((flag) => (
        <li key={flag}>확인 필요 — {flag}</li>
      ))}
    </ul>
  );
}

function FieldBlock({
  label,
  flags,
  children,
}: {
  label: string;
  flags: readonly string[];
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border p-3">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
      <FlagNotes flags={flags} />
    </div>
  );
}

export function IncidentContentView({ content, flags = [] }: { content: IncidentContent; flags?: readonly string[] }) {
  const fieldKeys = [...TEXT_FIELDS, ...LIST_FIELDS].map((field) => field.key);
  const otherFlags = flags.filter((flag) => !fieldKeys.some((key) => flagsFor([flag], key).length > 0));
  return (
    <div className="flex flex-col gap-2">
      <FlagNotes flags={otherFlags} />
      {TEXT_FIELDS.map((field) => (
        <FieldBlock key={field.key} label={field.label} flags={flagsFor(flags, field.key)}>
          <p className="text-sm whitespace-pre-wrap">{content[field.key]}</p>
        </FieldBlock>
      ))}
      {LIST_FIELDS.map((field) => {
        const items = content[field.key] ?? [];
        return (
          <FieldBlock
            key={field.key}
            label={`${field.label} (${String(items.length)})`}
            flags={flagsFor(flags, field.key)}
          >
            {items.length === 0 ? (
              <span className="text-sm text-muted-foreground">없음</span>
            ) : (
              <ul className="list-disc pl-5 text-sm">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </FieldBlock>
        );
      })}
    </div>
  );
}
