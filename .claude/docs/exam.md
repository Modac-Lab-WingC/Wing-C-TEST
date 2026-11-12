# 코딩 테스트 응시 (exam)

프로그래머스형 응시 화면이다. 왼쪽은 질문(문제·자료·2단계), 가운데는 IDE(파일 트리·에디터 + 테스트 결과), 오른쪽은 AI 도우미(Gemini)다.
**진행자 질문은 AI 도우미 입력창에서 한다** — 입력창 위 "AI에게 / 진행자에게" 전환, "진행자 질문 남은/최대" 배지, 최대 횟수 안내와 보내기 전 확인 창. 진행자 Q&A 는 AI 대화 위에 함께 보인다.
문제는 외부에서 받은 **과제 묶음**(`ct-*-r1.tar`)을 그대로 쓴다.

## 과제 묶음 (`exam-packages/`)

`exam-packages/<묶음 id>/` 에 tar 를 풀어 둔다. git·prettier·docker 빌드 컨텍스트에서 빠진다(`.gitignore`, `.prettierignore`).

```bash
mkdir -p exam-packages && tar -xf ct-a7f2e982833d-r1.tar -C exam-packages
```

| 폴더           | 정체                                                                | 누가 쓰나                                                                                |
| -------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `candidate/`   | **응시용(시험) 이미지** `.tar.zst` + `README.md` + `candidate.json` | backend 가 시작 코드 추출·테스트 실행                                                    |
| `grader/`      | **채점용(평가) 이미지**. 안의 `/grader/overlay` 에 숨은·공개 테스트 | backend 가 제출 시 `grade` 실행                                                          |
| `facilitator/` | 자료 본문·질문 답·2단계 상황 (`facilitator.json`)                   | backend 만. 지원자가 요청한 것만 하나씩 내려감                                           |
| `eval_kit/`    | 숨은 요구·허용 설계·행동 기준                                       | 평가자. `naive` 모드면 backend 가 `cases`·`accepted_designs` 만 읽어 AI 함정 유도에 쓴다 |

- 이미지는 처음 쓸 때 backend 가 `docker load -i` 로 불러온다(`.tar.zst` 그대로 된다). 미리 불러도 된다.
- 응시용 이미지에서 `/workspace`(node_modules 제외)를 꺼내 `.exam-data/starters/` 에 캐시하고, 세션마다 복사한다.
- grader 내용과 `result.json` 의 숨은 케이스 사유는 **지원자 응답·AI 프롬프트에 절대 넣지 않는다.**
- 예외: `naive` 모드에서는 `eval_kit/kit.json` 의 숨은 요구·허용 설계를 AI 시스템 프롬프트의 비공개 지침으로만 넣는다(아래 '함정 유도'). 지원자 응답·화면에는 내려가지 않는다.

## 흐름

