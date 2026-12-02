# AGENTS.md — muse-planner 작업 규칙

이 문서는 Antigravity 및 AI 에이전트가 `muse-planner` 저장소에서 코드를 수정할 때 따라야 하는 기본 작업 규칙입니다.

---

## 1. 저장소 구조 및 Git 브랜치 · 배포 워크플로우

### 저장소 구조
`<프로젝트-루트>/muse-planner/main/` 단일 로컬 저장소에서 작업하며, 별도의 Git worktree는 사용하지 않습니다.

- **`main` 브랜치는 항상 배포 가능한 기준 상태로 유지**: 기능 개발이나 코드 수정은 `main` 브랜치에 직접 커밋하지 않고, 작업 브랜치를 분화해 진행합니다.

### 기본 작업 흐름 (새 브랜치 → 로컬 검증 → 머지 → 푸시)
기능을 추가하거나 코드를 수정할 때는 아래 순서를 기본 워크플로우로 따릅니다.

1. **작업 전 상태 확인 및 새 브랜치 생성**
   - 코드를 수정하기 전에 현재 브랜치와 워킹 트리 상태를 확인합니다(`git status -sb`, `git branch --show-current`).
   - 작업 시작 전 최신 `origin/main` 기준으로 새 작업 브랜치를 생성합니다.
     ```bash
     git fetch origin
     git switch -c <브랜치명> origin/main
     ```
     - 기능 추가: `feat/<작업-요약>` (예: `feat/dynamic-island-multi-plan`)
     - 버그 수정: `fix/<작업-요약>` (예: `fix/timeline-drag-overlap`)
     - 보안 수정: `security/<작업-요약>` (예: `security/api-token-storage`)
     - 스타일/리팩터링: `chore/<작업-요약>` 또는 `refactor/<작업-요약>`
   - 이미 진행 중인 피처 브랜치 위에서 이어서 수정하는 경우 해당 브랜치를 그대로 사용합니다.
2. **코드 수정 및 버전 자동 반영**
   - 작업 브랜치에서 코드를 수정하고, 아래 **2. 버전 관리 및 업데이트 내역(Changelog) 규칙**에 따라 `js/app.js`의 `APP_VERSION`과 `APP_CHANGELOG`를 갱신합니다.
3. **로컬 최종 검증**
   - 커밋/머지 전에 반드시 로컬에서 문법 검사(`node --check`) 및 필요한 UI/기능 동작 검증(로컬 서버 + Ego Lite 브라우저)을 완료합니다.
4. **`main` 머지, 원격(`origin/main`) 푸시 및 브랜치 정리**
   - 로컬 검증을 통과하면 작업 브랜치에 커밋한 뒤 `main`으로 전환해 최신 원격 상태를 반영하고 머지·푸시한 다음 머지 완료된 로컬 작업 브랜치를 정리합니다.
     ```bash
     # 1) 작업 브랜치 커밋
     git add <수정-파일들>
     git commit -m "<커밋-메시지>"

     # 2) main 전환, 최신화, 머지, 푸시 및 로컬 브랜치 정리
     git switch main
     git pull --ff-only origin main
     git merge <브랜치명>
     git push origin main
     git branch -d <브랜치명>
     ```
   - **안전 가드레일**:
     - `git push --force` 등 원격 이력을 덮어쓰는 강제 푸시는 금지합니다.
     - 로컬 검증 실패, 머지 충돌, 또는 비정상 상태가 발생하면 머지/푸시를 중단하고 원인을 해결하거나 사용자에게 보고합니다.
   - **완료 보고**: 푸시 완료 후 작업 브랜치명, 커밋 해시, 반영된 버전(`APP_VERSION`), 변경 파일 목록, 검증 결과를 요약해 보고합니다.
- **로컬 설정 파일 주의**:
  - `js/config.local.js`, `*.local.js`, `.env`, `.env.*` 등 Git에 포함되지 않은 로컬 설정 파일이 필요한 경우 `js/config.example.js`를 참고해 구성하며, 절대 커밋하지 않습니다.

---

## 2. 버전 관리 및 업데이트 내역(Changelog) 규칙

설정 모달(`#apiModal`)의 앱 버전 표기 및 버전별 업데이트 내역은 **시맨틱 버저닝(`vMAJOR.MINOR.PATCH`)**을 따릅니다.

