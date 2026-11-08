# backend (NestJS)

NestJS 12 · ESM · REST · TypeORM(MySQL). Clean Architecture 레이어를 ESLint(`boundaries`)가 error 로 강제한다.

| 항목   | 값                                                                                       |
| ------ | ---------------------------------------------------------------------------------------- |
| 위치   | `apps/backend`                                                                           |
| URL    | `http://localhost:3000/api` (Docker: `http://localhost/api`)                             |
| prefix | `/api` (`main.ts` 의 `setGlobalPrefix('api')`)                                           |
| DB     | MySQL 8.4 + TypeORM 1.x (`mysql2`), `synchronize: false`, 마이그레이션으로만 스키마 변경 |
| 설정   | `@nestjs/config` 전역, `apps/backend/.env` — `.env.example` 복사해서 사용                |
| 실행   | `pnpm db:up` 후 `pnpm --filter backend dev` / `build`                                    |

## 폴더 구조 — `src/<레이어>/<종류>/<기능>/<파일>`

```text
apps/backend/
├── src/
│   ├── main.ts                                  # 부트스트랩 (prefix, shutdown hooks, listen)
│   ├── app.module.ts                            # ConfigModule + DatabaseModule + 기능 모듈
│   ├── module/<feature>.module.ts               # 기능 모듈 — 레이어를 엮는 유일한 자리
│   ├── migrations/<timestamp>-<name>.ts         # DB 스키마 이력 (레이어 아님)
│   ├── domain/                                  # 순수 규칙 (외부 패키지 import 금지)
│   │   ├── entity/<feature>/<x>.entity.ts       #   도메인 엔티티 (restore, attributes)
│   │   ├── entity/<feature>/<x>.error.ts        #   도메인 에러
│   │   ├── model/<feature>/                     #   값·순수 함수 (health-status 등)
│   │   └── repository/<feature>/<x>.repository.ts  # 저장소 인터페이스 + DI 토큰(Symbol)
│   ├── application/
│   │   └── service/<feature>/<x>.service.ts     # 유스케이스 (@Injectable, 토큰으로 repository 주입)
│   ├── infrastructure/
│   │   └── persistence/
│   │       ├── common/database.module.ts        #   TypeOrmModule.forRootAsync
│   │       ├── common/database-options.ts       #   접속 옵션 (앱·CLI 공용)
│   │       ├── common/data-source.ts            #   TypeORM CLI 용 DataSource
│   │       └── <feature>/<x>.orm-entity.ts      #   @Entity (DB 테이블 매핑)
│   │           <feature>/typeorm-<x>.repository.ts  # domain repository 구현체
│   └── presentation/
│       ├── controller/<feature>/<x>.controller.ts   # @Controller, 도메인 에러 → HTTP 에러 변환
│       └── dto/<feature>/                       # 요청 파싱·응답 변환
└── nest-cli.json / tsconfig*.json
```

예시 기능 `user` 가 이 구조를 전부 쓴다(`GET/POST /api/users`, `GET /api/users/:id`). 새 기능은 이걸 복사해서 시작한다.

## 레이어 규칙

| from \ to      | domain | application | infrastructure | presentation |
| -------------- | ------ | ----------- | -------------- | ------------ |
| domain         | ✅     | ❌          | ❌             | ❌           |
| application    | ✅     | ✅          | ❌             | ❌           |
| infrastructure | ✅     | ✅          | ✅             | ❌           |
| presentation   | ✅     | ✅          | ❌             | ✅           |

`main.ts`, `app.module.ts`, `module/*.module.ts` 는 조립 자리, `migrations/` 는 스키마 이력이라 검사에서 빠진다.

**domain 순수성** (`src/domain/**`, spec 제외):
외부 패키지 import ❌(`@nestjs/*` 포함) · `async`/`Promise` ❌(repository 인터페이스만 허용) ·
`new Date()` ❌(시각은 인자로) · `process.env` ❌ · SQL 문자열 ❌.

## import 별칭 (package.json `imports`)

레이어 간 import 는 별칭 + `.js` 확장자(ESM). `../../` 금지.

```ts
import { evaluateHealth } from '#domain/model/health/health-status.js';
import { HealthService } from '#application/service/health/health.service.js';
import { HealthController } from '#presentation/controller/health/health.controller.js';
import { HealthModule } from '#module/health.module.js';
```

별칭은 `types`/`source` 조건으로 `src/` 를, 런타임(`default`)엔 `dist/` 를 가리킨다.

## DB (MySQL + TypeORM)

### 로컬 실행

