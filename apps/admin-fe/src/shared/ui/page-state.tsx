import { Button } from '@wing/ui/components/button';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@wing/ui/components/empty';
import { useRouter } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { Page } from '@/shared/ui/page';

interface PageStateProps {
  icon: LucideIcon;
  title: string;
  description: ReactNode;
  action: ReactNode;
}

export function PageState({ icon: Icon, title, description, action }: PageStateProps) {
  return (
    <Page>
      <Empty className="border border-dashed py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon />
          </EmptyMedia>
          <EmptyTitle>{title}</EmptyTitle>
          <EmptyDescription>{description}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>{action}</EmptyContent>
      </Empty>
    </Page>
  );
}

export function RetryButton() {
  const router = useRouter();
  return (
    <Button
      variant="outline"
      onClick={() => {
        void router.invalidate();
      }}
    >
      다시 시도
    </Button>
  );
}
