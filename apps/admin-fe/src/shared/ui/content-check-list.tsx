import type { ReactNode } from 'react';

import { Disclosure } from '@/shared/ui/disclosure';

interface ContentCheckListProps {
  title: string;
  items: readonly string[];
  note?: string;
  defaultOpen?: boolean;
  renderText?: (text: string) => ReactNode;
}

export function ContentCheckList({
  title,
  items,
  note,
  defaultOpen = false,
  renderText = (text) => text,
}: ContentCheckListProps) {
  if (items.length === 0) {
    return null;
  }
  return (
    <Disclosure
      defaultOpen={defaultOpen}
      className="rounded-lg border bg-muted/40 p-3"
      summaryClassName="text-sm font-medium"
      summary={`${title} ${String(items.length)}건`}
    >
      <div className="mt-2 flex flex-col gap-2">
        <ul className="list-disc pl-5 text-sm">
          {items.map((item) => (
            <li key={item}>{renderText(item)}</li>
          ))}
        </ul>
        {note !== undefined && <p className="text-xs text-muted-foreground">{note}</p>}
      </div>
    </Disclosure>
  );
}
