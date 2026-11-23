import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from '@wing/ui/components/card';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number | null;
  hint: string;
  icon: LucideIcon;
}

export function StatCard({ label, value, hint, icon: Icon }: StatCardProps) {
  return (
    <Card className="h-full transition-colors hover:bg-muted/40">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-3xl font-semibold tabular-nums">{value ?? '–'}</CardTitle>
        <CardAction>
          <Icon className="size-4 text-muted-foreground" />
        </CardAction>
      </CardHeader>
      <CardFooter className="text-sm text-muted-foreground">{hint}</CardFooter>
    </Card>
  );
}
