import { Alert, AlertDescription, AlertTitle } from '@wing/ui/components/alert';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@wing/ui/components/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@wing/ui/components/empty';
import { ItemGroup } from '@wing/ui/components/item';
import { CircleAlert, CircleCheck } from 'lucide-react';
import type { ReactNode } from 'react';

interface DashboardPanelProps {
  title: string;
  description: string;
  viewAll: ReactNode;
  error: string | null;
  emptyText: string;
  isEmpty: boolean;
  children: ReactNode;
}

function PanelBody({
  error,
  emptyText,
  isEmpty,
  children,
}: Omit<DashboardPanelProps, 'title' | 'description' | 'viewAll'>) {
  if (error !== null) {
    return (
      <Alert variant="destructive">
        <CircleAlert />
        <AlertTitle>불러오지 못했습니다</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }
  if (isEmpty) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CircleCheck />
          </EmptyMedia>
          <EmptyTitle>모두 처리했습니다</EmptyTitle>
          <EmptyDescription>{emptyText}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return <ItemGroup className="gap-1">{children}</ItemGroup>;
}

export function DashboardPanel({ title, description, viewAll, ...body }: DashboardPanelProps) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <CardAction>{viewAll}</CardAction>
      </CardHeader>
      <CardContent>
        <PanelBody {...body} />
      </CardContent>
    </Card>
  );
}