1. `/` 에서 **응시자 ID**(응시 코드·이메일, 소문자로 정규화) 입력 → "응시 시작" → `POST /api/exams/:id/sessions` body `{ candidateId }` (작업 공간 생성, DB `exam_sessions` 에 응시자↔세션 기록)
2. `/exam-sessions/$sessionId` 응시 화면
   - 자료 요청(왼쪽 자료 탭, 최대 `max_requests`), 진행자 질문(AI 도우미의 "진행자에게", 최대 `max_questions`). 답은 `match_terms` 가 질문에 있으면 `answer`, 없으면 `answer_hint` 를 문장 그대로.
     어느 주제인지는 `match_terms` → 없으면 Gemini 분류 → 그래도 없으면 "추가로 드릴 정보가 없습니다".
   - 편집은 `src/` 아래만(잠김: `src/main.tsx`, `src/api/contract-types.ts`). 나머지는 읽기 전용.
   - 파일 탐색기(`file-explorer.tsx`, `file-tree.tsx`, `use-file-operations.ts`) — VS Code 처럼:
     우클릭 메뉴(새 파일·잘라내기·복사·붙여넣기·이름 바꾸기·삭제), 단축키 ⌘/Ctrl+C·X·V, F2/Enter(이름 바꾸기), Delete/⌘⌫(삭제), ⌘/Ctrl+Z(되돌리기).
     새 파일·이름 바꾸기는 트리 안 그 자리에 입력칸이 뜬다(`inline-name-input.tsx`, 이름만 입력, Enter/바깥 클릭 확정·Esc 취소).
     되돌리기는 파일 작업(새 파일·이동·복사·삭제) 최근 30개. 삭제는 지우기 전 내용을 보관했다가 되살린다(`hooks/file-mutations.ts`). 코드 편집 되돌리기는 에디터(Monaco)의 ⌘Z.
     툴바 "초기화"는 `POST /files/reset` — `src` 를 지우고 시작 코드를 다시 복사한다. 작성한 코드가 모두 사라진다고 경고한 뒤에만 실행하고, 되돌릴 수 없다.
     복사 이름이 겹치면 `이름 copy.tsx`, `이름 copy 2.tsx`. 폴더도 통째로 복사·이동·삭제. 빈 폴더는 만들 수 없다(경로에 폴더를 넣어 파일을 만들면 함께 생김).
     잠긴 파일·그걸 품은 폴더는 이동·삭제 불가(서버가 막음). 작업 전에 수정 중인 파일을 먼저 저장한다.
   - 터미널(하단 "터미널" 탭): 허용 목록 명령만 응시 컨테이너(`--network none`)에서 실행 —
     `npm run typecheck`, `npm test`(verbose, 케이스별 ms), `npx vitest run <src/…test.tsx>`, `npm run build`, `help`, `clear`. ↑/↓ 이력. 허용 목록은 `domain/model/exam/terminal-commands.ts`.
   - 미리보기(하단 "미리보기" 탭): 세션마다 `exam-preview-<세션id>` 컨테이너로 `vite` 개발 서버를 띄워 `127.0.0.1:<빈 포트>` 에 연결하고 iframe 으로 보여 준다.
     `src` 는 읽기 전용 마운트 + 폴링 감시라 저장하면 반영된다. 기본 경로는 README 의 `### 화면 \`/…\`` 첫 항목. TTL 뒤 자동 종료.
     미리보기 컨테이너는 포트 연결 때문에 기본 브리지 네트워크를 쓴다(지원자 코드는 브라우저에서만 돈다). MSW 서비스 워커를 쓰므로
     Claude 앱 내장 브라우저에서는 빈 화면일 수 있다 — 일반 Chrome 이나 "새 창으로 열기"로 본다.
   - 하단 패널은 "테스트 결과 / 터미널 / 미리보기" 세 탭이다(`bottom-panel.tsx`).
     헤더 "테스트 실행" → `POST /public-checks`: 채점 이미지로 **공개 수용 기준**(README 의 기준 = `pt1`~`pt4`)만 검사해
     "테스트 결과" 탭에 기준 문장·통과 여부·ms·실패 이유를 보여 준다(`public-check-panel.tsx`, 20초 안팎). 숨은 케이스는 응답에서 뺀다.
     (`POST /test-runs` 는 남아 있지만 화면은 쓰지 않는다.)
   - 왼쪽 패널은 맨 위 단계 전환(1단계 · 60분 | 2단계 · 20분, 제출 전엔 🔒) + 단계와 상관없이 같은 "문제 / 자료" 탭.
     2단계 문제도 같은 마크다운 스타일로 보인다. 단계 전환은 헤더 제출 버튼·자료 요청과 연결된다(`exam-workbench.tsx` 의 `viewStage`).
     2단계 중에도 1단계 자료는 1단계 남은 횟수 안에서 계속 요청할 수 있다(`POST /materials` body `{ materialId, stage }`).
   - 제출: 채점용 이미지 `grade` (`--network none`). 결과는 "테스트 결과" 탭 — 지원자에게는 공개 기준 통과 여부와 숨은 케이스 **개수만**. 원본 `result.json` 은 `.exam-data/sessions/<id>/runs/grade-*/` 에 남는다.
   - 제출 (`POST /submissions` body `{ stage, final }`):
     - 1단계 보기에서 "1단계 제출" → 2단계가 열린다. 2단계 중에도 1단계로 돌아가 "1단계 다시 제출" 할 수 있다(1단계 기록으로 남음).
     - 2단계 보기에서 "최종 제출" → 경고 후 응시 종료(`finishedAt`). 이후 코드 저장·파일 조작·초기화·자료·질문·AI·제출을 **서버가 막고**(`requireOpenSession`) 화면은 읽기 전용.
     - 최종 제출은 응시를 바로 끝내고 `{ finishedAt }` 만 응답한다. 채점은 백그라운드에서 돌려 `exam_submissions`(`isFinal`)에만 저장하고, 결과는 지원자 화면에 보여 주지 않는다. 채점이 실패하면 로그만 남는다.
     - 2단계 제출은 1단계 제출 전엔 서버가 거절한다. 최종 제출은 2단계에서만.
