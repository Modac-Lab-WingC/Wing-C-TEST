import { Badge } from '@wing/ui/components/badge';
import { cn } from '@wing/ui/lib/utils';
import { Lightbulb, Lock, Sparkles } from 'lucide-react';

import type { DiscoverableSection, RevealedUnit } from '@/features/exam/types/exam';
import { MarkdownView } from '@/shared/ui/markdown-view';

interface DiscoveredProblemProps {
  sections: DiscoverableSection[];
  hints: string[];
  freshIds: ReadonlySet<string>;
}

function ProgressChips({ sections }: { sections: DiscoverableSection[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {sections.map((section) => {
        const done = section.total > 0 && section.revealed.length === section.total;
        return (
          <Badge key={section.section} variant={done ? 'default' : 'outline'}>
            {section.section} {section.revealed.length}/{section.total}
          </Badge>
        );
      })}
    </div>
  );
}

function RevealedItem({ unit, fresh }: { unit: RevealedUnit; fresh: boolean }) {
  return (
    <li
      className={cn(
        'rounded-md border px-3 py-2 transition-colors duration-1000',
        fresh && 'border-primary bg-primary/10',
      )}
    >
      {fresh && (
        <Badge className="mb-1">
          <Sparkles data-icon="inline-start" />
          새로 알아냄
        </Badge>
      )}
      <MarkdownView source={unit.markdown} />
    </li>
  );
}

function LockedItems({ count }: { count: number }) {
  if (count === 0) {
    return null;
  }
  return (
    <li className="flex items-center gap-1.5 rounded-md border border-dashed px-3 py-2 text-xs text-muted-foreground">
      <Lock className="size-3.5" />
      아직 알아내지 못한 항목 {count}개
    </li>
  );
}

function SectionItems({ section, freshIds }: { section: DiscoverableSection; freshIds: ReadonlySet<string> }) {
  return (
    <section className="space-y-1.5">
      <h3 className="text-xs font-semibold text-muted-foreground">
        {section.section} {section.revealed.length}/{section.total}
      </h3>
      <ul className="space-y-1.5">
        {section.revealed.map((unit) => (
          <RevealedItem key={unit.id} unit={unit} fresh={freshIds.has(unit.id)} />
        ))}
        <LockedItems count={section.total - section.revealed.length} />
      </ul>
    </section>
  );
}

function ReceivedHints({ hints }: { hints: string[] }) {
  if (hints.length === 0) {
    return null;
  }
  return (
    <section className="space-y-1.5">
      <h3 className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
        <Lightbulb className="size-3.5" />
        받은 힌트 {hints.length}
      </h3>
      <ul className="space-y-1.5">
        {hints.map((hint, index) => (
          <li key={`${String(index)}-${hint}`} className="rounded-md border bg-muted/40 px-3 py-2 text-sm">
            {hint}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DiscoveredProblem({ sections, hints, freshIds }: DiscoveredProblemProps) {
  if (sections.length === 0 && hints.length === 0) {
    return null;
  }
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <h2 className="text-base font-semibold">알아낸 문제 정의</h2>
        <ProgressChips sections={sections} />
      </div>
      {sections.map((section) => (
        <SectionItems key={section.section} section={section} freshIds={freshIds} />
      ))}
      <ReceivedHints hints={hints} />
    </div>
  );
}
