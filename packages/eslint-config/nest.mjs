// ! NestJS(ESM) + clean architecture 백엔드용 프리셋.
//
// ! 폴더 레이어 — src/<레이어>/<종류>/<기능>
// !   src/domain/          순수 규칙(entity·value object·repository 인터페이스). 바깥을 모른다.
// !   src/application/     유스케이스·서비스. domain 만 안다.
// !   src/infrastructure/  DB·외부 API·설정 구현. domain·application 을 안다.
// !   src/presentation/    controller·DTO. domain·application 을 안다.
// !   src/module/*.module.ts, src/main.ts, src/app.module.ts — 모든 레이어를 조립하는 자리라 검사에서 뺀다.
// ! 의존은 presentation·infrastructure → application → domain 으로, 안쪽으로만 흐른다.
import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import boundaries from 'eslint-plugin-boundaries';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

import {
  commonIgnores,
  fileNamingConfig,
  magicNumberRule,
  namingRules,
  readabilityRules,
  strictRules,
  typeAwareRules,
} from './base.mjs';

// ! 추론에 기대지 않고 리턴 타입을 직접 쓴다. 콜백까지 요구하면 과하므로 표현식은 예외.
export const nestStrictRules = {
  '@typescript-eslint/explicit-function-return-type': ['error', { allowExpressions: true }],
  '@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
  // ! @Module() 은 본문이 빈 클래스다.
  '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
  // ! DI 는 생성자 파라미터의 런타임 타입을 읽으므로 `import type` 으로 바꾸면 깨진다.
  '@typescript-eslint/consistent-type-imports': 'off',
};

// ! SOLID 중 구문으로 잡히는 건 단일 책임의 증상뿐이다. 백엔드는 프론트보다 빡빡하게 error 로 막는다.
export const solidHeuristics = {
  'max-classes-per-file': ['error', 1],
  'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
  'max-lines-per-function': ['error', { max: 50, skipBlankLines: true, skipComments: true }],
  'max-depth': ['error', 3],
  'max-statements': ['error', 20],
  complexity: ['error', 10],
  // ! 생성자 주입도 센다. 의존성이 넷을 넘으면 책임이 둘 이상이라는 뜻이다.
  '@typescript-eslint/max-params': ['error', { max: 4 }],
};

// ! ESM 전용 워크스페이스다.
export const esmOnlyGlobals = [
  { name: '__dirname', message: 'ESM 에서는 import.meta.dirname 을 씁니다.' },
  { name: '__filename', message: 'ESM 에서는 import.meta.filename 을 씁니다.' },
  { name: 'require', message: 'ESM 전용입니다. import 를 씁니다.' },
  { name: 'module', message: 'ESM 전용입니다. export 를 씁니다.' },
  { name: 'exports', message: 'ESM 전용입니다. export 를 씁니다.' },
];

export const cleanArchitectureElements = [
  { type: 'domain', pattern: 'src/domain', partialMatch: false },
  { type: 'application', pattern: 'src/application', partialMatch: false },
  { type: 'infrastructure', pattern: 'src/infrastructure', partialMatch: false },
  { type: 'presentation', pattern: 'src/presentation', partialMatch: false },
];

export const cleanArchitectureIgnores = ['src/*.ts', 'src/module/*.module.ts', 'src/migrations/*.ts'];

// ! 마지막으로 걸린 정책이 결론이 된다. 기본은 disallow.
export const cleanArchitecturePolicies = [
  { allow: { to: { module: { origin: 'external' } } } },
  { allow: { to: { module: { origin: 'core' } } } },
  ...['domain', 'application', 'infrastructure', 'presentation'].map((type) => ({
    from: { element: { type } },
    allow: { to: { element: { type } } },
  })),
  { from: { element: { type: 'application' } }, allow: { to: { element: { type: ['domain'] } } } },
  { from: { element: { type: 'infrastructure' } }, allow: { to: { element: { type: ['domain', 'application'] } } } },
  { from: { element: { type: 'presentation' } }, allow: { to: { element: { type: ['domain', 'application'] } } } },
];

// ! domain 은 상대 경로와 자기 레이어 별칭(#domain/)만 쓴다. 기술이 필요하면 인터페이스만 선언하고 바깥에서 구현한다.
export const domainRestrictedImports = {
  patterns: [
    {
      regex: '^(?!\\.|#domain/)',
      message:
        'domain 레이어는 외부 패키지를 import 할 수 없습니다. 인터페이스만 선언하고 infrastructure 에서 구현하세요.',
    },
  ],
};

