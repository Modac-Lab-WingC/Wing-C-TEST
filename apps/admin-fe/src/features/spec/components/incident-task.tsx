import {
  AnchorsBlock,
  BlockHead,
  Deliverables,
  IdList,
  Note,
  TaskArtifactList,
  TaskHeading,
} from '@/features/spec/components/task-parts';
import type { TaskItem } from '@/features/spec/types/spec';

export function IncidentTask({ task }: { task: TaskItem }) {
  const artifacts = task.artifacts ?? [];
  const traps = task.traps ?? [];
  return (
    <article className="flex flex-col gap-3 rounded-lg border p-4">
      <TaskHeading task={task} />
      {task.scenario && <p className="text-sm whitespace-pre-wrap">{task.scenario}</p>}
      <Deliverables title="제출물" items={task.deliverables ?? []} />
      {(artifacts.length > 0 || traps.length > 0) && (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <BlockHead title="자료" note="역할·본문은 승인자에게만 보임" />
            <TaskArtifactList artifacts={artifacts} empty="자료 없음 (상황에 다 들어 있음)" />
          </div>
          <div className="flex flex-col gap-1.5">
            <BlockHead title="함정" note="승인자에게만 보임" />
            <IdList
              items={traps.map((trap) => ({
                id: trap.trap_id,
                content: (
                  <>
                    {trap.description}
                    <Note>{trap.why_ai_fails}</Note>
                  </>
                ),
              }))}
            />
          </div>
        </div>
      )}
      <AnchorsBlock anchors={task.behavioral_anchors} />
    </article>
  );
}