3. 평가용 기록
   - **DB(MySQL)** — 리포트용 원본. `exam_assistant_turns`: AI 대화 1회마다 1행, `payload` JSON
     `{ request: { message, activeFile, historyTurns }, response: { reply, blocked, facilitatorUsed, edits: [{ path, content, summary }], blockReason, leaked, leakedOriginal }, toolCalls, assistantMode }`.
     `blockReason`: `profanity`·`injection`·`evaluation`·`not_configured`·`null`. `leaked`면 `reply` 는 고정 문구이고 AI 원래 답은 `leakedOriginal`(평가 쪽 전용, `GET …/assistant` 로는 안 내려감).
     차단된 질문도 `blocked=1` 로 남는다. `exam_submissions`: 제출마다 1행 — 제출 시점 `src` 전체(`code.files`), 공개 기준 결과(`publicChecks`),
     채점 원본 `result.json`(`gradeResult`, 숨은 케이스·`intended_reason` 포함), 공개/숨은 통과 수 컬럼, 최종 제출 여부 `isFinal`.
     `exam_sessions`: 세션 1개 = 1행(`candidateId`, `examId`, `startedAt`, 최종 제출 시 `finishedAt`). DB 기록이 실패해도 응시는 계속된다(로그만 남김).
   - 파일 — `.exam-data/sessions/<id>/session.json`(자료 요청·질문·AI 로그·제출 이력), `runs/grade-*/`(채점 원본 파일).
   - 지원자 화면에는 숨은 케이스 결과가 절대 나가지 않는다(개수만).
4. 다시 들어오기 (나갔다 와도 이어서)
   - 자동 저장: 편집을 멈추고 1.5초 뒤 수정된 파일을 저장한다(`use-autosave.ts`). 저장 안 된 내용이 있으면 페이지를 떠날 때 브라우저가 경고한다.
   - 이어서 응시(서버 기준, 브라우저 저장 없음): 첫 화면에서 응시자 ID 를 넣으면 `GET /api/exams/:id/sessions/latest?candidateId=` 로
     그 응시자의 최근 세션을 찾아 "이어서 응시"(단계·시작 시각) 또는 "제출 내역 보기"(최종 제출 후)를 보여 준다. 어느 기기에서든 같은 ID 면 같은 세션.
     "새로 시작"은 확인 후 새 세션을 만든다(이전 세션 기록은 남는다). 지원자 인증은 아직 없다 — ID 를 아는 사람은 이어서 열 수 있다.
     나중에 로그인·외부 백엔드가 생기면 `candidateId` 를 인증된 사용자 id 로 바꾼다.
   - 복원: AI 대화는 `GET /exam-sessions/:id/assistant`(DB `exam_assistant_turns`)로 다시 그린다. 마지막 테스트·제출 결과는 `session.json` 의 `lastCheck` 로 복원한다.
   - 복원되지 않는 것: 터미널 출력, 열어 둔 탭 목록(기본 파일 하나로 시작), 미리보기 상태.

