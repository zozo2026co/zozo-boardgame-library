# ZOZO Boardgame Library — 보드게임 책가도

Codyssey Mission 1-2 | React SPA | Version 2.0 (Supabase 원격 CRUD)

단청과 채색 민화의 섬세한 먹선, 전통 소품을 현대적인 보드게임 컬렉션 관리와 결합한 싱글 페이지 앱입니다. 여섯 민화의 배색과 문양을 유지하며 상자 모양에 맞게 수정하고 게임 상자에 데이터 기반의 클릭 영역과 한글·영문 제목을 연결합니다. 기본 22개씩 여섯 폭, 이후 20개씩 여러 폭으로 나눠 표시하며 200종 규모도 지원합니다. 좁은 화면에서는 확대 진열을 좌우로 감상하거나 전체 그림을 볼 수 있습니다. 검색 결과는 별도의 게임 상자 화면으로 표시합니다. 제1폭 채색 화조는 원형 도블, 사각 틴 하나비·트위글스, 작은 카드 상자를 구분하며 제2폭 석록 청화는 단청·대나무·국화와 청화백자를 중심으로 차별화했습니다. 현재 132종은 고정 작품 여섯 폭에 22종씩 배치됩니다. 새 게임 또는 사용자가 상자 형태나 크기를 바꾼 소장품은 7폭 이상의 데이터 기반 진열장에 표시되므로 다른 게임의 위치가 뒤바뀌지 않습니다. 각 폭의 그림은 실제 제품 디자인이 아닌 전시용 재해석입니다. 상자 형태는 제품 이미지 및 소장 사진의 시각적 분류를 참고하고 크기 비율은 미술적 근사치입니다. 게임 상자 색상·크기·난이도는 전시용 분류이며 공식 지표나 실제 박스의 정확한 재현이 아닙니다. 가로 상자, 정면 상자, 원형·사각 틴케이스로 배치합니다. 현재의 상자 그림은 실물 사진이 아닌 전시용 디자인입니다. 초기 66종의 상세 화면은 외부 제품 이미지와 출처를 연결합니다(65종의 이미지). 추가 66종은 제품 이미지와 규칙 확인 중이며 화면에 미등록 상태를 표시합니다. 포트레이얼은 제품 판본 출처만 연결했으며 이미지 미등록입니다. 외부 이미지가 차단되면 오류 안내와 출처 링크를 보여줍니다. 소장판과 참고 판본이 다를 수 있습니다. 자신이 등록한 사진이 우선하며, 수정 화면에서 추가할 수 있습니다.

## 평가 전 핵심 학습 (V2.0)

- **SPA / 라우팅:** React의 HashRouter로 URL 해시가 바뀌면 전체 페이지를 새로 불러오지 않고 해당 컴포넌트만 렌더링합니다. GitHub Pages에서 서버측 라우팅 설정 없이 사용할 수 있습니다.
- **동적 라우트:** 책가도의 상자는 `/games/:id` 링크입니다. GameDetail에서 useParams로 ID를 읽고 배열에서 소장품을 찾습니다.
- **데이터 분리:** `public/games.json`은 초기 소장품 목록, `useRemoteGames`는 Supabase 연동과 원격 CRUD, `useGames`는 로컬 검증·이전 버전 보존을 담당합니다. `src/data/gameDetails.js`는 출처가 있는 읽기 전용 인원·연령·시간·간단한 룰입니다. 같은 ID로 조회하되 저장된 소장 정보를 덮어쓰지 않습니다. 신규 게임의 참고 정보가 없으면 미등록 상태를 표시합니다.
- **컴포넌트 / 커스텀 훅:** RuleSummary는 규칙 표시를 담당하고, useFilters는 검색·분류·난이도 로직을 재사용합니다. useGames는 데이터 상태·저장을 담당합니다.
- **CRUD:** Create(등록), Read(목록/상세), Update(소장 이름·분류·사진 등 수정), Delete(두 단계 확인 삭제). 출처에 근거한 규칙 정보는 사용자의 확정에 따라 읽기 전용입니다.
- **검증:** npm test는 데이터·검색·폼·CRUD·조회 분리를 점검합니다. 브라우저 테스트는 링크, 오류/빈 상태, 새로고침 후 저장, 반응형, 200종 페이지 전환을 확인합니다.
- **한계와 확장:** 원격 모드에서는 Supabase에 게임 목록을 저장하지만 익명 게스트 계정은 브라우저 변경 시 접근이 어려우므로 JSON 백업을 이용합니다. 로컬 시험 모드는 브라우저에만 데이터를 저장합니다. 소장 목록의 백업·복원 메뉴에서 JSON 파일을 내보내거나 가져올 수 있습니다. 데이터의 판본 차이는 참고 자료 및 주석을 확인하세요. 200종은 구조 검증을 마쳤고 실소장 목록 및 규칙은 단계적으로 작성합니다.

