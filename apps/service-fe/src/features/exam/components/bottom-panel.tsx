import { Tabs, TabsContent, TabsList, TabsTrigger } from '@wing/ui/components/tabs';
import type { ReactNode } from 'react';

export type BottomTab = 'results' | 'terminal' | 'preview';

const TABS: ReadonlyArray<{ value: BottomTab; label: string }> = [
  { value: 'results', label: '테스트 결과' },
  { value: 'terminal', label: '터미널' },
  { value: 'preview', label: '미리보기' },
];

interface BottomPanelProps {
  value: BottomTab;
  onValueChange: (value: BottomTab) => void;
  panels: Record<BottomTab, ReactNode>;
  status: string | null;
  showPreview: boolean;
}

export function BottomPanel({ value, onValueChange, panels, status, showPreview }: BottomPanelProps) {
  const tabs = showPreview ? TABS : TABS.filter((tab) => tab.value !== 'preview');
  return (
    <Tabs
      value={tabs.some((tab) => tab.value === value) ? value : 'results'}
      onValueChange={(next) => {
        onValueChange(tabs.find((tab) => tab.value === next)?.value ?? 'results');
      }}
      className="flex h-full flex-col gap-0"
    >
      <TabsList variant="line" className="w-full justify-start border-b px-2">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} className="flex-none px-4">
            {tab.label}
          </TabsTrigger>
        ))}
        {status !== null && <span className="ml-auto pr-2 text-xs text-muted-foreground">{status}</span>}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent
          key={tab.value}
          value={tab.value}
          forceMount
          className="min-h-0 flex-1 data-[state=inactive]:hidden"
        >
          {panels[tab.value]}
        </TabsContent>
      ))}
    </Tabs>
  );
}
