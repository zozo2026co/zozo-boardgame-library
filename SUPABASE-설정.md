# ZOZO 2.0 — 원격 CRUD 설정 및 평가
## 2026-12-23: 실제 Supabase 프로젝트 연결 및 CRUD 검증 완료
서울 리전 무료 프로젝트에서 SQL 실행, 익명 인증 활성화, 실제 132종 초기화·조회·등록·수정·테스트 게임 삭제·방문자 격리 통과. 배포는 아직 별도 검증 필요.
원격 설계: 방문자별 게스트 계정, RLS로 본인 데이터만 CRUD. 각 게스트의 첫 접속 때 기본 132종을 한 번만 등록. 모든 게임을 지워도 다시 초기화되지 않습니다. 기존 로컬 목록은 이전 버전에서 JSON으로 내보내기 후 새 원격 모드에서 병합/복원할 수 있습니다. 이 방식은 이메일 로그인 이전의 과제용 구조입니다.

## 설정 순서
1. Supabase Dashboard에서 무료 프로젝트를 생성(이름 예: zozo-boardgame-library). 계정 로그인과 프로젝트 생성은 소유자가 승인.
2. Authentication에서 Anonymous Sign-Ins 활성화. 데모는 RLS로 컬렉션 분리; 공개 장기 운영 시 CAPTCHA·남용 방지 추가.
3. SQL Editor에서 `supabase/schema.sql` 실행(최초 1회; 테이블 삭제 명령 없음). SQL 결과 확인.
4. Project URL과 publishable key만 `.env`에 설정. secret/service_role key, DB 비밀번호는 공유하거나 코드에 넣지 않음.
5. `npm ci`, `npm run dev`. 기본 원격 모드. 오류 발생 시 화면 재시도.
6. 평가용 신규 게임 생성 → 상세 → 수정 → 새로고침 → 삭제 → 목록 갱신. Supabase Table Editor에서 데이터 저장 확인. 별도 브라우저 세션에서 목록이 분리되는지 확인.
7. 새 GitHub 저장소 생성 후 소스 코드 푸시. 기존 portfolio는 변경하지 않음. Settings → Secrets and variables → Actions에서 `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`를 Repository secrets로 등록. Pages Source=GitHub Actions. 워크플로가 테스트/빌드/배포 실행.
8. 공개 URL에서 6의 전 과정을 다시 수행하고 GitHub URL과 함께 제출.

## 학습 포인트
- useEffect에서 최초 조회, useRemoteGames의 로딩/성공/실패 상태를 StatePanel에 props로 전달.
- 폼의 controlled input, 검증, await, 저장 중 버튼 비활성화 후 성공해야 화면 이동.
- 게임별 CRUD: Supabase의 select, insert, update, delete. 성공 결과 이후 상태가 변함.
- 초기화/전체 백업 복구 SQL 함수는 한 트랜잭션으로 처리하여 부분 복구를 예방.
- React 렌더링과 데이터베이스 권한(RLS)은 별개. 브라우저용 publishable key는 번들에 포함될 수 있으므로 RLS가 실제 데이터 보호 수단.
- 익명 세션은 현재 브라우저에 연결. 브라우저 초기화나 다른 기기에서 같은 계정 자동 연결은 지원하지 않음. JSON 백업을 활용.
