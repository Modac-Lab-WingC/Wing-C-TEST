import { RadioGroup, RadioGroupItem } from '@wing/ui/components/radio-group';
import { Badge } from '@wing/ui/components/badge';
import { cn } from '@wing/ui/lib/utils';

import type { TaskChoice } from '@/features/spec/hooks/use-task-choice';
import type { PostingTask } from '@/features/spec/types/spec';
import { formatKst } from '@/shared/utils/format-kst';

function TaskOption({ task, checked, linked }: { task: PostingTask; checked: boolean; linked: boolean }) {
  return (
    <label
      className={cn(
        'flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 text-sm',
        checked && 'border-primary',
      )}
    >
      <RadioGroupItem value={task.common_id} />
      <span className="font-medium">{task.title ?? task.common_id}</span>
      {task.interview && <Badge variant="secondary">인터뷰 과제</Badge>}
      {linked && <Badge variant="outline">이어진 공고 {task.posting_id}</Badge>}
      <span className="ml-auto text-xs text-muted-foreground">
        {[task.approved_by, task.approved_at === null ? null : formatKst(task.approved_at)].filter(Boolean).join(' · ')}
        <span className="ml-2 font-mono">{task.common_id}</span>
      </span>
    </label>
  );
}

export function RunTaskField({ choice, postingId }: { choice: TaskChoice; postingId: string }) {
  return (
    <fieldset className="flex flex-col gap-1.5 rounded-lg border border-dashed p-3">
      <legend className="px-1 text-sm font-medium">문제 고르기</legend>
      <span className="text-xs text-muted-foreground">
        이 공고(이어진 공고 포함)에 승인된 문제가 여럿입니다. 이 지원자가 받을 문제를 하나 고르세요.
      </span>
      {choice.error !== null && <p className="text-sm text-destructive">{choice.error}</p>}
      <RadioGroup
        value={choice.commonId ?? ''}
        onValueChange={(commonId) => {
          choice.choose(commonId);
        }}
        className="gap-1.5"
      >
        {choice.tasks.map((task) => (
          <TaskOption
            key={task.common_id}
            task={task}
            checked={choice.commonId === task.common_id}
            linked={task.posting_id !== postingId}
          />
        ))}
      </RadioGroup>
    </fieldset>
  );
}
