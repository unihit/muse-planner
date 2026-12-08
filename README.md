# Muse Elastic Planner

한국 시간(`Asia/Seoul`, UTC+9) 기준으로 동작하는 **GitHub Pages용 정적 탄성 타임라인 플래너 PWA**입니다.
별도 빌드 도구 없이 Vanilla JS/HTML/CSS로 동작하며, **Supabase Auth + Realtime** 및 독립 **Supabase Edge Function(`planner-api`)**과 연동해 웹·모바일·Muse 에이전트가 일정을 실시간 동기화합니다.

---

## 1. 프로젝트 구조

```text
muse-planner/
├── index.html                               # 3단 Single-Viewport 타임라인 웹앱 & PWA
├── stats.html                               # 월간 리포트 (달력 현황 · 주간 추이 · 미완료 정리)
├── manifest.webmanifest                     # PWA 매니페스트
├── sw.js                                    # Service Worker (네트워크 우선 + 오프라인 캐시 폴백)
├── css/
│   ├── style.css                            # 다크/라이트 테마, 타임라인, Dynamic Island, 반응형 스타일
│   └── stats.css                            # 월간 리포트 스타일
├── js/
│   ├── api.js                               # Supabase Auth/PostgREST · 로컬 어댑터 · 공통 통계/URL 유틸
│   ├── app.js                               # 타임라인 · 드래그/리사이즈 · Dynamic Island · 위젯/설정 엔진
│   ├── stats.js                             # 월간 리포트 화면 컨트롤러
│   └── dev-seed.js                          # 로컬 개발/테스트용 샘플 시드 유틸 (프로덕션 미포함)
├── backend/
│   ├── schedules.sql                        # `schedules` 테이블 및 Realtime 마이그레이션
│   ├── backlog.sql                          # 백로그(`date IS NULL`) 지원 마이그레이션
│   ├── routines.sql                         # 반복 루틴(`routine_templates`) 및 자동 반영 RPC
│   ├── routines_skip_holidays.sql           # 루틴 공휴일 건너뛰기 확장 마이그레이션
│   ├── ddays.sql                            # `planner_ddays` D-Day 카운트다운 테이블 마이그레이션
│   ├── push_notifications.sql               # Web Push 구독·알림 규칙·이력·pg_cron 마이그레이션
│   └── push_notifications_v2.sql            # 2단계 개별 알림·데일리 브리핑·뽀모도로 푸시 마이그레이션
├── supabase/functions/
│   ├── planner-api/
│   │   └── index.ts                         # Muse 연동용 독립 Edge Function (`planner-api`)
│   └── push-dispatcher/
│       ├── index.ts                         # Web Push 발송 및 일일 루틴 자동 실체화 Edge Function
│       └── webpush.ts                       # RFC 8291(aes128gcm) · VAPID(ES256) WebCrypto 암호화 모듈
├── AGENTS.md                                # 저장소 작업 규칙 · 시맨틱 버저닝 가이드
└── README.md
```

---

## 2. 주요 기능

- **일간 탄성 타임라인 (KST)**: 드래그 생성/이동, 상·하 리사이즈, 연쇄 밀기 모드, 새벽 시간 접기, 빠른 블록 프리셋, 실행 취소(`Ctrl+Z`) 지원.
- **좌측 도크 & 메모 URL 자동 링크**: 시간 미정 할 일(미배치), 배치 목록, 나중에 할 일(백로그), 오늘의 알림 모아보기, 어제 미완료 이월. 메모에 `http(s)://` URL이 포함되면 카드·타임라인·편집 모달에 바로 열기(`🔗`) 버튼이 표시됩니다.
- **Dynamic Island**: 현재 진행 중/다음 일정/동시 진행 중첩 일정 전환, 시간 ±15m/+30m 연장, 즉시 시작/완료 체크, 라이브 토스트 모핑.
- **우측 요약 & 보조 위젯**: 오늘 진행률·시간 예산(월간 리포트와 동일 기준), 뽀모도로 집중 타이머, 핵심 Top 3(MIT), D-Day 카운트다운, 데일리 미니 습관, 퀵 스크래치패드, 위젯 순서 드래그/버튼 편집.
- **반복 루틴 & 공휴일 제외**: 요일별 자동 생성 및 대한민국 공휴일·대체공휴일 건너뛰기 옵션 지원.
- **탭형 설정 모달 & 자동 저장**: `일반 / 알림 / 루틴 / 프리셋 / 계정·정보` 5개 탭 구성, 모든 옵션 변경 즉시 자동 저장 및 앱 버전/변경 내역 제공.
- **백그라운드 푸시 알림 (Web Push)**: 기기별 구독(PC·Android·iOS PWA), 정각/사전 알림(5·10·15·30분 전), 일정·루틴별 개별 알림(끄기/직접 지정), 아침 브리핑 & 저녁 미완료 리마인더, 뽀모도로 백그라운드 종료 알림, 알림 배너 즉시 액션(`✅ 완료`/`⏰ +10분`), KST 방해 금지 시간 지원.
- **PWA & 업데이트 알림**: 배포 에셋 변경 자동 감지 배너 및 오프라인 캐시 폴백.

---

## 3. 인증 및 실행 모드

- **계정 동기화 모드 (Supabase)**: `ssen-ledger`와 동일한 Supabase 프로젝트의 이메일/비밀번호 로그인(`Supabase Auth`)을 사용하며 `localStorage`에 세션을 유지합니다. 로그인 시 일정·백로그·루틴·D-Day·화면 설정이 클라우드 및 Realtime으로 동기화됩니다.
- **로컬 모드**: 로그인 없이 브라우저 `localStorage`만으로 모든 플래너 기능을 오프라인/테스트 용도로 사용할 수 있습니다. (`localhost` 등 로컬 개발 환경에서는 기본적으로 로컬 모드로 시작합니다.)

---

## 4. `planner-api` Edge Function 연동 규격 (Muse용)

`supabase/functions/planner-api/index.ts`는 `Authorization: Bearer <AGENT_API_KEY>` 인증을 사용하며 아래 엔드포인트를 제공합니다.

- `GET /v1/health`, `GET /v1/realtime-config`
- `GET /v1/schedules?date=YYYY-MM-DD` (또는 `?from=...&to=...`), `POST /v1/schedules`, `PATCH /v1/schedules/:id`, `DELETE /v1/schedules/:id`
- `GET /v1/backlog`, `POST /v1/backlog`
- `GET /v1/routines`, `POST /v1/routines`, `PATCH /v1/routines/:id`, `DELETE /v1/routines/:id`
- `GET /v1/ddays`, `POST /v1/ddays`, `PATCH /v1/ddays/:id`, `DELETE /v1/ddays/:id`

---

## 5. 월간 리포트 (`stats.html`)

플래너 상단의 📊 버튼 또는 `stats.html`에서 월간 리포트를 엽니다.

- 월 선택, 날짜별 완료 현황 달력, 날짜 상세, 주간 완료 추이, 지난 날짜 미완료 항목(다른 날로 미루기 / 건너뛰기 / 되돌리기)을 제공합니다.
- 한국 시간(KST)의 배치 날짜를 기준으로 오늘까지의 일정·할 일을 집계하며, 미래 일정·알림·건너뛴 항목·날짜 없는 백로그는 완료율 집계에서 제외합니다.
- 메인 화면의 오늘 진행률·Dynamic Island와 동일한 집계 기준(`trackScheduleDone` 설정 반영)을 사용합니다.