// ! 레이어 사이는 #<레이어>/ 별칭으로 import 한다. ../ 로 레이어를 넘지 않는다.
export const layerAliasRestrictedImports = {
  patterns: [
    {
      group: ['../../*'],
      message: '두 단계 이상 거슬러 올라가는 상대 경로 대신 #domain/ · #application/ 같은 레이어 별칭을 쓰세요.',
    },
  ],
};

// ! 규칙은 받은 값만으로 계산한다. 바깥과 이야기한 흔적이 구문에 남으므로 여기서 막는다.
export const domainPurity = [
  {
    selector: ':matches(FunctionDeclaration, FunctionExpression, ArrowFunctionExpression)[async=true]',
    message: 'domain 은 async 를 쓰지 않습니다. 기다릴 일이 있다면 application 으로 옮기세요.',
  },
  {
    selector: 'TSTypeReference > Identifier[name="Promise"]',
    message: 'domain 은 Promise 를 반환하지 않습니다. 조회·저장은 application 이 미리 해서 넘겨주세요.',
  },
  {
    selector: 'NewExpression > Identifier[name="Date"]',
    message: '현재 시각은 바깥 세계입니다. 시각은 인자로 받으세요.',
  },
  {
    selector: 'MemberExpression[object.object.name="process"][object.property.name="env"]',
    message: '환경 변수는 바깥 세계입니다. 필요한 값은 인자로 받으세요.',
  },
  {
    selector: 'TemplateElement[value.raw=/\\b(SELECT|INSERT|UPDATE|DELETE)\\b/i]',
    message: 'SQL 은 domain 에 둘 수 없습니다. 조회는 infrastructure 에 맡기세요.',
  },
];

// ! domain/repository 는 저장소 인터페이스(선언만)라 Promise 반환만 허용한다.
export const domainRepositoryPurity = domainPurity.filter((rule) => !rule.selector.includes('Promise'));

/**
 * NestJS 백엔드 프리셋.
 * @param {{ tsconfigRootDir: string, ignores?: string[] }} options
 */
export function createNestConfig({ tsconfigRootDir, ignores = [] }) {
  return defineConfig([
    globalIgnores([...commonIgnores, ...ignores]),
    js.configs.recommended,
    ...tseslint.configs.strictTypeChecked,
    ...tseslint.configs.stylisticTypeChecked,
    {
      languageOptions: {
        globals: globals.node,
        parserOptions: { projectService: true, tsconfigRootDir },
      },
      rules: {
        ...strictRules,
        ...readabilityRules,
        ...solidHeuristics,
        ...magicNumberRule,
        ...namingRules,
        ...typeAwareRules,
        ...nestStrictRules,
        'no-restricted-globals': ['error', ...esmOnlyGlobals],
        'no-restricted-imports': ['error', layerAliasRestrictedImports],
      },
    },
    {
      files: ['**/*.{js,mjs}'],
      ...tseslint.configs.disableTypeChecked,
    },
    {
      files: ['src/**/*.ts'],
      plugins: { boundaries },
      settings: {
        // ! ESM 은 import 에 .js 를 붙이지만 실제 파일은 .ts 다. 이 resolver 가 없으면 경계 검사를 조용히 건너뛴다.
        'import/resolver': {
          typescript: { alwaysTryTypes: true, project: `${tsconfigRootDir}/tsconfig.json` },
        },
        'boundaries/include': ['src/**/*.ts'],
        'boundaries/ignore': cleanArchitectureIgnores,
        'boundaries/elements': cleanArchitectureElements,
      },
      rules: {
        'boundaries/dependencies': ['error', { default: 'disallow', policies: cleanArchitecturePolicies }],
        'boundaries/no-unknown-files': 'error',
      },
    },
    {
      files: ['src/domain/**/*.ts'],
      rules: {
        'no-restricted-imports': ['error', domainRestrictedImports],
        'no-restricted-syntax': ['error', ...domainPurity],
      },
    },
    {
      files: ['src/domain/repository/**/*.ts'],
      rules: { 'no-restricted-syntax': ['error', ...domainRepositoryPurity] },
    },
    {
      files: ['src/migrations/**/*.ts'],
      rules: {
        'max-lines-per-function': 'off',
        'max-statements': 'off',
        '@typescript-eslint/explicit-member-accessibility': 'off',
        '@typescript-eslint/no-magic-numbers': 'off',
        '@typescript-eslint/naming-convention': 'off',
      },
    },
    fileNamingConfig(['src/**/*.ts'], ['src/migrations/**']),
    eslintConfigPrettier,
  ]);
}
