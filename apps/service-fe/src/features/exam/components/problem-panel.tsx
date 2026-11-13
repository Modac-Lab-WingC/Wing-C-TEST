import { Button } from '@wing/ui/components/button';
import { cn } from '@wing/ui/lib/utils';
import { ChevronRight } from 'lucide-react';
import { useState } from 'react';

import { DiscoveredProblem } from '@/features/exam/components/discovered-problem';
import type { ProblemView } from '@/features/exam/types/exam';
import { MarkdownView } from '@/shared/ui/markdown-view';

interface ProblemPanelProps {
  problem: ProblemView;
  freshIds: ReadonlySet<string>;
  closed: boolean;
  onAskExample: (question: string) => void;
}

function WorkGuide({ sections }: { sections: ProblemView['visibleSections'] }) {
  const [open, setOpen] = useState(false);
  if (sections.length === 0) {
    return null;
  }
  return (
    <div className="space-y-2 border-t pt-3">
      <Button
        variant="ghost"
        size="sm"
        aria-expanded={open}
        className="-ml-2"
        onClick={() => {
          setOpen((value) => !value);
        }}
      >
        <ChevronRight data-icon="inline-start" className={cn('transition-transform', open && 'rotate-90')} />
        작업 안내
        <span className="text-xs font-normal text-muted-foreground">
          {sections.map((section) => section.title).join(' · ')}
        </span>
      </Button>
      {open && (
        <div className="space-y-4">
          {sections.map((section) => (
            <MarkdownView key={section.title} source={section.markdown} />
          ))}
        </div>
      )}
    </div>
  );
}

export function ProblemPanel({ problem, freshIds, closed, onAskExample }: ProblemPanelProps) {
  return (
    <div className="space-y-4">
      <MarkdownView source={problem.intro} />
      <DiscoveredProblem
        sections={problem.discoverable}
        freshIds={freshIds}
        closed={closed}
        onAskExample={onAskExample}
      />
      <WorkGuide sections={problem.visibleSections} />
    </div>
  );
}
