# ZOZO Boardgame Library — 보드게임 책가도

**Codyssey Mission 1-2 | React SPA | 2026.12.29**

조선 민화 책가도를 모티브로 개인 소장 보드게임을 전시하고 관리하는 웹서비스입니다. 책가도에서 게임 상자를 선택하면 실제 소장 사진, 게임 소개, 기본 정보와 규칙을 확인할 수 있습니다. React의 컴포넌트, 상태 관리, 라우팅, 비동기 데이터 처리 원리를 소장품 관리 서비스에 적용했습니다.

- [배포된 웹서비스](https://zozo2026co.github.io/zozo-boardgame-library/)
- [GitHub 저장소](https://github.com/zozo2026co/zozo-boardgame-library)
- [자동 테스트 및 배포 결과](https://github.com/zozo2026co/zozo-boardgame-library/actions/runs/52474257856)

## 1. 주요 기능

| 기능 | 설명 |
|---|---|
| 보드게임 책가도 | 1~10폭, 기준 소장 목록 228종. 비대칭 칸막이, 다양한 민화 문양과 상자 크기, 장식품으로 구성. 필요할 때 11폭부터 자동 확장 |
| 게임 상세 정보 | 한글·원어 제목, 소장 사진 또는 참고 사진, 소개, 기본 정보, 요약 규칙, 출처 및 본판·확장판 관계 |
| 소장품 관리 | Supabase에 게임을 등록·조회·수정·삭제하고, 검색 및 분류·난이도 필터로 원하는 게임 찾기 |
| 등록·수정 폼 | 상자의 크기·형태·색상 선택, 실시간 미리보기, 사진 업로드, 필수 입력값 검증 |
| 편의 기능 | JSON 백업·복원, 라이트/다크 모드, PC·모바일 화면, 좌우 폭 전환·스와이프·확대 |

책가도의 그림은 실제 게임 상자를 그대로 복제하는 대신 민화 양식으로 표현했습니다. 상세 화면에서는 실물 사진을 별도로 확인할 수 있습니다.

## 2. 필수 평가 항목과 구현 근거

| 평가 항목 | 실제 구현 및 확인 방법 |
|---|---|
| React 프로젝트와 폴더 구조 | pages, components, hooks, lib를 역할별로 분리하고 공통 Layout 적용 |
| SPA 라우팅 | 7개 기능 라우트 및 잘못된 경로 안내. 목록에서 상세·수정 화면으로 이동 |
| 원격 CRUD | Supabase 테이블에서 조회·등록·수정·삭제. 등록 후 목록에서 확인하고 새로고침해 저장 여부 검증 |
| 재사용 컴포넌트 8개 이상 | 아래 11개 컴포넌트의 props 및 사용처 참고 |
| controlled input | 게임명·소개·상자 색상 등의 입력값을 React form state로 관리 |
| 폼 유효성 검증 | 빈 게임명은 제출을 막고 필드 가까이에 오류 표시. 중복 게임도 검증 |
| 제출 중·실패 상태 | 저장 중 버튼 비활성화, 실패 시 오류 표시 및 입력값 유지 |
| 목록·상세·요청 상태 관리 | App에서 공유 목록을 관리하고 상세는 주소의 ID로 해당 게임 선택 |
| 커스텀 훅 | useRemoteGames에서 원격 요청, useFilters에서 검색·필터 로직 관리 |
| 로딩·에러·빈 상태 | StatePanel과 Empty를 공통 사용. 조회 실패 시 다시 시도, 검색 결과가 없으면 전체 보기 제공 |
| 이벤트와 렌더링 변화 | 검색 결과, 상자 미리보기, 저장 후 목록, 테마, 폭 전환이 상태 변화에 따라 갱신 |
| 외부 배포 및 README | GitHub Pages 배포, 로컬 실행 방법 및 테스트 결과 제공 |
| 백엔드 선택 및 연동 난점 해결 (평가 항목 #16) | Supabase와 Firebase(Cloud Firestore) 비교, 실제 연동 문제·해결 방법·검증 근거는 아래 3-6절 |

### 페이지 및 라우팅

[App.jsx](src/App.jsx)에서 React Router로 화면을 연결합니다. GitHub Pages의 정적 호스팅에서도 새로고침할 수 있도록 HashRouter를 사용합니다.

| 경로 | 화면 |
|---|---|
| `#/` | 책가도 |
| `#/games` | 소장 목록, 검색 및 필터 |
| `#/games/new` | 게임 등록 |
| `#/games/:id` | 게임 상세 |
| `#/games/:id/edit` | 게임 수정 |
| `#/backup` | 백업·복원 |
| `#/about` | 서비스 소개 |
| 등록되지 않은 경로 | Not Found 화면과 책가도로 돌아가기 링크 |

### 컴포넌트 설계

페이지는 화면 전체를 구성하고, UI 컴포넌트는 반복되는 입력·상자·사진·상태 표시를 담당합니다. 공통 UI는 [Layout](src/components/Layout.jsx)에 두어 페이지별 중복을 줄였습니다.

| 재사용 컴포넌트 | 대표 props와 역할 |
|---|---|
| [Filters](src/components/Filters.jsx) | filters, onChange — 책가도와 목록의 검색·필터 |
| [FormField](src/components/FormField.jsx) | name, label, error, children — 폼의 제목·입력 요소·오류 |
| [GameSpine](src/components/GameSpine.jsx) | game, orientation — 검색 결과와 확장 진열 |
| [PaintedCabinet](src/components/PaintedCabinet.jsx) | games — 책가도 진열 및 폭 전환 |
| [Painting](src/components/PaintedCabinet.jsx) | panel, zoom, onNavigate — 작품별 화면 |
| [ApprovedPainting](src/components/ApprovedPainting.jsx) | panel — 확정된 민화 배치 |
| [BoxFace](src/components/BoxArtwork.jsx) | game — 게임 상자 그림과 제목 |
| [BoxPhoto](src/components/BoxPhoto.jsx) | game — 게임 사진 및 미등록 안내 |
| [RuleSummary](src/components/RuleSummary.jsx) | id, game — 기본 정보와 규칙 |
| [StatePanel](src/components/States.jsx) | status, error, retry, children — 로딩·오류·정상 화면 |
| [Empty](src/components/States.jsx) | title, children — 검색 결과 없음, 없는 상세·주소 안내 |

## 3. React 학습 내용과 구체적인 구현 사례

### 3-1. props와 state: 데이터를 어디에 둘 것인가?

props는 부모에게 전달받는 값이며, state는 컴포넌트가 관리하는 변경 가능한 상태입니다. 여러 화면에서 필요한 게임 목록은 App에서 커스텀 훅으로 관리하고 각 페이지에 props로 전달합니다. 폼 입력, 검색 조건, 확대처럼 해당 화면에서만 사용하는 값은 개별 컴포넌트에 둡니다.

예를 들어 목록과 책가도는 같은 games를 받지만 검색 조건은 각 화면에서 독립적으로 관리합니다. 상세 화면은 [GameDetail.jsx](src/pages/GameDetail.jsx)의 useParams로 주소의 ID를 가져와 이미 조회된 게임 목록에서 찾습니다. 별도로 상세 데이터를 다시 요청하지 않습니다.

### 3-2. 폼 입력과 이벤트: controlled input

[GameForm.jsx](src/pages/GameForm.jsx)의 실제 입력 요소입니다.

```jsx
<input id="title" value={form.title}
  aria-invalid={!!errors.title}
  onChange={e => update('title', e.target.value)} />
```

게임명을 입력하면 onChange가 실행되고 update 함수가 form의 state를 변경합니다. React는 변경된 값을 다시 화면에 표시합니다. 상자 크기나 색상을 변경하면 같은 form을 전달받는 미리보기에도 반영됩니다.

제목을 비워 저장하면 [validateGame](src/lib/games.js)이 “한글 게임명을 입력해 주세요.”라는 오류를 반환하며, FormField에서 표시합니다. 검증을 통과하면 버튼이 “저장 중…”으로 바뀌고 중복 제출을 막습니다. 요청에 실패하면 “저장하지 못했습니다.”라는 안내를 표시하고 입력값을 유지합니다.

### 3-3. useEffect와 비동기 데이터 조회

[useRemoteGames.js](src/hooks/useRemoteGames.js)의 초기 조회 코드입니다.

```jsx
useEffect(() => {
  let cancelled = false;
  load(() => cancelled);
  return () => { cancelled = true; };
}, [load]);
```

useEffect는 화면이 렌더링된 후 실행됩니다. 컴포넌트가 마운트될 때와 load의 참조가 변경될 때 조회를 실행합니다. load는 useCallback으로 관리하며, 정리 함수는 이전 효과의 요청 결과가 나중에 상태에 반영되는 것을 방지합니다. 네트워크 요청 자체를 취소하는 것은 아닙니다.

조회 전에는 loading, 성공하면 games와 ready, 실패하면 error 상태를 설정합니다. StatePanel은 이 상태에 맞는 화면을 표시하고, 다시 시도 버튼은 load를 재호출합니다.

### 3-4. Supabase CRUD와 상태 갱신

[useRemoteGames.js](src/hooks/useRemoteGames.js)와 [supabaseGames.js](src/lib/supabaseGames.js)로 데이터 요청과 상태 갱신을 분리했습니다.

```mermaid
flowchart LR
 A["등록·수정 폼"] --> B["입력 이벤트와 검증"]
 B -->|성공| C["Supabase 저장 요청"]
 B -->|실패| D["필드 오류 표시"]
 C -->|성공| E["공유 games 상태 갱신"]
 E --> F["목록·책가도 렌더링"]
 C -->|실패| G["오류 표시·이전 데이터 유지"]
```

- 등록: 입력값 검증 → 원격 insert → games 배열에 추가 → 목록으로 이동.
- 조회: 원격 select → 공유 목록 갱신 → 목록에서 해당 ID를 선택해 상세 표시.
- 수정: 원격 update → 해당 게임만 새 값으로 교체 → 상세 화면으로 이동.
- 삭제: 두 단계 확인 → 원격 delete → 배열에서 해당 게임 제거 → 목록으로 이동.

실제 코드에서는 DB 요청이 성공한 뒤 setGames를 호출하므로 저장에 실패한 게임이 성공한 것처럼 목록에 나타나지 않습니다. 별도 서버를 구축하지 않고 React 학습에 집중하기 위해 Supabase를 선택했습니다.

### 3-5. 사용자 이벤트에 따른 렌더링 사례

| 사용자 행동 | 변경되는 상태 | 화면 결과 |
|---|---|---|
| 목록에서 Azul 검색 | useFilters의 filters.query | 조건에 맞는 게임과 결과 수 표시 |
| 일치하지 않는 검색어 입력 | filters.query | “조건에 맞는 게임이 없습니다.” 및 전체 보기 버튼 |
| 등록 폼에서 상자 색상 변경 | form.boxColor | 상자 미리보기 색상 변경 |
| 게임 저장 성공 | App에서 사용하는 games | 목록과 책가도에 반영 |
| 테마 버튼 클릭 | ThemeContext의 dark | 전체 화면의 라이트/다크 모드 변경 |


### 3-6. Supabase를 선택한 이유와 실제 연동 과정에서 해결한 문제 (평가 항목 #16)

Firebase와 Supabase 모두 별도의 백엔드 서버를 구축하지 않고 React에서 원격 CRUD를 구현할 수 있습니다. 이 프로젝트에서는 게임 ID, 소장자 ID, 진열 순서를 관리하고 최초 목록 등록과 백업 복원을 안정적으로 처리해야 했기 때문에 다음 기준으로 비교했습니다.

| 비교 기준 | Supabase (선택) | Firebase (Cloud Firestore) |
|---|---|---|
| 데이터 구조 | PostgreSQL의 테이블·행, 기본키·제약조건과 JSONB | NoSQL의 컬렉션·문서, 유연한 필드 구조 |
| 사용자별 접근 제어 | Supabase Auth + 행 단위 보안 정책(RLS) | Firebase Auth + Firestore Security Rules |
| 이 프로젝트에 적용 | 소장자 ID와 게임 ID를 복합 기본키로 관리하며 중복을 방지하고 SQL 함수로 초기화·복원을 처리 | 사용자별 문서 경로 및 문서 ID, 보안 규칙, 쓰기 작업을 설계하는 대안 |

**선택 이유:** 기존 JSON 형태의 게임 정보를 PostgreSQL의 JSONB로 유지하면서 소장자 ID와 게임 ID의 관계 및 고유성을 SQL 제약조건으로 관리할 수 있었습니다. 따라서 기존 소장 목록의 중복 방지·보존과 React의 비동기 CRUD 학습을 함께 구현하기에 적합했습니다. Firebase는 비교 검토한 대안이며 실제 연동하거나 성능·비용을 비교 실험하지는 않았습니다.

#### 연동 과정에서 겪은 어려움과 해결 방법

| 문제 또는 설계상 난점 | 원인과 해결 방법 | 실제 코드·검증 근거 |
|---|---|---|
| 기존 방문자의 제7폭 이후 게임이 보이지 않음 (실제 발생) | 기존 게스트의 초기화가 이미 완료되어 확대된 기본 목록이 자동 등록되지 않았습니다. 기존 게임을 전부 덮어쓰는 대신 기본 목록의 80% 이상을 보유한 미확장 컬렉션에 누락된 추가 게임만 병합하고, 소장자별 적용 기록으로 반복 추가를 막았습니다. | [expansion.js](src/lib/expansion.js), [개발 이력: 12/26 기존 방문자 자동 확장](docs/DEVELOPMENT-HISTORY.md). 당시 단위 테스트 35/35 통과 |
| 익명 방문자 간 데이터가 섞이거나 새로고침 때 중복 생성될 위험 | 기존 세션을 먼저 확인하고 없을 때만 익명 인증을 실행합니다. 중복 인증 요청은 sessionPromise로 공유합니다. DB의 RLS는 auth.uid()와 owner_id가 같은 행에만 접근을 허용하고 복합 기본키로 같은 소장자의 동일 게임 중복을 방지합니다. | [supabaseGames.js](src/lib/supabaseGames.js), [schema.sql](supabase/schema.sql). 실제 원격 CRUD·다른 게스트 간 데이터 격리 확인 |
| 사용자가 모든 게임을 삭제해도 다시 기본 목록이 채워지거나 복원 도중 일부 데이터만 저장될 위험 | 게임 수 대신 별도 zozo_collections 초기화 기록을 사용합니다. zozo_initialize는 최초 한 번만 기본 데이터를 넣으며, zozo_replace는 삭제와 삽입을 동일 SQL 함수의 트랜잭션에서 처리합니다. | [schema.sql](supabase/schema.sql), [Supabase 연동 검증 기록](SUPABASE-설정.md) |
| 네트워크 요청 실패와 배포 환경 설정 | 조회 실패 시 기존 DB를 초기화하지 않고 error 상태와 다시 시도 버튼을 제공합니다. 저장은 원격 요청 성공 후에만 React 상태를 갱신합니다. 로컬 .env와 GitHub Actions Secrets를 분리하고 배포 빌드 전에 필수 환경변수를 검사합니다. | [useRemoteGames.js](src/hooks/useRemoteGames.js), [배포 워크플로](.github/workflows/pages.yml). [상태 실패 시험](https://github.com/zozo2026co/zozo-boardgame-library/actions/runs/52476090749) 및 [실제 원격 배포 검사](https://github.com/zozo2026co/zozo-boardgame-library/actions/runs/52474257856) |

**학습한 점:** 데이터 조회·변경과 React 화면 갱신은 별개이며, 브라우저 화면에서 데이터를 숨기는 것만으로 DB 권한을 보장할 수 없습니다. 비동기 요청의 성공·실패에 따라 상태를 변경하고 실제 데이터 접근 제한은 RLS에서 처리해야 합니다. 익명 계정과 브라우저의 연결이 끊어질 경우 같은 소장품을 자동으로 가져오지 못하는 한계는 JSON 백업·복원으로 보완했습니다.

공식 참고 자료: [Supabase 행 단위 보안](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Firebase 데이터 모델](https://firebase.google.com/docs/firestore/data-model) · [Firestore 보안 규칙](https://firebase.google.com/docs/firestore/security/get-started)

## 4. 보너스 과제

| 항목 | 구현 상태 | 실제 근거 |
|---|---|---|
| 전역 상태 | 완료 | [ThemeContext.jsx](src/context/ThemeContext.jsx): Context로 테마 공유, useEffect로 문서와 localStorage 동기화 |
| 성능 최적화 | 완료 | [useFilters.js](src/hooks/useFilters.js): useMemo로 games 또는 filters가 바뀔 때 검색 결과 재계산. 책가도 배치에도 useMemo, 조회 함수에 useCallback 적용 |
| 인증 및 보호 라우트 | 부분 구현 | Supabase Auth의 익명 로그인과 RLS로 사용자별 소장 목록을 분리. 별도의 로그인 화면과 React 보호 라우트는 미구현 |

보너스 과제는 세 항목을 모두 완료해야 인정되므로 현재 전체 완료 조건은 충족하지 않습니다. 성능 최적화는 메모이제이션 적용을 기준으로 하며, 성능 향상 수치를 별도로 측정하지는 않았습니다.

## 5. 실행 및 배포

**기술 스택:** React 19, React Router 7, JavaScript, Vite 7, Supabase JS 2 / PostgreSQL, CSS, GitHub Actions, GitHub Pages.

Node.js 22.12 이상 또는 24 LTS를 권장합니다.

```bash
git clone https://github.com/zozo2026co/zozo-boardgame-library.git
cd zozo-boardgame-library
npm ci
```

[Supabase 설정 안내](SUPABASE-설정.md)에 따라 본인의 Supabase 프로젝트에 스키마와 익명 인증을 설정합니다. `.env.example`을 `.env`로 복사하고 본인 프로젝트의 값을 입력합니다.

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

```bash
npm run dev       # 개발 서버 실행
npm test          # 자동 테스트
npm run build     # 배포용 파일 생성
npm run preview   # 빌드 결과 확인
```

환경변수 파일은 .gitignore로 제외합니다. 프런트엔드는 공개용 publishable key만 사용하며 비밀 키는 커밋하지 않습니다. GitHub Actions Secrets에 배포용 환경변수를 설정합니다. `VITE_DATA_MODE=local`은 로컬 시험용이며, 제출 서비스는 Supabase 원격 모드입니다.

## 6. 평가자 시연 방법

1. [배포 사이트](https://zozo2026co.github.io/zozo-boardgame-library/)에서 1~10폭을 넘겨 보고 게임 상자를 선택해 상세 정보를 확인합니다.
2. 소장 목록에서 Azul을 검색한 뒤, 존재하지 않는 제목을 검색해 빈 상태와 전체 보기 기능을 확인합니다.
3. 게임 등록에서 제목을 비워 제출하여 필수값 오류를 확인합니다. 그 후 “평가용 테스트 게임”이라는 새 게임을 등록하고 상세 화면을 엽니다.
4. 해당 테스트 게임의 제목·소개·난이도를 수정한 뒤 새로고침하여 저장 여부를 확인합니다. 목록에서 삭제 → 계속 → 최종 삭제 순서로 테스트 게임만 삭제합니다. 기존 소장품은 변경하지 않습니다.
5. 라이트/다크 모드를 전환하여 새로고침 후 유지되는지 확인합니다. 백업 페이지와 잘못된 주소 `#/not-found-test`도 확인할 수 있습니다.

## 7. 최종 테스트 결과 (2026.12.29)

| 테스트 | 결과 |
|---|---|
| 자동 테스트·빌드 | 71/71 통과, GitHub Pages 배포 성공 |
| 실제 배포 사이트 CRUD | 4/4 통과. 임시 게임 등록→조회→수정→새로고침→삭제 |
| 소장 목록 보존 | 독립 테스트 게스트에서 임시 게임 삭제 후 기존 수량으로 복원, 1~10폭 유지 |
| 폼 | 필수값 오류와 제출 중 버튼 비활성화 확인. 저장 실패 시 입력 유지·버튼 재활성화 확인 |
| 로딩·빈 상태 | 로딩 안내 및 결과 0건 표시, 전체 보기로 복귀 확인 |
| 오류·재시도 | 6개 데이터 라우트에서 오류 안내, 다시 시도 후 정상 응답 복구 확인 |
| 라우팅 및 기타 기능 | 7개 기능 라우트와 Not Found, 검색·필터, 테마 유지 확인 |
| 신규 게스트 | 기준 목록 228종, 책가도 1~10폭, 상세 사진·정보 및 새로고침 유지 확인 |

실제 배포 사이트에서 CRUD와 화면 이동을 검증했고, 네트워크 장애 및 저장 실패는 별도 테스트 환경에서 Supabase 응답을 모의해 확인했습니다. 운영 DB에 장애를 발생시키거나 기존 소장품을 변경하지 않았습니다.

- [자동 테스트·빌드·배포 로그](https://github.com/zozo2026co/zozo-boardgame-library/actions/runs/52474257856)
- [로딩·오류·빈 상태 및 저장 실패 테스트 로그](https://github.com/zozo2026co/zozo-boardgame-library/actions/runs/52476090749)
- [상태 검증 테스트 코드](https://github.com/zozo2026co/zozo-boardgame-library/blob/audit/final-state-20261229/tests/final-state-audit.py)

### 이용 및 정보 안내

기준 목록은 228종이며 개인별 등록·삭제에 따라 수량이 달라집니다. 독립 CRUD 테스트 당시 기존 게스트는 227종으로 시작했고, 임시 등록 후 228종, 삭제 후 원래의 227종으로 복원했습니다. 224종에 요약 규칙이 제공되며, 아낄란티스·해녀 미니 확장·낚시왕·북한말 맞히기 놀이감의 상세 규칙과 그래비트랙스 소개는 추가 확인 대상입니다. 외부 참고 사진은 실제 판본과 다를 수 있습니다. 익명 계정은 브라우저에 연결되므로 기기 이동 시 JSON 백업·복원을 이용하세요.

[개발 이력](docs/DEVELOPMENT-HISTORY.md)
