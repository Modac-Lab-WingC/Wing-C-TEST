import { MonitorSmartphone } from 'lucide-react';

export function NarrowScreenNotice() {
  return (
    <div role="alert" className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center lg:hidden">
      <MonitorSmartphone className="size-10 text-muted-foreground" />
      <h1 className="text-base font-semibold">더 넓은 화면에서 응시해 주세요</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        코딩 테스트 화면은 가로 1024px 이상에서만 쓸 수 있습니다. PC·노트북에서 열거나 창을 넓혀 주세요. 작성한 코드는
        그대로 남아 있지만, 응시 시간은 계속 흐릅니다.
      </p>
    </div>
  );
}