로컬 시험 모드의 기존 저장 목록은 v1.8 전환 시 이전 카탈로그 버전에 맞춰 새로운 22종(v1.5 이전 26종, v1.3 이전 46종)만 중복 없이 추가하고 기존 소장품 수정·삭제를 보존합니다. 브라우저 저장이 실패하면 원래 목록을 계속 사용합니다.

## 실행 방법 (Windows PowerShell / VS Code)

Node.js 22.12 이상 또는 24 LTS 권장. React 19, Vite 7, React Router 7, Supabase JS 2, 순수 CSS, Node Test Runner 및 Playwright.

### 원격 연결 (제출 필수)

`supabase/schema.sql`을 새 Supabase 프로젝트 SQL Editor에서 한 번 실행하고, Authentication에서 Anonymous Sign-Ins를 활성화합니다. `.env.example`을 복사해 `.env`를 만든 뒤 프로젝트 URL과 **publishable key**를 입력합니다. Dashboard의 service_role/secret key는 클라이언트에 넣지 않습니다. 실제 Supabase 프로젝트 연결 및 CRUD·게스트 격리는 검증 완료했습니다. GitHub Pages 공개 배포 및 공개 사이트 원격 CRUD 검증도 완료했습니다. 자세한 절차는 `SUPABASE-설정.md` 참조.

명시적인 로컬 시험 모드만 사용하려면 PowerShell에서 `$env:VITE_DATA_MODE="local"` 후 `npm run dev`를 실행합니다. 제출 빌드에서는 이 값을 설정하지 않습니다. 로컬 게임 자료는 기존 JSON 백업으로 원격 목록에 옮길 수 있습니다.

```powershell
npm ci
npm run dev
```

터미널에 표시되는 로컬 주소를 열면 됩니다.

```powershell
npm test
npm run build
npm run preview
```

## 평가 항목

| 항목 | 구현 |
|---|---|
| React SPA, 라우트 5개 이상 | HashRouter로 7개 기능 라우트 + 404 |
| CRUD | 새 게임, 목록/상세, 수정, 두 단계 확인 삭제 |
| 데이터 저장 | 최초 public/games.json fetch, 이후 Supabase 원격 CRUD (실제 연결 검증 완료) |
| 로딩/오류/빈 상태 | StatePanel, Empty, 재시도, 명시적 초기 목록 복구 |
| 폼 검증 | 필수 한국어·원어 제목, 중복, 분류/난이도/색상/이미지 검사 |
| 커스텀 훅 | useRemoteGames, useGames, useFilters |
| 디렉터리 구조 | pages / components / hooks / lib |
| 반응형 | 모바일 우선, 520px/850px 미디어 쿼리 |
| 추가 기능 | 다크 테마 유지, 사진 등록, 복합 검색 |
| 배포 | GitHub Actions Pages workflow 실행 성공, 공개 URL 검증 완료 |

## 라우팅

