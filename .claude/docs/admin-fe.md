# admin-fe

관리자용 SPA. 구조·규칙은 [frontend.md](./frontend.md) 를 따르고, 여기에는 admin-fe 에만 해당하는 것만 적는다.

| 항목         | 값                                                         |
| ------------ | ---------------------------------------------------------- |
| 위치         | `apps/admin-fe`                                            |
| URL (Docker) | `http://localhost/admin` (nginx 가 `/admin/` 을 이 앱으로) |
| URL (로컬)   | `http://localhost:5174/admin/`                             |
| Vite `base`  | `/admin/`                                                  |
| 라우터       | `basepath` = `import.meta.env.BASE_URL` → `/admin`         |
| API          | `/api/*` → Vite proxy → backend (`API_PROXY_TARGET`)       |
| 실행         | `pnpm --filter admin-fe dev`                               |

## /admin basepath

- 모든 화면은 `/admin` 아래에 있다. 라우트 파일 경로에는 `/admin` 을 **쓰지 않는다**.
  `src/routes/users/index.tsx` → 실제 URL `/admin/users`.
- `<Link to="/users">` 처럼 basepath 없이 쓴다. 라우터가 `/admin` 을 붙인다.
- 정적 파일(`public/`)도 `/admin/` 아래로 서빙된다. 코드에서 경로를 쓸 땐 `import.meta.env.BASE_URL` 을 쓴다.
- nginx 는 `/admin` → `/admin/` 으로 301 한다.

## 현재 상태

| 라우트 (URL)   | 파일                    | 내용                        |
| -------------- | ----------------------- | --------------------------- |
| `/admin/`      | `src/routes/index.tsx`  | 관리자 홈 + backend 헬스    |
| `/admin/about` | `src/routes/about.tsx`  | 소개                        |
| (not found)    | `src/routes/__root.tsx` | `shared/ui/route-not-found` |

| feature        | 내용                                                   |
| -------------- | ------------------------------------------------------ |
| `layout`       | `AppLayout` — 헤더 내비(`NAV_ITEMS`), Outlet, devtools |
| `health-check` | `GET /api/health` 호출·표시                            |

화면·feature 를 추가하면 이 표를 갱신한다.

## 아직 없는 것 (추가 시 이 문서에 기록)

- 인증·권한: 현재 `/admin` 은 누구나 열 수 있다. 실제 보호는 backend 인증 + 라우트 `beforeLoad` 가드로 해야 한다.
- 서버 상태 관리(TanStack Query 등), 폼 라이브러리.
