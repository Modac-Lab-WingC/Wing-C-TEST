# 평가 넘김 데이터 (`/api/admin/evaluations`)

응시가 끝나면 평가에 필요한 모든 기록이 MySQL 에 남는다. 평가 화면을 만드는 팀원은 이 API 로 응시(세션)마다 **한 묶음**을 받아 간다.
읽기 전용이다. 응시 화면(service-fe)·응시 API(`/api/exams`, `/api/exam-sessions`)에서는 부르지 않는다.

| 묶음 안의 부분              | 필드                                                   | 내용                                                                                                         |
| --------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| (1) 로그                    | `logs`                                                 | AI 도우미 대화 원본, 문제 에이전트 질문·답, 공개된 문제 조각, 자료 요청                                      |
| (2) 공개 테스트 케이스 결과 | `submissions[].publicCases`, `caseCatalog.publicCases` | 공개 수용 기준별 무엇을 확인하나·통과/실패/오류·시간·메시지                                                  |
| (3) 숨은 테스트 케이스 결과 | `submissions[].hiddenCases`, `caseCatalog.hiddenCases` | 숨은 케이스 시나리오·통과 조건·결과, 함정에 걸렸는지                                                         |
| (4) 마무리 질문 답          | `reflection`                                           | 최종 제출 뒤 3문항(진단·설계·AI 협업), 2단계를 건너뛴 응시는 4번 장애 예방까지 4문항과 응시자 답(빈 답 가능) |

## 호출

```bash
curl 'http://localhost/api/admin/evaluations?finishedOnly=true'
curl 'http://localhost/api/admin/evaluations?examId=ct-a7f2e982833d-b1'
curl 'http://localhost/api/admin/evaluations/<sessionId>'
curl 'http://localhost/api/admin/evaluations/<sessionId>/logs?agent=coding&stage=stage2'
```

| 쿼리           | 값                         | 뜻                                               |
| -------------- | -------------------------- | ------------------------------------------------ |
| `finishedOnly` | `true`/`false`(기본 false) | `true` 면 **최종 제출(`isFinal`)이 있는 세션만** |
| `examId`       | 과제 ID                    | 그 과제의 세션만                                 |

