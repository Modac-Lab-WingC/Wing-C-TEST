import { Badge } from '@wing/ui/components/badge';
import { Fragment } from 'react';

import { refAnchor } from '@/features/spec/utils/spec-anchors';
import { splitRefs, type TaskContext } from '@/features/spec/utils/task-refs';
import { scrollToAnchor } from '@/shared/utils/scroll-to-anchor';

export function RefChip({ id, context }: { id: string; context: TaskContext }) {
  const text = context.refs[id];
  if (text === undefined) {
    return <span className="font-mono text-xs">{id}</span>;
  }
  return (
    <button
      type="button"
      title={text}
      onClick={() => {
        scrollToAnchor(refAnchor(context.taskId, id));
      }}
      className="rounded-sm px-0.5 font-mono text-xs underline decoration-dotted underline-offset-2 hover:bg-muted"
    >
      {id}
    </button>
  );
}

export function RefList({ ids, context }: { ids: readonly string[]; context: TaskContext }) {
  return (
    <>
      {ids.map((id, index) => (
        <Fragment key={id}>
          {index > 0 && <span className="text-muted-foreground">·</span>}
          <RefChip id={id} context={context} />
        </Fragment>
      ))}
    </>
  );
}

export function LinkedText({ text, context }: { text: string; context: TaskContext }) {
  return (
    <>
      {splitRefs(text, context.refs).map((part, index) =>
        part.kind === 'ref' ? (
          <RefChip key={String(index)} id={part.value} context={context} />
        ) : (
          <Fragment key={String(index)}>{part.value}</Fragment>
        ),
      )}
    </>
  );
}

export function FlagMark({ id, context }: { id: string; context: TaskContext }) {
  const items = context.marks[id];
  return items ? (
    <Badge variant="destructive" title={items.join('\n')} className="ml-1">
      검토 표시
    </Badge>
  ) : null;
}
