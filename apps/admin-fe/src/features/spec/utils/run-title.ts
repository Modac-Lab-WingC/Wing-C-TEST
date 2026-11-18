import type { RunPage, RunView } from '@/features/spec/types/spec';
import { postingLabelOf } from '@/features/spec/utils/posting-labels';
import { postingName } from '@/features/spec/utils/posting-name';

export function runTitle(page: RunPage, view: RunView): string {
  if (page.posting !== null) {
    return postingName(page.posting);
  }
  if (page.spec !== null) {
    return postingLabelOf(page.spec.posting_id);
  }
  return view.status === 'running' ? '명세를 만드는 중입니다' : '명세가 없습니다';
}
