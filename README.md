# ZOZO Boardgame Library · 보드게임 책가도

**Codyssey Mission 1-2 | React SPA | 최종 제출판 (2026-12-29)**

조선 민화 책가도와 개인 소장 보드게임 관리 기능을 결합한 React 웹서비스입니다. 책가도 속 게임 상자를 선택하면 실제 소장 정보와 사진, 기본 규칙을 확인하고 등록·수정·삭제할 수 있습니다. **사용자 이벤트 → 상태 변경 → 비동기 요청 → 렌더링**을 하나의 서비스에서 구현했습니다.

[서비스 시연](https://zozo2026co.github.io/zozo-boardgame-library/) · [GitHub 소스](https://github.com/zozo2026co/zozo-boardgame-library) · [최종 앱 테스트·배포 성공](https://github.com/zozo2026co/zozo-boardgame-library/actions/runs/52474257856) · [상태 처리 오류 모의시험](https://github.com/zozo2026co/zozo-boardgame-library/actions/runs/52476090749)

## 1. 최종 결과 및 주요 기능

| 구분 | 최종 구현 |
|---|---|
| 책가도 | 1~10폭의 전통 민화 진열장, 비대칭 칸막이·색상·상자 크기·장식품 유지. 추가 게임이 생기면 11폭부터 자동 확장 |
| 소장 목록 | 기준 카탈로그 228종. 제1~6폭 각 22종, 제7~10폭 29·29·28·10종. 개인별 등록·삭제에 따라 달라짐 |
| 상세 정보 | 실물·참고 사진, 한글·원어명, 기본 정보, 간단한 룰, 참고 출처, 본판·확장판 관계 |
| 관리 | Supabase 원격 CRUD, 한글·영문 검색, 분류·난이도 필터, JSON 백업·복원 |
| 입력 경험 | 상자 모양·크기·색상 선택 및 실시간 미리보기, 사진 업로드, 입력 검증, 제출·실패 안내 |
| 화면 | PC·모바일, 폭 전환·스와이프·확대, 라이트/다크 모드 및 새로고침 후 유지 |

최종 기준 목록에 렉시오 클래식, 티켓 투 라이드 10주년 등 확인된 소장판을 반영했습니다. 코요테·펭귄은 요청에 따라 제외했으며, 푸에르토리코 등 사용자가 제공한 정면 사진으로 교체했습니다. 진열 그림은 실물 상자의 정확한 복제가 아닌 전시용 민화 디자인입니다.

## 2. 필수 평가 항목 자체 점검 (16개)

아래 16개 항목의 구현 근거와 검증 결과를 자체 점검했습니다. 공식 채점 결과는 아니며 학습 개념 설명 항목은 평가자가 별도로 확인할 수 있습니다.

| 번호 | 평가 항목 | 구현 근거 |
|---:|---|---|
| 1 | 5개 이상 라우트 / Not Found | 7개 기능 라우트 + `*` 경로 — [App.jsx](src/App.jsx) |
| 2 | Supabase 원격 CRUD | 조회·등록·수정·삭제 — [supabaseGames.js](src/lib/supabaseGames.js), [useRemoteGames.js](src/hooks/useRemoteGames.js) |
| 3 | 로딩·오류·빈 상태 | Loading / Error / Empty — [States.jsx](src/components/States.jsx), 공개 화면·모의 오류 검증 통과 |
| 4 | 폼 검증·에러·제출 중 상태 | controlled input, 필수값·중복 검증, saving, 실패 안내 — [GameForm.jsx](src/pages/GameForm.jsx), [games.js](src/lib/games.js) |
| 5 | 외부 배포 및 실행 방법 | GitHub Pages, Actions 자동 검사·빌드·배포, 공개 URL에서 CRUD 실측 |
| 6 | 커스텀 훅 | 원격 데이터 `useRemoteGames`, 검색 `useFilters` |
| 7 | 폴더·공통 레이아웃 분리 | `pages/`, `components/`, `hooks/`, `lib/`, `data/`, `context/` — [Layout](src/components/Layout.jsx) |
| 8 | props 기반 재사용 컴포넌트 8개 이상 | 아래 컴포넌트 표 (11개) |
| 9 | 공통 상태 UI 재사용 | StatePanel은 데이터 라우트, Empty는 검색·상세·404에 사용 |
| 10 | 훅 설계 이유 | 데이터 요청과 화면 표시를 분리하고 여러 페이지에서 동일한 관리·검색 로직 재사용 |
| 11 | props / state와 상태 위치 | App의 공유 games·save·remove는 props, 폼·필터·폭·확대는 각 컴포넌트 state |
| 12 | useEffect와 의존성 | `[load]`: 초기 원격 조회, `[dark]`: 테마 동기화, `[previous,next]`: 인접 작품 요청 |
| 13 | 비동기 처리 이해 | 요청 전 loading/saving, 성공 후 setGames, 실패 시 catch와 오류 표시 |
| 14 | 이벤트 → 리렌더링 3개 이상 | 검색·폼 미리보기·CRUD·폭 전환·테마 변경 |
| 15 | 전체 기능 연결 | 라우트 → 폼 → 이벤트 → 검증 → DB → 공유 state → 목록·책가도 갱신 |
| 16 | DB 선택 및 연동 문제 해결 | Supabase 익명 인증·RLS, 중복 초기화 방지, 환경변수 및 백업 관리 |

### 라우팅 (React Router / HashRouter)

| URL | 기능 |
|---|---|
| `#/` | 책가도 |
| `#/games` | 소장 목록·검색·필터 |
| `#/games/new` | 게임 등록 |
| `#/games/:id` | 상세 조회 (useParams로 ID 선택) |
| `#/games/:id/edit` | 정보 수정 |
| `#/backup` | JSON 백업·복원 |
| `#/about` | 서비스 소개 |
| 기타 경로 | Not Found |

GitHub Pages의 정적 호스팅에서도 해시 기반 주소로 이동·새로고침할 수 있습니다. 모든 기능 페이지에 공통 헤더·네비게이션·푸터를 적용했습니다.

### props를 받는 재사용 컴포넌트 (11개)

| 컴포넌트 | 대표 props / 역할 |
|---|---|
| [Filters](src/components/Filters.jsx) | filters, onChange · 책가도·목록 검색 |
| [FormField](src/components/FormField.jsx) | name, label, error, children · 공통 입력 필드 |
| [GameSpine](src/components/GameSpine.jsx) | game, orientation · 검색·확장 진열 |
| [PaintedCabinet](src/components/PaintedCabinet.jsx) | games · 작품 진열 및 전환 |
| [Painting](src/components/PaintedCabinet.jsx) | panel, zoom, onNavigate · 작품별 그림·상자·확대 |
| [ApprovedPainting](src/components/ApprovedPainting.jsx) | panel · 승인된 민화 배치 |
| [BoxFace](src/components/BoxArtwork.jsx) | game · 상자 그림 및 제목 |
| [BoxPhoto](src/components/BoxPhoto.jsx) | game · 실물·참고 사진과 미등록 안내 |
| [RuleSummary](src/components/RuleSummary.jsx) | id, game · 기본 정보와 규칙 |
| [StatePanel](src/components/States.jsx) | status, error, retry, children · 공통 요청 상태 |
| [Empty](src/components/States.jsx) | title, children · 공통 빈 상태 |

## 3. React 핵심 학습과 데이터 흐름

```mermaid
flowchart LR
 A["라우트 /games/new"] --> B["GameForm · form state"]
 B --> C["onSubmit · validateGame"]
 C -->|실패| D["입력 오류"]
 C -->|성공| E["saving · useRemoteGames"]
 E --> F["Supabase create/update"]
 F -->|성공| G["setGames · 새 props"]
 G --> H["목록·상세·책가도 갱신"]
 F -->|실패| I["오류 표시 · 이전 데이터 유지"]
```

- **단방향 데이터 흐름:** App에서 원격 목록을 관리하고 페이지에 props로 전달합니다. 상세 화면은 `useParams`로 목록에서 소장품을 찾으므로 중복 상세 요청이 필요 없습니다.
- **useEffect:** 렌더링 후 외부 시스템과 동기화합니다. `useRemoteGames`의 `[load]`는 초기 조회와 의존성 변경 시 동작하며 정리 함수로 이전 효과의 응답 반영을 막습니다.
- **리렌더링 사례:** 필터 변경 → 검색 결과, 입력·색상 변경 → 미리보기, DB 저장 성공 → 목록·책가도, 폭 선택 → 작품, Context 테마 변경 → 전체 화면.
- **DB 선택 이유:** 자체 서버 개발보다 React 학습에 집중하기 위해 Supabase를 사용했습니다. 익명 Auth로 각 게스트의 컬렉션을 분리하고 RLS로 접근을 제한합니다. 최초 한 번만 기준 목록을 초기화하고 기존 개인 기록을 보호하도록 정리·병합을 설계했습니다.

## 4. 보너스 과제

| 평가 항목 | 완료 여부 | 근거 |
|---|---|---|
| 전역 상태 | 완료 | [ThemeContext](src/context/ThemeContext.jsx) — Context API, 테마 상태 공유·저장 |
| 성능 최적화 | 완료 | [useFilters](src/hooks/useFilters.js)의 useMemo, PaintedCabinet 배치 useMemo, useRemoteGames의 useCallback |
| Auth 로그인 및 보호 라우트 | 부분 구현 | Supabase 익명 인증·RLS 적용. 일반 로그인 화면 및 React Protected Route는 미구현 |

**보너스 3개 전체 완료 조건은 충족하지 않습니다.** 메모이제이션 적용은 확인했으며 렌더링 성능 수치는 별도 측정하지 않았습니다.

## 5. 기술 스택 및 로컬 실행

React 19 · React Router 7 · JavaScript · Vite 7 · Supabase JS 2/PostgreSQL · CSS · GitHub Actions/Pages · Node Test Runner/Playwright

Node.js 22.12 이상 또는 24 LTS를 권장합니다.

```bash
git clone https://github.com/zozo2026co/zozo-boardgame-library.git
cd zozo-boardgame-library
npm ci
```

[Supabase 설정 안내](SUPABASE-설정.md)에 따라 새 프로젝트에 스키마와 익명 인증을 설정하고 `.env.example`을 `.env`로 복사한 뒤 자신의 값을 입력합니다.

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

```bash
npm run dev
npm test
npm run build
npm run preview
```

`.gitignore`에서 `.env`를 제외하며, 공개용 publishable key만 사용합니다. 서비스 역할용 비밀 키는 GitHub 또는 프런트엔드에 포함하지 않습니다. 배포에는 GitHub Actions Secrets를 사용합니다. 로컬 시험 모드만 `VITE_DATA_MODE=local`로 설정하며 제출판은 원격 모드입니다.

## 6. 평가자 시연 및 검증 결과

1. [공개 사이트](https://zozo2026co.github.io/zozo-boardgame-library/)에서 책가도 1~10폭 전환·확대·상세 링크를 확인합니다.
2. 소장 목록에서 검색·복합 필터·일치하지 않는 검색어의 빈 상태를 확인합니다.
3. 게임 등록에서 제목 없이 저장해 입력 오류를 확인한 뒤, 평가용 게임을 등록합니다. 목록 및 책가도 새 상자 표시를 확인합니다.
4. 본인이 등록한 게임만 수정하고 새로고침해 저장을 확인한 뒤, 두 단계 확인으로 삭제합니다.
5. 테마 전환·백업 화면·잘못된 주소(`#/not-found-test`)를 확인합니다.

### 최종 검증 결과 (2026-12-29)

| 검증 항목 | 결과 |
|---|---|
| 단위 테스트 / 빌드 | **71/71 통과**, Vite 빌드 및 [GitHub Pages 배포 성공](https://github.com/zozo2026co/zozo-boardgame-library/actions/runs/52474257856) |
| 실제 공개 URL CRUD | **4/4 통과**. 독립 게스트에서 임시 등록 → 상세 조회 → 제목·소개·난이도 수정 → 새로고침 유지 → 두 단계 삭제 |
| 데이터 보존 | 기존 게스트 227종 → 임시 등록 228종 → 삭제 및 새로고침 후 227종, 1~10폭 유지. 실제 소장품은 변경하지 않음 |
| 폼 UX | 필수값 오류, 저장 중 버튼 비활성화: 공개 URL 통과. 저장 실패 시 입력 유지·버튼 재활성화·데이터 미변경: 모의시험 통과 |
| 로딩·빈 상태 | 공개 URL에서 '게임 목록을 불러오는 중입니다.', 검색 결과 0건(목록·책가도), 초기화·전체 목록 복귀 확인 |
| 오류·재시도 | 6개 데이터 라우트에서 공통 오류 안내·재시도, 성공 목록 복구, 없는 상세 및 실제 0건 응답의 빈 상태: **모의시험 통과** |
| 라우팅·렌더링 | 공개 URL에서 7개 기능 라우트와 Not Found, 영문 검색·복합 필터·테마 새로고침 유지 확인 |
| 신규 게스트 / 로컬 회귀 | Actions에서 신규 Supabase 게스트 기준 목록 228종, 1~10폭, 상세 사진·정보 및 새로고침 유지 통과; 로컬 CRUD·반응형·테마도 통과 |

- [상태 처리 자동검증 로그](https://github.com/zozo2026co/zozo-boardgame-library/actions/runs/52476090749) · [독립 시험 코드](https://github.com/zozo2026co/zozo-boardgame-library/blob/audit/final-state-20261229/tests/final-state-audit.py). 동일 앱 소스를 별도 브랜치에서 빌드하여 모든 외부 요청을 차단하고 Supabase 응답을 모의했습니다. 실제 운영 DB의 장애를 유발한 것은 아닙니다.
- 개인별 게스트 데이터는 달라질 수 있습니다. 기존 게스트 227종은 테스트 시작·종료 수량이며, 신규 게스트 기준 카탈로그 228종과 구분됩니다.
- 공개 배포에서 `#/games`와 상세 URL의 새로고침을 확인했습니다. 기본 구현과 데이터 흐름은 평가 항목에 대응하며, 보너스 Auth 보호 라우트 및 성능 정량 측정은 미완료입니다.

**소장 정보의 한계:** 기준 카탈로그 228종에 기본 정보와 사진 참조를 연결했으며 224종에 요약 규칙을 제공합니다. 아낄란티스·해녀 미니 확장·낚시왕·북한말 맞히기 놀이감은 상세 규칙 확인 중이며, 그래비트랙스 소개는 보완 대상입니다. 외부 이미지 가용성과 실제 소장 판본은 출처별로 다를 수 있습니다. 익명 계정은 브라우저에 귀속되므로 기기 이동 시 JSON 백업·복원을 이용합니다.

[개발 이력](docs/DEVELOPMENT-HISTORY.md) · [이전 README 및 상세 작업 기록 (보존본)](https://github.com/zozo2026co/zozo-boardgame-library/blob/3a53871bd10a571830bd623e9ff963ceea5ead58/README.md)