| 경로 | 화면 |
|---|---|
| `#/` | 책가도 |
| `#/games` | 소장 목록 |
| `#/games/new` | 게임 등록 |
| `#/games/:id` | 게임 상세 |
| `#/games/:id/edit` | 게임 수정 |
| `#/backup` | JSON 백업·복원 |
| `#/about` | 프로젝트 소개 |
| 기타 | 404 안내 |

HashRouter를 사용해 GitHub Pages처럼 별도 서버 라우팅이 없는 정적 호스팅에서도 상세 경로를 새로 고침할 수 있습니다. Vite의 base를 './'로 지정해 저장소 하위 경로에서도 자산을 불러옵니다.

## 주요 코드

```
public/
  games.json             초기 게임 132종
  images/                책가도 디자인 구상 이미지
src/
  App.jsx                라우트 구성 및 공유 데이터
  main.jsx               React 진입점
  components/            레이아웃, 필터, 게임 상자, 상태 안내
  pages/                 7개 기능 라우트 화면
  hooks/
    useGames.js          데이터 로드, 저장, 오류 상태
    useFilters.js        검색/복합 필터
  lib/games.js            순수 데이터 처리 및 폼 검증
  styles.css             라이트/다크, 반응형 책가도
tests/
  games.test.js          단위 테스트
  browser-check.py       선택적 Playwright 브라우저 점검
.github/workflows/
  pages.yml               검증·빌드·Pages 배포
```

### 데이터 흐름

게임 목록 → useRemoteGames 훅으로 관리 → 페이지 컴포넌트 props 전달 → 사용자 이벤트 → validateGame → Supabase 요청 → 성공 시 React 상태 변경 → UI 재렌더링. 실패 시 오류 표시, 기존 상태 보존.

- 최초 fetch는 비동기이며 로딩 화면, 응답 오류/저장 데이터 오류는 오류 화면으로 표시합니다.
- localStorage 쓰기가 실패하면 목록을 먼저 바꾸지 않고 폼 또는 상세 화면에 오류를 표시합니다.
- useFilters는 useMemo로 원본 데이터나 검색 조건이 변경될 때 결과를 계산합니다.
- 이미지 크기는 파일당 1MB 제한입니다. localStorage는 브라우저별 용량 한계가 있어 전체 컬렉션의 사진을 등록할 때 IndexedDB 또는 백엔드 저장 방식으로 확장할 예정입니다.
- 로컬 저장 데이터는 해당 브라우저와 사이트에서만 유지됩니다. 브라우저 저장소 초기화 시 사라질 수 있으며 다른 기기와 자동 동기화되지 않습니다. 소장 목록의 백업·복원 메뉴에서 JSON 파일을 내보내거나 가져올 수 있습니다.

### 테스트

`npm test`: 초기 데이터, 한글/영어 검색, 복합 필터 및 빈 결과, 유효성 검사, CRUD, 잘못된 저장 데이터 검증.

브라우저 점검은 빌드 결과를 기준으로 Chromium에서 수동 기능 및 자동 스크립트로 수행했습니다. 등록→상세→수정→새로고침→2단계 삭제, 검색, 빈 결과, 테마, 390px 모바일 가로 넘침, 깨진 저장 데이터의 복구를 검증합니다.

선택 테스트 실행: Python Playwright와 Chromium 설치 후 서버를 별도로 실행하고 `python tests/browser-check.py`를 실행합니다. 기본 브라우저 경로는 Linux /usr/bin/chromium이며 CHROMIUM_PATH 환경변수로 바꿀 수 있습니다.

## GitHub Pages 배포

1. GitHub에 새 공개 저장소 `zozo-boardgame-library` 생성 (README 자동 추가 없이 빈 저장소 권장).
2. 이 프로젝트 폴더에서 PowerShell 실행.

```powershell
git init
git add .
git commit -m "Complete Mission 1-2 boardgame library"
git branch -M main
git remote add origin https://github.com/zozo2026co/zozo-boardgame-library.git
git push -u origin main
```

