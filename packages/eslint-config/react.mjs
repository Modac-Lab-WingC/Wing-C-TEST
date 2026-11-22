// ! React SPA(admin-fe, service-fe)와 공용 UI 패키지(@wing/ui)용 프리셋. 폴더 구조는 cs admin-fe 와 같다.
//
// ! 폴더 레이어 (의존은 위에서 아래로만 흐른다: app → routes → features → shared)
// !   src/app/                   엔트리(main.tsx), router 인스턴스, providers, route-tree.gen.ts(생성물)
// !   src/routes/                TanStack Router 파일 기반 라우트 = 화면. features 를 조합한다.
// !                              라우트 전용 보조 파일은 - 접두사(-utils.ts, -components/)로 두면 라우트로 잡히지 않는다.
// !   src/features/<feature>/    도메인 기능 단위(components·hooks·api·constants·utils·types). 다른 feature 를 모른다.
// !   src/shared/<segment>/      도메인을 모르는 공용 코드(api·ui·hooks·providers·utils·constants·config·types)
// !   src/styles/                전역 CSS
import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import boundaries from 'eslint-plugin-boundaries';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

import {
  commonIgnores,
  fileNamingConfig,
  magicNumberRule,
  namingRules,
  readabilityRules,
  sizeHeuristics,
  strictRules,
  typeAwareRules,
} from './base.mjs';

export const reactLayerElements = [
  { type: 'app', pattern: 'src/app', partialMatch: false },
  { type: 'routes', pattern: 'src/routes', partialMatch: false },
  { type: 'features', pattern: 'src/features/*', capture: ['name'], partialMatch: false },
  { type: 'shared', pattern: 'src/shared', partialMatch: false },
];

// ! 마지막으로 걸린 정책이 결론이 된다. 기본은 disallow.
export const reactLayerPolicies = [
  { allow: { to: { module: { origin: 'external' } } } },
  { allow: { to: { module: { origin: 'core' } } } },
  {
    from: { element: { type: 'app' } },
    allow: { to: { element: { type: ['app', 'routes', 'features', 'shared'] } } },
  },
  // ! 라우트(화면)는 features 를 조합한다. 하위 레이어는 routes 를 모른다
  // ! (feature 에서 라우트 정보가 필요하면 Route 를 import 하지 말고 getRouteApi('/path') 나 props 로 받는다).
  {
    from: { element: { type: 'routes' } },
    allow: { to: { element: { type: ['routes', 'features', 'shared'] } } },
  },
  // ! feature 는 자기 자신 안에서만 서로 본다. 여러 feature 가 필요하면 라우트에서 조합한다.
  {
    from: { element: { type: 'features' } },
    allow: { to: { element: { type: 'features', captured: { name: '{{ from.element.captured.name }}' } } } },
  },
  { from: { element: { type: 'features' } }, allow: { to: { element: { type: 'shared' } } } },
  { from: { element: { type: 'shared' } }, allow: { to: { element: { type: 'shared' } } } },
];

// ! 두 단계 이상 거슬러 올라가는 상대 경로는 레이어를 넘는다는 뜻이라 @/ 별칭을 쓰게 한다.
const commonRestrictedPatterns = [
  {
    group: ['../../*'],
    message: '두 단계 이상 거슬러 올라가는 상대 경로 대신 @/ 별칭을 쓰세요.',
  },
  {
    group: ['@wing/ui/src/*', '**/packages/ui/**'],
    message: '@wing/ui 는 package exports 로만 가져옵니다. 예: @wing/ui/components/button',
  },
];

const reactRules = {
  // ! 핸들러 반환값은 React 가 버리므로 JSX 속성 자리의 Promise 는 허용한다.
  '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
  '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports', fixStyle: 'inline-type-imports' }],
  '@typescript-eslint/consistent-type-exports': 'error',
  '@typescript-eslint/no-import-type-side-effects': 'error',
  // ! 선언 병합이 필요한 interface 가 있으므로 type/interface 를 강제하지 않는다.
  '@typescript-eslint/consistent-type-definitions': 'off',
  'react-refresh/only-export-components': ['error', { allowConstantExport: true }],
};

function typeScriptBase({ tsconfigRootDir }) {
  return [
    js.configs.recommended,
    ...tseslint.configs.strictTypeChecked,
    ...tseslint.configs.stylisticTypeChecked,
    {
      languageOptions: {
        globals: globals.browser,
        parserOptions: { projectService: true, tsconfigRootDir },
      },
    },
    // ! 설정 파일(vite.config.ts 등)은 Node 에서 돈다.
    {
      files: ['*.config.{js,mjs,ts}'],
      languageOptions: { globals: globals.node },
    },
    {
      files: ['**/*.{js,mjs}'],
      ...tseslint.configs.disableTypeChecked,
    },
    {
      plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
      rules: reactHooks.configs['recommended-latest'].rules,
    },
  ];
}

