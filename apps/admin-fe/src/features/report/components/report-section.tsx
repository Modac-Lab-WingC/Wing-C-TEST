import { Badge } from '@wing/ui/components/badge';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@wing/ui/components/card';
import type { ReactNode } from 'react';

interface ReportSectionProps {
  title: string;
  source: string;
  isAssumption?: boolean;
  children: ReactNode;
}

export function ReportSection({ title, source, isAssumption = false, children }: ReportSectionProps) {
  return (
    <Card className="print:break-inside-avoid-page print:rounded-none print:border-x-0 print:shadow-none">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardAction className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary">{source}</Badge>
          {isAssumption && (
            <Badge variant="outline" className="border-dashed text-muted-foreground">
              가정 · 팀 확인 필요
            </Badge>
          )}
        </CardAction>
      </CardHeader>
      <CardContent className="print:px-0">{children}</CardContent>
    </Card>
  );
}
