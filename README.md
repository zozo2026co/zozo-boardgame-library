# ZOZO Boardgame Library — 보드게임 책가도

**Codyssey Mission 1-2 · React SPA · 최종 제출판 v2.3**

조선 민화 책가도를 모티브로 개인 소장 보드게임을 등록하고 관리하는 웹서비스입니다. 그림을 감상하는 경험과 실제 데이터 관리 기능을 결합했습니다.

- **[서비스 바로 가기](https://zozo2026co.github.io/zozo-boardgame-library/)**
- [소스 저장소](https://github.com/zozo2026co/zozo-boardgame-library)
- [최종 자동 테스트·배포 결과 (성공)](https://github.com/zozo2026co/zozo-boardgame-library/actions/runs/51334848696)
- [Supabase 설정 과정](SUPABASE-설정.md) · [개발 과정 및 이전 버전 기록](docs/DEVELOPMENT-HISTORY.md)

## 1. 프로젝트 소개와 구현 목표

| 구분 | 내용 |
|---|---|
| 핵심 데이터 | 보드게임 한 종의 소장 정보: 제목, 원어 제목, 분류, 난이도, 상자 크기·형태·색상, 소개, 사진 |
| 데이터 관리 | Supabase 기반 등록·조회·수정·삭제, 검색, JSON 백업과 복원 |
| 시각화 | 기본 130종을 제1~6폭에 배치, 제7~10폭은 신규 등록용 민화 선반(크기에 따라 약 18~22종) |
| 사용자 경험 | 익명 게스트 로그인으로 별도 회원가입 없이 체험, PC·모바일 감상, 라이트·다크 모드 |
| 학습 목표 | 라우팅 → 컴포넌트 → 이벤트 → 상태 변경 → 비동기 요청 → 화면 갱신의 연결 이해 |

그림 배경과 게임 정보를 분리했습니다. 원본 132종은 보존하며 승인된 네오픽스 제외·고피쉬 한자 7급 1/2 통합으로 새 원격 컬렉션에는 130종을 제공합니다. 기존 원격 컬렉션은 수정되지 않은 원본 항목만 정리하며 개인 기록은 그대로 유지합니다. 제7폭은 게임이 없는 위치에 아무 상자도 그리지 않습니다. 새 게임을 등록하면 크기와 형태가 반영된 상자가 나타나고 삭제하면 해당 자리가 비워집니다. 제7~10폭에는 각각 22개의 논리적 등록 위치를 마련하되, 상자 크기에 따라 약 18~22종을 유동 배치합니다. 앞선 폭이 채워지면 다음 폭이 자동으로 표시되고, 10폭까지 가득 차면 일반 확장 진열장으로 이어집니다. 판본별 실제 상자 크기와 그림은 정확히 동일하지 않을 수 있습니다.

## 2. 평가자 시연 순서 (약 3~5분)

1. 서비스에 접속하여 첫 화면, 7폭 전환, 확대 버튼을 확인합니다.
2. 제1폭의 **아줄**을 클릭해 상세 정보로 이동합니다. 소장 목록에서 한글·영문 검색, 분류·난이도 필터, 일치하지 않는 결과의 빈 상태를 확인합니다.
3. **+ 게임 등록**을 누르고 제목을 비운 채 저장하면 필수 입력 오류가 표시됩니다.
4. 테스트용 한국어 제목과 선택 입력인 원어 제목(예: '평가용 게임', 'Evaluation Game')을 넣고 저장합니다. 목록 수가 증가하고 제7폭에도 새 데이터가 표시됩니다.
5. 등록한 테스트 게임의 상세 화면에서 **정보 수정**으로 들어가 제목을 바꿉니다. 저장한 다음 새로고침해 원격 저장 내용을 확인합니다.
6. **본인이 등록한 테스트 게임만** 삭제합니다. 두 단계 확인 뒤 목록과 제7폭의 빈 선반으로 돌아갑니다.
7. 헤더의 달 모양 테마 버튼을 눌러 상세·목록 이동 및 새로고침 후 다크 모드가 유지되는지 확인합니다.
8. 소장 목록에서 백업·복원 화면을 확인하고, 주소에 `#/not-found-test`를 입력해 Not Found 화면을 확인합니다.

평가자별로 독립적인 익명 게스트 컬렉션이 제공됩니다. 기존 소장 자료를 변경하거나 전체 복원할 필요는 없습니다.

## 3. 필수 평가 문항 16개 대응표

아래는 평가표에 맞춘 자체 점검이며 교육기관의 공식 평가 결과를 의미하지 않습니다.

| 번호 | 평가 기준 | 구현 및 확인 위치 |
|---:|---|---|
| 1 | 5개 이상의 라우트, Not Found | [main.jsx](src/main.jsx), [App.jsx](src/App.jsx): 7개 기능 라우트와 `*` 경로 |
| 2 | 원격 데이터 CRUD | [useRemoteGames.js](src/hooks/useRemoteGames.js), [supabaseGames.js](src/lib/supabaseGames.js): 목록 조회, ID 상세, insert/update/delete |
| 3 | 로딩·오류·빈 상태 | [States.jsx](src/components/States.jsx): StatePanel의 상태 분기, Empty의 공통 빈 상태 |
| 4 | 폼 유효성 검증과 제출 상태 | [GameForm.jsx](src/pages/GameForm.jsx), [games.js](src/lib/games.js): controlled input, validateGame, saving, 필드·요청 오류 |
| 5 | 공개 배포에서 정상 작동 | [GitHub Actions 실행 결과](https://github.com/zozo2026co/zozo-boardgame-library/actions/runs/51334848696), 공개 사이트 실측 |
| 6 | 커스텀 훅으로 데이터 로직 분리 | [useRemoteGames.js](src/hooks/useRemoteGames.js): load/save/remove/restore, [useFilters.js](src/hooks/useFilters.js) |
| 7 | 폴더 역할 분리 | `src/pages`, `src/components`, `src/hooks`, `src/lib`, `src/context`, `src/data` |
| 8 | props를 받는 재사용 컴포넌트 8개 이상 | 아래 재사용 컴포넌트 표의 11개 |
| 9 | 공통 상태 UI | [StatePanel, Empty](src/components/States.jsx)를 데이터 화면과 검색·상세·404에서 재사용 |
| 10 | 훅 설계 이유 | 아래 6절: 데이터 요청과 표시 로직 분리, 중복 감소, 단일 원본 상태 |
| 11 | props와 state 차이 | 아래 6절: App에서 전달하는 games/save와 폼·필터의 로컬 state 비교 |
| 12 | useEffect 실행 시점·의존성 | 아래 6절: load, dark, pathname, 인접 그림 변경에 따른 실행 |
| 13 | 비동기 처리 이해 | 아래 6절: 요청 전 loading/saving, await 완료, catch 분기 |
| 14 | 리렌더링 사례 3곳 이상 | 아래 7절: 필터, 폼 입력, CRUD, 폭 전환, 테마 |
| 15 | 전체 기능 연결 흐름 | 아래 8절: 등록 이벤트부터 DB·제7폭까지 이어지는 흐름 |
| 16 | DB 선택 이유와 연동 문제 해결 | 아래 9절: Supabase, 익명 인증, RLS, 중복 초기화 방지, 환경변수 |

## 4. SPA 라우팅과 공통 레이아웃

[main.jsx](src/main.jsx)의 HashRouter는 URL 해시를 읽고 [App.jsx](src/App.jsx)의 Routes가 표시할 페이지를 결정합니다. GitHub Pages의 정적 호스팅에서도 직접 접근과 새로고침이 가능합니다. 공통 [Layout](src/components/Layout.jsx)의 헤더·네비게이션·테마 버튼·푸터는 각 페이지의 Outlet을 감쌉니다.

| 경로 | 페이지 | 역할 |
|---|---|---|
| `#/` | Shelf | 책가도 감상 및 검색 |
| `#/games` | GameList | 목록 및 복합 필터 |
| `#/games/new` | GameForm | 신규 등록 |
| `#/games/:id` | GameDetail | useParams로 ID 읽기, 원격 조회된 목록에서 해당 게임 선택 |
| `#/games/:id/edit` | GameForm | 기존 데이터로 폼 초기화, 수정 |
| `#/backup` | Backup | JSON 내보내기·병합·전체 복원 |
| `#/about` | About | 서비스 소개 |
| 일치하지 않는 경로 | Empty | Not Found, 홈으로 이동 |

목록은 원격 DB에서 가져오고 상세 화면은 그 데이터를 라우트 ID로 찾아 표시합니다. 개별 상세 요청을 중복 호출하지 않는 설계이며, 새로고침이나 상세 URL 직접 접근 시에도 App의 데이터 요청이 먼저 실행됩니다.

## 5. 컴포넌트 설계와 파일 구조

```text
public/                 초기 games.json 및 책가도 원본 이미지
src/
  main.jsx              ThemeProvider, HashRouter, React 진입점
  App.jsx               라우트 및 공유 게임 데이터, 상태 UI 연결
  pages/                화면 단위 컴포넌트 6개 (등록·수정은 GameForm 공유)
  components/           공통 UI 및 전시 컴포넌트
  context/ThemeContext.jsx  전역 테마 상태 및 useTheme
  hooks/                원격·로컬 데이터 훅과 필터 훅
  lib/                  Supabase API, 데이터 검증 및 백업 처리
  data/                 전시 배치, 상자 형태, 읽기 전용 참고 규칙
  styles.css / box-display.css / minhwa.css
supabase/schema.sql      테이블·RLS·초기화 및 복원 함수
tests/                  Node 단위 테스트, Playwright 브라우저 검사
.github/workflows/pages.yml  자동 테스트·빌드·배포
```

페이지는 화면 단위의 역할을, UI 컴포넌트는 작은 표시·입력·상태 역할을 담당합니다. 같은 데이터를 전달하면 같은 UI 패턴이 재사용됩니다.

### props를 받는 재사용 컴포넌트

| 컴포넌트 | 실제 props | 재사용 방식 |
|---|---|---|
| [Filters](src/components/Filters.jsx) | filters, onChange | 책가도와 목록의 공통 검색·분류·난이도 |
| [FormField](src/components/FormField.jsx) | name, label, error, children | 등록·수정의 여러 입력 필드 |
| [GameSpine](src/components/GameSpine.jsx) | game, orientation | 검색 결과와 확장 진열장의 상자 |
| [PaintedCabinet](src/components/PaintedCabinet.jsx) | games | 컬렉션에 따라 진열 폭 구성 |
| [Painting](src/components/PaintedCabinet.jsx) | panel, zoom, onNavigate | 선택한 폭에 따라 그림·상자 표시 |
| [FutureBox](src/components/PaintedCabinet.jsx) | slot, game | 제7~10폭의 민화 상자 |
| [ExpansionShelf](src/components/PaintedCabinet.jsx) | games, green | 초과 컬렉션을 폭 단위로 배치 |
| [BoxPhoto](src/components/BoxPhoto.jsx) | game | 게임별 소장 사진·제품 참고 이미지·미등록 상태 |
| [RuleSummary](src/components/RuleSummary.jsx) | id | 게임별 기본 정보·간단한 규칙 또는 미확인 안내 |
| [StatePanel](src/components/States.jsx) | status, error, retry, recover, children | 여러 데이터 라우트의 공통 요청 상태 |
| [Empty](src/components/States.jsx) | title, children | 검색 결과 없음, 미등록 게임, 404 등 |

ThemeToggle, ThemeDocumentSync와 Layout도 별도 컴포넌트이지만 props를 받지 않는 구성이므로 8개 이상 조건의 집계에는 포함하지 않았습니다.

## 6. React 핵심 개념 이해

### 6-1. props와 state

- **props**: 부모가 자식에게 전달하는 입력값입니다. 예를 들어 App에서 `<GameForm games={store.games} save={store.save}/>`처럼 데이터를 전달합니다. 자식이 props를 직접 수정하지 않습니다.
- **state**: 컴포넌트가 기억하는 변경 가능한 값입니다. `useRemoteGames`는 games/status/error, GameForm은 form/errors/saving, PaintedCabinet은 page/zoom을 관리합니다.
- 여러 페이지가 같이 쓰는 게임 목록은 App에서 관리하는 훅에 둡니다. 한 화면에만 필요한 검색 조건, 폼 입력값, 이미지 로딩 상태는 해당 컴포넌트의 state에 둡니다.
- 사용자 입력은 이벤트로 부모의 save를 호출하고, 부모 쪽 상태 변화가 새 props로 전달되는 단방향 데이터 흐름을 따릅니다.

### 6-2. 커스텀 훅으로 분리한 이유

[useRemoteGames.js](src/hooks/useRemoteGames.js)는 요청 상태, 오류, CRUD 및 재시도를 관리합니다. DB 호출은 [supabaseGames.js](src/lib/supabaseGames.js)에 분리하여 페이지마다 동일한 네트워크 코드를 작성하지 않습니다.

[useFilters.js](src/hooks/useFilters.js)는 검색 조건을 관리하고 `useMemo`로 결과를 계산합니다. 목록 화면과 책가도가 같은 필터 의미를 공유합니다. 명시적인 로컬 시험 모드의 `useGames`는 원격 DB에 접근하지 않고 테스트할 때만 사용합니다.

이 구조는 원본 데이터가 어디에 있는지 추적하기 쉽고, 화면과 데이터 저장 방식의 변경을 분리하며, 순수 데이터 처리 함수를 독립적으로 테스트할 수 있는 장점이 있습니다.

### 6-3. useEffect 실행 시점과 의존성

| 코드 위치 | 의존성 | 역할 |
|---|---|---|
| useRemoteGames의 `useEffect` | `[load]` | 처음 화면이 마운트되고 load 함수가 달라질 때 데이터 요청. load는 useCallback으로 고정하며 정리 함수가 이전 효과의 응답 반영을 막음 |
| ThemeContext의 ThemeDocumentSync | `[dark]` | 테마 변경 후 HTML data-theme와 localStorage 동기화 |
| Layout의 `useEffect` | `[pathname]` | 라우트 변경 후 모바일 메뉴 닫기 |
| PaintedCabinet의 `useEffect` | `[previous,next]` | 인접 폭의 원본 그림 미리 요청 |
| Painting의 `useEffect` | `[zoom]` | 확대 모드 전환 후 스크롤 위치 초기화 |

useEffect는 렌더 결과가 DOM에 반영된 뒤 외부 시스템과 동기화하는 데 쓰입니다. 입력값 계산이나 클릭마다 필요한 직접적인 작업을 모두 useEffect에 넣는 것이 아닙니다. 개발 모드 StrictMode에서는 검사를 위해 효과의 설정·정리가 추가 실행될 수 있으며, 원격 초기화 RPC는 재실행해도 기존 자료를 다시 덮어쓰지 않습니다.

### 6-4. 비동기 상태 분리

| 상태 | 실제 코드 | 사용자에게 보이는 결과 |
|---|---|---|
| Loading | load 시작 전 `setStatus('loading')` | 공통 스피너 및 로딩 안내 |
| Success | await repo.list 이후 `setGames(next)`, `setStatus('ready')` | 실제 목록·상세·책가도 렌더링 |
| Error | catch에서 error/status 갱신 | 오류 내용 및 다시 시도 버튼 |
| Empty | 데이터 요청은 성공했지만 검색 결과가 비어 있음 | Empty 안내, 필터 초기화. 빈 컬렉션의 책가도는 예술 작품으로 계속 감상 가능 |
| Submitting | `setSaving(true)`, await save | 저장 중… 표시, 제출 버튼 비활성화 |
| Mutation failure | GameForm 또는 GameDetail catch | 저장·삭제 오류, 성공하기 전 기존 목록 보존 |

실제 로딩 실패와 조회 성공 후 빈 결과는 서로 다른 상태입니다. 필수 입력 검사는 서버 요청 전 수행하고, 네트워크 오류는 await/catch로 처리합니다.

## 7. 이벤트 → 상태 변경 → 리렌더링 사례

| 사례 | 엘리먼트/이벤트와 코드 위치 | 상태 및 화면 변화 |
|---|---|---|
| 검색 | Filters의 onChange → useFilters | filters 변경 → useMemo로 filtered 재계산 → 목록 수와 상자 변화 |
| 폼 입력 | GameForm의 update(key,value) | form state의 특정 필드 변경 → value가 입력란에 반영, 해당 오류 초기화 |
| 신규 등록·수정 | GameForm submit → useRemoteGames save | DB 성공 후 setGames → 목록·상세·제7폭 갱신 |
| 삭제 | GameDetail의 두 단계 확인 → remove | DB 성공 후 setGames → 목록과 상자 갱신 |
| 폭 전환·확대 | PaintedCabinet의 setPage / setZoom | 선택 작품과 확대 표시 변경 |
| 테마 | ThemeToggle → Context의 toggleTheme | dark 변경 → 버튼 표시 및 전체 CSS 테마 동기화, 새로고침 후 유지 |

React는 state나 props가 변경되면 관련 컴포넌트의 JSX를 다시 계산하고, 필요한 DOM 차이만 반영합니다. 전체 웹페이지를 다시 다운로드하는 것과는 다릅니다.

## 8. 실제 소장품 등록의 전체 데이터 흐름

```mermaid
flowchart TD
 A["#/games/new · HashRouter"] --> B["GameForm (controlled input)"]
 B --> C["onChange → form state"]
 C --> D["onSubmit → validateGame"]
 D -->|검증 실패| E["필드 오류 표시"]
 D -->|검증 성공| F["saving = true · 제출 버튼 비활성화"]
 F --> G["App에서 전달한 save / useRemoteGames"]
 G --> H["Supabase repository.create"]
 H -->|성공| I["setGames · 목록 이동"]
 H -->|실패| J["오류 표시 · 기존 데이터 유지"]
 I --> K["새 games props → GameList / PaintedCabinet"]
 K --> L["allocateFutureGames → 제7폭 상자 배치"]
```

신규 등록은 [games.js](src/lib/games.js)의 upsertGame에서 ID 및 제7~10폭의 배치 ID를 지정합니다. 원격 저장이 성공하면 React의 공유 games 배열을 새 값으로 갱신합니다. [paintedLayouts.js](src/data/paintedLayouts.js)와 [futureLayout.js](src/data/futureLayout.js)가 등록한 게임과 빈 자리를 연결합니다. 수정 시 이미 저장된 배치 ID를 유지하고 삭제하면 해당 상자를 비웁니다. 이전에 등록되어 배치 ID가 없는 게임은 읽을 때 자동 배치하며 DB 전체를 다시 쓰지 않습니다.

이렇게 전시 그림과 원격 데이터 관리가 연결되므로 책가도는 단순 이미지 갤러리가 아닌 React 기반 SPA입니다.

## 9. 기술 스택·원격 DB 선택 및 문제 해결

| 기술 | 선택 이유 |
|---|---|
| React 19 | 컴포넌트와 선언적 UI, 상태 관리 학습 |
| React Router 7 / HashRouter | SPA의 화면 전환, 동적 ID 경로와 GitHub Pages 정적 배포 |
| Vite 7 | 개발 서버, 빌드, 환경변수 처리 |
| Supabase JS 2 / PostgreSQL | 별도 서버를 구현하지 않고 DB CRUD와 인증, 접근 제한 사용 가능 |
| 순수 CSS | 기존 민화 디자인의 반응형 배치 및 테마 유지 |
| GitHub Actions / Pages | 소스 저장, 자동 테스트, 환경변수 빌드 및 공개 배포 |
| Node Test Runner / Playwright | 데이터 로직과 실제 브라우저 동작 검증 |

### Supabase 연동 과정에서 해결한 문제

- **평가자도 CRUD를 체험하게 하기:** 일반 로그인 화면 대신 Anonymous Sign-In으로 익명 인증 후 사용자별 컬렉션을 생성합니다. [supabaseGames.js](src/lib/supabaseGames.js)의 ensureSession에서 기존 세션을 확인합니다.
- **다른 사람 자료 덮어쓰기 방지:** [schema.sql](supabase/schema.sql)의 RLS(Row Level Security)는 auth.uid()가 owner_id와 일치하는 행만 접근하도록 제한합니다.
- **초기 목록 중복·삭제 복구 방지:** 별도 zozo_collections 테이블의 초기화 표시를 기준으로 zozo_initialize RPC가 처음 한 번만 정리된 기본 목록 130종을 삽입합니다. 게임 수가 0이어도 처음 방문과 구분합니다.
- **저장과 화면 일치:** await로 DB 성공을 확인한 뒤 state를 업데이트합니다. 실패 시 기존 자료를 유지합니다.
- **API 키 관리:** `.env`는 Git 제외 대상이고 `.env.example`에 변수명만 제공합니다. 프런트엔드용 publishable key만 사용하며, 서버용 secret/service_role key는 포함하면 안 됩니다. GitHub Actions Secrets에서 빌드 환경변수를 전달합니다. publishable key는 브라우저에서 사용되는 공개 키이므로 실제 데이터 보호는 RLS 정책이 담당합니다.
- **다른 컴퓨터에서 자료 이동:** 익명 세션은 해당 브라우저에 귀속되므로 JSON 백업/복원을 지원합니다. 코드·민화 원본은 GitHub, 개인 등록 데이터는 Supabase/JSON으로 구분합니다.

## 10. 보너스 과제 — 2개 구현, 1개 부분 구현

### 1) 전역 상태 관리 — Context API (완료)

[ThemeContext.jsx](src/context/ThemeContext.jsx)에서 createContext, ThemeProvider, useContext를 사용해 테마 상태를 전역으로 관리합니다. [main.jsx](src/main.jsx)에서 ThemeProvider를 HashRouter의 바깥에 두어 모든 페이지가 동일한 테마에 접근합니다.

```jsx
// ThemeProvider의 핵심 코드 (실제 소스 일부)
const [dark, setDark] = useState(/* 기존 저장값 초기화 */);
const toggleTheme = useCallback(() => setDark(previous => !previous), []);
const value = useMemo(() => ({ dark, toggleTheme }), [dark, toggleTheme]);
```

- ThemeToggle([코드](src/components/ThemeToggle.jsx))은 useTheme으로 상태와 이벤트 함수를 받아 버튼을 렌더링합니다.
- ThemeDocumentSync는 같은 Context에서 dark를 읽어 useEffect로 문서의 data-theme와 localStorage를 갱신합니다.
- Context가 중간 컴포넌트를 거쳐 props를 전달해야 하는 상황을 줄여줍니다. 테마와 게임 데이터는 목적과 변경 시점이 다르므로 별도로 관리합니다.
- 기존 localStorage 키인 zozo-theme와 CSS를 그대로 유지했습니다. 기존 선택한 밝은/어두운 테마와 디자인이 보존됩니다.

### 2) 렌더링 성능 최적화 — 메모이제이션 (완료)

[useFilters.js](src/hooks/useFilters.js)의 실제 코드:

```jsx
const filtered = useMemo(() => filterGames(games, filters), [games, filters]);
```

원본 게임 목록 또는 필터 값이 달라질 때만 필터링을 다시 계산하여 다른 상태 변화로 인해 발생하는 불필요한 계산을 줄입니다. [useRemoteGames.js](src/hooks/useRemoteGames.js)의 useCallback은 load 함수 참조를 안정화해 effect 의존성에 사용할 수 있게 합니다. ThemeProvider도 동일한 의존성이면 Context value 객체를 재사용합니다.

이는 메모이제이션 적용의 근거이며, 실제 프레임 시간이나 렌더링 횟수의 성능 향상 정도를 별도 측정한 결과는 아닙니다.

### 3) 인증 및 보호 라우트 (부분 구현, 보너스 완료 집계 제외)

Supabase Auth 익명 세션과 RLS를 적용하여 게스트별 DB 데이터를 격리합니다. 그러나 로그인 화면과 React Protected Route는 구현하지 않았습니다. 평가자가 회원가입 없이 바로 시연할 수 있도록 기존 접근 방식을 유지했으므로 이 보너스는 완료로 주장하지 않습니다.

## 11. 로컬 실행 방법

Node.js 22.12 이상 또는 24 LTS를 권장합니다. 저장소를 내려받거나 clone한 후 프로젝트 폴더에서 명령을 실행합니다.

```bash
git clone https://github.com/zozo2026co/zozo-boardgame-library.git
cd zozo-boardgame-library
npm ci
```

### 원격 DB 모드 (과제 제출판)

새로운 개인 DB를 연결하려면 [SUPABASE-설정.md](SUPABASE-설정.md)를 먼저 읽고 해당 Supabase 프로젝트에 schema.sql을 한 번 실행한 뒤 익명 인증을 활성화합니다. **이미 연결된 프로젝트에는 SQL을 임의로 다시 실행하지 않습니다.**

`.env.example`을 `.env`로 복사(CP 명령 또는 Windows의 Copy-Item)하고 자신의 값을 입력합니다.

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

터미널의 localhost 주소를 열어 확인합니다. 제출용 빌드에는 `VITE_DATA_MODE=local`을 설정하지 않습니다.

### DB 없이 독립적인 로컬 시험 모드

PowerShell:

```powershell
$env:VITE_DATA_MODE="local"
npm run dev
# 원격 모드로 다시 돌아가려면 환경변수를 제거 후 개발 서버 재시작
Remove-Item Env:VITE_DATA_MODE
```

macOS/Linux:

```bash
VITE_DATA_MODE=local npm run dev
```

로컬 시험 모드는 해당 브라우저의 localStorage를 사용합니다. 실제 원격 CRUD와 구별하며 평가용 공개 사이트는 Supabase 모드입니다.

## 12. 테스트 및 배포 확인 (2026-12-23)

| 확인 항목 | 결과 | 근거 |
|---|---|---|
| 단위 테스트 | **22/22 통과, 실패 0** | `npm test`, [games.test.js](tests/games.test.js) |
| 브라우저 회귀 테스트 | **통과** | [gallery-check.py](tests/gallery-check.py), 최종 Actions 로그 |
| 반응형 | 5개 뷰포트 통과 | 1440×900, 1366×768, 390×844, 844×390, 768×1024 |
| 제7폭 상자 등록·수정·삭제 | 통과 | 독립 로컬 시험 컬렉션에서 22개 빈 자리 → 등록 → 수정 → 삭제 확인 |
| Context 테마 | 통과 | 다크 모드, 라우트 전환, 새로고침, 라이트 모드 복귀 |
| Not Found | 통과 | 존재하지 않는 경로의 공통 안내 |
| 원격 DB 모드 빌드 | 통과 | 환경변수 포함 Vite 빌드 |
| GitHub Pages 배포 | **성공** | [최종 Actions 실행](https://github.com/zozo2026co/zozo-boardgame-library/actions/runs/51334848696), 앱 코드 커밋 `b924e4c` |
| 실제 Supabase 원격 CRUD | 이전 원격 버전에서 통과 | 초기 132종, 테스트 게임 등록·조회·수정·삭제, 게스트 격리. 이후 목록 초기화 정리 로직 추가 |
| 최종 공개 사이트 직접 확인 | 통과 | 원격 소장 목록 133종(이전 추가 등록 1종 포함), 제7폭의 아로사의 살인사건 상세 열기, 새로고침 후 테마 유지·복귀 |

22개 단위 테스트는 데이터 검증·검색·필터·CRUD 순수 로직·배치·백업 등을 다룹니다. Playwright는 원격 데이터에 영향을 주지 않도록 로컬 모드에서 실행했습니다. 최종 공개 사이트에서는 기존 원격 자료를 읽어 제7폭 및 테마 기능을 확인했으며, 소장 데이터를 새로 수정하거나 삭제하지 않았습니다. 원격 CRUD 전 과정은 v2.0 배포에서 실제 확인한 것으로 구분하여 기록합니다.

브라우저 테스트를 직접 재현하려면 Python Playwright/Chromium 설치 후 위의 로컬 시험 모드로 서버를 시작하고 별도 터미널에서 실행합니다.

```bash
python -m pip install playwright
python -m playwright install chromium
python tests/gallery-check.py
```

[pages.yml](.github/workflows/pages.yml)은 main 소스 변경 후 자동으로 의존성 설치 → 단위 테스트 → 로컬 브라우저 시험 → Supabase 환경변수를 포함한 빌드 → Pages 배포를 실행합니다. README와 개발 이력만 갱신하는 커밋은 이미 검증된 앱을 재배포하지 않도록 처리했습니다.

### 코드 품질 보조 지표와 향후 개선

- 순환 복잡도 10 이하, 중복률 5% 이하, 품질 점수 80 이상, 스멜 5건 이하 등은 과제 권장 기준입니다. 별도 정적 분석 도구로 수치를 측정하지 않았으므로 해당 기준의 통과를 단정하지 않습니다.
- 프로덕션 빌드는 성공했으나 JS 번들이 500kB 이상이라는 Vite 경고가 있습니다. 추후 동적 import나 코드 분할로 개선할 수 있습니다.
- 초기 66종의 참고 정보와 65종 제품 이미지 출처를 제공하며 나머지 소장품은 확인 후 보강합니다. 실제 패키지 사진은 외부 링크 차단이나 판본 차이가 있을 수 있습니다.
- 일반 로그인·보호 라우트, 기기 간 계정 동기화, 추가 민화 폭, 사진 기반 자동 등록은 추후 확장합니다. 원격 장애를 의도적으로 유도한 최종 운영 시험은 수행하지 않았습니다.

## 13. 평가 발표를 위한 핵심 답변

**Q. 왜 React를 사용했나요?** 게임 목록을 하나의 state로 관리하고 여러 페이지에 props로 전달하여 등록·수정·삭제 결과를 별도의 페이지 새로고침 없이 UI에 반영할 수 있기 때문입니다.

**Q. 왜 Supabase를 선택했나요?** 자체 백엔드 서버 개발보다 React 상태와 비동기 요청 학습에 집중하면서 실제 원격 CRUD와 사용자별 데이터 격리를 구현할 수 있었기 때문입니다.

**Q. 전역과 지역 상태를 어떻게 구분했나요?** 전체 페이지에 공통인 테마는 Context에, 공유 게임 목록은 App의 데이터 훅에, 입력·검색·폭 선택 등의 일시적인 상태는 각 화면에 두었습니다.

**Q. 이 작품에서 React를 이해했다는 것을 어떻게 보여주나요?** 새 게임의 폼 입력 → 유효성 검사 → Supabase 저장 → games state 갱신 → 제7폭의 빈 선반에 등록 게임이 나타나는 과정을 직접 시연합니다. 이 흐름이 과제의 기능과 학습 목표를 연결합니다.

---

기획 및 개발의 이전 단계는 [개발 이력](docs/DEVELOPMENT-HISTORY.md)에 보존했습니다. 최종 제출 당시 7폭을 유지했으며, 이후 제8~10폭을 확장하였습니다. 디자인 원본과 기존 소장 자료는 변경하지 않았습니다.

### 후속 정리 (2026-12-24)

- 원본 제7폭 그림 유지, 등록되지 않은 단색 상자 제거.
- 기본 132종 원본 목록을 보존하면서 승인된 두 항목을 정리(130종). 개인 수정 항목은 자동 변경하지 않습니다.
- 공개 제품 참고 이미지의 HTTP 응답과 이미지 디코딩 확인: 123종. 미확인 7종: 포트레이얼, 레이어스, 그레이트 웨스턴 트레일, 클루, 서바이브, 노아, 아낄란티스. 외부 서버 정책이나 주소 변경에 따라 실제 브라우저에서는 다르게 표시될 수 있습니다.

- 사용자 제공 제품 사진 7종을 `public/images/products/`에 보관하고 상세 정보에 연결: 포트레이얼, 레이어스, 그레이트 웨스턴 트레일, 클루, 서바이브, 노아, 아낄란티스. 따라서 기본 130종 모두 참고 이미지 경로를 확보했습니다(123종 외부 이미지 + 7종 자체 파일). 개인 등록 소장 사진이 있으면 우선 표시합니다.

### 민화 상자 확장 (제7~10폭)

- 확정된 제1~6폭 원본과 제7폭 배경은 수정하지 않습니다. 제8폭 모란 청화, 제9폭 매화 문방, 제10폭 국화 금채는 각각 독립적인 배경 파일입니다.
- 등록 폼에서 크기·형태에 맞는 6종 민화 그림을 자동 추천하거나 호환되는 디자인을 선택합니다. 원어 제목은 선택값입니다.
- `BoxFace`와 `BoxPreview`는 같은 투명 민화 그림 자산을 재사용합니다. 제목은 React가 표시하며 실제 그림에 굽지 않습니다.
- `allocateFutureGames`는 저장된 슬롯 ID를 보존하고, `futurePlacements`는 각 선반에서 상자의 원래 비율을 유지한 채 공간에 맞게 정렬합니다. 게임 수에 따라 해당 선반의 시각적 위치와 크기는 조정될 수 있습니다.
- 신규 자료는 한 폭 약 18~22개이며, 네 폭의 공간이 모두 소진되면 기존 일반 확장 진열장을 사용합니다. 개인의 Supabase 데이터 변경 없이 프론트엔드만 확장합니다.

### 제7폭 이후 크기 및 색상 개선 (2026-12-24)

- 한 폭을 기준으로 대형은 1/18, 중형은 1/20, 소형은 1/22의 공간을 사용합니다. 합계가 1을 넘으면 다음 폭으로 배치합니다(실물 치수 계산이 아닌 크기 분류 기준). 삭제한 자리에는 공간이 허용되는 새 게임을 등록할 수 있습니다. 이미 저장된 위치는 초과하더라도 보존합니다.
- 기존 6가지 모양·문양마다 원래 색, 먹빛 흑금색, 별도의 추가 색을 마련했습니다(총 18종 그림). 색상은 실제 투명 그림 자산을 바꾸므로 꽃, 금선, 명패의 색을 유지합니다. 선택 가능한 추가 색은 디자인별로 다릅니다.
- React controlled select의 `boxColor`와 `boxTemplate` 상태가 `BoxPreview`를 즉시 갱신합니다. 등록 시 동일한 색상 선택이 기존 JSON 데이터에 선택 필드로 저장되고, 책가도의 `BoxFace`에서도 재사용됩니다. 기존 기록에 이 필드가 없으면 원래 그림을 사용합니다. 원격 DB 스키마 변경이 필요 없습니다.
- 제1~6폭의 원본 그림, 기존 소장 기록, 1-1 포트폴리오는 변경하지 않습니다.

- 이번 변경 검증: 단위 테스트 29/29 통과, Vite 빌드 성공(기존 번들 크기 경고), Playwright 로컬 등록·색상 수정·삭제 및 화면 크기별 검사 통과, 모의 Supabase HTTP CRUD·색상 유지·오류 복구 검사 통과. 실제 개인 원격 컬렉션에는 시험 데이터를 쓰지 않았습니다.

#### 제6폭의 정리된 두 자리
네오픽스 제외 및 고피쉬 통합으로 생긴 자리는 원본 민화 그대로 보존합니다. 정리된 두 곳은 실제 소장 목록에 픽셔너리 패밀리(대형 직사각형)와 방방곡곡 세계유랑(소형 직사각형)이 등록되었을 때만 그 게임의 제목 및 상세 링크로 연결됩니다. 미등록 상태에는 가상 게임이나 '비어 있음' 문구를 표시하지 않습니다. 기존 게임 삭제·수정 기록을 되돌리거나 임의로 복원하지 않습니다.

#### 확장 소장 목록과 예비 책가도
- 소장품 정리 후 기본 130종 + 승인 추가 90종 = 220종. 제6폭 22종, 제7~9폭 29·30·29종.
- 신규 익명 소장 목록은 220종으로 초기화합니다. 기존 기본 소장 목록을 가진 방문자도 첫 접속 시 추가 목록을 한 번 자동 병합합니다. 기존 ID·제목과 중복되지 않는 추가 항목만 넣고, 이전 기본 목록 삭제·편집 내용은 되돌리지 않습니다. 이미 확장된 컬렉션이나 의도적으로 비운 목록은 자동으로 다시 채우지 않습니다. 자동 병합 실패 시 소장 목록에서 수동 가져오기를 할 수 있습니다.
- `approvedPanels.js`는 승인한 시안의 위치·문양·소품 데이터이고, `expandedGallery.js`는 실제 등록 목록과 위치를 연결합니다. React는 상태가 바뀌면 배치 결과를 다시 계산하며 `useMemo`로 중복 계산을 줄입니다.
- 제10~13폭에는 승인된 예비 그림을 사용하고 크기별 실제 비율을 유지한 게임 상자를 빈 공간에 배치합니다. 13폭 이후에는 기존 확장 진열장을 사용합니다.
- 추가 게임의 상세 규칙·사진·일부 영문 표기·분류/난이도는 추후 확인이 필요합니다. 로컬 단위 검증 33/33 통과.

2026-12-26 개선: 소장자별 1회 자동 확장 적용 표시를 브라우저에 저장하고, 확대 후의 삭제가 다음 접속에 복원되지 않도록 처리합니다. 기존 방문자 자동 병합 및 최초 신규 Supabase 방문자 브라우저 테스트를 추가했습니다.

### 추가 소장품 사진 및 소박스 가독성
제품 사진은 `src/data/boxImages.js`와 `src/data/expansionBoxImages.js`에 출처와 함께 관리합니다. 목록과 상세가 같은 선택 규칙(사용자 사진 우선, 참고 사진, 미등록/로드 실패 표시)을 사용하므로 기존 Supabase 소장 정보를 덮어쓰지 않습니다. 추가 90종 중 77종을 연결했으며 나머지 13종의 판본 확인 목록은 개발 이력에 기록했습니다. 외부 링크의 가용성은 제공처에 따라 달라질 수 있습니다. 제7폭 이후 소형 상자의 한글 제목 글자 크기는 약 10% 확대하고 원래 글자 굵기와 책가도 원본을 보존했습니다.

#### 본판·확장판과 추가 제품 사진
- 본판 상세의 보유 확장판 링크와 개별 확장판 상세의 본판 링크는 현재 소장 데이터에서 파생된다. 별도 중복 저장 없이 등록·삭제에 맞춰 React 화면이 갱신된다.
- 제7~9폭 추가 카탈로그의 제품 이미지 출처는 공용 참조 데이터로 관리하며 사용자 등록 사진이 우선이다. 외부 호스트의 연결 장애와 미확인 판본은 사진 누락 안내로 구분한다. 최초 검사에서 추가 90종 중 66종 로딩 성공, 11종 요청 실패, 13종 출처 미확인으로 확인했으며 남은 사진은 보완 대상이다.

#### 신규 소장품 2종 및 실물 사진 보완
- 기본 카탈로그 220종에서 222종으로 확대: 테라포밍 마스: 아마조니스 & 보레알리스, 스트림스 메트로. 기존 메트로와 스트림스는 별개 항목으로 보존한다.
- 제1~9폭의 기존 배치는 변경하지 않고 제10폭 쪽빛 동백에 신규 게임을 자동 배치한다. 신규 상자 크기 및 색은 제품 실측 전 추정값이다.
- 신규 방문자는 222종으로 시작한다. 기존 방문자는 소장 목록의 추가 소장 목록 가져오기로 누락된 항목만 추가할 수 있다. 기존 기록은 덮어쓰지 않지만 이전에 삭제한 카탈로그 항목도 다시 가져올 수 있으므로 유의한다.
- 200가지 게임 모음과 카멜레온(쌓기 게임)의 사용자 실물 사진을 로컬 자산으로 등록한다. 개척기지와 두 신규 게임에는 국내 출판사 공식 제품 이미지 주소를 연결한다.
- 로컬 단위 테스트 41/41 통과. 실제 외부 이미지 가용성과 배포 검증은 GitHub Actions에서 확인한다.

#### 티켓 투 라이드 10주년 기념판 추가
- 2014년 기념 독립판을 별도 항목으로 추가하여 기본 카탈로그를 223종으로 확대했다. 기본판·유럽판·인도·스위스 확장은 그대로 유지한다.
- 제10폭의 대형 정사각형 상자로 배치하며 제1~9폭은 그대로 유지한다. 사진은 해외 제품 참고 이미지이며 소장 판본의 직접 촬영 사진으로 교체 가능하다.
- 최초 방문자는 223종을 자동 등록하며 기존 소장자는 추가 목록 가져오기를 이용할 수 있다. 이전 삭제 항목 복원에 유의한다.
- 단위 테스트 42/42 통과. 배포 시 원격 신규 방문자 검증을 포함한다.

### 2026-12-26 상세 사진 점검
- 코요테: YES24의 코리아보드게임즈 판매 기록에 연결된 실제 제품 사진(500×500).
- 닥터 마이크로브: Blue Orange 공식 해외판 제품 참조(384×364).
- 스피치: Jeux de NIM의 해외판 틴케이스와 카드 구성품 참조(1305×1024).
- 버펄로 체스: 사용자 제공 소장 실물 사진(1229×1536)을 로컬 자산으로 연결해 해외 판매판 참고를 대체했다.
- 직접 등록한 티켓 투 라이드 10주년 기념판은 정확한 제목/영문명으로 동일 판본 참고 사진을 연결한다. 개인 사진을 최우선으로 보존하고 다른 판본에 적용하지 않는다.
- 외부 호스트의 현재 직접 접근은 확인했으나 홈페이지 내 로드 여부는 별도 확인이 필요하며, 소장 판본과 참고 이미지가 다를 수 있다.
- 제7폭 칸막이 복원은 독립 시안으로 검토 중이며 이 사진 변경에는 포함하지 않는다.

### 제7~9폭 세로 칸막이 복원 및 제목 가독성 개선
- 승인된 기존 목재 기둥 크롭과 장식 머리의 CSS 크기·위치를 복원했다. 제7폭 5개, 제8폭 7개, 제9폭 5개로 총 17개를 표시한다.
- 제1~6폭의 원본·상자 배치 및 확장 데이터 좌표는 변경하지 않았다. 제10폭 이후 예약 배경은 아직 칸막이 구획 데이터가 별도로 없어 이번 복원 대상에서 제외한다.
- 기존 소형 상자 글씨 대비 약 7% 추가 확대(원본 대비 18%), 기타 확장 상자 제목은 약 8% 확대하며 글자 굵기와 배경 폭 최대 82% 제한을 유지한다.
- 브라우저 회귀 검사에 칸막이의 렌더링 크기와 버펄로 체스 실물 사진의 실제 해상도 확인을 추가했다.

### 2026-12-26 소장 항목 교정 및 확장 상세
- 기존 메트로 기본 항목을 제거하고 제2폭 같은 위치에 독립 ID `trans-europa`의 트렌스 유로파를 넣었다. 라벤스부르거 유럽·미국 양면 지도 판본의 사용자 실물 사진, 2~6인·8세 이상·30분 및 규칙을 별도로 연결한다. 스트림스 메트로는 그대로 유지한다. 과거 카탈로그의 원본 데이터와 완전히 일치하는 행에 한해 새 항목 저장 확인 후 이전 행을 제거하며 개인 편집은 보존한다.
- 호르녹센 기본 항목은 요청에 따라 젝스님트 상세의 관련 게임 정보로 통합한다. 두 게임의 규칙은 동일하지 않음을 명시한다.
- 티켓 투 라이드 10주년 기념판은 제9폭 장식 공간에 대형 상자 크기를 유지해 배치한다. 소장 초기 목록은 총 222종(제1~9폭 220종, 제10폭 2종)이다.
- 확장 배치의 인접 색상 충돌을 계산하고 동일한 형태의 원본 상자 색상/문양을 교환하여 기본 데이터에서 제7~9폭 충돌 0건을 검증했다. 사용자가 지정한 색은 변경하지 않는다.
- 추가 게임 92종 중 64종에 출처·간단한 룰·인원·연령·시간을 보완했다. 나머지 28종은 자료 확인 중으로 명시한다. 카탄은 국내판 참고 사진으로 교정했으나 직접 소장 판본의 확인은 필요하다.
- 단위 테스트 46개 통과. 실제 원격·화면 회귀 검사는 배포 워크플로에서 확인한다.

- 제9폭 카멜레온 한글 제목은 한 줄로 유지하도록 조정한다. 상자·글자 굵기는 보존하고 PC/모바일에서 줄바꿈을 검사한다.

- 2026-12-27: 카탄 기본판의 외부 한국어판 참고 사진을 사용자 제공 영문 구판 실물 사진(1536×1233)으로 교체했다. 카탄 주니어·기타 판본, 소장 정보, 민화 원본은 변경하지 않았다.

### 2026-12-27 소장 상세 정보 보완
- 기본 카탈로그 222종 중 212종의 인원·권장 연령·시간 및 3단계 간단한 룰을 제공합니다(일부 판본별 정보는 명시적으로 확인 중). 80종의 참고 정보를 추가했으며, 실제 소장 데이터/Supabase나 책가도 원본은 변경하지 않았습니다.
- 10종은 룰북·판본 확인이 필요합니다: 아낄란티스 2nd, 업 앤 다운, 루미큐브 디즈니, 해녀 미니 확장, 낚시왕, 펭귄(소장 여부 재확인 필요), 내맘대로 스케치, 아이스크림, 랜드로드, 북한말 맞히기 놀이감. 확인된 일부 제품 사양만 별도 표시합니다.
- 티켓 투 라이드 10주년 (2014) 및 트위글스 참고 사진은 출처를 유지하면서 저장소 파일로 제공. 플로렌스의 제후는 사용자 소장 Rio Grande Games 영문판 사진으로 교체. 트위글스 사진의 넓은 흰 여백은 CSS 확대 및 오버플로 제어(2.65배)로 제거하여 작은 사진 표시 문제를 해결하도록 구성.
- 수동 등록한 10주년판도 정확한 제목/영문명에 따라 동일한 사진과 기본 규칙을 활용하며, 개인 등록 사진 우선순위를 유지합니다.

- 투어 코리아는 사용자 제공 2006년 실물 룰북 기준으로 인원·시간·관광지 카드 및 자원 관리와 정확한 점수 계산을 보완했습니다.

- 낚시왕은 사용자 제공 2009년 7월 제조 상자 뒷면을 기준으로 2~4인, 7세 이상, 15~30분 및 3종류 판매 제한·나머지 종류 감점을 확인했습니다. 세부 차례와 배점은 미확인으로 유지합니다.
