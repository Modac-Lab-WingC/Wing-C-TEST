import { Badge } from '@wing/ui/components/badge';

import { NOT_A_TRAP_KIND_LABEL, NOT_A_TRAP_REASON } from '@/features/build/constants/build-labels';
import { notATrapKind } from '@/features/build/utils/not-a-trap';

export function NotATrapBadge({ text }: { text: string }) {
  return (
    <Badge variant="destructive" className="w-fit shrink-0">
      {NOT_A_TRAP_KIND_LABEL[notATrapKind(text)]}
    </Badge>
  );
}

export function NotATrapGuide({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-md border border-destructive/40 bg-destructive/5 p-2.5 text-xs">
      <span className="font-medium">AI 첫 답과 구별되지 않는 과제</span>
      <ul className="list-disc pl-4 text-muted-foreground">
        <li>{NOT_A_TRAP_REASON[notATrapKind(text)]}</li>
        <li>숨은 테스트는 채점에 포함 — 올바른 구현인지 확인은 그대로 수행</li>
        <li>승인하면 이 요구로는 'AI 활용 검증'을 측정하지 못하는 과제로 배포</li>
        <li>승인 조건: '알고 받아들임' 선택 (미리 골라 두었습니다)</li>
      </ul>
    </div>
  );
}