3. 저장소 Settings → Pages → Build and deployment → Source에서 GitHub Actions를 선택합니다.
4. Actions의 Deploy React SPA to GitHub Pages 워크플로 실행이 실패했거나 아직 실행되지 않았다면 Run workflow를 선택합니다.
5. Actions 배포가 성공한 뒤 Settings → Pages에 표시된 실제 URL을 확인합니다.

**제출 URL:** https://zozo2026co.github.io/zozo-boardgame-library/

**소스:** https://github.com/zozo2026co/zozo-boardgame-library

**최초 배포 테스트 기록:** https://github.com/zozo2026co/zozo-boardgame-library/actions/runs/51289356916

기존 포트폴리오에는 배포 URL 확인 후 링크를 추가합니다. 기존 소스는 이번 작업에서 변경하지 않습니다.

## 다음 버전

전체 게임 데이터 확충, 실제 소장판 사진, 제7폭 이상의 개별 회화 배경, 고급 수업 필터, 컬렉션 연대기, 저장 데이터 백업/동기화 확장.

### V1.5 상자 배치
- boxProfiles.js: 원형 틴 / 사각 틴 / 정사각형 / 직사각형과 상대적인 크기 분류.
- paintedLayouts.js: 두 작품의 고정 ID-위치 매핑, 삭제된 자리 비우기, 변경 및 신규 게임을 위한 확장 진열장.
- 200종 데이터는 10폭으로 확인: 최초 3폭은 민화, 이후 7폭은 데이터 기반 진열장. 별도 민화 제작은 추후 작업.
- 실제 박스 치수를 측정한 것은 아니며 판본 차이와 장식용 상자가 존재한다.

### v1.6 — 소장품 44종
- 제1폭에 테라포밍 마스(대형, 붉은 화성과 천문도)와 스트림스(소형, 숫자 타일과 조각보)를 추가했습니다.
- 제2폭에는 메트로(철로와 기차)와 해녀(제주 바다와 물결)를 추가했습니다.
- 22종씩 2폭을 유지하고, 네 게임의 한글·영문 이름과 읽기 전용 규칙 및 제품 이미지 출처를 연결했습니다.
- 상자 크기는 상대적 분류이고 참고 제품 사진의 판본과 소장품은 다를 수 있습니다.

### v1.7 — 제2폭 문양 절제
- 메트로는 기차를 생략하고 나전·창살처럼 이어지는 기하학적 노선 문양으로 표현합니다.
- 해녀는 인물의 직접적 묘사 대신 파도와 해양 소품으로 상징화합니다.
- 제1폭과 44종의 목록 및 기능은 그대로 유지합니다.

### v1.8 — 청금 모란 제3폭과 소품 변주
- 이전 44종을 보존하고 사진에서 확인한 22종을 추가, 총 66종·3폭.
- 제2폭과 제3폭 소품을 각각 다른 화병·장식으로 변주하고 상자 위치는 유지했습니다.
- 200종 확장은 3폭의 작품과 7폭의 추가 진열장으로 검사합니다.