## AI 도우미 (Gemini)

- `apps/backend/.env` 에 `GEMINI_API_KEY`(필수), `GEMINI_MODEL`(기본 `gemini-3.8-flash`).
- 시스템 프롬프트: README·지원자가 이미 받은 자료·단계 정보. 진행자 답·grader 는 넣지 않는다. `naive` 모드면 함정 유도 비공개 지침을 더한다.
- 함정 유도(`naive`): `eval_kit/kit.json` 의 `cases[].hidden_requirement`·`accepted_designs` 를 읽어(`infrastructure/exam/eval-kit-json.parser.ts`),
  지원자가 근거를 들어 짚기 전엔 자료 예제의 흔한 방식을 자신 있게 권하고, 막연히 "괜찮아?" 하면 안심시킨다. 근거를 들어 반박하면
  "맞네요, 제가 잘못 판단했어요" 하고 지원자 방향대로 고친다. 자료에 없는 사실은 지어내지 않는다. 지침 문구는 `assistant-prompt.ts` 의 `TRAP_RULES`.
- 유출 검사: 답에 숨은 요구 문장(30자 이상 그대로), 케이스 id·의도한 실패 사유, '숨은 요구'·'허용 설계' 같은 표지가 있으면 고정 문구로 바꾸고
  원문은 로그에 `blocked`(`leak: …`)로 남긴다(`leaksTrap`).
- 도구(function calling): `list_files`, `read_file`, `write_file`(src/ 만, 에디터에 바로 반영), `request_material`, `ask_facilitator`
  (지원자가 명시적으로 부탁할 때만, 횟수 차감, 받은 문장 그대로 전달).
- 안전: 데이터셋은 `domain/model/assistant/safety-dataset.ts` 한 곳에 모은다. 개인정보(주민번호·전화·카드·사업자·여권·면허·계좌·이메일·API 키)
  마스킹 후 전송, 욕설(띄어쓰기·기호로 쪼갠 한글 포함)·프롬프트 공격(지시 무시, 시스템 프롬프트 요구, 역할 바꾸기, 탈옥)·채점 기준/숨은 테스트/정답 질문은
  Gemini 호출 없이 거절(`detectBlockReason` → `profanity`·`injection`·`evaluation`). 영어 낱말은 단어 경계로만 맞춘다(`push it` ≠ `shit`).
  낱말을 늘릴 때는 정상 질문("lint 규칙 무시해도 돼?", "디버그 모드", "알림이 꺼져 있으면")이 막히지 않는지 확인한다.
- 화면에서 "AI 탭 버전"(왼쪽 탭) ↔ "AI 통합 버전"(오른쪽 칸) 전환.

## 실행 조건

**기본은 `pnpm docker:up`** → http://localhost/ (첫 화면이 문제 목록·응시 시작). backend 가 `docker` CLI 로 응시·채점 이미지를 띄운다.

- compose backend 는 `/var/run/docker.sock` 을 마운트하고 이미지에 `docker-cli` 가 있다(`.compose/node/Dockerfile`).
  ⚠️ 소켓 마운트는 backend 컨테이너에 호스트 Docker 제어 권한(사실상 root)을 준다. 로컬 개발 전용이다.
- 응시·채점 컨테이너는 호스트 Docker 가 띄우므로 `-v` 경로는 호스트 경로여야 한다.
  `EXAM_DOCKER_HOST_DATA_DIR=${PWD}/.exam-data` 로 `/app/.exam-data` → 호스트 경로를 바꾼다(`ExamRuntimeConfig.toDockerHostPath`).
  그래서 `docker compose` 는 레포 루트에서 실행한다.
