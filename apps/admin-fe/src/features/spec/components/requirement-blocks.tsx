import { Badge } from '@wing/ui/components/badge';

import { FlagMark, RefList } from '@/features/spec/components/task-ref';
import type { TaskContext } from '@/features/spec/utils/task-refs';
import { IdList } from '@/features/spec/components/task-parts';
import type { TaskItem } from '@/features/spec/types/spec';
import { refAnchor } from '@/features/spec/utils/spec-anchors';

function OpenedBy({ id, context }: { id: string; context: TaskContext }) {
  const facts = context.openers[id];
  return facts ? (
    <span className="ml-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
      물으면 <RefList ids={facts} context={context} />
    </span>
  ) : null;
}

function RequirementRoutes({ id, context }: { id: string; context: TaskContext }) {
  const said = context.said.has(id);
  const hidden = !said && context.openers[id] === undefined;
  return (
    <>
      {said && (
        <Badge variant="secondary" className="ml-1">
          요청 글이 말함
        </Badge>
      )}
      <OpenedBy id={id} context={context} />
      {hidden && (
        <Badge variant="destructive" className="ml-1">
          드러나는 길 없음
        </Badge>
      )}
      <FlagMark id={id} context={context} />
    </>
  );
}

export function RequirementList({ task, context }: { task: TaskItem; context: TaskContext }) {
  return (
    <IdList
      items={(task.requirements ?? []).map((requirement) => ({
        id: requirement.req_id,
        anchorId: refAnchor(context.taskId, requirement.req_id),
        content: (
          <>
            {requirement.text}
            {context.analysis && <RequirementRoutes id={requirement.req_id} context={context} />}
          </>
        ),
      }))}
    />
  );
}

export function PublicAcceptanceList({ task, context }: { task: TaskItem; context: TaskContext }) {
  return (
    <IdList
      items={(task.acceptance_public ?? []).map((item) => ({
        id: item.ac_id,
        anchorId: refAnchor(context.taskId, item.ac_id),
        content: (
          <>
            {item.text}
            {(item.req_ids ?? []).length > 0 && (
              <span className="ml-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                → <RefList ids={item.req_ids ?? []} context={context} />
              </span>
            )}
            <OpenedBy id={item.ac_id} context={context} />
          </>
        ),
      }))}
    />
  );
}