### 버전 번호 자동 증가 기준
앱 코드(`index.html`, `stats.html`, `css/`, `js/`, `sw.js`, `backend/` 등 실제 서비스/UI에 반영되는 변경)를 업데이트할 때마다 별도 지시가 없어도 변경 성격에 맞춰 **에이전트가 알아서 다음 버전을 카운트**합니다.

- **마지막 숫자 (`PATCH`, 예: `v1.0.0` → `v1.0.1`) — 자잘한 변경**
  - 버그 수정, 오타/문구 수정, 사소한 스타일(CSS)·여백 조정, 동작 변화 없는 리팩터링 및 미세 개선
- **중간 숫자 (`MINOR`, 예: `v1.0.1` → `v1.1.0`) — 기능 추가 또는 기능 변화**
  - 새 기능 추가, 기존 기능의 동작·UX·설정 옵션 변화 또는 확장 (`PATCH`는 `0`으로 초기화)
- **맨 앞 숫자 (`MAJOR`, 예: `v1.1.0` → `v2.0.0`) — 완전 대대적인 개편**
  - 전체 UI/레이아웃·아키텍처 전면 개편, 데이터 구조나 하위 호환성에 큰 영향을 주는 대규모 변경 (`MINOR`, `PATCH`는 `0`으로 초기화)

### 반영 방법 (`js/app.js`)
1. `js/app.js` 상단의 `APP_VERSION` 값을 새 버전 문자열로 갱신합니다. (설정 모달 헤더 `#appVersionBadge` 및 푸터 `#settingsFooterVersion`에 자동 반영됨)
2. `js/app.js` 상단의 `APP_CHANGELOG` 배열 **맨 앞(인덱스 0)**에 새 버전 항목을 추가합니다.
   ```js
   {
     version: "v1.1.0",
     date: "YYYY-MM-DD", // KST 기준 업데이트 날짜
     items: [
       "사용자 관점에서 이해하기 쉬운 변경 내용 요약"
     ]
   }
   ```
3. **예외 및 단위 규칙**:
   - `AGENTS.md`, `README.md` 등 앱 동작에 영향이 없는 순수 문서·규칙 변경만 단독으로 진행할 때는 앱 버전을 올리지 않습니다.
   - 한 작업 브랜치에서 여러 커밋을 나누어 작업하더라도, 최종 `main` 머지 기준의 단일 업데이트 단위로 버전을 1회 증가시키고 `APP_CHANGELOG`에 해당 작업의 핵심 변경 사항을 정리합니다.

---

## 3. 코드 수정 및 품질 기준

- **기존 스타일 유지**: 별도 번들러 없이 동작하는 **Vanilla JavaScript (ES6+ / IIFE 모듈), HTML5, CSS3** 기반 정적 웹앱(GitHub Pages)과 **Supabase Edge Functions (Deno / TypeScript)** 백엔드 코드 스타일을 따릅니다.
- **범위 최소화**: 요청된 작업과 무관한 파일이나 기존 주석/포맷팅을 불필요하게 변경하지 않습니다.
- **민감 정보 보호**: API Base URL, Bearer 토큰, Supabase 키, `js/config.local.js`, `.env` 등 자격 증명을 소스 코드에 하드코딩하거나 응답에 노출하지 않습니다. (런타임 인증/API 설정은 `localStorage` 분리를 유지합니다.)

---

## 4. 수정 후 필수 검증

코드 수정이 끝난 뒤에는 머지/푸시 전에 별도 빌드 단계 없이 아래 명령으로 수정한 JavaScript 파일의 문법 오류가 없는지 확인합니다.

```bash
node --check js/app.js
node --check js/api.js
node --check js/stats.js
```

(서비스 워커 `sw.js`를 수정한 경우 `node --check sw.js`도 함께 실행합니다.)

- **브라우저 확인 및 테스트**:
  - UI 확인이나 브라우저 테스트가 필요할 때는 내장 브라우저나 Playwright 대신 **Ego Lite 브라우저(`ego-browser`)**를 사용합니다.
  - Windows PowerShell에서는 `.mjs` 스크립트 파일(`C:/Users/<Username>/ego/<task>/round-01.mjs`)로 작성한 뒤 `cmd /c "ego-browser nodejs < <경로>"`로 실행하고, 작업 종료 시 `await task.finish({ keep: [] })`로 리소스를 정리합니다.