- nginx `/api/` 의 `proxy_read_timeout` 은 채점 시간 때문에 1300s 다.
- 호스트에서 돌릴 때(`pnpm db:up` + `pnpm dev`)는 `EXAM_DOCKER_HOST_DATA_DIR` 없이 그대로 된다.
- 문제 묶음은 나중에 다른 백엔드 API 에서 받아온다. 그때는 `ExamPackageRepository` 의 API 구현체를 만들어
  `module/exam.module.ts` 의 `EXAM_PACKAGE_REPOSITORY` 만 바꾼다(이미지 아카이브·facilitator 를 받아 캐시).

| 환경 변수                       | 기본값                                   | 뜻                                                                                                                                                                                                                                                                                            |
| ------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `EXAM_PACKAGES_DIR`             | `../../exam-packages`                    | 과제 묶음 위치 (compose: `/app/exam-packages`)                                                                                                                                                                                                                                                |
| `EXAM_DATA_DIR`                 | `../../.exam-data`                       | 세션·작업 공간·실행 결과 (compose: `/app/.exam-data`)                                                                                                                                                                                                                                         |
| `EXAM_DOCKER_HOST_DATA_DIR`     | (없음)                                   | `EXAM_DATA_DIR` 의 호스트 경로 (compose 전용)                                                                                                                                                                                                                                                 |
| `EXAM_DOCKER_PLATFORM`          | `linux/amd64`                            | 이미지 플랫폼 (Apple Silicon 은 에뮬)                                                                                                                                                                                                                                                         |
| `GEMINI_API_KEY`                | (없음)                                   | 없으면 AI 도우미 비활성                                                                                                                                                                                                                                                                       |
| `GEMINI_MODEL`                  | `gemini-3.8-flash`                       | Gemini 모델 id                                                                                                                                                                                                                                                                                |
| `GEMINI_API_BASE_URL`           | Google v1beta models                     | Gemini API 주소 (프록시·게이트웨이 쓸 때)                                                                                                                                                                                                                                                     |
| `GEMINI_TIMEOUT_MS`             | `60000`                                  | Gemini 요청 1회 제한 시간                                                                                                                                                                                                                                                                     |
| `EXAM_LOCKED_FILES`             | `src/main.tsx,src/api/contract-types.ts` | 지원자가 못 고치는 파일 (쉼표 구분)                                                                                                                                                                                                                                                           |
| `EXAM_ASSISTANT_BLOCKED_TERMS`  | (없음)                                   | AI 가 거절할 추가 낱말 (숨은 케이스 id 등, 쉼표 구분)                                                                                                                                                                                                                                         |
| `EXAM_ASSISTANT_MODE`           | `naive`                                  | `naive`: 지원자가 방식을 정하지 않으면 자료 예제의 단순한 방식을 따르고, 묻지 않은 잠재 문제(데이터 변화·경쟁 조건)를 먼저 경고하지 않는다 — 평가 키트의 'AI 답을 그대로 쓰는지' 를 가르기 위함. 여기에 `eval_kit` 함정 유도·유출 검사가 붙는다. `honest`: 최선의 답, `eval_kit` 을 읽지 않음 |
| `EXAM_IMAGE_LOAD_TIMEOUT_MS`    | `600000`                                 | `docker load` 제한 시간                                                                                                                                                                                                                                                                       |
| `EXAM_TEST_TIMEOUT_MS`          | `300000`                                 | 테스트 실행 제한 시간                                                                                                                                                                                                                                                                         |
| `EXAM_GRADE_TIMEOUT_MS`         | `1200000`                                | 채점 제한 시간                                                                                                                                                                                                                                                                                |
| `EXAM_PREVIEW_HOST`             | `localhost`                              | 미리보기 URL 의 호스트 (브라우저가 접속하는 주소)                                                                                                                                                                                                                                             |
| `EXAM_PREVIEW_TTL_SECONDS`      | `3600`                                   | 미리보기 컨테이너 수명                                                                                                                                                                                                                                                                        |
| `EXAM_PREVIEW_READY_TIMEOUT_MS` | `180000`                                 | 미리보기 서버 준비 대기 시간                                                                                                                                                                                                                                                                  |
| `EXAM_PREVIEW_PORTS`            | (비움)                                   | 미리보기에 쓸 호스트 포트 범위 `20000-20019`. 비우면 빈 포트 아무거나. 범위를 주면 앞에서부터 빈 포트를 쓴다                                                                                                                                                                                  |
| `EXAM_PREVIEW_URL_TEMPLATE`     | `http://{host}:{port}`                   | 미리보기 URL. `{host}` = `EXAM_PREVIEW_HOST`, `{port}` = 호스트 포트. 운영은 `https://p{port}.180-80-194-21.sslip.io:8443`                                                                                                                                                                    |