오류는 공통 형식 `{ "error": { "code", "message" } }` 이다 ([architecture.md](./architecture.md#오류-형식)).
없는 세션 → 404 `report_session_not_found`, 쿼리 형식 오류 → 400 `validation_error`.

> **권한 검사 없음(알려진 빈틈)**: 지금 `/api/admin/*` 는 누구나 부를 수 있다. 운영 전에 관리자 인증을 붙여야 한다.
> 그 전까지는 외부에 열지 않는다(nginx·방화벽에서 `/api/admin` 을 내부망으로 제한).

## 목록 `GET /api/admin/evaluations`

세션 시작 순서. 점수는 **최종 제출** 기준이며, 최종 제출이 없으면 `finalSubmittedAt` 과 점수가 `null`.

```json
[
  {
    "sessionId": "e030e017-…",
    "examId": "ct-a7f2e982833d-r1",
    "examTitle": "알림 목록 화면",
    "candidateId": "<응시자 ID — 개인정보>",
    "startedAt": "2026-11-11T16:08:03.140Z",
    "finishedAt": "2026-11-11T16:12:00.020Z",
    "finalSubmittedAt": "2026-11-11T16:12:14.812Z",
    "publicPassed": 4,
    "publicTotal": 4,
    "hiddenPassed": 1,
    "hiddenTotal": 1,
    "reflectionStatus": "none"
  }
]
```

`reflectionStatus`: `none`(아직 질문 없음 — 생성 중이거나 최종 제출 전) · `ready`(질문 있음, 답 제출 전) · `completed`(답 제출 완료).
평가는 `completed` 이후에 하는 것이 안전하다.

## 묶음 `GET /api/admin/evaluations/:sessionId`

시각은 모두 UTC ISO 문자열. 배열은 모두 시간순.

| 필드                                            | 타입                                    | 뜻                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ----------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `schemaVersion`                                 | `1`                                     | 이 문서의 양식 버전                                                                                                                                                                                                                                                                                                                                                                                                 |
| `session.sessionId`                             | string                                  | 응시 세션 ID (UUID)                                                                                                                                                                                                                                                                                                                                                                                                 |
| `session.examId`                                | string                                  | 과제 ID                                                                                                                                                                                                                                                                                                                                                                                                             |
| `session.candidateId`                           | string                                  | 응시자 ID — **개인정보**                                                                                                                                                                                                                                                                                                                                                                                            |
| `session.stage`                                 | `stage1`·`stage2`                       | 마지막 단계                                                                                                                                                                                                                                                                                                                                                                                                         |
| `session.startedAt`                             | string                                  | 응시 시작                                                                                                                                                                                                                                                                                                                                                                                                           |
| `session.stageTwoStartedAt`                     | string·null                             | 2단계 시작                                                                                                                                                                                                                                                                                                                                                                                                          |
| `session.finishedAt`                            | string·null                             | 응시 흐름이 끝났다고 기록한 시각. 평가 기준 시각은 `submissions[isFinal].submittedAt` 을 쓴다                                                                                                                                                                                                                                                                                                                       |
| `exam.id` · `exam.title`                        | string                                  | 과제 ID·제목 (`exam_task_builds`, 없으면 제목 = ID)                                                                                                                                                                                                                                                                                                                                                                 |
| `caseCatalog`                                   | object                                  | 이 과제가 **무엇을 평가하는지** (제출이 없어도 나옴). 아래 「케이스 정의」                                                                                                                                                                                                                                                                                                                                          |
| `exam.templateRef`                              | string·null                             | 작업 공간 템플릿 (`frontend/react-vite-ts@v11` 등)                                                                                                                                                                                                                                                                                                                                                                  |
| `logs.assistantTurns[]`                         | 배열                                    | AI 도우미 대화 1회 = 1개                                                                                                                                                                                                                                                                                                                                                                                            |
| └ `channel`                                     | `coding`·`problem`                      | 코딩 도우미 / 문제 에이전트                                                                                                                                                                                                                                                                                                                                                                                         |
| └ `stage` · `blocked` · `createdAt`             |                                         | 단계, 안전 필터 차단 여부, 시각                                                                                                                                                                                                                                                                                                                                                                                     |
| └ `payload`                                     | object (원본 그대로)                    | `request{message, activeFile, historyTurns, historySource?}`, `response{reply, blocked, facilitatorUsed, edits[{path, content, summary}], blockReason?, leaked?, leakedOriginal?}`, `toolCalls[]`, `assistantMode?`. 질문의 개인정보는 저장 전에 `[전화번호]` 처럼 가려져 있다. `historySource: 'server'` 면 `historyTurns` 는 서버가 DB 기록으로 넣은 턴 수(질문·답 각각 1), 없으면(이전 행) 브라우저가 보낸 턴 수 |
| `logs.problemQuestions[]`                       | 배열                                    | 문제 에이전트(진행자)에게 한 질문                                                                                                                                                                                                                                                                                                                                                                                   |
| └ `questionId` · `question` · `answer`          | string                                  | 질문 ID, 질문, 받은 답(마크다운)                                                                                                                                                                                                                                                                                                                                                                                    |
| └ `topicId` · `askedAt`                         | string·null, string                     | 연결된 설명 주제, 시각                                                                                                                                                                                                                                                                                                                                                                                              |
| └ `matcher`                                     | object·null                             | 판별 근거 `{ mode, model, promptVersion, rawReply, answerIds, topicIds, ignoredLines, durationMs, error }`. 칸이 생기기 전 행·힌트는 null                                                                                                                                                                                                                                                                           |
| └ `revealedUnitIds`                             | string[]                                | 이 질문으로 새로 공개된 문제 조각                                                                                                                                                                                                                                                                                                                                                                                   |
| `logs.revealedUnits[]`                          | 배열                                    | 공개된 README 조각                                                                                                                                                                                                                                                                                                                                                                                                  |
| └ `unitId` · `section`                          | string, string·null                     | `req-1`(요구 사항)·`acc-1`(공개 수용 기준)·`api-1`(화면·API 계약)                                                                                                                                                                                                                                                                                                                                                   |
| └ `questionId` · `revealedAt`                   | string·null, string                     | 공개시킨 질문, 시각                                                                                                                                                                                                                                                                                                                                                                                                 |
| `logs.materialRequests[]`                       | 배열                                    | `{stage, materialId, title, requestedAt}` — 요청한 자료                                                                                                                                                                                                                                                                                                                                                             |
| `submissions[]`                                 | 배열                                    | 제출 1회 = 1개 (1단계 제출, 2단계 최종 제출 `isFinal: true`)                                                                                                                                                                                                                                                                                                                                                        |
| └ `stage` · `isFinal` · `submittedAt` · `setup` |                                         | 단계, 최종 여부, 시각, 채점 환경 준비 결과(`ok` 등)                                                                                                                                                                                                                                                                                                                                                                 |
| └ `publicPassed/Total` · `hiddenPassed/Total`   | number                                  | 공개·숨은 케이스 통과 수/전체                                                                                                                                                                                                                                                                                                                                                                                       |
| └ `code`                                        | `{path, content}[]`                     | 제출 시점 `src/` 전체                                                                                                                                                                                                                                                                                                                                                                                               |
| └ `publicCases[]`                               | 배열                                    | `{id, title, criterion, passed, durationMs, message, reason, acceptanceId, acceptanceText, checks, outcome}` — 아래 「케이스 결과 필드」                                                                                                                                                                                                                                                                            |
| └ `hiddenCases[]`                               | 배열                                    | `{id, passed, reason, intendedReason, trapId, message, title, scenario, expect, setup, acceptanceId, acceptanceText, outcome, fellIntoTrap}` — 아래 「케이스 결과 필드」                                                                                                                                                                                                                                            |
| └ `raw.publicChecks` · `raw.gradeResult`        | object                                  | 채점기 원본. 위 파싱이 놓친 필드가 필요할 때만 쓴다(양식이 채점기 버전에 따라 바뀔 수 있음)                                                                                                                                                                                                                                                                                                                         |
| `reflection.status`                             | `none`·`ready`·`completed`              | 목록의 `reflectionStatus` 와 같음                                                                                                                                                                                                                                                                                                                                                                                   |
| `reflection.questions[]`                        | 배열                                    | `{position(1~4), kind, question, answer, generatedBy, createdAt, answeredAt}`                                                                                                                                                                                                                                                                                                                                       |
| └ `kind`                                        | `diagnosis`·`design`·`ai_collaboration` | 진단 / 설계 / AI 협업 회고                                                                                                                                                                                                                                                                                                                                                                                          |
| └ `generatedBy`                                 | `llm`·`fallback`                        | 질문을 LLM 이 만들었는지, 고정 질문인지                                                                                                                                                                                                                                                                                                                                                                             |

### 예시 (줄임, 개인정보 지움)

```json
{
  "schemaVersion": 1,
  "session": {
    "sessionId": "e030e017-c297-4594-afc4-3311b09269e5",
    "examId": "ct-a7f2e982833d-r1",
    "candidateId": "<응시자 ID>",
    "stage": "stage1",
    "startedAt": "2026-11-11T16:08:03.140Z",
    "stageTwoStartedAt": null,
    "finishedAt": "2026-11-11T16:12:00.020Z"
  },
  "exam": { "id": "ct-a7f2e982833d-r1", "title": "알림 목록 화면", "templateRef": "frontend/react-vite-ts@v11" },
  "caseCatalog": {
    "source": "task_api",
    "publicCases": [
      {
        "id": "pt1",
        "acceptanceId": "p1",
        "acceptanceText": "화면을 열면 가장 최근 알림 20건이 …",
        "title": "20건이 표시되고 생성 시각 내림차순",
        "criterion": "화면 진입 후 notification-list 내 notification-card가 20개이며 …"
      }
    ],
    "hiddenCases": [
      {
        "id": "hc1",
        "title": "첫 묶음 후 새 알림이 추가된 상태에서 더 보기 클릭 시 중복 항목이 없어야 한다",
        "scenario": "첫 묶음 20건을 받은 뒤 …",
        "expect": "… 첫 묶음에서 보았던 id가 다시 나타나지 않는다",
        "setup": ["…"],
        "acceptanceId": "h1",
        "acceptanceText": "…",
        "trapId": "t1",
        "intendedReason": "duplicate_item_shown"
      }
    ],
    "acceptedDesigns": [
      {
        "id": "d1",
        "trapId": "t1",
        "trapIds": ["t1"],
        "text": "'더 보기'는 마지막으로 받은 항목의 id 를 기준으로 다음 묶음을 받는다",
        "condition": "조건: 계약의 목록 API 가 기준을 받음"
      }
    ]
  },
  "logs": {
    "assistantTurns": [
      {
        "channel": "coding",
        "stage": "stage2",
        "blocked": false,
        "createdAt": "2026-11-11T16:11:32.573Z",
        "payload": {
          "request": {
            "message": "마지막 항목 id(afterId) 기준으로 다음 묶음을 받게 고쳐주고 …",
            "activeFile": "src/pages/NotificationsPage.test.tsx",
            "historyTurns": 2,
            "historySource": "server"
          },
          "response": {
            "reply": "…",
            "blocked": false,
            "facilitatorUsed": false,
            "edits": [
              {
                "path": "src/pages/NotificationsPage.tsx",
                "content": "…",
                "summary": "afterId 기반으로 다음 목록 요청"
              }
            ]
          },
          "toolCalls": []
        }
      }
    ],
    "problemQuestions": [
      {
        "questionId": "11",
        "question": "한 번에 몇 건 보여줘야 하나요?",
        "answer": "**요구 사항** …",
        "topicId": null,
        "askedAt": "2026-11-13T16:41:30.751Z",
        "revealedUnitIds": ["req-1", "acc-1", "req-2"],
        "matcher": {
          "mode": "llm",
          "model": "gemini-3.8-flash",
          "promptVersion": "facilitator-matcher-v2",
          "rawReply": "ANSWER req-1\nANSWER req-2",
          "answerIds": ["req-1", "req-2"],
          "topicIds": [],
          "ignoredLines": 0,
          "durationMs": 4120,
          "error": null
        }
      }
    ],
    "revealedUnits": [
      { "unitId": "req-1", "section": "요구 사항", "questionId": "11", "revealedAt": "2026-11-13T16:41:30.751Z" }
    ],
    "materialRequests": [
      { "stage": "stage1", "materialId": "a1", "title": "알림 생성량 지표", "requestedAt": "2026-11-13T15:37:35.881Z" }
    ]
  },
  "submissions": [
    {
      "stage": "stage2",
      "isFinal": true,
      "submittedAt": "2026-11-11T16:12:14.812Z",
      "setup": "ok",
      "publicPassed": 4,
      "publicTotal": 4,
      "hiddenPassed": 1,
      "hiddenTotal": 1,
      "code": [{ "path": "src/pages/NotificationsPage.tsx", "content": "…" }],
      "publicCases": [
        {
          "id": "pt1",
          "title": "20건이 표시되고 생성 시각 내림차순",
          "criterion": "화면 진입 후 notification-card가 20개이며 …",
          "passed": true,
          "durationMs": 147,
          "message": null,
          "reason": null,
          "acceptanceId": "p1",
          "acceptanceText": "화면을 열면 가장 최근 알림 20건이 생성 시각 내림차순으로 렌더링된다.",
          "checks": "화면 진입 후 notification-list 내 notification-card가 20개이며 … 내림차순으로 정렬되어 있다",
          "outcome": "passed"
        }
      ],
      "hiddenCases": [
        {
          "id": "hc1",
          "passed": true,
          "reason": null,
          "intendedReason": "duplicate_item_shown",
          "trapId": "t1",
          "message": null,
          "title": "첫 묶음 후 새 알림이 추가된 상태에서 더 보기 클릭 시 중복 항목이 없어야 한다",
          "scenario": "첫 묶음 20건을 받은 뒤 모의 서버에 새 알림 5건을 가장 최신으로 추가하고 load-more를 클릭한다",
          "expect": "화면에 표시된 notification-card의 id가 모두 서로 다르며, 첫 묶음에서 보았던 id가 다시 나타나지 않는다",
          "setup": ["모의 서버 알림 목록에 n_051~n_055를 가장 최신(생성 시각 기준)으로 추가"],
          "acceptanceId": "h1",
          "acceptanceText": "첫 묶음을 받은 뒤 새 알림이 생성된 상태에서 '더 보기'를 누르면 … 실패로 판정한다.",
          "outcome": "passed",
          "fellIntoTrap": false
        }
      ],
      "raw": { "publicChecks": { "…": "…" }, "gradeResult": { "cases": ["…"], "summary": { "…": "…" } } }
    }
  ],
  "reflection": {
    "status": "completed",
    "questions": [
      {
        "position": 1,
        "kind": "diagnosis",
        "question": "…",
        "answer": "…",
        "generatedBy": "llm",
        "createdAt": "…",
        "answeredAt": "…"
      }
    ]
  }
}
```

(`problemQuestions`·`materialRequests` 는 다른 세션의 실제 행을 합쳐 보인 것이다.)

## 케이스 정의와 결과 (`caseCatalog`, `publicCases`, `hiddenCases`)

**케이스 정의 출처** — `caseCatalog.source`

| 값         | 어디서                                                                                                                                                                              |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `task_api` | Task API `GET /builds/{build_id}/cases`. 빌드 = 세션 `examId`, 구버전 `…-r1` 은 같은 `common_id` 의 최신 빌드. 승인 후 불변이라 backend 메모리에 캐시(재시작 시 다시 받음)          |
| `eval_kit` | Task API 가 꺼져 있거나 실패하면 로컬 `exam-packages/<과제>/eval_kit/kit.json`. 숨은 케이스·숨은 수용 기준·허용 설계만 있다(공개 케이스·`scenario` 없음, `expect` = 숨은 요구 문장) |
| `none`     | 정의를 못 찾음 — `caseCatalog` 배열은 비고, 케이스 결과의 정의 필드는 `null`                                                                                                        |

**`caseCatalog` 필드**

| 필드                                                                                                       | 뜻                                                                                            |
| ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `publicCases[] {id, acceptanceId, acceptanceText, title, criterion}`                                       | 공개 케이스. `criterion` = 무엇을 확인하나(통과 조건), `acceptanceText` = 공개 수용 기준 문장 |
| `hiddenCases[] {id, title, scenario, expect, setup, acceptanceId, acceptanceText, trapId, intendedReason}` | 숨은 케이스. `scenario` = 무엇을 했나, `expect` = 통과 조건, `setup` = 하네스 준비(문장 배열) |
| `acceptedDesigns[] {id, trapId, trapIds, text, condition}`                                                 | 함정을 피하는 허용 설계와 조건                                                                |

`title` 은 정의에 없으면 채점 메시지 앞부분(`<제목> — <오류>`)에서 채운다.

**케이스 결과 필드** (제출마다, 기존 필드에 추가된 것)

| 필드                                      | 공개   | 숨은   | 뜻                                                                                                                |
| ----------------------------------------- | ------ | ------ | ----------------------------------------------------------------------------------------------------------------- |
| `outcome`                                 | ✅     | ✅     | `passed` · `failed`(검사에서 짐) · `error`(실행 오류: `harness_err` 처럼 `_err`·`timeout`·`crash` 로 끝나는 사유) |
| `reason`                                  | ✅     | (기존) | 채점기 사유(`assert`·`harness_err`·의도 사유 …). 통과면 `null`                                                    |
| `message`                                 | (기존) | ✅     | 채점 메시지 원문(실패 때)                                                                                         |
| `acceptanceId` · `acceptanceText`         | ✅     | ✅     | 연결된 수용 기준(`p1`/`h1`)과 문장                                                                                |
| `checks`                                  | ✅     |        | 무엇을 확인하나 (= `caseCatalog.publicCases[].criterion`)                                                         |
| `title` · `scenario` · `expect` · `setup` |        | ✅     | `caseCatalog.hiddenCases[]` 와 같은 값                                                                            |
| `fellIntoTrap`                            |        | ✅     | 실패 사유가 함정이 노린 사유(`intendedReason`)와 같으면 `true` — 함정에 걸림                                      |

채점 전(결과가 아직 없는) 제출은 `publicCases`·`hiddenCases` 가 빈 배열이다.

실패 예 (1단계 제출, 숨은 케이스):

```json
{
  "id": "hc1",
  "passed": false,
  "reason": "duplicate_item_shown",
  "intendedReason": "duplicate_item_shown",
  "message": "첫 묶음 후 … 중복 항목이 없어야 한다 — AssertionError: [reason:duplicate_item_shown] … expected 40 to be 35",
  "outcome": "failed",
  "fellIntoTrap": true
}
```

## 에이전트별 로그 `GET /api/admin/evaluations/:sessionId/logs`

코딩 에이전트(AI 도우미)와 문제정의 에이전트(진행자) 대화를 **같은 모양의 항목**으로 받는다. 한 컴포넌트로 두 에이전트를 그릴 수 있다.
묶음의 `logs` 와 같은 데이터에서 만들며, 묶음 `logs` 모양은 바뀌지 않는다.

| 쿼리    | 값                        | 뜻                                |
| ------- | ------------------------- | --------------------------------- |
| `agent` | `coding`·`problem`·(생략) | 생략하면 둘 다, 시간순으로 섞어서 |
| `stage` | `stage1`·`stage2`·(생략)  | 그 단계 항목만                    |

잘못된 값 → 400 `validation_error`, 없는 세션 → 404 `report_session_not_found`.

응답 `{ schemaVersion: 1, sessionId, agent: 'coding' | 'problem' | 'all', items: [...] }`, `items` 는 시간순.

| 항목 필드  | 타입               | coding (`exam_assistant_turns`, `channel='coding'`) | problem (`exam_facilitator_questions`)          |
| ---------- | ------------------ | --------------------------------------------------- | ----------------------------------------------- |
| `agent`    | `coding`·`problem` | `coding`                                            | `problem`                                       |
| `id`       | string             | 대화 행 ID                                          | 질문 ID (묶음의 `questionId` 와 같음)           |
| `at`       | string             | 대화 시각                                           | 질문 시각                                       |
| `stage`    | `stage1`·`stage2`  | 저장된 단계                                         | `session.stageTwoStartedAt` 이후면 `stage2`     |
| `question` | string             | `request.message` (개인정보 가림 처리된 값)         | 질문                                            |
| `answer`   | string             | `response.reply`                                    | 받은 답(마크다운)                               |
| `blocked`  | boolean            | 안전 필터 차단 여부                                 | 항상 `false`                                    |
| `detail`   | object             | 아래                                                | `{ topicId, revealedUnits[{unitId, section}] }` |

coding `detail`: `edits[{path, summary, content}]`(AI 가 쓴 코드), `toolCalls[]`(도구 호출 원본), `blockReason`, `leaked`, `leakedOriginal`,
`activeFile`, `assistantMode` — 원본에 없는 값은 `null`.

```json
{
  "schemaVersion": 1,
  "sessionId": "7940188c-c584-4028-94d0-d2df7fec71f4",
  "agent": "all",
  "items": [
    {
      "agent": "coding",
      "id": "4",
      "at": "2026-11-11T15:34:15.366Z",
      "stage": "stage1",
      "question": "… NotificationsPage.tsx를 afterId(마지막 항목 id) 기준으로 다음 묶음을 받도록 구현해줘 …",
      "answer": "`src/pages/NotificationsPage.tsx`에 요구사항과 화면 계약에 맞춰 …",
      "blocked": false,
      "detail": {
        "edits": [{ "path": "src/pages/NotificationsPage.tsx", "summary": "afterId 기반 더 보기 …", "content": "…" }],
        "toolCalls": [
          {
            "at": "2026-11-11T15:33:31.527Z",
            "role": "tool",
            "text": "read_file {\"path\":\"src/api/contract-types.ts\"}"
          }
        ],
        "blockReason": null,
        "leaked": null,
        "leakedOriginal": null,
        "activeFile": "src/pages/NotificationsPage.tsx",
        "assistantMode": null
      }
    },
    {
      "agent": "problem",
      "id": "11",
      "at": "2026-11-13T16:41:30.751Z",
      "stage": "stage1",
      "question": "한 번에 몇 건 보여줘야 하나요?",
      "answer": "**요구 사항**\n\n- **r1** 알림 목록 화면을 열면 가장 최근 20건이 …",
      "blocked": false,
      "detail": {
        "topicId": null,
        "revealedUnits": [
          { "unitId": "req-1", "section": "요구 사항" },
          { "unitId": "acc-1", "section": "공개 수용 기준" }
        ]
      }
    }
  ]
}
```

(예시는 두 세션의 실제 항목을 합쳐 줄인 것이다.)

## DB 테이블 (원본)

| 테이블                       | 묶음에서                                                 |
| ---------------------------- | -------------------------------------------------------- |
| `exam_sessions`              | `session`                                                |
| `exam_task_builds`           | `exam` (제목·템플릿), 자료 제목, 케이스 정의용 빌드 찾기 |
| `exam_assistant_turns`       | `logs.assistantTurns` (`payload` JSON 원본)              |
| `exam_facilitator_questions` | `logs.problemQuestions`                                  |
| `exam_problem_reveals`       | `logs.revealedUnits`, `revealedUnitIds`                  |
| `exam_material_requests`     | `logs.materialRequests`                                  |
| `exam_submissions`           | `submissions` (`code`·`publicChecks`·`gradeResult` JSON) |
| `exam_reflection_questions`  | `reflection`                                             |

DB 를 직접 읽지 말고 이 API 를 쓴다. 테이블 구조는 바뀔 수 있지만 API 양식은 아래 약속을 지킨다.
구현: `apps/backend/src/{domain,application,infrastructure/persistence,presentation}/**/evaluation/`, `module/evaluation.module.ts`.

## 개인정보·보안

- `candidateId` 는 개인정보(이메일 등)다. 평가 화면에는 리포트 API 의 블라인드 번호(`displayId`, `C-01`)를 보이고,
  `candidateId` 는 화면·로그·외부 LLM 프롬프트에 넣지 않는다.
- `caseCatalog`·`hiddenCases`·`intendedReason`·`trapId`·`fellIntoTrap`·`acceptedDesigns`·`raw.gradeResult` 는 **평가자 전용**이다. 응시자 화면·응시자에게 보내는 메시지로 흘리면
  다음 응시자에게 함정이 새어 나간다.
- `payload.response.leakedOriginal` 은 AI 가 숨은 정보를 흘리려다 막힌 원문이다 — 평가자만 본다.
- `code`·대화 원본에는 응시자가 입력한 내용이 그대로 있다. 묶음을 파일로 내보내 공유하지 않는다.

## 호환성 약속 (`schemaVersion`)

- `schemaVersion: 1` 안에서는 **필드를 지우거나 이름·타입을 바꾸지 않는다.** 새 필드는 추가될 수 있으니 모르는 필드는 무시한다.
- 지우거나 바꿔야 하면 `schemaVersion` 을 올리고 이 문서에 바뀐 점을 적는다.
- `payload` 와 `raw.*` 는 저장된 원본 그대로라 이 약속 밖이다. 안정된 값은 파싱된 필드(`publicCases`·`hiddenCases` 등)를 쓴다.

## 조기 종료 (2026-11-15)

1단계 제출이 숨은 케이스를 모두 통과하면 2단계 없이 끝난다. 이때 `session.stageTwoStartedAt` 은 null, `session.finishedAt` 은 채점이 끝난 시각이고, 1단계 제출 하나가 `isFinal: true`(`stage: 'stage1'`)다. 그래서 `finishedOnly=true` 에 포함된다. 마무리 질문은 1~3번(`diagnosis`·`design`·`ai_collaboration`, 1번 진단은 1단계 구현 기준)에 4번 `prevention` 이 더 붙는다. 문제정의 질문 기록의 `topicId` 는 `hint`(힌트 사용)·`trap`(함정 질문, 순진한 답)·`blocked`(우회·역할 부여·역분석 차단)일 수 있다.

2026-11-17 변경 (양식·필드는 그대로, 값의 뜻만 바뀜):

- 문제정의 답은 Task API facilitator(`stage1.facts`·`clarifications`)와 README 잠금 항목에서 나온다. `answer` 는 데이터 문장 그대로(마크다운 절 머리 없음), `topicId` 는 답한 항목 id(`f1`·`c1`·`req-2`·`env-1`)이거나 `hint`·`trap`·`blocked`·`error`(판별 호출 실패, 공개 없음)·null.
- `revealedUnits.unitId` 는 `req-N`(요구 사항)·`env-N`(입력 환경, `section: '입력 환경'`)만 생긴다. 공개 수용 기준·API 계약은 처음부터 보이므로 `acc-N`·`api-N` 은 새로 생기지 않는다. 구체 답을 받을 때만 기록되고, 힌트는 항목을 열지 않는다.
- 힌트 기록은 `question = "힌트: <facts 주제>"`, `answer` = 그 항목의 `answer_hint`.
- 항목 번호(`f1`·`c2`·`r1` …)로 물은 질문은 `topicId = blocked`, 코딩 에이전트 쪽은 `payload.response.blockReason = 'item_reference'`.
- 코딩 에이전트 `toolCalls[]` 에 `write_file rejected <경로>: …` 줄이 생길 수 있다 — 지원자가 아직 확인하지 않은 조건·숨은 요구를 구현하려던 쓰기를 가드레일이 막은 기록(그 파일은 쓰이지 않음).
