import { Button } from '@wing/ui/components/button';

import { useRunDelete } from '@/features/spec/hooks/use-run-delete';
import { useRunResume } from '@/features/spec/hooks/use-run-resume';
import type { RunView } from '@/features/spec/types/spec';
import { nodeLabel } from '@/features/spec/utils/run-pipeline';
import { Notice } from '@/shared/ui/notice';

function stoppedDetail(view: RunView): string {
  const parts = [
    view.current_node ? `멈춘 단계: ${nodeLabel(view.current_node)}` : null,
    view.status === 'failed' && view.failure ? `오류 종류: ${view.failure}` : null,
  ];
  return parts.filter((part): part is string => part !== null).join(' · ');
}

function StoppedNotice({ view }: { view: RunView }) {
  const detail = stoppedDetail(view);
  if (view.status === 'interrupted') {
    return (
      <Notice tone="risk" title="실행이 중단되었습니다">
        서버가 다시 시작돼 멈췄습니다. {detail}
      </Notice>
    );
  }
  return (
    <Notice tone="risk" title="실행이 실패했습니다">
      {detail === '' ? '' : `${detail}. `}요약의 오류 목록과 서버 로그(실행 id {view.run_id})를 확인하세요.
    </Notice>
  );
}

export function RunStoppedPanel({ view }: { view: RunView }) {
  const resume = useRunResume(view.run_id);
  const removal = useRunDelete(view.run_id);
  const resumable = Boolean(view.current_node);
  const busy = resume.submitting || removal.deleting;
  const error = resume.error ?? removal.error;
  return (
    <div className="flex flex-col gap-2">
      <StoppedNotice view={view} />
      <div className="flex flex-wrap items-center gap-2">
        {resumable && (
          <Button type="button" disabled={busy} onClick={resume.resume}>
            {resume.submitting ? '이어서 시작하는 중' : '이어서 하기'}
          </Button>
        )}
        <Button type="button" variant="outline" disabled={busy} onClick={removal.remove}>
          {removal.deleting ? '지우는 중' : '실행 지우기'}
        </Button>
        <span className="text-xs text-muted-foreground">
          {resumable ? '이어서 하면 멈춘 단계부터 같은 입력으로 다시 돌립니다. ' : ''}지우면 지원자 문서도 함께
          지워집니다.
        </span>
      </div>
      {error !== null && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