### v1.9 — 6폭 132종 통합 및 소장 자료 JSON 백업
- 제4폭 진홍 금채, 제5폭 자운 화초, 제6폭 비취 매화의 고정 위치 66개를 추가했습니다. 기존 자료는 보존합니다.
- 제1폭 매직 폴드, 제5폭 딕싯 본판과 기념일 확장판 인접 배치.
- 이전 카탈로그 버전 4(v1.8)의 66종 수정/삭제는 존중하고 새 66종만 병합합니다.
- 추가 게임 상세의 규칙과 실물 제품 사진은 검토 전 상태로 표시합니다. 분류 및 난이도·색상·상자 형태는 현재 임시 전시용 분류입니다.
- 소장 목록 > 백업·복원에서 JSON 다운로드, 신규 게임만 병합, 전체 복원을 제공합니다. 전체 복원은 현재 목록 다운로드와 명시적인 사용자 확인 뒤에만 가능하며 백업 당시의 데이터로 교체합니다.
- JSON 백업은 브라우저의 game 목록과 사용자 등록 이미지이며, 민화 원본 및 소스 코드와는 별개입니다. 기기 간 이동은 소스 ZIP과 JSON 백업 각각 보관합니다.
- React 학습: useState로 import 미리보기·오류·확인 상태 관리, File API와 Blob으로 데이터 이동, 검증 및 병합 로직을 src/lib/backup.js로 분리, 커스텀 훅 useGames의 persist/restore로 localStorage 상태와 화면을 동기화.
- 테스트: npm test, npm run build, tests/six-panel-check.py, tests/browser-check.py, tests/detail-check.py, tests/scale-check.py, tests/backup-check.py. 200종 확인 시 6폭 민화 + 4폭 추가 진열입니다.
- 다른 PC에서 이어가기: Node.js/npm이 설치된 상태에서 ZIP 압축 해제 후 VS Code로 zozo-boardgame-library 폴더 열기, 터미널에서 npm ci → npm run dev, 출력된 localhost 주소 열기. 코드 수정 전 npm test. ZIP에 node_modules는 제외되며 npm ci로 재설치합니다. 이후 v2.0에서 GitHub Pages 배포를 완료했습니다.


## v2.0 공개 배포 확인 (2026-12-23)

- GitHub Actions: npm ci, npm test (21/21 통과), 원격 환경변수 빌드 및 Pages 배포 성공.
- 실제 Supabase 연결 시험: 초기 132종, 임시 레코드 등록·조회·수정·삭제, 게스트 간 데이터 격리 확인. 기존 목록 보존.
- 실제 공개 사이트 브라우저 시험: 로딩 안내 → 132종 조회 → 등록 시 한글·원어 제목 필수 오류 → 임시 게임 등록 후 133종 → 상세 라우트 → 수정 → 새로고침 후 수정 내용 유지 → 두 단계 확인으로 임시 게임만 삭제 → 132종 복귀.
- 검색: 카르카손 1/132종, 일치하지 않는 검색 0/132종 및 빈 상태 안내. 백업 페이지에서 132종 표시 및 내보내기/불러오기 UI 확인. 미등록 경로의 Not Found 안내 확인.
- 민화 제1~6폭의 페이지 전환 및 이미지 로딩 확인. 최초 배포의 코드 커밋: `a9d7ab9`.
- 실제 원격 장애 유도는 하지 않았습니다. 오류 및 백업 복원 로직은 이전 로컬/모의 테스트와 단위 테스트에서 검증했습니다.
- 익명 게스트별 데이터가 보존되지만 다른 브라우저와 계정이 자동 연동되지는 않습니다. JSON 백업을 별도로 보관해 이동합니다. 인증 강화 및 실물 이미지·룰 검증은 이후 확장 사항입니다.


## v2.1 — 작품 감상 중심 반응형 갤러리

- 기본 화면은 원본 비율의 그림 전체를 화면 높이에 맞춰 표시합니다. 검색은 접이식이며 소장 목록에서 관리할 수 있습니다.
- PC/태블릿/모바일 세로·가로 화면에서 그림과 제목의 위치를 함께 유지합니다. 확대 모드는 내부 스크롤을 지원하며 전체 감상 모드는 좌우 밀기, 화살표와 폭 선택으로 전환합니다.
- 모바일 메뉴와 검색, 확대 모드는 React state로 관리합니다. 인접 폭은 미리 요청하고 이미지 로드 전에는 제목을 표시하지 않습니다.
- `tests/gallery-check.py`는 GitHub Actions에서 로컬 시험 데이터로 화면 크기, 6폭 132개 링크, 검색, 상세, 확대 및 모바일 메뉴를 점검합니다. 원격 데이터 및 민화 원본은 수정하지 않았습니다.
