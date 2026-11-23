import { Checkbox } from '@wing/ui/components/checkbox';
import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { cn } from '@wing/ui/lib/utils';

import { generateTask, getCompetencyOptions, selectCompetencies } from '@/features/interview/api/interviews';
import { GENERATION_TYPICAL_DURATION } from '@/features/interview/constants/generation-phases';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import { useStepDraft } from '@/features/interview/hooks/use-step-draft';
import type { CompetencyOptions } from '@/features/interview/types/interview';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';
import { Placeholder } from '@/shared/ui/page-section';
import { LoadingBlock } from '@/shared/ui/loading-block';
import { Notice } from '@/shared/ui/notice';

const COMPETENCY_STEP = 7;
const MIN_PICK = 2;
const MAX_PICK = 3;

function CompetencyPicker({ controller, options }: { controller: InterviewController; options: CompetencyOptions }) {
  const { interview } = controller;
  const chosen = interview.competency_ids ?? [];
  const draft = useStepDraft(controller, COMPETENCY_STEP, {
    ids: chosen.length > 0 ? chosen : options.suggested_ids.slice(0, MAX_PICK),
  });
  const ids = draft.values.ids;
  const disabled = controller.busy !== null || controller.readOnly;
  const valid = ids.length >= MIN_PICK && ids.length <= MAX_PICK;
  const toggle = (id: string) => {
    draft.change('ids', ids.includes(id) ? ids.filter((known) => known !== id) : [...ids, id]);
  };
  const generate = () => {
    draft.cancelSave();
    void controller.run('과제 만들기를 시작하는 중', async (revision) => {
      const selected = await selectCompetencies(interview.interview_id, { revision, competency_ids: ids });
      controller.apply(selected);
      return generateTask(interview.interview_id, { revision: selected.revision, competency_ids: ids });
    });
  };
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        과제로 잴 역량을 {MIN_PICK}~{MAX_PICK}개 고릅니다. 추천은 미리 골라 두었습니다. 코딩 환경:{' '}
        <span className="font-mono">{options.template_id ?? '없음'}</span>
      </p>
      <ul className="flex flex-col gap-1">
        {options.competencies.map((competency) => (
          <li key={competency.competency_id}>
            <label
              className={cn(
                'flex items-center gap-2 rounded-lg border px-3 py-2 text-sm',
                ids.includes(competency.competency_id) && 'border-primary',
              )}
            >
              <Checkbox
                disabled={disabled}
                checked={ids.includes(competency.competency_id)}
                onCheckedChange={() => {
                  toggle(competency.competency_id);
                }}
              />
              <span className="font-medium">{competency.label}</span>
              {competency.primary && <Badge variant="secondary">주 역량</Badge>}
              {options.suggested_ids.includes(competency.competency_id) && <Badge variant="outline">추천</Badge>}
            </label>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" disabled={disabled || !valid} onClick={generate}>
          이 역량으로 과제 만들기
        </Button>
        <span className="text-xs text-muted-foreground">
          {String(ids.length)}개 고름 · {GENERATION_TYPICAL_DURATION} 걸립니다. 시작하면 창을 닫아도 서버에서 계속
          만듭니다
        </span>
      </div>
    </div>
  );
}

export function CompetenciesStep({ controller }: { controller: InterviewController }) {
  const id = controller.interview.interview_id;
  const options = useAsyncResource(id, (signal) => getCompetencyOptions(id, signal));
  if (options.error !== null) {
    return (
      <Notice tone="risk" title="역량을 불러오지 못했습니다">
        {options.error}
      </Notice>
    );
  }
  if (options.data === null) {
    return <LoadingBlock label="역량을 불러오는 중" />;
  }
  if (options.data.competencies.length === 0) {
    return <Placeholder>고를 수 있는 역량이 없습니다. 공고 역량에 NCS 근거가 있어야 합니다.</Placeholder>;
  }
  return <CompetencyPicker controller={controller} options={options.data} />;
}
