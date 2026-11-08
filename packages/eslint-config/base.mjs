// ! 워크스페이스 공통 ESLint 조각. react.mjs / nest.mjs 가 이것을 조립한다.
// ! 모든 앱이 catalog 로 같은 ESLint·플러그인 버전을 쓰므로, 플러그인 의존성은 이 패키지가 가진다.
// ! 앱의 eslint.config.js 는 프리셋 함수를 부르고, 앱 고유 예외만 덧붙인다.
import checkFile from 'eslint-plugin-check-file';

// ! _ 로 시작하는 식별자는 의도적인 미사용으로 간주한다.
export const unusedVarsOptions = {
  args: 'all',
  argsIgnorePattern: '^_',
  varsIgnorePattern: '^_',
  caughtErrorsIgnorePattern: '^_',
  ignoreRestSiblings: true,
};

// ! 생성물·빌드 산출물은 린트 대상이 아니다.
export const commonIgnores = ['**/dist/**', '**/coverage/**', '**/.turbo/**', '**/node_modules/**'];

// ! 추론과 암묵에 기대지 않는다. 프론트·백엔드 공통.
export const strictRules = {
  'no-console': ['error', { allow: ['info', 'warn', 'error'] }],
  // ! `x == null` 은 null·undefined 를 한 번에 거르는 관용구라 허용한다.
  eqeqeq: ['error', 'always', { null: 'ignore' }],
  curly: ['error', 'all'],
  'no-var': 'error',
  'prefer-const': 'error',
  'no-implicit-coercion': ['error', { boolean: false }],
  'no-param-reassign': ['error', { props: true, ignorePropertyModificationsFor: ['acc'] }],
  'no-shadow': 'off',
  '@typescript-eslint/no-shadow': 'error',
  '@typescript-eslint/no-explicit-any': 'error',
  '@typescript-eslint/no-non-null-assertion': 'error',
  '@typescript-eslint/no-unused-vars': ['error', unusedVarsOptions],
};

// ! 가독성 — 얼리 리턴, 단순한 삼항, 왼쪽에서 오른쪽으로 읽히는 코드.
export const readabilityRules = {
  'no-nested-ternary': 'error',
  'no-unneeded-ternary': 'error',
  'no-else-return': ['error', { allowElseIf: false }],
  'no-lonely-if': 'error',
  yoda: 'error',
  'prefer-template': 'error',
  'object-shorthand': 'error',
  'max-statements-per-line': ['error', { max: 1 }],
  'max-nested-callbacks': ['error', 3],
};

// ! 크기 휴리스틱. 넘으면 책임이 둘 이상이라는 신호다. lint 는 --max-warnings 0 이라 warn 도 CI 를 막는다.
export const sizeHeuristics = {
  'max-lines': ['warn', { max: 300, skipBlankLines: true, skipComments: true }],
  'max-lines-per-function': ['warn', { max: 80, skipBlankLines: true, skipComments: true }],
  'max-depth': ['warn', 3],
  'max-statements': ['warn', 20],
  complexity: ['warn', 10],
  '@typescript-eslint/max-params': ['warn', { max: 4 }],
};

// ! 매직 넘버에는 이름을 붙인다.
export const magicNumberRule = {
  '@typescript-eslint/no-magic-numbers': [
    'warn',
    {
      ignore: [0, 1, -1, 2],
      ignoreArrayIndexes: true,
      ignoreDefaultValues: true,
      ignoreEnums: true,
      ignoreNumericLiteralTypes: true,
      ignoreTypeIndexes: true,
      ignoreReadonlyClassProperties: true,
      enforceConst: true,
    },
  ],
};

// ! 이름 규칙. 타입은 PascalCase, 값은 camelCase(상수는 UPPER_CASE, 컴포넌트는 PascalCase).
export const namingRules = {
  '@typescript-eslint/naming-convention': [
    'error',
    { selector: 'default', format: ['camelCase'], leadingUnderscore: 'allow' },
    { selector: 'variable', format: ['camelCase', 'UPPER_CASE', 'PascalCase'], leadingUnderscore: 'allow' },
    { selector: 'function', format: ['camelCase', 'PascalCase'] },
    { selector: 'parameter', format: ['camelCase', 'PascalCase'], leadingUnderscore: 'allow' },
    { selector: 'typeLike', format: ['PascalCase'] },
    { selector: 'enumMember', format: ['PascalCase', 'UPPER_CASE'] },
    // ! 외부 규약(HTTP 헤더, data-* 속성, 환경 변수 등)이 정한 이름은 그대로 둔다.
    { selector: ['objectLiteralProperty', 'typeProperty'], format: null },
    { selector: 'import', format: null },
  ],
  '@typescript-eslint/array-type': ['error', { default: 'array-simple' }],
  'prefer-object-has-own': 'error',
};

// ! 타입 정보를 읽는 규칙 중 strictTypeChecked 위에 덧붙이거나 강도를 조정하는 것들.
export const typeAwareRules = {
  '@typescript-eslint/switch-exhaustiveness-check': ['error', { considerDefaultExhaustiveForUnions: true }],
  '@typescript-eslint/prefer-nullish-coalescing': 'error',
  '@typescript-eslint/prefer-optional-chain': 'error',
  '@typescript-eslint/return-await': ['error', 'in-try-catch'],
  '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
  '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
  '@typescript-eslint/no-deprecated': 'warn',
};

// ! 파일·폴더 이름은 kebab-case 로 통일한다(shadcn·Nest CLI 가 만드는 이름과 같다).
// ! .module.ts / .spec.ts / .d.ts 같은 중간 확장자는 이름에서 뺀다.
export function fileNamingConfig(files, ignores = []) {
  return {
    files,
    ignores,
    plugins: { 'check-file': checkFile },
    rules: {
      'check-file/filename-naming-convention': [
        'error',
        { '**/*.{ts,tsx}': 'KEBAB_CASE' },
        { ignoreMiddleExtensions: true },
      ],
      'check-file/folder-naming-convention': ['error', { 'src/**/': 'KEBAB_CASE' }],
    },
  };
}
