import { Button } from '@wing/ui/components/button';

import { scrollToAnchor } from '@/shared/utils/scroll-to-anchor';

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
            scrollToAnchor(item.id);
          }}
        >
          {item.label}
        </Button>
      ))}
    </nav>
  );
}
