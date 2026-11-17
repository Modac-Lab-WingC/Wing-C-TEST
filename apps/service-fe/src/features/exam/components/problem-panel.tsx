import type { ProblemView } from '@/features/exam/types/exam';
import { MarkdownView } from '@/shared/ui/markdown-view';

interface ProblemPanelProps {
  problem: ProblemView;
}

export function ProblemPanel({ problem }: ProblemPanelProps) {
  return (
    <div className="space-y-4">
      <MarkdownView source={problem.intro} />
      {problem.visibleSections.map((section) => (
        <MarkdownView key={section.title} source={section.markdown} />
      ))}
    </div>
  );
}
