# shadcn/ui 사용법 (@wing/ui)

두 프론트가 함께 쓰는 shadcn/ui 컴포넌트와 Tailwind v4 테마. shadcn **모노레포 구성**(공식 vite 모노레포 템플릿과 같음)이라
기본 컴포넌트는 `packages/ui` 한 곳에, 여러 컴포넌트를 조합한 블록은 각 앱에 들어간다.
style `radix-nova`, base `radix`, 아이콘 `lucide-react`, 클래스 병합 `cn` 패키지.

```text
packages/ui/
├── components.json          # shadcn CLI 설정 (aliases: @wing/ui/*)
└── src/
    ├── components/          # shadcn 기본 컴포넌트 — 레지스트리 원본 그대로 (sidebar·table·select·tabs·card … `ls` 로 확인)
    ├── hooks/               # shadcn 이 함께 설치하는 훅
    ├── lib/utils.ts         # export { cn } from "cn"
    └── styles/globals.css   # Tailwind import + 테마 토큰(:root / .dark)
apps/<앱>/components.json    # 앱에서 블록을 받을 때 쓰는 설정 (블록 → src/shared/ui)
```

## 1. 무엇을 어디에

| 종류                      | 예                                     | 위치                                          | 명령                                                          |
| ------------------------- | -------------------------------------- | --------------------------------------------- | ------------------------------------------------------------- |
| 기본 컴포넌트 (primitive) | button, dialog, input, select, table … | `packages/ui/src/components`                  | `pnpm ui:add <이름>`                                          |
| 블록 (조합된 화면 조각)   | login-01, dashboard-01, sidebar-07 …   | 앱 `src/shared/ui` (필요하면 feature 로 이동) | `pnpm ui:block:admin <이름>` / `pnpm ui:block:service <이름>` |
| 앱 전용으로 감싼 컴포넌트 | 확인 다이얼로그, 페이지 헤더           | 앱 `src/shared/ui`                            | 직접 작성                                                     |
| 도메인 컴포넌트           | 유저 테이블, 주문 상태 뱃지            | 앱 `src/features/<f>/components`              | 직접 작성                                                     |

- 블록을 받으면 기본 컴포넌트(input, label …)는 자동으로 `packages/ui` 에, 블록 본체만 앱에 생긴다.
- 블록이 특정 도메인 화면이면 `src/shared/ui` 에서 `src/features/<f>/components` 로 옮기고, 라우트에서 조합한다.
- 한 앱에서만 쓰더라도 **기본 컴포넌트는 항상 `packages/ui`** 에 둔다(두 앱이 같은 버전을 쓰도록).

## 2. 명령

```bash
pnpm ui:search                      # 레지스트리의 컴포넌트·블록 목록
pnpm ui:docs dialog                 # 문서·예시 코드·Radix API 링크 (Claude 는 이걸 먼저 본다)
pnpm ui:add dialog                  # 기본 컴포넌트 추가 (의존 컴포넌트도 함께)
pnpm ui:add card input label        # 여러 개
pnpm ui:add dialog --dry-run        # 무엇이 생기고 바뀌는지 미리 보기
pnpm ui:add button --diff           # 레지스트리 최신본과 비교
pnpm ui:add button --overwrite      # 레지스트리 최신본으로 업데이트
pnpm ui:block:admin login-01        # admin-fe 에 블록 추가
pnpm ui:block:service login-01      # service-fe 에 블록 추가
```

- 추가하면 필요한 npm 의존성도 설치되고 `pnpm-workspace.yaml` catalog 에 자동으로 들어간다. 커밋할 때 catalog 변경도 같이 커밋한다.
- 같은 내용인 파일은 자동으로 건너뛴다(`skip (identical)`). 그래서 기본 컴포넌트는 **원본 그대로** 둬야 한다(아래 3).
- 추가 후 `pnpm check` 로 확인한다. 블록 코드도 앱의 lint 규칙을 받는다.

## 3. 원본 유지 규칙

- `packages/ui/src/components`, `src/hooks`, `src/lib/utils.ts` 는 **prettier 대상이 아니다**(`.prettierignore`).
  shadcn 원본 포맷(큰따옴표·세미콜론 없음)을 그대로 둬야 다음 `add` 때 덮어쓰기 질문 없이 건너뛰고, `--diff` 로 업데이트를 볼 수 있다.
- 기본 컴포넌트 파일을 직접 고치지 않는다. 바꾸고 싶으면:
  1. 색·반경·폰트 → `globals.css` 토큰 수정 (모든 컴포넌트에 반영)
  2. 앱 전용 변형 → 앱 `src/shared/ui` 에서 감싸는 컴포넌트를 만든다
  3. 정말 원본을 고쳐야 하면 고치고, 이후 `--overwrite` 로 업데이트하지 않는다는 걸 팀에 알린다
