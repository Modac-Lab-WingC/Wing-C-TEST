# @wing/ui (packages/ui)

두 프론트가 함께 쓰는 shadcn/ui 컴포넌트와 Tailwind v4 테마. 소스(.tsx)를 그대로 내보내는 내부 패키지라 빌드 단계가 없다.

```text
packages/ui/
├── components.json          # shadcn CLI 설정 (style: radix-nova, aliases: @wing/ui/*)
└── src/
    ├── components/          # shadcn 컴포넌트 (button.tsx …)
    ├── hooks/
    ├── lib/utils.ts         # cn() = clsx + tailwind-merge
    └── styles/globals.css   # Tailwind import + 테마 토큰(:root / .dark) + @source
```

## 컴포넌트 추가

```bash
pnpm ui:add dialog            # = pnpm --filter @wing/ui exec shadcn add dialog
pnpm ui:add card input label  # 여러 개
```

- 항상 `packages/ui` 에 추가한다. 앱 폴더에서 `shadcn add` 하지 않는다.
- 추가 후 `pnpm format` (shadcn 은 큰따옴표·세미콜론 없이 생성한다).
- shadcn 원본 파일은 가급적 수정하지 않는다. 앱 전용 변형은 앱의 `shared/ui` 나 feature `components/` 에서 감싼다.
- 문서: https://ui.shadcn.com/llms.txt

## 사용

```tsx
import { Button } from '@wing/ui/components/button';
import { cn } from '@wing/ui/lib/utils';
```

- package exports(`./components/*`, `./lib/*`, `./hooks/*`, `./globals.css`)로만 import. `@wing/ui/src/...` 금지(ESLint error).
- 앱은 `src/styles/global.css` 에서 `@import '@wing/ui/globals.css';` 한 번만 한다.

## 테마

- 색·반경은 `globals.css` 의 CSS 변수(`--primary`, `--muted-foreground`, `--radius` …)가 원본이다.
- 코드에서는 토큰 클래스만 쓴다: `bg-background`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `border` …
  hex·임의 색(`bg-[#ff0000]`)을 쓰지 않는다. 새 색이 필요하면 `globals.css` 에 토큰을 추가한다.
- 다크 모드는 `.dark` 클래스(`@custom-variant dark`).
- ESLint: 이 패키지는 `createReactLibraryConfig` — 타입 안전성·hooks 규칙만, 레이어·크기·파일명 규칙 없음(생성 코드 보존).