// ! 이 앱의 사용자가 가면 안 되는 URL 접두사(예: service-fe 의 /admin)를 코드 단계에서 막는다.
// !   1) 라우트 생성 — createFileRoute('<route id>'). route id 에는 URL 에 안 드러나는 세그먼트(_layout, (group))가
// !      끼어 있을 수 있어 건너뛰고 비교한다.
// !   2) 링크·이동·URL — '/admin', '/admin/x?y', 'https://host/admin' 같은 문자열과 템플릿 리터럴.
// !      <Link to>, <a href>, navigate(), redirect(), window.location 어디에 쓰든 문자열에서 잡힌다.
// ! 최종 판정은 앱의 route-tree.gen.ts 검사와 dev 서버 403 이 한다. 이 규칙은 에디터 즉시 피드백용이다.
function reservedPathConfig(prefixes) {
  if (prefixes.length === 0) {
    return [];
  }
  const segments = prefixes.map((prefix) => prefix.replace(/^\/+|\/+$/g, '')).join('|');
  const routeId = `/^\\/(?:(?:_[^\\/]*|\\([^\\/]*\\))\\/)*(?:${segments})_?(?:\\/|$)/i`;
  const urlPath = `/^(?:[a-z][a-z0-9+.-]*:\\/\\/[^\\/]+)?\\/(?:${segments})(?:[\\/?#]|$)/i`;
  const message = `이 앱의 사용자는 /${prefixes.join(', /')} 로 갈 수 없습니다. 라우트·링크·이동 모두 금지입니다(admin-fe 전용).`;
  return [
    {
      files: ['src/**/*.{ts,tsx}'],
      rules: {
        'no-restricted-syntax': [
          'error',
          { selector: `CallExpression[callee.name=/^create(File|Lazy)Route$/] > Literal[value=${routeId}]`, message },
          { selector: `Literal[value=${urlPath}]`, message },
          { selector: `TemplateLiteral > TemplateElement:first-child[value.raw=${urlPath}]`, message },
        ],
      },
    },
  ];
}

/**
 * 앱(admin-fe, service-fe)용 프리셋. 레이어 경계·파일명·크기 규칙까지 모두 error 로 건다.
 * @param {{ tsconfigRootDir: string, ignores?: string[], reservedPathPrefixes?: string[] }} options
 *   reservedPathPrefixes — 이 앱의 사용자가 갈 수 없는 URL 접두사(예: ['admin']). 라우트·링크·이동 모두 error.
 */
export function createReactAppConfig({ tsconfigRootDir, ignores = [], reservedPathPrefixes = [] }) {
  return defineConfig([
    // ! route-tree.gen.ts 는 TanStack Router 가 만드는 생성물이다.
    globalIgnores([...commonIgnores, '**/*.gen.ts', ...ignores]),
    ...typeScriptBase({ tsconfigRootDir }),
    {
      files: ['src/**/*.{ts,tsx}'],
      rules: {
        ...strictRules,
        ...readabilityRules,
        ...sizeHeuristics,
        ...magicNumberRule,
        ...namingRules,
        ...typeAwareRules,
        ...reactRules,
        'no-restricted-imports': ['error', { patterns: commonRestrictedPatterns }],
      },
    },
    // ! TanStack Router 라우트 파일은 `export const Route` 와 화면 컴포넌트를 한 파일에 둔다.
    // ! autoCodeSplitting 이 컴포넌트를 별도 청크로 떼어내므로 Fast Refresh 가 깨지지 않는다.
    {
      files: ['src/routes/**/*.{ts,tsx}'],
      rules: {
        'react-refresh/only-export-components': 'off',
      },
    },
    {
      files: ['src/**/*.{ts,tsx}'],
      plugins: { boundaries },
      settings: {
        'import/resolver': {
          // ! Vite 템플릿처럼 solution tsconfig 를 쓰므로 앱 코드는 tsconfig.app.json 이 기준이다.
          typescript: { alwaysTryTypes: true, project: `${tsconfigRootDir}/tsconfig.app.json` },
        },
        'boundaries/include': ['src/**/*.{ts,tsx}'],
        'boundaries/ignore': ['src/vite-env.d.ts'],
        'boundaries/elements': reactLayerElements,
      },
      rules: {
        'boundaries/dependencies': ['error', { default: 'disallow', policies: reactLayerPolicies }],
        // ! 모든 파일은 정해진 레이어 중 하나에 속해야 한다. 새 최상위 폴더를 만들지 않는다.
        'boundaries/no-unknown-files': 'error',
      },
    },
    ...reservedPathConfig(reservedPathPrefixes),
    // ! src/routes 는 TanStack Router 의 파일 이름 규약(__root, $id, _layout, (group))을 따르므로 kebab-case 검사에서 뺀다.
    fileNamingConfig(['src/**/*.{ts,tsx}'], ['src/routes/**']),
    eslintConfigPrettier,
  ]);
}

/**
 * 공용 UI 패키지(@wing/ui)용 프리셋. shadcn CLI 가 만든 코드를 그대로 두기 위해
 * 레이어·크기·이름 규칙은 빼고, 타입 안전성과 hooks 규칙만 건다.
 * @param {{ tsconfigRootDir: string }} options
 */
const SHADCN_REGISTRY_STYLE_ALLOWANCES = {
  '@typescript-eslint/restrict-template-expressions': 'off',
  '@typescript-eslint/no-confusing-void-expression': 'off',
  'react-hooks/set-state-in-effect': 'off',
  '@typescript-eslint/prefer-nullish-coalescing': 'off',
  '@typescript-eslint/no-import-type-side-effects': 'off',
};

export function createReactLibraryConfig({ tsconfigRootDir }) {
  return defineConfig([
    globalIgnores(commonIgnores),
    ...typeScriptBase({ tsconfigRootDir }),
    {
      files: ['src/**/*.{ts,tsx}'],
      rules: {
        ...reactRules,
        // ! shadcn 컴포넌트는 variants 객체와 컴포넌트를 한 파일에서 함께 export 한다.
        'react-refresh/only-export-components': 'off',
        ...SHADCN_REGISTRY_STYLE_ALLOWANCES,
      },
    },
    eslintConfigPrettier,
  ]);
}