```bash
pnpm db:up                       # docker compose 로 MySQL 만 띄움 (localhost:3306, wing/wing, DB wing)
cp apps/backend/.env.example apps/backend/.env   # 처음 한 번
pnpm --filter backend dev        # DATABASE_MIGRATIONS_RUN=true 면 부팅 시 미적용 마이그레이션 실행
pnpm db:reset                    # MySQL 볼륨을 지우고 새로 띄움 (데이터 전부 삭제)
```

`pnpm docker:up` 으로 전체를 띄우면 backend 컨테이너가 MySQL healthy 를 기다린 뒤 마이그레이션을 적용하고 뜬다.

### 원칙

- `synchronize: false` — **스키마는 마이그레이션으로만 바꾼다.** ORM 엔티티만 고치고 끝내지 않는다.
- ORM 엔티티(`*.orm-entity.ts`)는 infrastructure 에만 있다. domain·application·presentation 은 TypeORM 을 모른다.
  repository 구현체가 ORM 행 ↔ 도메인 엔티티를 변환한다(`toDomain`).
- 시간은 UTC(`timezone: 'Z'`), `datetime(3)`. 현재 시각은 application 에서 만들어 domain 에 인자로 넘긴다.
- 문자셋 `utf8mb4_unicode_ci`.

### 마이그레이션

```bash
pnpm --filter backend migration:generate src/migrations/add-user-phone   # 엔티티와 DB 차이로 자동 생성
pnpm --filter backend migration:create src/migrations/backfill-x         # 빈 마이그레이션
pnpm --filter backend migration:run
pnpm --filter backend migration:revert
pnpm --filter backend migration:show
pnpm --filter backend migration:check     # 엔티티 ↔ 마이그레이션 불일치(스키마 drift) 검사. CI 에서 실행
```

- 모든 명령은 먼저 `nest build` 를 하고 `dist/.../data-source.js` 를 쓴다(데코레이터 때문에 TS 를 직접 못 읽음).
- `generate` 는 **DB 에 마이그레이션이 다 적용된 상태**에서 돌린다. 생성된 SQL 을 반드시 읽어보고 커밋한다.
- 이미 공유된(머지된) 마이그레이션은 고치지 않는다. 새 마이그레이션을 추가한다.
- 이력 테이블: `typeorm_migrations`.

## 레시피: 기능 추가 (`user` 를 그대로 따라 한다)

1. `domain/entity/<f>/<f>.entity.ts` — `State` 인터페이스 + `restore()` + `attributes`, 필요한 도메인 에러
2. `domain/repository/<f>/<f>.repository.ts` — `export const <F>_REPOSITORY = Symbol(...)` + `interface`
3. `infrastructure/persistence/<f>/<f>.orm-entity.ts` — `@Entity('<table>')`
4. `infrastructure/persistence/<f>/typeorm-<f>.repository.ts` — `@InjectRepository(OrmEntity)` 로 구현
5. `pnpm --filter backend migration:generate src/migrations/create-<table>` → SQL 확인 → `migration:run`
6. `application/service/<f>/<f>.service.ts` — `@Inject(<F>_REPOSITORY)`
7. `presentation/dto/<f>/…`, `presentation/controller/<f>/<f>.controller.ts`
8. `module/<f>.module.ts` — `TypeOrmModule.forFeature([OrmEntity])`, `{ provide: TOKEN, useClass: TypeOrm…Repository }`,
   그리고 `app.module.ts` 의 `imports` 에 추가
9. [architecture.md](./architecture.md) 의 "백엔드 API" 목록 갱신

## 코드 규칙 (원본: `packages/eslint-config/{base,nest}.mjs`)

- **주석 금지** — 에이전트가 쓴 새 주석은 Claude Code 훅이 거부한다. 의도는 이름으로 드러낸다.
- 함수·메서드 리턴 타입 명시(`explicit-function-return-type`). `public` 키워드 쓰지 않음.
- 파일당 클래스 1개. 함수 50줄, 파일 300줄, 깊이 3, 복잡도 10, 파라미터(생성자 주입 포함) 4개 — **error**.
- DI 대상은 `import type` 금지(런타임 메타데이터). 그래서 `consistent-type-imports` 는 꺼져 있다.
- ESM: `__dirname`·`__filename`·`require` 금지 → `import.meta.dirname`.
- 파일 이름 kebab-case + 역할 접미사: `*.service.ts`, `*.controller.ts`, `*.module.ts`, `*.dto.ts`.
- 테스트 코드는 작성하지 않는다(테스트 도구 없음). 동작 확인은 `pnpm docker:up` 후 실제 API 호출로 한다.
- Nest 1st-party 패키지(`@nestjs/config`, `@nestjs/swagger`, `@nestjs/terminus`, `@nestjs/throttler` …)를 먼저 검토한다.
  최신 API 는 https://docs.nestjs.com/llms.txt.
