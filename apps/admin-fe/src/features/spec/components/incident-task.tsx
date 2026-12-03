import { cn } from '@wing/ui/lib/utils';

import {
  AnchorsBlock,
  Deliverables,
  InvariantBlock,
  MaterialTitles,
  TaskArtifactList,
  TaskHeading,
} from '@/features/spec/components/task-parts';
import { HiddenZone, Prose, SubBlock, TaskZoneTabs, VisibleZone } from '@/features/spec/components/task-zones';
import { TrapCards } from '@/features/spec/components/trap-cards';
import type { TaskItem } from '@/features/spec/types/spec';
import { refAnchor, taskAnchor } from '@/features/spec/utils/spec-anchors';
import { taskContext } from '@/features/spec/utils/task-refs';
import { ANCHOR_CLASS } from '@/shared/utils/scroll-to-anchor';

export function IncidentTask({ task }: { task: TaskItem }) {
  const context = taskContext(task);
  const artifacts = task.artifacts ?? [];
  return (
    <article id={taskAnchor(task.task_id)} className={cn('flex flex-col gap-4 rounded-lg', ANCHOR_CLASS)}>
      <TaskHeading task={task} />
      <TaskZoneTabs
        zones={[
          {
            value: 'visible',
            label: '지원자에게 보이는 것',
            content: (
              <VisibleZone>
                {task.scenario && (
                  <SubBlock title="상황">
                    <Prose>{task.scenario}</Prose>
                  </SubBlock>
                )}
                <Deliverables title="제출물" items={task.deliverables ?? []} />
                {artifacts.length > 0 && (
                  <SubBlock title="자료">
                    <MaterialTitles artifacts={artifacts} maxRequests={task.max_requests} />
                  </SubBlock>
                )}
              </VisibleZone>
            ),
          },
          {
            value: 'hidden',
            label: '숨김 — 함정·자료·행동 기준',
            hidden: true,
            content: (
              <HiddenZone note="함정·자료 역할·행동 기준">
                <InvariantBlock invariant={task.invariant} />
                {(task.traps ?? []).length > 0 && (
                  <SubBlock title="함정">
                    <TrapCards task={task} context={context} />
                  </SubBlock>
                )}
                <SubBlock title="자료 — 역할·본문">
                  <TaskArtifactList
                    artifacts={artifacts}
                    empty="자료 없음 (상황에 다 들어 있음)"
                    anchorOf={(artifactId) => refAnchor(task.task_id, artifactId)}
                  />
                </SubBlock>
                <AnchorsBlock anchors={task.behavioral_anchors} />
              </HiddenZone>
            ),
          },
        ]}
      />
    </article>
  );
}
