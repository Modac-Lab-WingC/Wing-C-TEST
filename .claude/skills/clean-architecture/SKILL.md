---
name: clean-architecture
description: Wing-C backend(NestJS) 를 클린 아키텍처 규칙에 맞게 설계·리뷰·리팩토링할 때 쓴다. 규칙(불변 조건·상태 전이)을 어느 레이어에 둘지, 포트(domain/repository)와 구현(infrastructure)을 어떻게 나눌지, ESLint boundaries·domain 순수성 규칙을 어떻게 지킬지 판단 기준과 점검 순서를 준다. 트리거 — "클린 아키텍처", "레이어 정리", "도메인 규칙 옮겨", "backend 리팩토링", "포트/어댑터", "의존 방향", apps/backend 구조 변경 전반.
---

# Clean Architecture (Wing-C backend)

`apps/backend` 전용. 규칙 원본은 `.claude/docs/backend.md` 와 `packages/eslint-config/nest.mjs` — 이 스킬은 그 위에서 **판단하는 법**을 준다.
문서와 코드가 다르면 코드(lint 설정)를 믿는다.

## 1. 레이어와 의존 방향

```
presentation ─┐
              ├─► application ─► domain
infrastructure┘
```

| 레이어                | 두는 것                                                                                                   | 두지 않는 것                                                |
| --------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `domain/entity`       | 엔티티·값 타입, 도메인 에러(파일당 클래스 1개)                                                            | 프레임워크·DB·HTTP                                          |
| `domain/model`        | **순수 규칙**: 불변 조건 검사, 상태 전이 함수, 계산                                                       | `async`/`Promise`, `new Date()`, `process.env`, 외부 import |
| `domain/repository`   | 포트(인터페이스) + DI 토큰 `Symbol` — 저장소뿐 아니라 실행기·LLM 같은 바깥 기능도 여기                    | 구현                                                        |
| `application/service` | 유스케이스 순서: 불러오기 → domain 규칙 호출 → 저장·부수 효과. 현재 시각은 여기서 만들어 domain 에 넘긴다 | 비즈니스 판단 그 자체(if 로 규칙을 직접 쓰지 않는다)        |
| `infrastructure`      | 포트 구현(TypeORM·파일·Docker·HTTP), 설정 읽기(`ConfigService`), 외부 형식 ↔ domain 변환                  | 비즈니스 규칙                                               |
| `presentation`        | 컨트롤러, 요청 파싱(dto), domain 에러 → HTTP 변환                                                         | 규칙, 저장                                                  |
| `module/*.module.ts`  | 조립(토큰 ↔ 구현 연결)                                                                                    | 로직                                                        |

## 2. 규칙을 어디에 둘까 — 판단 순서

1. **"~이면 안 된다 / ~하면 이렇게 바뀐다"** 는 문장으로 말할 수 있는가? → `domain/model/<feature>/` 의 순수 함수(또는 엔티티 메서드).
   - 예: "최종 제출한 세션은 수정할 수 없다", "1단계 제출 전엔 2단계를 제출할 수 없다", "제출하면 세션이 이렇게 바뀐다".
   - 위반은 domain 에러(`ExamRuleViolationError` 등)로 던지고, presentation 이 HTTP 로 바꾼다.
2. 같은 `if` 가 application 서비스 두 곳 이상에 있으면 → domain 규칙이 새어 나온 것. 하나로 모아 domain 으로 옮긴다.
3. 바깥 세계(시간·파일·DB·컨테이너·LLM)가 필요하면 → domain 에는 **포트만**, 구현은 infrastructure. 값(시각 등)은 application 이 구해서 인자로 넘긴다.
4. 외부 형식(JSON 파일·vitest 보고서·Gemini 응답)을 읽는 코드는 infrastructure 의 parser. 범용 JSON 도우미는 `domain/model/common/json-value.ts` 를 쓴다(새로 복사하지 않는다).
5. 실패해도 본 흐름을 멈추면 안 되는 부수 효과(DB 감사 기록 등)는 application 의 전용 서비스가 잡고 로그만 남긴다.

## 3. 점검 순서 (리뷰·리팩토링 때)

1. `grep` 으로 application 의 규칙성 `if`(상태·단계·권한 비교)를 찾는다 → 2절 1·2번 적용.
2. 생성자 의존 4개 이하(`max-params`) — 넘치면 책임을 쪼갠다(게이트웨이·아카이버처럼 묶음 서비스로). `eslint-disable` 금지.
3. domain 파일이 `#domain/` 외 import 를 하지 않는지, 시간·환경 변수를 직접 읽지 않는지.
4. 컨트롤러가 서비스 하나 호출 + 에러 변환만 하는지. 파싱은 `presentation/dto`.
5. 함수 50줄·파일 300줄·복잡도 10 — 넘으면 이름 있는 함수로 나눈다. 주석 대신 이름으로 의도를 드러낸다(주석 금지 훅).
6. 동작 확인: `pnpm --filter backend lint && pnpm --filter backend typecheck`, 스키마를 건드렸으면 `migration:generate` → SQL 확인 → `migration:check`.
   테스트 도구가 없으므로 `pnpm docker:up` 후 실제 API 호출로 확인한다.

## 4. 하지 않는 것

- 이벤트 소싱·CQRS·사가 같은 큰 패턴 도입(필요가 증명되기 전엔 하지 않는다).
- 엔티티를 억지로 클래스로 바꾸기 — 상태 전이 순수 함수로 충분하면 그걸로 둔다.
- 레이어 규칙을 lint 설정에서 끄기. 규칙에 걸리면 구조를 고친다.

참고한 원칙: DDD tactical patterns(불변 조건을 도메인 객체에, 컨트롤러에 규칙을 두지 않기) —
https://github.com/sickn33/agentic-awesome-skills (`plugins/aasb-architecture-design/skills/ddd-tactical-patterns`)