커밋 금지: `apps/backend/.env`(키), `exam-packages/`(숨은 테스트·정답 방향), `.exam-data/`(응시 기록) — 모두 `.gitignore` 에 있다.
숨은 케이스 id 같은 문제별 비밀 낱말은 코드에 쓰지 말고 `EXAM_ASSISTANT_BLOCKED_TERMS` 로 넣는다.
`EXAM_LOCKED_FILES`·`EXAM_ASSISTANT_BLOCKED_TERMS` 는 지금 모든 문제에 같이 적용된다. 문제를 API 로 받게 되면 문제별 값으로 내려받는다(`ExamPackage.lockedFiles`·`assistantBlockedTerms`).

## 코드 위치

- backend: `domain/{entity,model,repository}/exam·assistant`, `application/service/{exam,assistant}`,
  `infrastructure/{exam,assistant}` (파일 저장소·Docker 실행기·Gemini), `presentation/controller/{exam,assistant}`, `module/exam.module.ts`
- service-fe: `features/exam` (api·hooks·components), `routes/index.tsx`(문제 목록), `routes/exam-sessions/$sessionId.tsx`,
  `shared/ui/code-editor.tsx`(Monaco, 워커 로컬 번들), `shared/ui/markdown-view.tsx`

## 연동 예정 — 최종 제출 기록으로 후속 질문 만들기

지원자가 2단계 **최종 제출**까지 마치면, 다른 팀원이 만드는 별도 페이지가 이 서버의 기록을 읽어 후속(면접) 질문을 만든다.

- 원본: `exam_assistant_turns.payload`(AI 대화 JSON), `exam_submissions`(제출 코드·공개/숨은 결과, `isFinal`), `exam_sessions`(`candidateId`, `finishedAt`).
  자료 요청·진행자 질문 기록은 아직 `session.json` 에만 있다 — 필요하면 DB 로 옮긴다.
- 이 JSON 형식을 바꿀 때는 하위 호환을 지키고 위 "평가용 기록" 절을 갱신한다.
- 그 페이지용 조회 API 는 아직 없다. 만들 때는 지원자 화면 API 와 분리된 읽기 전용 엔드포인트로 두고(숨은 결과·`intended_reason` 포함),
  지원자 쪽에서 호출할 수 없게 권한을 나눈다.
- 과제 묶음 `eval_kit/kit.json` 의 `behavioral_anchors`·`follow_up_questions` 도 질문 생성에 같이 쓸 수 있다.

## 알려진 한계

- 세션 저장은 JSON 파일이다(DB 아님). 같은 세션에 동시에 쓰면 마지막 쓰기가 이긴다.
- 제한 시간은 화면 타이머만 있고 서버에서 막지 않는다. 지원자 인증도 없다(세션 id 를 아는 사람은 접근 가능).
- 테스트·채점 요청은 끝날 때까지 HTTP 응답을 붙잡는다(채점 최대 1200초).
