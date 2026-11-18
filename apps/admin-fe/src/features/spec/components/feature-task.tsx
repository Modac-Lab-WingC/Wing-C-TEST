import { Button } from '@wing/ui/components/button';
import { cn } from '@wing/ui/lib/utils';
import { useState } from 'react';

import { FeatureHidden } from '@/features/spec/components/feature-hidden';
import { FeatureVisible } from '@/features/spec/components/feature-visible';
import { TaskHeading } from '@/features/spec/components/task-parts';
import type { TaskItem } from '@/features/spec/types/spec';
import { taskAnchor } from '@/features/spec/utils/spec-anchors';
import { taskContext } from '@/features/spec/utils/task-refs';
import { ANCHOR_CLASS } from '@/shared/utils/scroll-to-anchor';

export function FeatureTask({ task }: { task: TaskItem }) {
  const [expanded, setExpanded] = useState(false);
  const context = taskContext(task);
  return (
    <article id={taskAnchor(task.task_id)} className={cn('flex flex-col gap-4 rounded-lg', ANCHOR_CLASS)}>
      <div className="flex flex-wrap items-start gap-2">
        <div className="min-w-0 flex-1">
          <TaskHeading task={task} />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setExpanded((value) => !value);
          }}
        >
          {expanded ? '자료 모두 접기' : '자료 모두 펼치기'}
        </Button>
      </div>
      <FeatureVisible task={task} context={context} />
      <FeatureHidden task={task} context={context} expanded={expanded} />
    </article>
  );
}
