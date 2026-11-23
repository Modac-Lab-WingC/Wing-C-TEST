import { TabsContent } from '@wing/ui/components/tabs';
import { cn } from '@wing/ui/lib/utils';
import type { ReactNode } from 'react';

interface KeptTabsContentProps {
  value: string;
  className?: string;
  children: ReactNode;
}

export function KeptTabsContent({ value, className, children }: KeptTabsContentProps) {
  return (
    <TabsContent value={value} forceMount className={cn('data-[state=inactive]:hidden', className)}>
      {children}
    </TabsContent>
  );
}
