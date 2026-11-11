---
name: refactor-loop
description: Wing-C 코드를 한 번에 한 단위씩 리팩토링한다 — 로직 단순화, Toss Frontend Fundamentals(가독성·예측 가능성·응집도·결합도), React 공식 문서 권장(effect 최소화·파생 상태 제거), 파일 분리, backend 클린 아키텍처. 동작은 바꾸지 않고 매 회 pnpm check·format:check 를 통과시킨다. `/loop /refactor-loop [범위]` 로 반복 실행하도록 만든 스킬. 트리거 — "리팩토링 루프", "refactor-loop", "한 단위씩 리팩토링", "코드 정리 반복".
---

# Refactor Loop

한 번 호출 = **리팩토링 한 단위**. 반복은 `/loop /refactor-loop <범위>` 가 맡는다. 범위 인자가 없으면 `apps/service-fe/src/features/exam` 과 `apps/backend/src` 의 exam·assistant.

## 원칙 (동작 변경 없음)

- **로직 단순화**: 중복 제거, 조건 평탄화(이른 return), 같은 데이터를 두 번 계산하지 않기.
- **Toss Frontend Fundamentals** (https://frontend-fundamentals.com/code-quality/)
  - 가독성: 같이 실행되지 않는 코드 분리, 구현 세부를 이름 있는 함수·컴포넌트로 추상화, 복잡한 조건·매직 넘버에 이름 붙이기, 위→아래로 읽히게.
  - 예측 가능성: 이름이 하는 일과 같게, 같은 종류 함수는 같은 반환 형태, 숨은 부수 효과 없애기.
  - 응집도: 함께 바뀌는 파일은 같은 곳(feature 폴더), 매직 넘버는 쓰는 곳 가까이.
  - 결합도: 책임 하나씩, 이른 추상화보다 중복 허용, props drilling 은 조합(children)으로 줄이기.
- **React 공식 문서** (https://react.dev/learn/you-might-not-need-an-effect, https://react.dev/learn/choosing-the-state-structure)
  - 렌더 중 계산할 수 있는 값은 state·effect 로 두지 않는다(파생 상태 제거).
  - 사용자 이벤트로 생기는 일은 effect 가 아니라 이벤트 핸들러에서.
  - 데이터 가져오기 effect 는 정리(abort)와 경쟁 조건을 처리한다. effect 안 동기 setState 금지(react-hooks v7).
  - 서로 모순될 수 있는 state 를 두지 않는다(하나의 상태 유니온으로).
- **파일 분리**: 컴포넌트 파일은 컴포넌트만 export(react-refresh). 훅은 `hooks/`, 순수 함수는 `utils/`. 파일 300줄·함수 80줄(FE)/50줄(BE) 안.
- **backend**: `clean-architecture` 스킬의 판단 순서를 따른다(규칙은 domain, 순서는 application, 바깥 세계는 infrastructure).
- 프로젝트 규칙: 주석 금지, `eslint-disable` 금지, 외부 버전은 catalog, `@/`·`#별칭` import.

## 한 회차 절차

1. **후보 찾기** — 범위에서 가장 효과 큰 문제 하나를 고른다. 순서:
   중복된 로직 → 잘못된 레이어의 규칙 → 파생 state·불필요 effect → 한 파일에 섞인 책임 → 이름·매직 넘버.
   이미 끝낸 단위는 `git diff`·`git log` 와 이전 회차 보고로 확인해 다시 하지 않는다.
2. **범위 고정** — 이번 회차에 바꿀 파일 목록을 정하고 그 밖은 건드리지 않는다. 공개 동작(API 형식·화면 동작·test id)은 그대로.
3. **수정** — Edit/Write 로 고친다. `pnpm exec prettier --write <파일들>`.
4. **검증** — `pnpm check` 와 `pnpm format:check` 통과. backend 를 건드렸으면 실행 중인 서버에서 관련 API 를 한 번 호출해 결과가 같은지 본다.
   스키마 변경은 이 스킬에서 하지 않는다.
5. **보고** — 사용자에게 짧게: 무엇을(파일), 왜(어느 원칙), 확인한 것, 다음 후보 1~2개.
6. **멈춤 조건** — 더 고칠 가치 있는 후보가 없거나, 다음 후보가 동작 변경·설계 결정을 요구하면 루프를 멈추고 사용자에게 묻는다.

## 하지 않는 것

- 기능 추가·UI 변경·API 계약 변경.
- 한 회차에 여러 주제를 섞기.
- 검사 통과를 위해 규칙 끄기.
