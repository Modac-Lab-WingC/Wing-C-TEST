import { Button } from '@wing/ui/components/button';

export interface JumpItem {
  id: string;
  label: string;
}

export function SectionJumpNav({ items, label }: { items: readonly JumpItem[]; label: string }) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-1">
      {items.map((item) => (
        <Button
          key={item.id}
          variant="ghost"
          size="sm"
          onClick={() => {
            document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        >
          {item.label}
        </Button>
      ))}
    </nav>
  );
}