- 앱에 생긴 블록 파일은 우리 코드다. 자유롭게 고치고 prettier 대상이다.
- 레지스트리 원본이 우리 lint 규칙(템플릿 문자열 타입, `||`, void 반환, effect 안 setState, inline type import)에 걸리는 것은
  `packages/eslint-config/react.mjs` 의 `SHADCN_REGISTRY_STYLE_ALLOWANCES` 로 `@wing/ui` 에서만 끈다(앱 규칙은 그대로).
- 주석 금지 훅 때문에 `sidebar.tsx` 는 원본의 주석만 지웠다 — `ui:add sidebar` 는 건너뛰지 않고 덮어쓰기를 묻는다. `--overwrite` 하면 주석을 다시 지운다.

## 4. 사용

```tsx
import { Button } from '@wing/ui/components/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@wing/ui/components/dialog';
import { cn } from '@wing/ui/lib/utils';
import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';

export function Example({ active }: { active: boolean }) {
  return (
    <div className={cn('flex gap-2', active && 'opacity-50')}>
      <Button variant="outline" size="sm">
        <Plus data-icon="inline-start" />
        추가
      </Button>

      <Button asChild variant="link">
        <Link to="/about">소개</Link>
      </Button>

      <Dialog>
        <DialogTrigger asChild>
          <Button>열기</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>제목</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

- import 는 package exports 로만: `@wing/ui/components/<이름>`, `@wing/ui/lib/utils`, `@wing/ui/hooks/<이름>`.
  `@wing/ui/src/...` 나 상대 경로는 ESLint error.
- 라우터 링크를 버튼 모양으로: `<Button asChild><Link to="…" /></Button>`.
- 아이콘은 `lucide-react` (https://lucide.dev/icons). 버튼 안 아이콘은 `data-icon="inline-start" | "inline-end"`.
- Button variant: `default | outline | secondary | ghost | destructive | link`, size: `default | xs | sm | lg | icon | icon-xs | icon-sm | icon-lg`.
- 다른 컴포넌트의 props·variant 는 `pnpm ui:docs <이름>` 의 링크나 `packages/ui/src/components/<이름>.tsx` 를 읽는다.
- 앱 전역 CSS 는 `src/styles/global.css` 에서 `@import '@wing/ui/globals.css';` 한 번만 한다(이미 되어 있음).

## 5. 테마

- 색·반경은 `globals.css` 의 CSS 변수(`--primary`, `--muted-foreground`, `--radius` …)가 원본이다.
- 코드에서는 토큰 클래스만 쓴다: `bg-background`, `text-foreground`, `text-muted-foreground`, `bg-primary`,
  `text-primary-foreground`, `border`, `bg-card`, `text-destructive` …
  hex·임의 색(`bg-[#ff0000]`)은 쓰지 않는다. 새 색이 필요하면 `globals.css` 의 `:root`·`.dark`·`@theme inline` 세 곳에 토큰을 추가한다.
- 다크 모드: 토큰은 `.dark` 클래스 기준으로 이미 정의돼 있다. **전환 UI(ThemeProvider)는 아직 없다.**
  필요하면 https://ui.shadcn.com/docs/dark-mode/vite 의 ThemeProvider 를 앱 `src/shared/providers` 에 두고 `app.tsx` 에서 감싼다.
- 폰트: Geist (`@fontsource-variable/geist`).

## 6. 폼

- 폼 라이브러리(react-hook-form, zod 등)는 아직 없다. shadcn 의 `field` 컴포넌트(`pnpm ui:add field input label`)로 마크업을 만든다.
- 검증 라이브러리가 필요해지면 catalog 에 추가하고 이 문서에 사용법을 적는다.

## 7. Claude 가 shadcn 작업을 할 때

1. `pnpm ui:docs <이름>` 으로 문서·예시 링크를 얻고, 필요하면 https://ui.shadcn.com/llms.txt 를 읽는다. 기억에 의존하지 않는다(버전이 새롭다).
2. `--dry-run` 으로 확인 → `pnpm ui:add` / `pnpm ui:block:*` 실행.
3. `packages/ui/src/components` 원본은 고치지 않는다. 감싸거나 토큰을 바꾼다.
4. `pnpm check && pnpm format:check`.

선택: shadcn MCP 서버를 쓰면 Claude 가 레지스트리를 직접 검색·조회한다.
`pnpm --filter @wing/ui exec shadcn mcp init --client claude` 로 `.mcp.json` 을 만들고 커밋하면 팀 전체에 적용된다(팀 합의 후).
