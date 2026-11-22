# 프론트엔드 공통 (admin-fe · service-fe)

두 앱은 **같은 구조·같은 규칙**을 쓴다(cs admin-fe 와 같은 구조). 앱별 차이는 [admin-fe.md](./admin-fe.md), [service-fe.md](./service-fe.md).

스택: React 19 · Vite 8 · TanStack Router(파일 기반) · Tailwind v4 · shadcn/ui(`@wing/ui`) · TypeScript 6

## 폴더 구조

```
apps/<앱>/
├── index.html                # <script src="/src/app/main.tsx">
├── vite.config.ts            # base, port, /api proxy, tanstackRouter() 플러그인
├── tsr.config.json           # TanStack Router 생성기 설정 (vite 플러그인·CLI 공용)
├── components.json           # shadcn CLI 설정 — 기본 컴포넌트는 @wing/ui, 블록은 src/shared/ui (→ ui.md)
├── eslint.config.js          # createReactAppConfig(...)
├── tsconfig.json             # solution — tsconfig.app.json(src) + tsconfig.node.json(vite.config)
└── src/
    ├── app/                      # 엔트리·조립
    │   ├── main.tsx              #   createRoot, 전역 CSS import
    │   ├── app.tsx               #   <RouterProvider router={router} />
    │   ├── router.ts             #   createRouter + Register 타입 선언 + basepath
    │   └── route-tree.gen.ts     #   ⚠️ 생성물. 직접 수정 금지
    ├── routes/                   # 라우트 = 화면 (파일 구조가 그대로 URL)
    │   ├── __root.tsx            #   루트 레이아웃(AppLayout) + notFoundComponent
    │   └── index.tsx             #   /
    ├── features/<feature>/       # 도메인 기능 단위
    │   ├── components/           #   React 컴포넌트
    │   ├── hooks/
    │   ├── api/                  #   서버 호출 함수 (shared/api/http-client 사용)
    │   ├── constants/
    │   ├── utils/
    │   └── types/
    ├── shared/                   # 도메인을 모르는 공용 코드
    │   ├── api/http-client.ts    #   getJson, HttpError — 모든 API 호출의 관문
    │   ├── ui/                   #   앱 공용 컴포넌트 (route-not-found.tsx 등)
    │   ├── config/app.ts         #   APP_NAME 등 앱 상수
    │   ├── hooks/ providers/ utils/ constants/ types/
    ├── styles/global.css         # @import '@wing/ui/globals.css'
    └── vite-env.d.ts
```

## 레이어 규칙 (ESLint `boundaries` 가 error 로 강제)

의존은 `app → routes → features → shared` 로 **위에서 아래로만**.

| from \ to | app | routes | features        | shared |
| --------- | --- | ------ | --------------- | ------ |
| app       | ✅  | ✅     | ✅              | ✅     |
| routes    | ❌  | ✅     | ✅              | ✅     |
| features  | ❌  | ❌     | 같은 feature 만 | ✅     |
| shared    | ❌  | ❌     | ❌              | ✅     |

- 여러 feature 가 필요하면 feature 끼리 import 하지 말고 **라우트에서 조합**한다.
- feature 에서 params·search 가 필요하면 `Route` 를 import 하지 말고 `getRouteApi('/path')` 또는 props.
- `src/` 아래에 새 최상위 폴더를 만들지 않는다(`boundaries/no-unknown-files`). 위 다섯(app·routes·features·shared·styles) 중에 둔다.
- 레이어를 넘는 import 는 `@/` 별칭: `@/features/user/components/user-table`. `../../` 상대 경로 금지.
- `@wing/ui` 는 package exports 로만: `@wing/ui/components/button`, `@wing/ui/lib/utils`.

## TanStack Router

- 라우트 파일을 추가·이동하면 `route-tree.gen.ts` 가 다시 생성된다(dev 중엔 Vite 플러그인, lint/typecheck/build 는 `tsr generate`).
  수동 생성: `pnpm --filter <앱> routes:generate`.
- 파일 이름 규약: `__root.tsx`, `index.tsx`, `$id.tsx`(param), `_layout.tsx`(경로 없는 레이아웃),
  `(group)/`(URL 에 안 드러나는 그룹), `-utils.ts` / `-components/`(라우트가 아닌 보조 파일). 그 외는 kebab-case.
- 라우트 파일에는 `export const Route = createFileRoute('/path')({...})` 와 화면 컴포넌트(`RouteComponent`, export 안 함)를 둔다.
  `autoCodeSplitting` 이 컴포넌트를 별도 청크로 뗀다.
- 데이터 로딩은 라우트 `loader` 에서 feature 의 `api/` 함수를 부르고, 컴포넌트에서 `Route.useLoaderData()`.
- 링크는 `<Link to="/path">` — 경로·params 가 타입 체크된다. basepath(`/admin`)는 붙이지 않는다.

### 레시피: 새 화면 추가 (`/users/$id`)

1. `src/features/user/api/get-user.ts` — `getJson<User>(\`/users/${id}\`)`
2. `src/features/user/components/user-profile.tsx` — 표시 컴포넌트
3. `src/routes/users/$id.tsx`

```tsx
import { createFileRoute } from '@tanstack/react-router';

import { getUser } from '@/features/user/api/get-user';
import { UserProfile } from '@/features/user/components/user-profile';

export const Route = createFileRoute('/users/$id')({
  loader: ({ params }) => getUser(params.id),
  component: RouteComponent,
});

function RouteComponent() {
  const user = Route.useLoaderData();
  return <UserProfile user={user} />;
}
```

4. 내비게이션이 필요하면 사이드바 메뉴 `src/features/layout/constants/nav.ts` 의 `NAV_GROUPS` 에 추가(admin-fe). service-fe 는 `app-layout.tsx` 의 `NAV_ITEMS`.

## 코드 규칙 (원본: `packages/eslint-config/{base,react}.mjs`)

- **주석 금지** — 에이전트가 쓴 새 주석은 Claude Code 훅이 거부한다. 의도는 이름으로 드러낸다.
- 파일·폴더 이름 **kebab-case** (`user-profile.tsx`). 컴포넌트 이름은 PascalCase, 값 camelCase, 상수 UPPER_CASE.
- 타입 import 는 `import { type X }` / `import type` (`verbatimModuleSyntax`).
- `enum`·`namespace`·생성자 parameter property 금지(`erasableSyntaxOnly`) → union 타입, 일반 필드.
- `any` ❌, `!` 단언 ❌, `==` ❌(`x == null` 만), 중괄호 없는 if ❌, 중첩 삼항 ❌, `console.log` ❌.
- 크기: 파일 300줄, 함수 80줄, 깊이 3, 복잡도 10, 파라미터 4개, 문장 20개. 넘으면 컴포넌트·훅으로 쪼갠다.
- 매직 넘버는 이름 있는 상수로(`0, 1, -1, 2` 제외).
- effect 안에서 동기 `setState` ❌(react-hooks v7). 비동기 결과는 콜백에서 setState, 재시도는 key/state 증가로.
- switch 는 union 을 빠짐없이 처리(`switch-exhaustiveness-check`).
- 스타일: Tailwind 유틸리티 + `cn()`. 색은 테마 토큰(`bg-background`, `text-muted-foreground`, `border` …)만 — hex 금지.
- API 는 `shared/api/http-client.ts` 를 거쳐 `/api/...` 상대 경로로 호출. 예외: admin-fe 의 Task API 화면은
  `shared/api/task-api-client.ts` 로 Task API 를 바로 부른다 → [admin-fe.md](./admin-fe.md#task-api-화면-빌드).
