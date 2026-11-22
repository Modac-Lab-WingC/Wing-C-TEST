import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@wing/ui/components/collapsible';
import { cn } from '@wing/ui/lib/utils';
import { ChevronRight } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

type DisclosureProps = Omit<ComponentProps<typeof Collapsible>, 'children'> & {
  summary: ReactNode;
  summaryClassName?: string;
  children: ReactNode;
};

export function Disclosure({ summary, summaryClassName, className, children, ...props }: DisclosureProps) {
  return (
    <Collapsible className={cn('flex flex-col', className)} {...props}>
      <CollapsibleTrigger
        className={cn(
          'flex w-full cursor-pointer items-center gap-1.5 rounded-sm text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&[data-state=open]>svg:first-child]:rotate-90',
          summaryClassName,
        )}
      >
        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform" aria-hidden />
        {summary}
      </CollapsibleTrigger>
      <CollapsibleContent>{children}</CollapsibleContent>
    </Collapsible>
  );
}
