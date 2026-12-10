(function () {
  // 앱에서 지정한 카드만 드래그하고 링크·이미지·선택한 글자의 기본 드래그는 막는다.
  document.addEventListener("dragstart", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target?.closest('[draggable="true"]') ||
        target.closest('input, textarea, [contenteditable]:not([contenteditable="false"])')) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  const COLLAPSED_EARLY_HEIGHT = 30;
  const APP_VERSION = "v1.8.3";
  const APP_CHANGELOG = [
    {
      version: "v1.8.3",
      date: "2026-12-10",
      items: [
        "타임라인의 중요·핵심 Top 3(MIT)·알림 블록에 마우스를 올리거나 선택했을 때 테두리·배경·그림자 강조 효과가 적용되지 않던 CSS 우선순위 문제 수정"
      ]
    },
    {
      version: "v1.8.2",
      date: "2026-12-10",
      items: [
        "좌측 도크 카드(할 일·일정·알림·중요)에 마우스를 올렸을 때 각 유형 색상에 자연스럽게 어울리는 테두리·배경·제목 호버 스타일로 개선"
      ]
    },
    {
      version: "v1.8.1",
      date: "2026-12-10",
      items: [
        "타임라인 일정 블록과 좌측 도크 카드에서 색상 강조와 중복되던 표시용 별(★) 배지를 제거해 제목 가독성을 개선 (퀵 액션·도크의 ★ 토글 버튼 및 검색·월간 리포트·알림 마커의 ★ 표시는 유지)",
        "중요 일정 강조 색상을 보라색에서 로즈/코랄 레드 톤으로 변경해 일반 일정(파랑)·할 일(초록)·TOP 1~3(골드)·NOW(빨강)과 더욱 자연스럽게 구분되도록 개선"
      ]
    },
    {
      version: "v1.8.0",
      date: "2026-12-10",
      items: [
        "PC 화면에서 좌·우 사이드바를 개별적으로 접기(자동 숨김) 또는 고정 전환할 수 있는 기능 추가 (헤더 버튼, 좌·우 미니 핸들, 설정, Ctrl+K 명령 팔레트, Alt+[ / Alt+])",
        "접힘 상태에서 좌·우 미니 핸들에 마우스를 올리면 사이드바가 오버레이로 펼쳐지고 치우면 자동으로 접히며, 입력·편집·드래그 중에는 자연스럽게 유지/연동되도록 구현",
        "사이드바 접힘 상태를 계정 설정에 포함해 다른 PC에서도 동일하게 동기화되도록 지원"
      ]
    },
    {
      version: "v1.7.4",
      date: "2026-12-10",
      items: [
        "월간 리포트에서 이번 달이 아닌 다른 달로 이동할 때 1일이 기본 선택 표시되던 동작을 제거하고, 날짜 클릭 전까지 선택 안내 상태를 표시하도록 개선"
      ]
    },
    {
      version: "v1.7.3",
      date: "2026-12-09",
      items: [
        "모바일 화면에서 '새 버전이 나왔어요' 업데이트 배너가 화면 전체 높이로 세로 확장되던 CSS 우선순위 버그 수정"
      ]
    },
    {
      version: "v1.7.2",
      date: "2026-12-08",
      items: [
        "다른 날짜 일정 저장·실시간 동기화·로그아웃·실행 취소(Ctrl+Z)·뽀모도로·푸시 설정 저장 중 발생할 수 있는 경합 및 데이터 유실 버그 전반 수정",
        "서비스 워커 알림 클릭 라우팅, 스누즈(+10분) 중복 알림 방지, 월간 리포트 루틴·달력 집계 정확도 개선",
        "드래그·리사이즈 프레임 스로틀링, 타임라인 정적 레이어 메모이제이션, 모바일 블러·백그라운드 체크 최적화 및 라이트 모드 명암비/접근성 강화"
      ]
    },
    {
      version: "v1.7.1",
      date: "2026-12-08",
      items: [
        "모바일 타임라인 상단 줌 슬라이더·필터·도구 버튼 영역을 균등 그리드로 정돈"
      ]
    },
    {
      version: "v1.7.0",
      date: "2026-12-08",
      items: [
        "개별 일정·반복 루틴별 푸시 알림 설정 추가 (전역 규칙 따름 / 이 항목만 알림 끄기 / 정각·5·10·15·30·60분 전 직접 지정)",
        "아침 브리핑(오늘 일정·핵심 Top 3·D-Day 요약, 휴일 제외 지원) 및 저녁 미완료 리마인더 푸시 + 미리보기 발송 추가",
        "푸시 알림 배너에서 앱을 열지 않고 바로 '✅ 완료' · '⏰ +10분' 미루기 실행 가능 (Android·데스크톱)",
        "뽀모도로 집중·휴식 타이머 백그라운드 종료 푸시 알림 지원"
      ]
    },
    {
      version: "v1.6.0",
      date: "2026-12-08",
      items: [
        "설정 모달에 '🔔 알림' 탭 및 Web Push 백그라운드 알림 기능 추가 (앱을 닫아도 PC·모바일·iOS PWA에서 일정 알림 수신)",
        "기기별 푸시 구독 관리·테스트 푸시 발송·정각/사전 알림(5·10·15·30분 전)·알림 대상 필터·KST 방해 금지 시간 지원",
        "푸시 알림 클릭 시 해당 날짜·일정으로 즉시 이동 및 매일 00:05 KST 반복 루틴 자동 생성 연동"
      ]
    },
    {
      version: "v1.5.0",
      date: "2026-12-04",
      items: [
        "타임라인 상단 빠른 블록(프리셋) 바를 기본 숨김으로 전환하고 설정 모달(일반·프리셋 탭)에서 표시 여부를 전환할 수 있도록 개선"
      ]
    },
    {
      version: "v1.4.0",
      date: "2026-12-03",
      items: [
        "타임라인 상단 툴바에 '연쇄 밀기 / 겹침 허용' 원클릭 전환 버튼 및 명령 팔레트(Ctrl+K) 액션 추가",
        "드래그·배치·리사이즈 중 Alt 키를 누르면 연쇄 밀기를 일시 해제해 즉시 나란히 겹쳐 배치 가능",
        "좌측 도크 항목을 타임라인으로 드래그할 때 밀림 대상 블록 강조(주황) 및 겹쳐 배치(초록) 실시간 프리뷰 지원"
      ]
    },
    {
      version: "v1.3.0",
      date: "2026-12-03",
      items: [
        "중요 일정(★) 강조 표시 및 원클릭 토글(타임라인·좌측 도크·일정 편집 모달·달력 도트·검색·월간 리포트) 추가",
        "반복 루틴(🔁) 타임라인·도크 톤 다운으로 비정기·중요 일정 시각 위계 강화",
        "우측 핵심 Top 3(MIT) 연결 일정에 타임라인·도크 🎯 TOP 1~3 강조 배지 자동 연동"
      ]
    },
    {
      version: "v1.2.0",
      date: "2026-12-03",
      items: [
        "우측 위젯(핵심 Top 3·데일리 습관·뽀모도로 누적·퀵 스크래치패드) Supabase 실시간 동기화 및 Muse API(/v1/daily-state) 연동",
        "실행 중 뽀모도로 타이머 새로고침 자동 복원 지원",
        "메인 타임라인 건너뛰기(↷)·내일로 미루기(+1일)·복제 및 최근 7일 미완료 선택 이월 지원",
        "전역 검색·빠른 명령 팔레트(Ctrl+K / 🔍) 및 달력 팝오버 일정·D-Day 도트 표시",
        "월간 리포트 루틴별 달성률·연속 스트릭(🔥) 및 요일별 완료율 패턴 차트 추가"
      ]
    },
    {
      version: "v1.1.0",
      date: "2026-12-03",
      items: [
        "유튜브 볼 리스트 위젯 제거 및 메모 URL 자동 링크 열기 버튼 지원",
        "오늘 진행률 위젯·Dynamic Island·월간 리포트 간 완료율 집계 기준 통일",
        "플래너 설정 모달을 4개 탭(일반·루틴·프리셋·계정·정보) 및 자동 저장으로 개편",
        "미사용 레거시 백엔드 파일 및 문서 정리"
      ]
    },
    {
      version: "v1.0.1",
      date: "2026-12-02",
      items: [
        "타임라인 드래그·더블클릭·새벽 경계 구간 렌더링 및 시간 미정 이동 버그 수정",
        "집중 타이머(뽀모도로)·위젯 순서·실시간 동기화·메모 저장 성능 최적화",
        "건너뜀 일정 집계·알림 처리, 유튜브 URL 보안 검증 및 오프라인 캐시 안정화",
        "월간 리포트 날짜 이동·대체공휴일(한국 음력 기준) 계산 및 접근성 개선"
      ]
    },
    {
      version: "v1.0.0",
      date: "2026-12-01",
      items: [
        "설정 모달 내 앱 버전 표기 및 버전별 업데이트 내역 추가",
        "배포 에셋 변경 자동 감지 및 새 버전 업데이트 배너 지원",
        "시간 미정 할 일 빠른 추가 입력 UI 단순화",
        "반복 루틴 공휴일 건너뛰기 및 월간 리포트 건너뛰기·일정 조정 지원"
      ]
    }
  ];
  const TYPE_META = {
    schedule: { label: "일정", badge: "일정", icon: "📅", color: "#3b82f6" },
    task: { label: "할 일", badge: "할 일", icon: "✅", color: "#10b981" },
    reminder: { label: "알림", badge: "🔔 알림", icon: "🔔", color: "#f59e0b" }
  };

  function isItemCheckable(itemOrType) {
    if (typeof itemOrType === "object" && itemOrType && PlannerAPI.isScheduleSkipped(itemOrType)) return false;
    const type = typeof itemOrType === "string" ? itemOrType : itemOrType?.type;
    if (type === "reminder") return false;
    if (type === "schedule" && prefs.trackScheduleDone === false) return false;
    return true;
  }

  function isEffectiveDone(item) {
    return Boolean(item && isItemCheckable(item) && item.done);
  }

  const urlSearchParams = new URLSearchParams(window.location.search);
  const requestedDate = urlSearchParams.get("date");
  let pendingFocusScheduleId = String(urlSearchParams.get("focus") || "").trim();
  const validRequestedDate = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(requestedDate || "") &&
    Number(requestedDate.slice(0, 4)) >= 1900 &&
    new Date(`${requestedDate}T12:00:00Z`).toISOString().slice(0, 10) === requestedDate;
  let currentDate = validRequestedDate ? requestedDate : PlannerAPI.todayKst();
  let prefs = PlannerAPI.getPrefs();
  let schedules = [];
  let backlogItems = [];
  let ddays = [];
  let carryOverCount = 0;
  let carryOverRoutineCount = 0;
  let carryOverCheckToken = 0;
  let carryOverModalItems = [];
  let carryOverSelectedIds = new Set();
  const calendarMonthCache = new Map();
  let calendarFetchToken = 0;
  let searchIndexCache = { fetchedAt: 0, from: "", to: "", items: [] };
  let searchFetchToken = 0;
  let cmdPaletteEntries = [];
  let cmdPaletteActiveIdx = 0;
  let widgetsState = PlannerAPI.createEmptyWidgetsState();
  const pomoState = {
    mode: "focus",
    durationSec: 25 * 60,
    remainingSec: 25 * 60,
    isRunning: false,
    endAtMs: null,
    timerId: null,
    targetScheduleId: "",
    targetScheduleTitle: "",
    targetManualEmpty: false
  };
  let mitQuickPickOpen = false;
  let habitEditMode = false;
  let selectedEventId = null;
  let touchDraftSlot = null;
  let activeTypeFilter = "all";
  const notifiedEventKeys = new Set();
  let pushConfig = { configured: false, vapidPublicKey: "" };
  let pushSettings = PlannerAPI.getDefaultPushSettings();
  let pushSubscriptions = [];
  let currentPushEndpoint = "";
  let isCurrentDevicePushSubscribed = false;
  let isPushBusy = false;
  let pushUiLoadToken = 0;
  let pushSettingsSeq = 0;
  let carryOverModalToken = 0;
  let ddayLoadToken = 0;
  let lastBacklogMutationAt = 0;
  let dailyWidgetsSyncedDate = "";
  let activeHtmlDragPayload = null;
  let activePointerDrag = false;
  let toastTimer = null;
  let islandNotifyTimer = null;
  let islandCollapseTimer = null;
  const ISLAND_AUTO_COLLAPSE_MS = 5000;
  let lastNowRenderMin = -1;
  let lastMinuteSweepMin = -1;
  let selectedNowEventId = null;
  let lastActiveIdsKey = "";
  let isBackgroundSyncing = false;
  let lastSyncCheckAt = 0;
  let lastUserMutationAt = 0;
  let lastSyncedAt = null;
  let isNetworkOnline = typeof navigator !== "undefined" ? navigator.onLine !== false : true;
  let loadRequestToken = 0;
  let backlogLoadToken = 0;
  let dailyWidgetLoadToken = 0;
  let dailyWidgetMutationAt = 0;
  const recentLocalDailyStateSaves = new Map();
  let hasCompletedInitialLoad = false;
  let pendingExpiredPomoCompletion = null;
  let undoStack = [];
  let isUndoing = false;
  let realtimeClient = null;
  let realtimeChannel = null;
  let realtimeBroadcastChannel = null;
  let realtimeConnected = false;
  let realtimeConfigKey = "";
  let realtimeConnecting = false;
  let realtimeConnGen = 0;
  let realtimeReconnectQueued = false;
  let authListenerBound = false;
  let memoSaveTimer = null;
  let memoSavePendingDate = null;
  let carryOverSourceCache = { targetDate: "", from: "", to: "", items: null };
  let realtimeDebounceTimer = null;
  let deferredRealtimeFlushTimer = null;
  let pendingRealtimeEvents = [];
  let isFlushingRealtimeEvents = false;
  let recentLocalMutations = new Map();
  let lastIntervalPollAt = 0;
  let supabaseSession = null;
  let zoomRafId = null;
  let islandAlignRafId = null;

  const el = {
    appShell: document.getElementById("appShell"),
    desktopDateSlot: document.getElementById("desktopDateSlot"),
    mobileDateSlot: document.getElementById("mobileDateSlot"),
    dateNav: document.getElementById("dateNav"),
    datePicker: document.getElementById("datePicker"),
    datePickerBtn: document.getElementById("datePickerBtn"),
    dateDisplayText: document.getElementById("dateDisplayText"),
    dateWeekdayBadge: document.getElementById("dateWeekdayBadge"),
    calendarPopover: document.getElementById("calendarPopover"),
    calPrevMonthBtn: document.getElementById("calPrevMonthBtn"),
    calNextMonthBtn: document.getElementById("calNextMonthBtn"),
    calTodayBtn: document.getElementById("calTodayBtn"),
    calMonthLabel: document.getElementById("calMonthLabel"),
    calDaysGrid: document.getElementById("calDaysGrid"),
    prevDayBtn: document.getElementById("prevDayBtn"),
    nextDayBtn: document.getElementById("nextDayBtn"),
    todayBtn: document.getElementById("todayBtn"),
    nowBanner: document.getElementById("nowBanner"),
    nowBannerLabel: document.getElementById("nowBannerLabel"),
    islandRingFg: document.getElementById("islandRingFg"),
    islandLiveToast: document.getElementById("islandLiveToast"),
    islandLiveIcon: document.getElementById("islandLiveIcon"),
    islandLiveText: document.getElementById("islandLiveText"),
    islandLiveActionBtn: document.getElementById("islandLiveActionBtn"),
    islandExpanded: document.getElementById("islandExpanded"),
    islandActiveTabs: document.getElementById("islandActiveTabs"),
    islandTypeBadge: document.getElementById("islandTypeBadge"),
    nowEventTitle: document.getElementById("nowEventTitle"),
    nowSubBadge: document.getElementById("nowSubBadge"),
    nowEventTime: document.getElementById("nowEventTime"),
    islandElapsedText: document.getElementById("islandElapsedText"),
    nowProgressBar: document.getElementById("nowProgressBar"),
    nowRemaining: document.getElementById("nowRemaining"),
    islandMemoPreview: document.getElementById("islandMemoPreview"),
    nowMinusBtn: document.getElementById("nowMinusBtn"),
    nowExtendBtn: document.getElementById("nowExtendBtn"),
    nowPlus30Btn: document.getElementById("nowPlus30Btn"),
    nowStartNowBtn: document.getElementById("nowStartNowBtn"),
    nowJumpBtn: document.getElementById("nowJumpBtn"),
    nowDoneBtn: document.getElementById("nowDoneBtn"),
    islandNextInfo: document.getElementById("islandNextInfo"),
    islandReminderInfo: document.getElementById("islandReminderInfo"),
    openSearchPaletteBtn: document.getElementById("openSearchPaletteBtn"),
    undoBtn: document.getElementById("undoBtn"),
    syncNowBtn: document.getElementById("syncNowBtn"),
    openApiModalBtn: document.getElementById("openApiModalBtn"),
    openSettingsBtn: document.getElementById("openSettingsBtn"),
    apiSourceDot: document.getElementById("apiSourceDot"),
    apiSourceLabel: document.getElementById("apiSourceLabel"),
    apiSyncTimeLabel: document.getElementById("apiSyncTimeLabel"),

    workspaceGrid: document.getElementById("workspaceGrid"),
    stagingDock: document.getElementById("stagingDock"),
    rightPanel: document.getElementById("rightPanel"),
    leftSidebarHandle: document.getElementById("leftSidebarHandle"),
    rightSidebarHandle: document.getElementById("rightSidebarHandle"),
    leftSidebarToggleBtn: document.getElementById("leftSidebarToggleBtn"),
    rightSidebarToggleBtn: document.getElementById("rightSidebarToggleBtn"),
    stagedCountBadge: document.getElementById("stagedCountBadge"),
    mobileTabBar: document.getElementById("mobileTabBar"),
    mobileDockBadge: document.getElementById("mobileDockBadge"),
    mobileUndoFab: document.getElementById("mobileUndoFab"),
    mobileAddFab: document.getElementById("mobileAddFab"),
    modalUntimedPicker: document.getElementById("modalUntimedPicker"),
    modalUntimedChips: document.getElementById("modalUntimedChips"),
    addStagedForm: document.getElementById("addStagedForm"),
    newStagedTitle: document.getElementById("newStagedTitle"),
    untimedSection: document.getElementById("untimedSection"),
    untimedCollapseBtn: document.getElementById("untimedCollapseBtn"),
    carryOverBtn: document.getElementById("carryOverBtn"),
    untimedCount: document.getElementById("untimedCount"),
    untimedList: document.getElementById("untimedList"),
    placedSection: document.getElementById("placedSection"),
    placedCollapseBtn: document.getElementById("placedCollapseBtn"),
    placedCount: document.getElementById("placedCount"),
    placedList: document.getElementById("placedList"),
    placedTasksOnlyBtn: document.getElementById("placedTasksOnlyBtn"),
    backlogSection: document.getElementById("backlogSection"),
    backlogCollapseBtn: document.getElementById("backlogCollapseBtn"),
    backlogCount: document.getElementById("backlogCount"),
    addBacklogForm: document.getElementById("addBacklogForm"),
    newBacklogTitle: document.getElementById("newBacklogTitle"),
    backlogList: document.getElementById("backlogList"),
    reminderSection: document.getElementById("reminderSection"),
    reminderCollapseBtn: document.getElementById("reminderCollapseBtn"),
    reminderSummaryCount: document.getElementById("reminderSummaryCount"),
    reminderHighlightList: document.getElementById("reminderHighlightList"),

    typeFilterBar: document.getElementById("typeFilterBar"),
    earlyToggleBtn: document.getElementById("earlyToggleBtn"),
    cascadeToggleBtn: document.getElementById("cascadeToggleBtn"),
    openRoutinesBtn: document.getElementById("openRoutinesBtn"),
    addEventBtn: document.getElementById("addEventBtn"),
    presetBar: document.getElementById("presetBar"),
    presetList: document.getElementById("presetList"),
    editPresetsBtn: document.getElementById("editPresetsBtn"),
    timelineScroll: document.getElementById("timelineScroll"),
    timelineGrid: document.getElementById("timelineGrid"),
    hourRowsLayer: document.getElementById("hourRowsLayer"),
    ghostPreview: document.getElementById("ghostPreview"),
    nowLine: document.getElementById("nowLine"),
    nowLineBadge: document.getElementById("nowLineBadge"),
    eventsLayer: document.getElementById("eventsLayer"),

    widgetConfigBtn: document.getElementById("widgetConfigBtn"),
    completionPercent: document.getElementById("completionPercent"),
    statTotalLabel: document.getElementById("statTotalLabel"),
    statTotalCount: document.getElementById("statTotalCount"),
    statDoneCount: document.getElementById("statDoneCount"),
    statRemainingLabel: document.getElementById("statRemainingLabel"),
    statRemainingCount: document.getElementById("statRemainingCount"),
    timeBudgetSummary: document.getElementById("timeBudgetSummary"),
    typeBreakdownBars: document.getElementById("typeBreakdownBars"),
    widgetPomodoro: document.getElementById("widget-pomodoro"),
    pomoSessionBadge: document.getElementById("pomoSessionBadge"),
    pomoTargetSelect: document.getElementById("pomoTargetSelect"),
    pomoDisplayBox: document.getElementById("pomoDisplayBox"),
    pomoModePill: document.getElementById("pomoModePill"),
    pomoTimeReadout: document.getElementById("pomoTimeReadout"),
    pomoProgressFill: document.getElementById("pomoProgressFill"),
    pomoPresetRow: document.getElementById("pomoPresetRow"),
    pomoToggleBtn: document.getElementById("pomoToggleBtn"),
    pomoPlus5Btn: document.getElementById("pomoPlus5Btn"),
    pomoResetBtn: document.getElementById("pomoResetBtn"),
    mitQuickPickToggleBtn: document.getElementById("mitQuickPickToggleBtn"),
    mitProgressBadge: document.getElementById("mitProgressBadge"),
    mitQuickPickTray: document.getElementById("mitQuickPickTray"),
    mitSlotList: document.getElementById("mitSlotList"),
    ddayToggleFormBtn: document.getElementById("ddayToggleFormBtn"),
    ddayCountBadge: document.getElementById("ddayCountBadge"),
    addDdayForm: document.getElementById("addDdayForm"),
    newDdayIcon: document.getElementById("newDdayIcon"),
    newDdayTitle: document.getElementById("newDdayTitle"),
    newDdayDate: document.getElementById("newDdayDate"),
    ddayList: document.getElementById("ddayList"),
    habitToggleFormBtn: document.getElementById("habitToggleFormBtn"),
    habitProgressBadge: document.getElementById("habitProgressBadge"),
    addHabitForm: document.getElementById("addHabitForm"),
    newHabitIcon: document.getElementById("newHabitIcon"),
    newHabitTitle: document.getElementById("newHabitTitle"),
    newHabitTarget: document.getElementById("newHabitTarget"),
    habitList: document.getElementById("habitList"),
    dailyMemo: document.getElementById("dailyMemo"),
    memoSavedHint: document.getElementById("memoSavedHint"),

    eventModal: document.getElementById("eventModal"),
    eventModalTitle: document.getElementById("eventModalTitle"),
    eventForm: document.getElementById("eventForm"),
    editEventId: document.getElementById("editEventId"),
    editTitle: document.getElementById("editTitle"),
    editDate: document.getElementById("editDate"),
    editType: document.getElementById("editType"),
    editBacklogCheck: document.getElementById("editBacklogCheck"),
    editTimedCheck: document.getElementById("editTimedCheck"),
    editTimeFields: document.getElementById("editTimeFields"),
    editStartField: document.getElementById("editStartField"),
    editEndField: document.getElementById("editEndField"),
    editStart: document.getElementById("editStart"),
    editStartPickerBtn: document.getElementById("editStartPickerBtn"),
    editStartDisplay: document.getElementById("editStartDisplay"),
    editStartSub: document.getElementById("editStartSub"),
    editHasEndCheck: document.getElementById("editHasEndCheck"),
    editEnd: document.getElementById("editEnd"),
    editEndPickerBtn: document.getElementById("editEndPickerBtn"),
    editEndDisplay: document.getElementById("editEndDisplay"),
    editEndSub: document.getElementById("editEndSub"),
    editDurationBadge: document.getElementById("editDurationBadge"),
    editDurationBar: document.getElementById("editDurationBar"),
    snapTimePopover: document.getElementById("snapTimePopover"),
    snapPopoverTitle: document.getElementById("snapPopoverTitle"),
    snapPopoverCloseBtn: document.getElementById("snapPopoverCloseBtn"),
    snapHourGrid: document.getElementById("snapHourGrid"),
    editDone: document.getElementById("editDone"),
    editImportant: document.getElementById("editImportant"),
    editNotifyField: document.getElementById("editNotifyField"),
    editNotifyModeSelect: document.getElementById("editNotifyModeSelect"),
    editNotifyOffsetsChips: document.getElementById("editNotifyOffsetsChips"),
    editMemo: document.getElementById("editMemo"),
    editMemoLinkPreview: document.getElementById("editMemoLinkPreview"),
    modalSkipStatusBanner: document.getElementById("modalSkipStatusBanner"),
    eventModalQuickActions: document.getElementById("eventModalQuickActions"),
    modalSkipBtn: document.getElementById("modalSkipBtn"),
    modalPostponeBtn: document.getElementById("modalPostponeBtn"),
    modalDuplicateBtn: document.getElementById("modalDuplicateBtn"),
    modalSkipReasonBox: document.getElementById("modalSkipReasonBox"),
    modalSkipReasonInput: document.getElementById("modalSkipReasonInput"),
    modalSkipConfirmBtn: document.getElementById("modalSkipConfirmBtn"),
    modalSkipCancelBtn: document.getElementById("modalSkipCancelBtn"),
    deleteEventModalBtn: document.getElementById("deleteEventModalBtn"),

    carryOverModal: document.getElementById("carryOverModal"),
    carryOverSelectAllCheck: document.getElementById("carryOverSelectAllCheck"),
    carryOverExcludeRoutinesCheck: document.getElementById("carryOverExcludeRoutinesCheck"),
    carryOverRoutineCountLabel: document.getElementById("carryOverRoutineCountLabel"),
    carryOverHint: document.getElementById("carryOverHint"),
    carryOverList: document.getElementById("carryOverList"),
    carryOverSelectedSummary: document.getElementById("carryOverSelectedSummary"),
    carryOverConfirmBtn: document.getElementById("carryOverConfirmBtn"),

    commandPaletteModal: document.getElementById("commandPaletteModal"),
    cmdPaletteInput: document.getElementById("cmdPaletteInput"),
    cmdPaletteStatus: document.getElementById("cmdPaletteStatus"),
    cmdPaletteList: document.getElementById("cmdPaletteList"),

    presetManageList: document.getElementById("presetManageList"),
    addPresetForm: document.getElementById("addPresetForm"),
    presetEditId: document.getElementById("presetEditId"),
    presetIcon: document.getElementById("presetIcon"),
    presetTitle: document.getElementById("presetTitle"),
    presetDuration: document.getElementById("presetDuration"),
    presetDurationSelect: document.getElementById("presetDurationSelect"),
    presetDurLabel: document.getElementById("presetDurLabel"),
    presetDurMinusBtn: document.getElementById("presetDurMinusBtn"),
    presetDurPlusBtn: document.getElementById("presetDurPlusBtn"),
    presetType: document.getElementById("presetType"),
    presetSubmitBtn: document.getElementById("presetSubmitBtn"),
    presetCancelEditBtn: document.getElementById("presetCancelEditBtn"),

    apiModal: document.getElementById("apiModal"),
    settingsTabBar: document.getElementById("settingsTabBar"),
    settingsModalBody: document.getElementById("settingsModalBody"),
    settingsTimelineSection: document.getElementById("settingsTimelineSection"),
    settingsDisplaySection: document.getElementById("settingsDisplaySection"),
    settingsPushDeviceSection: document.getElementById("settingsPushDeviceSection"),
    settingsPushRulesSection: document.getElementById("settingsPushRulesSection"),
    settingsPushDigestSection: document.getElementById("settingsPushDigestSection"),
    settingsForegroundNotifySection: document.getElementById("settingsForegroundNotifySection"),
    pushStatusBadge: document.getElementById("pushStatusBadge"),
    pushEnvBanner: document.getElementById("pushEnvBanner"),
    pushDeviceEnabledCheck: document.getElementById("pushDeviceEnabledCheck"),
    pushTestBtn: document.getElementById("pushTestBtn"),
    pushDeviceList: document.getElementById("pushDeviceList"),
    pushMasterEnabledCheck: document.getElementById("pushMasterEnabledCheck"),
    pushTargetScopeSelect: document.getElementById("pushTargetScopeSelect"),
    pushOffsetsChips: document.getElementById("pushOffsetsChips"),
    pushReminderOffsetsChips: document.getElementById("pushReminderOffsetsChips"),
    pushQuietEnabledCheck: document.getElementById("pushQuietEnabledCheck"),
    pushQuietStartSelect: document.getElementById("pushQuietStartSelect"),
    pushQuietEndSelect: document.getElementById("pushQuietEndSelect"),
    pushQuietBypassCheck: document.getElementById("pushQuietBypassCheck"),
    pushMorningEnabledCheck: document.getElementById("pushMorningEnabledCheck"),
    pushMorningTimeSelect: document.getElementById("pushMorningTimeSelect"),
    pushMorningSkipOffdaysCheck: document.getElementById("pushMorningSkipOffdaysCheck"),
    pushMorningTestBtn: document.getElementById("pushMorningTestBtn"),
    pushEveningEnabledCheck: document.getElementById("pushEveningEnabledCheck"),
    pushEveningTimeSelect: document.getElementById("pushEveningTimeSelect"),
    pushEveningTestBtn: document.getElementById("pushEveningTestBtn"),
    pushPomodoroEnabledCheck: document.getElementById("pushPomodoroEnabledCheck"),
    settingsRoutineSection: document.getElementById("settingsRoutineSection"),
    settingsPresetSection: document.getElementById("settingsPresetSection"),
    settingsAccountSection: document.getElementById("settingsAccountSection"),
    appVersionBadge: document.getElementById("appVersionBadge"),
    appChangelogList: document.getElementById("appChangelogList"),
    settingsFooterVersion: document.getElementById("settingsFooterVersion"),
    applyRoutinesNowBtn: document.getElementById("applyRoutinesNowBtn"),
    routineManageList: document.getElementById("routineManageList"),
    addRoutineForm: document.getElementById("addRoutineForm"),
    routineEditId: document.getElementById("routineEditId"),
    routineTitle: document.getElementById("routineTitle"),
    routineType: document.getElementById("routineType"),
    routineTime: document.getElementById("routineTime"),
    routineUntimedCheck: document.getElementById("routineUntimedCheck"),
    routineDuration: document.getElementById("routineDuration"),
    routineSkipHolidaysCheck: document.getElementById("routineSkipHolidaysCheck"),
    routineNotifySelect: document.getElementById("routineNotifySelect"),
    routineWeekdayBar: document.getElementById("routineWeekdayBar"),
    routineSubmitBtn: document.getElementById("routineSubmitBtn"),
    routineCancelEditBtn: document.getElementById("routineCancelEditBtn"),
    snapSelect: document.getElementById("snapSelect"),
    zoomRange: document.getElementById("zoomRange"),
    zoomValueLabel: document.getElementById("zoomValueLabel"),
    defaultDurationSelect: document.getElementById("defaultDurationSelect"),
    earlyStartHourSelect: document.getElementById("earlyStartHourSelect"),
    earlyEndHourSelect: document.getElementById("earlyEndHourSelect"),
    earlyCollapsedCheck: document.getElementById("earlyCollapsedCheck"),
    cascadeCheck: document.getElementById("cascadeCheck"),
    themeSelect: document.getElementById("themeSelect"),
    dimCompletedCheck: document.getElementById("dimCompletedCheck"),
    trackScheduleDoneCheck: document.getElementById("trackScheduleDoneCheck"),
    browserNotifyCheck: document.getElementById("browserNotifyCheck"),
    showPlacedListCheck: document.getElementById("showPlacedListCheck"),
    showBacklogListCheck: document.getElementById("showBacklogListCheck"),
    showPresetBarCheck: document.getElementById("showPresetBarCheck"),
    showPresetBarPresetTabCheck: document.getElementById("showPresetBarPresetTabCheck"),
    leftSidebarCollapsedCheck: document.getElementById("leftSidebarCollapsedCheck"),
    rightSidebarCollapsedCheck: document.getElementById("rightSidebarCollapsedCheck"),
    settingsWidgetChecks: document.getElementById("settingsWidgetChecks"),
    resetPresetsBtn: document.getElementById("resetPresetsBtn"),
    resetAllPrefsBtn: document.getElementById("resetAllPrefsBtn"),
    authGate: document.getElementById("authGate"),
    authGateForm: document.getElementById("authGateForm"),
    authGateEmail: document.getElementById("authGateEmail"),
    authGatePassword: document.getElementById("authGatePassword"),
    authGateError: document.getElementById("authGateError"),
    authGateSubmitBtn: document.getElementById("authGateSubmitBtn"),
    authGateLocalBtn: document.getElementById("authGateLocalBtn"),
    apiSettingsForm: document.getElementById("apiSettingsForm"),
    supabaseFields: document.getElementById("supabaseFields"),
    sbSignedInBox: document.getElementById("sbSignedInBox"),
    sbUserEmail: document.getElementById("sbUserEmail"),
    sbLogoutBtn: document.getElementById("sbLogoutBtn"),
    sbLoginFormBox: document.getElementById("sbLoginFormBox"),
    sbLoginEmail: document.getElementById("sbLoginEmail"),
    sbLoginPassword: document.getElementById("sbLoginPassword"),
    sbLoginBtn: document.getElementById("sbLoginBtn"),

    toast: document.getElementById("toast"),
    updateBanner: document.getElementById("updateBanner"),
    updateBannerReloadBtn: document.getElementById("updateBannerReloadBtn"),
    updateBannerDismissBtn: document.getElementById("updateBannerDismissBtn")
  };

  /* -------------------- 유틸 -------------------- */

  function showToast(msg, icon = "✨", options = {}) {
    const { durationMs = 2800, action = null } = options;
    const hasIsland = Boolean(el.islandLiveToast && el.nowBanner);
    const isMobileViewport = window.matchMedia("(max-width: 1024px)").matches;
    const hasOpenModal = Boolean(document.querySelector(".modal-backdrop:not(.hidden)"));
    const hasAction = Boolean(action && typeof action.onClick === "function");

    if (!isMobileViewport || !hasIsland || hasOpenModal) {
      el.toast.innerHTML = "";
      const msgSpan = document.createElement("span");
      msgSpan.className = "toast-msg";
      msgSpan.textContent = msg;
      el.toast.appendChild(msgSpan);

      if (hasAction) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "toast-action-btn";
        btn.textContent = action.label || "되돌리기";
        btn.addEventListener("click", async () => {
          clearTimeout(toastTimer);
          el.toast.classList.add("hidden");
          await action.onClick();
        });
        el.toast.appendChild(btn);
      }

      el.toast.classList.remove("hidden");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.toast.classList.add("hidden"), durationMs);
    } else {
      clearTimeout(toastTimer);
      el.toast.classList.add("hidden");
    }

    if (hasIsland) {
      el.islandLiveIcon.textContent = icon;
      el.islandLiveText.textContent = msg;
      if (el.islandLiveActionBtn) {
        if (hasAction) {
          el.islandLiveActionBtn.textContent = action.label || "되돌리기";
          el.islandLiveActionBtn.classList.remove("hidden");
          el.islandLiveActionBtn.onclick = async (e) => {
            e.stopPropagation();
            clearTimeout(islandNotifyTimer);
            clearTimeout(toastTimer);
            el.nowBanner.classList.remove("is-notify");
            el.islandLiveToast.classList.add("hidden");
            el.toast.classList.add("hidden");
            await action.onClick();
          };
        } else {
          el.islandLiveActionBtn.classList.add("hidden");
          el.islandLiveActionBtn.onclick = null;
        }
      }
      el.islandLiveToast.classList.remove("hidden");
      el.nowBanner.classList.add("is-notify");
      clearTimeout(islandNotifyTimer);
      islandNotifyTimer = setTimeout(() => {
        el.nowBanner.classList.remove("is-notify");
        el.islandLiveToast.classList.add("hidden");
      }, hasAction ? durationMs : Math.min(durationMs, 3200));
    }
  }

  function updateUndoButton() {
    const hasUndo = undoStack.length > 0;
    const titleText = hasUndo
      ? `실행 취소 (Ctrl+Z): ${undoStack[undoStack.length - 1].label}`
      : "실행 취소 (Ctrl+Z)";
    if (el.undoBtn) {
      el.undoBtn.disabled = !hasUndo;
      el.undoBtn.title = titleText;
    }
    if (el.mobileUndoFab) {
      el.mobileUndoFab.classList.toggle("hidden", !hasUndo);
      el.mobileUndoFab.title = titleText;
    }
  }

  function showUndoToast(msg, icon, undoEntry, durationMs = 4500) {
    if (!undoEntry) {
      showToast(msg, icon, { durationMs });
      return;
    }
    showToast(msg, icon, {
      durationMs,
      action: {
        label: "되돌리기",
        onClick: async () => {
          if (isUndoing) return;
          const idx = undoStack.indexOf(undoEntry);
          if (idx === -1) return;
          undoStack.splice(idx, 1);
          updateUndoButton();
          isUndoing = true;
          try {
            lastUserMutationAt = Date.now();
            await undoEntry.undo();
            showToast(`되돌림: ${undoEntry.label}`, "↩️");
          } catch (err) {
            showToast(`되돌리기 실패: ${err.message}`, "⚠️");
          } finally {
            isUndoing = false;
          }
        }
      }
    });
  }

  function pushUndoAction(label, undoFn) {
    const entry = { label, undo: undoFn };
    undoStack.push(entry);
    if (undoStack.length > 20) undoStack.shift();
    updateUndoButton();
    return entry;
  }

  async function undoLastAction() {
    if (isUndoing) return;
    const entry = undoStack.pop();
    updateUndoButton();
    if (!entry) {
      showToast("되돌릴 작업이 없습니다.", "↩️");
      return;
    }
    isUndoing = true;
    try {
      lastUserMutationAt = Date.now();
      await entry.undo();
      showToast(`실행 취소: ${entry.label}`, "↩️");
    } catch (err) {
      showToast(`실행 취소 실패: ${err.message}`, "⚠️");
    } finally {
      isUndoing = false;
    }
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function snap(min) {
    const step = prefs.snapMin || 15;
    return Math.round(min / step) * step;
  }

  function minToTimeStr(totalMin) {
    return PlannerAPI.minutesToHhmm(totalMin);
  }

  function getNowKstMinutes() {
    return PlannerAPI.nowKstMinutes();
  }

  function isViewingToday() {
    return currentDate === PlannerAPI.todayKst();
  }

  function formatEventTimeLabel(ev) {
    if (!ev.hasStartAt) return "시간 미정";
    const startStr = minToTimeStr(ev.startMin);
    if (!ev.hasEndAt || ev.endMin === null) {
      return startStr;
    }
    const dur = ev.endMin - ev.startMin;
    return `${startStr} - ${minToTimeStr(ev.endMin)} (${dur}분)`;
  }

  function formatEventTimeShort(ev) {
    if (!ev.hasStartAt) return "시간 미정";
    const startStr = minToTimeStr(ev.startMin);
    if (!ev.hasEndAt || ev.endMin === null) {
      return startStr;
    }
    return `${startStr}–${minToTimeStr(ev.endMin)}`;
  }

  function escapeHtml(str = "") {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str = "") {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  function getItemLinkUrl(item) {
    return PlannerAPI.extractFirstUrl(item?.memo);
  }

  function updateEditMemoLinkPreview() {
    if (!el.editMemoLinkPreview) return;
    const url = PlannerAPI.extractFirstUrl(el.editMemo?.value);
    if (url) {
      el.editMemoLinkPreview.href = url;
      el.editMemoLinkPreview.title = `링크 열기: ${url}`;
      el.editMemoLinkPreview.classList.remove("hidden");
    } else {
      el.editMemoLinkPreview.removeAttribute("href");
      el.editMemoLinkPreview.classList.add("hidden");
    }
  }

  /* -------------------- 좌표 <-> 시간 변환 -------------------- */

  function getEarlyStartMin() {
    const h = Number(prefs.earlyStartHour);
    const clampedHour = Number.isFinite(h) ? clamp(Math.round(h), 0, 11) : 0;
    return clampedHour * 60;
  }

  function getEarlyEndMin() {
    const startH = Math.round(getEarlyStartMin() / 60);
    const h = Number(prefs.earlyEndHour);
    const clampedHour = Number.isFinite(h) ? clamp(Math.round(h), startH + 1, 12) : Math.max(startH + 1, 7);
    return clampedHour * 60;
  }

  function getTimelineMinBound() {
    return 0;
  }

  function toDisplayMin(min) {
    const earlyEndMin = getEarlyEndMin();
    if (min >= earlyEndMin) return min - earlyEndMin;
    return 1440 - earlyEndMin + min;
  }

  function fromDisplayMin(d) {
    const earlyEndMin = getEarlyEndMin();
    const daySpan = 1440 - earlyEndMin;
    if (d < daySpan) return earlyEndMin + d;
    return d - daySpan;
  }

  function shouldTrimLateEmptyHalfHour() {
    if (!prefs.earlyCollapsed || getEarlyStartMin() !== 0) return false;
    const earlyEndMin = getEarlyEndMin();
    return !schedules.some((ev) => {
      if (!ev.hasStartAt || ev.startMin < earlyEndMin) return false;
      return ev.type === "reminder" ? ev.startMin >= 1410 : ev.visualEndMin > 1410;
    });
  }

  function getCollapseStartDisplayMin() {
    const earlyStartMin = getEarlyStartMin();
    const earlyEndMin = getEarlyEndMin();
    return 1440 - earlyEndMin + earlyStartMin - (shouldTrimLateEmptyHalfHour() ? 30 : 0);
  }

  function displayMinToY(d) {
    if (!prefs.earlyCollapsed) {
      return d * prefs.pxPerMin;
    }
    const dCollapseStart = getCollapseStartDisplayMin();
    if (d <= dCollapseStart) {
      return d * prefs.pxPerMin;
    }
    const collapsedSpan = Math.max(1, 1440 - dCollapseStart);
    return (
      dCollapseStart * prefs.pxPerMin +
      ((d - dCollapseStart) / collapsedSpan) * COLLAPSED_EARLY_HEIGHT
    );
  }

  function getDefaultDurationMin() {
    const d = Number(prefs.defaultDurationMin);
    return [15, 30, 45, 60, 90].includes(d) ? d : 30;
  }

  function minToY(min) {
    return displayMinToY(toDisplayMin(min));
  }

  function endMinToY(endMin, startMin) {
    const earlyEndMin = getEarlyEndMin();
    if (startMin < earlyEndMin && endMin >= earlyEndMin) {
      return displayMinToY(1440);
    }
    return displayMinToY(toDisplayMin(endMin));
  }

  function yToMin(y) {
    const earlyStartMin = getEarlyStartMin();
    if (!prefs.earlyCollapsed) {
      return fromDisplayMin(clamp(y / prefs.pxPerMin, 0, 1440));
    }
    const dCollapseStart = getCollapseStartDisplayMin();
    const collapsedTop = dCollapseStart * prefs.pxPerMin;
    if (y < collapsedTop) {
      return fromDisplayMin(clamp(y / prefs.pxPerMin, 0, dCollapseStart));
    }
    return earlyStartMin;
  }

  function getTimelineTotalHeight() {
    if (!prefs.earlyCollapsed) return 1440 * prefs.pxPerMin;
    return getCollapseStartDisplayMin() * prefs.pxPerMin + COLLAPSED_EARLY_HEIGHT;
  }

  /* -------------------- 상태 분류 & 컬럼 배치 -------------------- */

  function getEventTimeState(ev, todayStr = PlannerAPI.todayKst(), nowMin = getNowKstMinutes()) {
    if (!ev.hasStartAt) {
      return { isNow: false, isPast: currentDate < todayStr };
    }

    if (currentDate < todayStr) {
      return { isNow: false, isPast: true };
    }
    if (currentDate > todayStr) {
      return { isNow: false, isPast: false };
    }

    const activeEnd = ev.hasEndAt && ev.endMin !== null ? ev.endMin : ev.startMin + 30;
    const isNow =
      !isEffectiveDone(ev) &&
      !PlannerAPI.isScheduleSkipped(ev) &&
      ev.startMin <= nowMin &&
      nowMin < activeEnd;
    const isPast = !isNow && activeEnd <= nowMin;
    return { isNow, isPast };
  }

  function computeEventColumns(events) {
    const sorted = [...events].sort((a, b) => a.startMin - b.startMin || a.visualEndMin - b.visualEndMin);
    const layoutMap = new Map();
    let cluster = [];
    let clusterEnd = -1;

    function flushCluster(items) {
      if (!items.length) return;
      const colEnds = [];
      const itemCols = [];
      for (const ev of items) {
        let colIdx = colEnds.findIndex((endMin) => endMin <= ev.startMin);
        if (colIdx === -1) {
          colIdx = colEnds.length;
          colEnds.push(ev.visualEndMin);
        } else {
          colEnds[colIdx] = ev.visualEndMin;
        }
        itemCols.push({ id: ev.id, col: colIdx });
      }
      const totalCols = colEnds.length;
      for (const ic of itemCols) {
        layoutMap.set(ic.id, { col: ic.col, totalCols });
      }
    }

    for (const ev of sorted) {
      if (cluster.length && ev.startMin >= clusterEnd) {
        flushCluster(cluster);
        cluster = [];
        clusterEnd = -1;
      }
      cluster.push(ev);
      clusterEnd = Math.max(clusterEnd, ev.visualEndMin);
    }
    flushCluster(cluster);
    return layoutMap;
  }

  function findNextAvailableSlot(durationMin = getDefaultDurationMin()) {
    const earlyEndMin = getEarlyEndMin();
    const step = prefs.snapMin || 15;
    const timed = schedules
      .filter((e) => e.hasStartAt && e.type !== "reminder")
      .sort((a, b) => a.startMin - b.startMin);
    const startSearch = isViewingToday()
      ? Math.max(earlyEndMin, Math.ceil(getNowKstMinutes() / step) * step)
      : Math.max(earlyEndMin, 540);

    let candidate = startSearch;
    const span = Math.max(15, durationMin || getDefaultDurationMin());
    for (const ev of timed) {
      if (candidate + span <= ev.startMin) {
        return candidate;
      }
      if (candidate < ev.visualEndMin) {
        candidate = Math.ceil(ev.visualEndMin / step) * step;
      }
    }
    return clamp(candidate, earlyEndMin, 1440 - span);
  }

  /* -------------------- 날짜 표시 & 커스텀 달력 팝오버 -------------------- */

  const CAL_WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
  let calendarViewMonth = null;

  function parseDateParts(dateStr) {
    const [y, m, d] = String(dateStr || PlannerAPI.todayKst())
      .split("-")
      .map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return {
      year: dt.getUTCFullYear(),
      month: dt.getUTCMonth() + 1,
      monthIdx: dt.getUTCMonth(),
      day: dt.getUTCDate(),
      dow: dt.getUTCDay(),
    };
  }

  function formatYmd(year, monthIdx, day) {
    const dt = new Date(Date.UTC(year, monthIdx, day));
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const d = String(dt.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getKoreanHolidaysForYear(year) {
    return PlannerAPI.getKoreanHolidaysForYear(year);
  }

  function getKoreanHolidayName(dateStr) {
    return PlannerAPI.getKoreanHolidayName(dateStr);
  }

  function updateDateDisplay(dateStr) {
    if (el.datePicker) el.datePicker.value = dateStr;
    const { year, month, day, dow } = parseDateParts(dateStr);
    const holidayName = getKoreanHolidayName(dateStr);
    if (el.dateDisplayText) {
      el.dateDisplayText.textContent = `${year}. ${String(month).padStart(2, "0")}. ${String(day).padStart(2, "0")}`;
    }
    if (el.dateWeekdayBadge) {
      el.dateWeekdayBadge.textContent = holidayName
        ? `(${CAL_WEEKDAY_LABELS[dow]} · ${holidayName})`
        : `(${CAL_WEEKDAY_LABELS[dow]})`;
    }
    if (el.datePickerBtn) {
      el.datePickerBtn.classList.toggle("is-holiday", Boolean(holidayName));
      el.datePickerBtn.classList.toggle("is-sat", dow === 6 && !holidayName);
      el.datePickerBtn.classList.toggle("is-sun", dow === 0 || Boolean(holidayName));
      el.datePickerBtn.title = holidayName
        ? `${dateStr} (${CAL_WEEKDAY_LABELS[dow]}) · ${holidayName}`
        : "달력에서 날짜 선택";
    }
    if (el.calendarPopover && !el.calendarPopover.classList.contains("hidden")) {
      renderCalendarPopover();
    }
  }

  function invalidateCalendarMonthCache(dateStr = "") {
    if (!dateStr) {
      calendarMonthCache.clear();
    } else {
      for (const [key, entry] of calendarMonthCache.entries()) {
        if (entry && dateStr >= entry.from && dateStr <= entry.to) {
          calendarMonthCache.delete(key);
        }
      }
    }
    if (el.calendarPopover && !el.calendarPopover.classList.contains("hidden")) {
      renderCalendarPopover();
    }
  }

  function invalidateSearchIndexCache() {
    searchIndexCache = { fetchedAt: 0, from: "", to: "", items: [] };
  }

  function getCalendarGridRange(year, monthIdx) {
    const firstDow = new Date(Date.UTC(year, monthIdx, 1)).getUTCDay();
    const startDt = new Date(Date.UTC(year, monthIdx, 1 - firstDow));
    const endDt = new Date(Date.UTC(year, monthIdx, 1 - firstDow + 41));
    return {
      firstDow,
      from: formatYmd(startDt.getUTCFullYear(), startDt.getUTCMonth(), startDt.getUTCDate()),
      to: formatYmd(endDt.getUTCFullYear(), endDt.getUTCMonth(), endDt.getUTCDate())
    };
  }

  async function ensureCalendarMonthData(year, monthIdx) {
    const key = `${year}-${String(monthIdx + 1).padStart(2, "0")}`;
    const existing = calendarMonthCache.get(key);
    if (existing && Date.now() - existing.fetchedAt < 60000) {
      return existing;
    }
    const { from, to } = getCalendarGridRange(year, monthIdx);
    const token = ++calendarFetchToken;
    try {
      const rows = await PlannerAPI.fetchSchedulesRange(from, to);
      const byDate = new Map();
      for (const row of rows || []) {
        if (!row || !row.date) continue;
        const bucket = byDate.get(row.date);
        if (bucket) bucket.push(row);
        else byDate.set(row.date, [row]);
      }
      const entry = { from, to, byDate, fetchedAt: Date.now() };
      calendarMonthCache.set(key, entry);
      if (
        token === calendarFetchToken &&
        el.calendarPopover &&
        !el.calendarPopover.classList.contains("hidden") &&
        calendarViewMonth &&
        calendarViewMonth.year === year &&
        calendarViewMonth.monthIdx === monthIdx
      ) {
        renderCalendarPopover({ skipFetch: true });
      }
      return entry;
    } catch {
      return null;
    }
  }

  function renderCalendarPopover(options = {}) {
    if (!el.calDaysGrid || !el.calMonthLabel) return;
    if (!calendarViewMonth) {
      const p = parseDateParts(currentDate);
      calendarViewMonth = { year: p.year, monthIdx: p.monthIdx };
    }
    const { year, monthIdx } = calendarViewMonth;
    el.calMonthLabel.textContent = `${year}년 ${monthIdx + 1}월`;

    const { firstDow } = getCalendarGridRange(year, monthIdx);
    const todayStr = PlannerAPI.todayKst();
    const monthKey = `${year}-${String(monthIdx + 1).padStart(2, "0")}`;
    const monthEntry = calendarMonthCache.get(monthKey);
    const settingsMode = PlannerAPI.getSettings().mode;

    const ddaysByDate = new Map();
    for (const d of Array.isArray(ddays) ? ddays : []) {
      if (!d || !d.date) continue;
      const bucket = ddaysByDate.get(d.date);
      if (bucket) bucket.push(d);
      else ddaysByDate.set(d.date, [d]);
    }

    el.calDaysGrid.innerHTML = "";
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 42; i++) {
      const cellDate = new Date(Date.UTC(year, monthIdx, 1 - firstDow + i));
      const cYear = cellDate.getUTCFullYear();
      const cMonthIdx = cellDate.getUTCMonth();
      const cDay = cellDate.getUTCDate();
      const cDow = cellDate.getUTCDay();
      const cellStr = formatYmd(cYear, cMonthIdx, cDay);
      const holidayName = getKoreanHolidayName(cellStr);

      let dayItems = [];
      if (cellStr === currentDate) {
        dayItems = Array.isArray(schedules) ? schedules : [];
      } else if (monthEntry?.byDate?.has(cellStr)) {
        dayItems = monthEntry.byDate.get(cellStr) || [];
      } else if (!monthEntry && settingsMode === "supabase") {
        dayItems = PlannerAPI.getCachedSchedules(cellStr) || [];
      }
      const dayDdays = ddaysByDate.get(cellStr) || [];

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cal-day-btn";
      btn.dataset.date = cellStr;
      if (holidayName) {
        btn.classList.add("is-holiday", "is-sun");
      } else if (cDow === 6) {
        btn.classList.add("is-sat");
      } else if (cDow === 0) {
        btn.classList.add("is-sun");
      }
      if (cMonthIdx !== monthIdx) btn.classList.add("is-other-month");
      if (cellStr === todayStr) btn.classList.add("is-today");
      if (cellStr === currentDate) btn.classList.add("is-selected");

      const numSpan = document.createElement("span");
      numSpan.className = "cal-day-num";
      numSpan.textContent = String(cDay);
      btn.appendChild(numSpan);

      const dotsSpan = document.createElement("span");
      dotsSpan.className = "cal-day-dots";
      dotsSpan.setAttribute("aria-hidden", "true");

      let scheduleStatusLabel = "";
      let importantCount = 0;
      if (dayItems.length > 0) {
        importantCount = dayItems.filter((s) => s.important && !PlannerAPI.isScheduleSkipped(s)).length;
        const stats = PlannerAPI.computeCompletionStats(dayItems, prefs);
        let dotCls = "is-skipped-only";
        if (stats.total > 0 && stats.done === stats.total) {
          dotCls = "is-all-done";
          scheduleStatusLabel = `일정 ${dayItems.length}개 (모두 완료)`;
        } else if (stats.done > 0 && stats.remaining > 0) {
          dotCls = "is-partial";
          scheduleStatusLabel = `일정 ${dayItems.length}개 (${stats.done}/${stats.total} 완료)`;
        } else if (dayItems.some((s) => !PlannerAPI.isScheduleSkipped(s))) {
          dotCls = "is-planned";
          scheduleStatusLabel = `일정 ${dayItems.length}개`;
        } else {
          scheduleStatusLabel = `건너뜀 ${dayItems.length}개`;
        }
        const dot = document.createElement("i");
        dot.className = `cal-dot ${dotCls}`;
        dotsSpan.appendChild(dot);
      }
      if (importantCount > 0) {
        const impDot = document.createElement("i");
        impDot.className = "cal-dot is-important";
        dotsSpan.appendChild(impDot);
      }
      if (dayDdays.length > 0) {
        const ddayDot = document.createElement("i");
        ddayDot.className = "cal-dot is-dday";
        dotsSpan.appendChild(ddayDot);
      }
      btn.appendChild(dotsSpan);

      const titleParts = [`${cellStr} (${CAL_WEEKDAY_LABELS[cDow]})`];
      if (holidayName) titleParts.push(holidayName);
      if (scheduleStatusLabel) titleParts.push(scheduleStatusLabel);
      if (importantCount > 0) titleParts.push(`중요 ${importantCount}개`);
      if (dayDdays.length > 0) {
        titleParts.push(`D-Day: ${dayDdays.map((d) => d.title).join(", ")}`);
      }
      btn.title = titleParts.join(" · ");

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeCalendarPopover();
        loadDay(cellStr);
      });
      frag.appendChild(btn);
    }
    el.calDaysGrid.appendChild(frag);

    if (!options.skipFetch) {
      void ensureCalendarMonthData(year, monthIdx);
    }
  }

  function openCalendarPopover() {
    if (!el.calendarPopover) return;
    const p = parseDateParts(currentDate);
    calendarViewMonth = { year: p.year, monthIdx: p.monthIdx };
    el.calendarPopover.classList.remove("hidden");
    el.datePickerBtn?.setAttribute("aria-expanded", "true");
    renderCalendarPopover();
  }

  function closeCalendarPopover() {
    if (!el.calendarPopover || el.calendarPopover.classList.contains("hidden")) return;
    el.calendarPopover.classList.add("hidden");
    el.datePickerBtn?.setAttribute("aria-expanded", "false");
  }

  function shiftCalendarMonth(delta) {
    if (!calendarViewMonth) {
      const p = parseDateParts(currentDate);
      calendarViewMonth = { year: p.year, monthIdx: p.monthIdx };
    }
    const dt = new Date(Date.UTC(calendarViewMonth.year, calendarViewMonth.monthIdx + delta, 1));
    calendarViewMonth = { year: dt.getUTCFullYear(), monthIdx: dt.getUTCMonth() };
    renderCalendarPopover();
  }

  /* -------------------- API 호출 래퍼 -------------------- */

  function updateCarryOverButtonUi() {
    if (!el.carryOverBtn) return;
    if (carryOverCount > 0) {
      el.carryOverBtn.textContent = `↩ 이월 ${carryOverCount}`;
      el.carryOverBtn.classList.remove("hidden");
    } else if (carryOverRoutineCount > 0) {
      el.carryOverBtn.textContent = `↩ 이월 (루틴 ${carryOverRoutineCount})`;
      el.carryOverBtn.classList.remove("hidden");
    } else {
      el.carryOverBtn.classList.add("hidden");
    }
  }

  function filterCarryOverCandidatesLocally(prevItems, targetItems = []) {
    const existingKeys = new Set(
      (targetItems || []).map((item) => `${item.type}:${String(item.title || "").trim()}`)
    );
    return (prevItems || []).filter((item) => {
      if (!item || item.done || PlannerAPI.isScheduleSkipped(item) || item.type === "reminder") {
        return false;
      }
      const key = `${item.type}:${String(item.title || "").trim()}`;
      return !existingKeys.has(key);
    });
  }

  function invalidateCarryOverSourceCache(dateStr = "") {
    if (!dateStr) {
      carryOverSourceCache = { targetDate: "", from: "", to: "", items: null };
      return;
    }
    if (
      carryOverSourceCache.targetDate === dateStr ||
      (carryOverSourceCache.from &&
        carryOverSourceCache.to &&
        dateStr >= carryOverSourceCache.from &&
        dateStr <= carryOverSourceCache.to)
    ) {
      carryOverSourceCache = { targetDate: "", from: "", to: "", items: null };
    }
  }

  async function refreshCarryOverCount(targetDate = currentDate) {
    const token = ++carryOverCheckToken;
    const fromStr = PlannerAPI.shiftDateStr(targetDate, -7);
    const toStr = PlannerAPI.shiftDateStr(targetDate, -1);
    try {
      let rawItems;
      if (carryOverSourceCache.targetDate === targetDate && Array.isArray(carryOverSourceCache.items)) {
        rawItems = carryOverSourceCache.items;
      } else {
        rawItems = await PlannerAPI.fetchRecentCarryOverCandidates(targetDate, [], { days: 7 });
        if (token !== carryOverCheckToken || targetDate !== currentDate) return;
        carryOverSourceCache = { targetDate, from: fromStr, to: toStr, items: rawItems };
      }
      const candidates = filterCarryOverCandidatesLocally(rawItems, schedules);
      if (token !== carryOverCheckToken || targetDate !== currentDate) return;
      carryOverRoutineCount = candidates.filter((item) => Boolean(item.template_id)).length;
      carryOverCount = candidates.filter((item) => !item.template_id).length;
    } catch {
      if (token !== carryOverCheckToken || targetDate !== currentDate) return;
      carryOverCount = 0;
      carryOverRoutineCount = 0;
    }
    updateCarryOverButtonUi();
  }

  function formatSyncTimeHHMM(dateObj) {
    if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) return "";
    const hh = String(dateObj.getHours()).padStart(2, "0");
    const mm = String(dateObj.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  function markSyncedNow() {
    lastSyncedAt = new Date();
    updateApiBadge();
  }

  function recordLocalMutation(id, dateHint = undefined) {
    const now = Date.now();
    lastUserMutationAt = now;
    const existing = id ? findItemById(id) : null;
    if (dateHint === null || (existing && existing.date === null)) {
      lastBacklogMutationAt = now;
    }
    if (!id) return;
    recentLocalMutations.set(id, now);
    if (recentLocalMutations.size > 100) {
      for (const [key, ts] of recentLocalMutations.entries()) {
        if (now - ts > 15000) recentLocalMutations.delete(key);
      }
    }
  }

  function isRecentLocalMutation(id, windowMs = 4500) {
    if (!id) return false;
    const ts = recentLocalMutations.get(id);
    if (!ts) return false;
    if (Date.now() - ts <= windowMs) return true;
    recentLocalMutations.delete(id);
    return false;
  }

  async function loadBacklogQuietly() {
    const token = ++backlogLoadToken;
    const mutAtStart = lastBacklogMutationAt;
    const settings = PlannerAPI.getSettings();
    if (backlogItems.length === 0 && settings.mode === "supabase") {
      const cachedBacklog = PlannerAPI.getCachedBacklog();
      if (cachedBacklog && mutAtStart === lastBacklogMutationAt) {
        backlogItems = cachedBacklog;
        renderLeftPanel();
      }
    }
    try {
      const fresh = await PlannerAPI.fetchBacklog();
      if (token !== backlogLoadToken || mutAtStart !== lastBacklogMutationAt) return;
      backlogItems = fresh;
      renderLeftPanel();
      markSyncedNow();
    } catch {
      // 백로그 조회 실패 시 기존 캐시 유지
    }
  }

  async function moveItemBetweenDayAndBacklog(item, toDate, timeRange = null) {
    if (!item) return;
    const prevDate = item.date ?? null;
    const nextIsBacklog = toDate === null;
    const prevSnap = {
      date: prevDate,
      start_at: item.start_at,
      end_at: item.end_at,
      notify_offsets: Array.isArray(item.notify_offsets) ? [...item.notify_offsets] : null
    };
    const nextStartAt =
      !nextIsBacklog && timeRange && timeRange.startMin !== undefined && timeRange.startMin !== null
        ? PlannerAPI.kstMinutesToIso(toDate, timeRange.startMin)
        : null;
    const nextEndAt =
      !nextIsBacklog && timeRange && timeRange.endMin !== undefined && timeRange.endMin !== null
        ? PlannerAPI.kstMinutesToIso(toDate, timeRange.endMin)
        : null;

    const patchPayload = {
      date: toDate,
      start_at: nextStartAt,
      end_at: nextEndAt
    };

    recordLocalMutation(item.id, prevDate === null || toDate === null ? null : undefined);
    const prevRecord = { ...item };

    const optimistic = PlannerAPI.normalizeScheduleRecord(
      { ...item, ...patchPayload },
      toDate
    );

    upsertRecordInState(optimistic, { prevDate, render: true, syncCache: true });

    try {
      const updated = await PlannerAPI.patchSchedule(item.id, patchPayload, prevDate);
      if (updated) {
        recordLocalMutation(updated.id);
        upsertRecordInState(updated, { prevDate, render: true, syncCache: true });
      }
      markSyncedNow();

      const undoEntry = pushUndoAction(
        nextIsBacklog ? `'${item.title}' 백로그 보관` : `'${item.title}' 선택 날짜로 이동`,
        async () => {
          recordLocalMutation(item.id, prevDate === null || toDate === null ? null : undefined);
          const reverted = await PlannerAPI.patchSchedule(item.id, prevSnap, toDate);
          if (reverted) {
            recordLocalMutation(reverted.id);
            upsertRecordInState(reverted, { prevDate: toDate, render: true, syncCache: true });
            markSyncedNow();
          }
        }
      );

      showUndoToast(
        nextIsBacklog
          ? `'${item.title}'을(를) 나중에 할 일로 옮겼습니다.`
          : nextStartAt
            ? `${minToTimeStr(timeRange.startMin)}에 '${item.title}' 배치됨`
            : `'${item.title}'을(를) 미배치 목록으로 옮겼습니다.`,
        nextIsBacklog ? "📦" : "📌",
        undoEntry
      );
    } catch (err) {
      upsertRecordInState(prevRecord, { prevDate: toDate, render: true, syncCache: true });
      showToast(`이동 실패: ${err.message}`, "⚠️");
    }
  }

  let isCarryingOver = false;

  function getVisibleCarryOverItems() {
    const excludeRoutines = Boolean(el.carryOverExcludeRoutinesCheck?.checked);
    return excludeRoutines
      ? carryOverModalItems.filter((item) => !item.template_id)
      : carryOverModalItems;
  }

  function updateCarryOverSelectionSummary() {
    const visible = getVisibleCarryOverItems();
    const selectedVisible = visible.filter((item) => carryOverSelectedIds.has(item.id));
    if (el.carryOverSelectAllCheck) {
      el.carryOverSelectAllCheck.disabled = visible.length === 0;
      el.carryOverSelectAllCheck.checked = visible.length > 0 && selectedVisible.length === visible.length;
      el.carryOverSelectAllCheck.indeterminate =
        selectedVisible.length > 0 && selectedVisible.length < visible.length;
    }
    if (el.carryOverSelectedSummary) {
      el.carryOverSelectedSummary.textContent = `${selectedVisible.length}개 선택됨 (전체 ${visible.length}개)`;
    }
    if (el.carryOverConfirmBtn) {
      el.carryOverConfirmBtn.disabled = selectedVisible.length === 0 || isCarryingOver;
    }
  }

  function renderCarryOverModalList() {
    if (!el.carryOverList) return;
    const routineCount = carryOverModalItems.filter((item) => Boolean(item.template_id)).length;
    if (el.carryOverRoutineCountLabel) {
      el.carryOverRoutineCountLabel.textContent = routineCount > 0 ? `(${routineCount}건)` : "";
    }

    const visible = getVisibleCarryOverItems();
    el.carryOverList.innerHTML = "";
    if (!visible.length) {
      const hasHiddenRoutines = Boolean(el.carryOverExcludeRoutinesCheck?.checked) && routineCount > 0;
      el.carryOverList.innerHTML = `<div class="carryover-empty">${
        hasHiddenRoutines
          ? `제외된 반복 루틴 ${routineCount}건 외에는 미완료 항목이 없습니다.<br/>위 '반복 루틴 제외' 체크를 해제하면 확인할 수 있습니다.`
          : "최근 7일 내 이월할 미완료 일정·할 일이 없습니다."
      }</div>`;
      updateCarryOverSelectionSummary();
      return;
    }

    const groups = new Map();
    for (const item of visible) {
      const bucket = groups.get(item.date);
      if (bucket) bucket.push(item);
      else groups.set(item.date, [item]);
    }

    const frag = document.createDocumentFragment();
    for (const [dateStr, items] of groups.entries()) {
      const groupEl = document.createElement("div");
      groupEl.className = "carryover-date-group";
      const diffDays = Math.round(
        (parseUtcMidnight(currentDate) - parseUtcMidnight(dateStr)) / 86400000
      );
      const dowLabel = CAL_WEEKDAY_LABELS[parseDateParts(dateStr).dow] || "";
      const headEl = document.createElement("div");
      headEl.className = "carryover-date-head";
      headEl.textContent = `${dateStr} (${dowLabel})${diffDays > 0 ? ` · ${diffDays}일 전` : ""} · ${items.length}건`;
      groupEl.appendChild(headEl);

      for (const item of items) {
        const label = document.createElement("label");
        label.className = "carryover-item";
        label.dataset.id = item.id;

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.className = "carryover-item-check";
        cb.checked = carryOverSelectedIds.has(item.id);
        cb.addEventListener("change", () => {
          if (cb.checked) carryOverSelectedIds.add(item.id);
          else carryOverSelectedIds.delete(item.id);
          updateCarryOverSelectionSummary();
        });

        const body = document.createElement("div");
        body.className = "carryover-item-body";
        const typeLabel = TYPE_META[item.type]?.label || "일정";
        const timeBadge = item.hasStartAt
          ? `<span class="carryover-badge is-placed">🕒 ${escapeHtml(formatEventTimeShort(item))} 배치</span>`
          : `<span class="carryover-badge is-untimed">📌 미배치</span>`;
        const routineBadge = item.template_id
          ? `<span class="carryover-badge is-routine">🔁 루틴</span>`
          : "";
        body.innerHTML = `
          <div class="carryover-item-title">${escapeHtml(item.title)}</div>
          <div class="carryover-item-badges">
            <span class="carryover-badge">${escapeHtml(typeLabel)}</span>
            ${timeBadge}
            ${routineBadge}
          </div>
        `;

        label.appendChild(cb);
        label.appendChild(body);
        groupEl.appendChild(label);
      }
      frag.appendChild(groupEl);
    }
    el.carryOverList.appendChild(frag);
    updateCarryOverSelectionSummary();
  }

  async function openCarryOverModal() {
    if (!el.carryOverModal) return;
    const modalToken = ++carryOverModalToken;
    const targetDate = currentDate;
    carryOverModalItems = [];
    carryOverSelectedIds = new Set();
    if (el.carryOverExcludeRoutinesCheck) {
      el.carryOverExcludeRoutinesCheck.checked = true;
    }
    if (el.carryOverHint) {
      el.carryOverHint.textContent = `선택한 항목은 ${targetDate} 미배치 목록으로 옮겨집니다. (배치된 일정의 시간은 해제됩니다)`;
    }
    if (el.carryOverRoutineCountLabel) {
      el.carryOverRoutineCountLabel.textContent = "";
    }
    if (el.carryOverList) {
      el.carryOverList.innerHTML = `<div class="carryover-empty">최근 7일 미완료 항목을 불러오는 중...</div>`;
    }
    updateCarryOverSelectionSummary();
    el.carryOverModal.classList.remove("hidden");

    try {
      const candidates = await PlannerAPI.fetchRecentCarryOverCandidates(targetDate, schedules, { days: 7 });
      if (
        modalToken !== carryOverModalToken ||
        targetDate !== currentDate ||
        el.carryOverModal.classList.contains("hidden")
      ) {
        return;
      }
      carryOverModalItems = candidates;
      carryOverSelectedIds = new Set(
        candidates.filter((item) => !item.template_id).map((item) => item.id)
      );
      renderCarryOverModalList();
    } catch (err) {
      if (
        modalToken !== carryOverModalToken ||
        targetDate !== currentDate ||
        el.carryOverModal.classList.contains("hidden")
      ) {
        return;
      }
      if (el.carryOverList) {
        el.carryOverList.innerHTML = `<div class="carryover-empty">불러오기 실패: ${escapeHtml(err.message)}</div>`;
      }
      showToast(`최근 7일 항목 조회 실패: ${err.message}`, "⚠️");
    }
  }

  async function confirmCarryOverSelection() {
    if (isCarryingOver) return;
    const selected = getVisibleCarryOverItems().filter((item) => carryOverSelectedIds.has(item.id));
    if (!selected.length) return;

    isCarryingOver = true;
    updateCarryOverSelectionSummary();
    const targetDate = currentDate;
    try {
      lastUserMutationAt = Date.now();
      selected.forEach((item) => recordLocalMutation(item.id));
      const res = await PlannerAPI.carryOverSelectedItems(selected, targetDate);
      res.items.forEach((item) => recordLocalMutation(item.id));
      invalidateCarryOverSourceCache();
      invalidateCalendarMonthCache();
      invalidateSearchIndexCache();
      el.carryOverModal?.classList.add("hidden");

      if (!res.count) {
        await refreshCarryOverCount(targetDate);
        showToast("이월할 항목이 없습니다.");
        return;
      }

      if (targetDate === currentDate) {
        schedules = PlannerAPI.sortSchedules([
          ...schedules.filter((s) => !res.items.some((m) => m.id === s.id)),
          ...res.items
        ]);
        syncSwrCacheIfCurrent(targetDate, schedules);
        renderAll();
        refreshCarryOverCount(targetDate);
      } else {
        PlannerAPI.invalidateScheduleCache(targetDate);
      }
      markSyncedNow();

      const snapshots = res.snapshots || [];
      const undoEntry = pushUndoAction(`최근 7일 미완료 ${res.count}건 이월`, async () => {
        for (const snap of snapshots) {
          recordLocalMutation(snap.id);
          await PlannerAPI.patchSchedule(
            snap.id,
            { date: snap.date, start_at: snap.start_at, end_at: snap.end_at },
            targetDate
          );
        }
        invalidateCarryOverSourceCache();
        invalidateCalendarMonthCache();
        invalidateSearchIndexCache();
        await loadDay(currentDate, false);
      });

      showUndoToast(
        `선택한 ${res.count}건을 ${targetDate} 미배치 목록으로 이월했습니다.`,
        "↩️",
        undoEntry
      );
    } catch (err) {
      showToast(`이월 실패: ${err.message}`, "⚠️");
    } finally {
      isCarryingOver = false;
      updateCarryOverSelectionSummary();
    }
  }

  function isSupabaseSignedIn() {
    return PlannerAPI.getSettings().mode === "supabase" && Boolean(supabaseSession);
  }

  function updateMemoSavedHint(status = "idle", timeLabel = "") {
    if (!el.memoSavedHint) return;
    const cloud = isSupabaseSignedIn();
    el.memoSavedHint.title = cloud
      ? "로그인 상태에서 퀵 스크래치패드·핵심 Top 3·습관·뽀모도로 기록이 Muse API(/v1/daily-state)와 실시간 동기화됩니다."
      : "로컬 모드에서는 이 브라우저에 자동 저장됩니다. 로그인하면 Muse API(/v1/daily-state)와 실시간 동기화됩니다.";

    if (cloud) {
      if (status === "saving") {
        el.memoSavedHint.textContent = "동기화 중...";
      } else if (status === "saved") {
        el.memoSavedHint.textContent = `Muse 동기화 (${timeLabel || minToTimeStr(getNowKstMinutes())})`;
      } else if (status === "error") {
        el.memoSavedHint.textContent = "임시 저장 (동기화 재시도)";
      } else {
        el.memoSavedHint.textContent = "Muse 동기화";
      }
      return;
    }

    if (status === "saved") {
      el.memoSavedHint.textContent = `로컬 저장 (${timeLabel || minToTimeStr(getNowKstMinutes())})`;
    } else {
      el.memoSavedHint.textContent = "로컬 자동 저장";
    }
  }

  function getDailyWidgetSignature(stateObj) {
    const n = PlannerAPI.normalizeWidgetsState(stateObj);
    return JSON.stringify({
      memo: n.memo,
      mitList: n.mitList,
      habitCounts: n.habitCounts,
      pomodoroStats: n.pomodoroStats
    });
  }

  function recordLocalDailyStateMutation(dateStr) {
    const now = Date.now();
    dailyWidgetMutationAt = now;
    if (dateStr) {
      recentLocalDailyStateSaves.set(dateStr, now);
      if (recentLocalDailyStateSaves.size > 30) {
        for (const [key, ts] of recentLocalDailyStateSaves.entries()) {
          if (now - ts > 15000) recentLocalDailyStateSaves.delete(key);
        }
      }
    }
  }

  function isRecentLocalDailyStateMutation(dateStr, windowMs = 4000) {
    if (!dateStr) return false;
    const ts = recentLocalDailyStateSaves.get(dateStr);
    if (!ts) return false;
    if (Date.now() - ts <= windowMs) return true;
    recentLocalDailyStateSaves.delete(dateStr);
    return false;
  }

  let lastRenderedMitLinksSig = "";

  function getMitLinkedIdSignature(list = widgetsState?.mitList) {
    return (Array.isArray(list) ? list : [])
      .map((m) => (m && String(m.text || "").trim() ? m.scheduleId || "" : ""))
      .join("|");
  }

  function renderDailyWidgetsOnly() {
    renderPomodoroWidget();
    renderMitWidget();
    renderHabitsWidget();
    if (el.dailyMemo && document.activeElement !== el.dailyMemo) {
      el.dailyMemo.value = widgetsState.memo || "";
    }
    const nextMitLinksSig = getMitLinkedIdSignature();
    if (el.eventsLayer && nextMitLinksSig !== lastRenderedMitLinksSig) {
      lastRenderedMitLinksSig = nextMitLinksSig;
      renderLeftPanel();
      renderEvents();
    }
  }

  function applyIncomingDailyWidgetState(dateStr, incomingRaw, options = {}) {
    if (dateStr !== currentDate) return false;
    const incoming = PlannerAPI.normalizeWidgetsState(incomingRaw);
    if (widgetsState.updated_at && incoming.updated_at) {
      const inTs = Date.parse(incoming.updated_at);
      const curTs = Date.parse(widgetsState.updated_at);
      if (!Number.isNaN(inTs) && !Number.isNaN(curTs) && inTs < curTs) {
        return false;
      }
    }

    const nextState = { ...incoming };
    if ((document.activeElement === el.dailyMemo || memoSavePendingDate === dateStr) && el.dailyMemo) {
      nextState.memo = widgetsState.memo;
    }
    const activeEl = document.activeElement;
    if (activeEl && el.mitSlotList?.contains(activeEl) && activeEl.classList?.contains("mit-input")) {
      nextState.mitList = widgetsState.mitList;
    }

    if (getDailyWidgetSignature(nextState) === getDailyWidgetSignature(widgetsState)) {
      if (incoming.updated_at) {
        widgetsState.updated_at = incoming.updated_at;
      }
      return false;
    }

    widgetsState = nextState;
    renderDailyWidgetsOnly();
    if (options.showToast && (options.fromBroadcast || !isRecentLocalDailyStateMutation(dateStr))) {
      showToast("오늘 위젯·메모가 실시간 반영되었습니다.", "⚡");
      updateMemoSavedHint("saved");
    }
    return true;
  }

  async function loadDailyWidgetsQuietly(dateStr = currentDate, options = {}) {
    if (PlannerAPI.getSettings().mode === "supabase" && !supabaseSession) return false;
    const token = ++dailyWidgetLoadToken;
    const mutAtStart = dailyWidgetMutationAt;
    try {
      const fresh = await PlannerAPI.loadDailyWidgetState(dateStr);
      if (token !== dailyWidgetLoadToken || dateStr !== currentDate) return false;
      if (mutAtStart !== dailyWidgetMutationAt) return false;
      dailyWidgetsSyncedDate = dateStr;
      return applyIncomingDailyWidgetState(dateStr, fresh, {
        showToast: Boolean(options.showExternalToast),
        fromBroadcast: Boolean(options.fromBroadcast)
      });
    } catch {
      return false;
    }
  }

  async function persistDailyWidgetsState(dateStr, stateObj, options = {}) {
    const targetDate = dateStr || currentDate;
    const snapshot = PlannerAPI.normalizeWidgetsState(stateObj);
    recordLocalDailyStateMutation(targetDate);
    if (options.isMemo && targetDate === currentDate) {
      updateMemoSavedHint(isSupabaseSignedIn() ? "saving" : "saved");
    }
    try {
      const saved = await PlannerAPI.saveDailyWidgetState(targetDate, snapshot);
      if (targetDate === currentDate && saved?.updated_at) {
        widgetsState.updated_at = saved.updated_at;
      }
      if (options.isMemo && targetDate === currentDate) {
        updateMemoSavedHint("saved");
      }
      return saved;
    } catch (err) {
      if (options.isMemo && targetDate === currentDate) {
        updateMemoSavedHint("error");
      }
      if (!options.silent) {
        showToast(`위젯 상태 저장 실패: ${err.message}`, "⚠️");
      }
      return null;
    }
  }

  function flushMemoSave() {
    if (memoSaveTimer) {
      clearTimeout(memoSaveTimer);
      memoSaveTimer = null;
    }
    if (memoSavePendingDate) {
      const saveDate = memoSavePendingDate;
      memoSavePendingDate = null;
      const snapshot = PlannerAPI.normalizeWidgetsState(widgetsState);
      persistDailyWidgetsState(saveDate, snapshot, { isMemo: true, silent: true });
    }
  }

  async function loadDay(dateStr, scrollOptimal = true) {
    flushMemoSave();
    const reqToken = ++loadRequestToken;
    const dateChanged = currentDate !== dateStr;
    currentDate = dateStr;
    if (dateChanged) {
      pendingRealtimeEvents = pendingRealtimeEvents.filter(
        (ev) =>
          ev &&
          (ev.date === null ||
            ev.prevDate === null ||
            ev.newRow?.date === null ||
            ev.oldRow?.date === null ||
            ev.date === dateStr ||
            ev.prevDate === dateStr ||
            ev.newRow?.date === dateStr ||
            ev.oldRow?.date === dateStr)
      );
      pomoState.targetManualEmpty = false;
      clearTouchDraftSlot();
    }
    carryOverCount = 0;
    carryOverRoutineCount = 0;
    updateCarryOverButtonUi();
    updateDateDisplay(dateStr);
    selectedEventId = null;
    updateApiBadge();

    const settings = PlannerAPI.getSettings();
    if (settings.mode === "supabase") {
      dailyWidgetsSyncedDate = "";
      const cachedDaily = PlannerAPI.getCachedDailyWidgetState(dateStr);
      widgetsState =
        cachedDaily ||
        (dateStr === PlannerAPI.todayKst() && !PlannerAPI.isDailyStateMigrated(dateStr)
          ? PlannerAPI.loadWidgetsState(dateStr)
          : PlannerAPI.createEmptyWidgetsState());
    } else {
      dailyWidgetsSyncedDate = dateStr;
      widgetsState = PlannerAPI.loadWidgetsState(dateStr);
    }
    updateMemoSavedHint("idle");

    const cached = settings.mode === "supabase" ? PlannerAPI.getCachedSchedules(dateStr) : null;
    if (cached) {
      schedules = cached;
      renderAll();
      if (scrollOptimal) {
        scrollToOptimalPosition();
      }
    } else if (dateChanged) {
      schedules = [];
      renderAll();
    }

    loadBacklogQuietly();
    const dailyWidgetsTask =
      settings.mode === "supabase" && supabaseSession ? loadDailyWidgetsQuietly(dateStr) : Promise.resolve(false);
    const mutAtStart = lastUserMutationAt;

    try {
      const fresh = await PlannerAPI.fetchSchedules(dateStr);
      if (reqToken !== loadRequestToken || dateStr !== currentDate) return false;
      if (mutAtStart !== lastUserMutationAt || isUserEditingOrDragging()) {
        if (isUserEditingOrDragging()) {
          queuePendingRealtimeEvent({
            kind: "broadcast",
            action: "batch",
            date: dateStr,
            receivedAt: Date.now()
          });
        } else {
          const locallyEditedIds = new Set();
          for (const [id, ts] of recentLocalMutations.entries()) {
            if (ts >= mutAtStart) locallyEditedIds.add(id);
          }
          const localMap = new Map(schedules.map((s) => [s.id, s]));
          const merged = fresh.filter((s) => !locallyEditedIds.has(s.id));
          for (const id of locallyEditedIds) {
            const localRec = localMap.get(id);
            if (localRec && localRec.date === dateStr) {
              merged.push(localRec);
            }
          }
          schedules = PlannerAPI.sortSchedules(merged);
          renderAll();
          refreshCarryOverCount(dateStr);
          window.setTimeout(() => {
            if (currentDate === dateStr) {
              void syncIfChanged(false, { force: true });
            }
          }, 2600);
        }
        await dailyWidgetsTask;
        return true;
      }
      schedules = fresh;
      renderAll();
      refreshCarryOverCount(dateStr);
      markSyncedNow();
      if (!cached && scrollOptimal) {
        scrollToOptimalPosition();
      }
      await dailyWidgetsTask;
      return true;
    } catch (err) {
      await dailyWidgetsTask;
      if (reqToken !== loadRequestToken || dateStr !== currentDate) return false;
      if (cached) {
        showToast(`캐시된 일정 표시 중 (${err.message})`, "📡");
      } else {
        schedules = [];
        renderAll();
        showToast(err.message, "⚠️");
      }
      return false;
    }
  }

  function serializeNotifyOffsets(arr) {
    return Array.isArray(arr) ? arr.join(",") : "default";
  }

  function getScheduleSignature(list) {
    return (list || [])
      .map((s) => `${s.id}|${s.updated_at || ""}|${s.done ? 1 : 0}|${s.important ? 1 : 0}|${serializeNotifyOffsets(s.notify_offsets)}|${s.start_at || ""}|${s.end_at || ""}|${s.title}|${s.type}|${s.memo || ""}`)
      .join("\n");
  }

  function isSameScheduleContent(a, b) {
    if (!a || !b) return false;
    return (
      (a.date ?? null) === (b.date ?? null) &&
      String(a.title || "") === String(b.title || "") &&
      String(a.type || "") === String(b.type || "") &&
      (a.start_at || null) === (b.start_at || null) &&
      (a.end_at || null) === (b.end_at || null) &&
      Boolean(a.done) === Boolean(b.done) &&
      Boolean(a.important) === Boolean(b.important) &&
      serializeNotifyOffsets(a.notify_offsets) === serializeNotifyOffsets(b.notify_offsets) &&
      String(a.memo || "") === String(b.memo || "") &&
      (a.template_id || null) === (b.template_id || null)
    );
  }

  function isUserEditingOrDragging() {
    if (activeHtmlDragPayload || activePointerDrag) return true;
    if (el.eventModal && !el.eventModal.classList.contains("hidden")) return true;
    return false;
  }

  function upsertRecordInState(record, options = {}) {
    if (!record) return;
    const { prevDate, render = true, syncCache = true } = options;
    schedules = schedules.filter((s) => s.id !== record.id);
    backlogItems = backlogItems.filter((b) => b.id !== record.id);
    if (record.date === null) {
      backlogItems = PlannerAPI.sortSchedules([...backlogItems, record]);
    } else if (record.date === currentDate) {
      schedules = PlannerAPI.sortSchedules([...schedules, record]);
    }
    if (syncCache && PlannerAPI.getSettings().mode === "supabase") {
      PlannerAPI.syncCacheForRecord(record, prevDate);
    }
    invalidateCalendarMonthCache(record.date || "");
    if (prevDate) invalidateCalendarMonthCache(prevDate);
    invalidateSearchIndexCache();
    if (render) {
      renderAll();
      if (record.date === currentDate || prevDate === currentDate) {
        refreshCarryOverCount(currentDate);
      }
    }
  }

  function removeRecordFromState(id, dateHint, options = {}) {
    if (!id) return;
    const { render = true, syncCache = true } = options;
    const removedDay = schedules.find((s) => s.id === id);
    const removedBacklog = backlogItems.find((b) => b.id === id);
    schedules = schedules.filter((s) => s.id !== id);
    backlogItems = backlogItems.filter((b) => b.id !== id);
    if (selectedEventId === id) selectedEventId = null;
    if (syncCache && PlannerAPI.getSettings().mode === "supabase") {
      const resolvedHint =
        dateHint !== undefined
          ? dateHint
          : removedBacklog
            ? null
            : removedDay
              ? removedDay.date
              : undefined;
      PlannerAPI.removeFromCacheAfterDelete(id, resolvedHint);
    }
    invalidateCalendarMonthCache(typeof dateHint === "string" ? dateHint : removedDay?.date || "");
    invalidateSearchIndexCache();
    if (render) {
      renderAll();
      if (removedDay) refreshCarryOverCount(currentDate);
    }
  }

  function invalidateAllAsyncLoads() {
    loadRequestToken += 1;
    backlogLoadToken += 1;
    dailyWidgetLoadToken += 1;
    carryOverCheckToken += 1;
    carryOverModalToken += 1;
    calendarFetchToken += 1;
    searchFetchToken += 1;
    pushUiLoadToken += 1;
    ddayLoadToken += 1;
    dailyWidgetsSyncedDate = "";
    if (memoSaveTimer) {
      clearTimeout(memoSaveTimer);
      memoSaveTimer = null;
    }
    memoSavePendingDate = null;
  }

  function isAutoSyncPaused(options = {}) {
    if (!options.ignoreInFlight && isBackgroundSyncing) return true;
    if (!isNetworkOnline) return true;
    if (document.hidden || isUserEditingOrDragging()) return true;
    if (Date.now() - lastUserMutationAt < 2500) return true;
    if (document.querySelector(".modal-backdrop:not(.hidden)")) return true;
    if (PlannerAPI.getSettings().mode !== "supabase" || !supabaseSession) return true;
    return false;
  }

  async function syncIfChanged(showNotify = true, options = {}) {
    if (isBackgroundSyncing) return false;
    const now = Date.now();
    const force = Boolean(options.force);
    if (!force && now - lastSyncCheckAt < 2000) return false;
    if (isAutoSyncPaused()) return false;

    lastSyncCheckAt = now;
    isBackgroundSyncing = true;
    const targetDate = currentDate;
    const mutAtStart = lastUserMutationAt;

    try {
      const [fresh, freshBacklog] = await Promise.all([
        PlannerAPI.fetchSchedules(targetDate, { applyRoutines: false }),
        PlannerAPI.fetchBacklog()
      ]);
      if (
        targetDate !== currentDate ||
        mutAtStart !== lastUserMutationAt ||
        isAutoSyncPaused({ ignoreInFlight: true })
      ) {
        return false;
      }

      const dayChanged = getScheduleSignature(fresh) !== getScheduleSignature(schedules);
      const backlogChanged = getScheduleSignature(freshBacklog) !== getScheduleSignature(backlogItems);
      markSyncedNow();
      if (dayChanged || backlogChanged) {
        if (dayChanged) {
          invalidateCarryOverSourceCache(targetDate);
          invalidateCalendarMonthCache(targetDate);
        }
        invalidateSearchIndexCache();
        schedules = fresh;
        backlogItems = freshBacklog;
        renderAll();
        refreshCarryOverCount(targetDate);
        if (showNotify) {
          showToast(
            options.deferred ? "외부 변경이 있어 새로고침했어요" : "일정 변경사항이 실시간 반영되었습니다.",
            options.deferred ? "🔄" : "⚡"
          );
        }
        return true;
      }
      return false;
    } catch {
      // 백그라운드 동기화 실패 시 조용히 다음 주기에 재시도
      return false;
    } finally {
      isBackgroundSyncing = false;
    }
  }

  function queuePendingRealtimeEvent(eventObj) {
    if (!eventObj) return;
    if (eventObj.id) {
      const idx = pendingRealtimeEvents.findIndex((e) => e.id === eventObj.id);
      if (idx !== -1) {
        const prev = pendingRealtimeEvents[idx];
        // DELETE가 아니면서 기존 postgres payload가 이미 있고 새 이벤트가 broadcast면 payload 정보 유지
        if (prev.kind === "postgres" && eventObj.kind === "broadcast" && eventObj.action !== "delete") {
          pendingRealtimeEvents[idx] = { ...prev, receivedAt: eventObj.receivedAt };
        } else {
          pendingRealtimeEvents[idx] = eventObj;
        }
        return;
      }
    } else {
      const dupIdx = pendingRealtimeEvents.findIndex(
        (e) => !e.id && e.kind === eventObj.kind && e.action === eventObj.action && e.date === eventObj.date
      );
      if (dupIdx !== -1) {
        pendingRealtimeEvents[dupIdx] = eventObj;
        return;
      }
    }
    pendingRealtimeEvents.push(eventObj);
  }

  function isIncomingRowStale(existing, normalized) {
    if (!existing || !normalized) return false;
    if (existing.updated_at && normalized.updated_at) {
      const inTs = Date.parse(normalized.updated_at);
      const curTs = Date.parse(existing.updated_at);
      if (!Number.isNaN(inTs) && !Number.isNaN(curTs) && inTs < curTs) {
        return true;
      }
    }
    return false;
  }

  function mergeNormalizedRecordFromRealtime(normalized) {
    const existing = findItemById(normalized.id);
    if (isIncomingRowStale(existing, normalized)) {
      return { changed: false, isExternal: false };
    }
    const relevantToView =
      existing !== null || normalized.date === null || normalized.date === currentDate;
    if (!relevantToView) {
      PlannerAPI.syncCacheForRecord(normalized);
      return { changed: false, isExternal: false };
    }
    if (existing && isSameScheduleContent(existing, normalized)) {
      if (normalized.updated_at && normalized.updated_at !== existing.updated_at) {
        upsertRecordInState(normalized, {
          prevDate: existing.date ?? null,
          render: false,
          syncCache: true
        });
      }
      return { changed: false, isExternal: false };
    }
    const isExternal = !isRecentLocalMutation(normalized.id);
    upsertRecordInState(normalized, {
      prevDate: existing ? existing.date ?? null : undefined,
      render: true,
      syncCache: true
    });
    return { changed: true, isExternal };
  }

  async function processRealtimeEvent(eventObj, options = {}) {
    const { fromDeferred = false } = options;
    if (!eventObj) return { changed: false, isExternal: false };

    if (eventObj.id) {
      const mutTs = recentLocalMutations.get(eventObj.id);
      if (fromDeferred && mutTs && eventObj.receivedAt < mutTs) {
        return { changed: false, isExternal: false };
      }
    }

    if (eventObj.kind === "postgres") {
      const existing = eventObj.id ? findItemById(eventObj.id) : null;
      if (eventObj.eventType === "DELETE") {
        if (!existing) {
          const oldDateHint =
            eventObj.oldRow && Object.prototype.hasOwnProperty.call(eventObj.oldRow, "date")
              ? (eventObj.oldRow.date ?? null)
              : undefined;
          PlannerAPI.removeFromCacheAfterDelete(eventObj.id, oldDateHint);
          return { changed: false, isExternal: false };
        }
        const isExternal = !isRecentLocalMutation(eventObj.id);
        removeRecordFromState(eventObj.id, existing.date ?? null, { render: true, syncCache: true });
        return { changed: true, isExternal };
      }
      if (eventObj.newRow) {
        const normalized = PlannerAPI.normalizeScheduleRecord(
          eventObj.newRow,
          eventObj.newRow.date ?? null
        );
        return mergeNormalizedRecordFromRealtime(normalized);
      }
      return { changed: false, isExternal: false };
    }

    if (eventObj.kind === "broadcast") {
      if (eventObj.action === "delete" && eventObj.id) {
        const existing = findItemById(eventObj.id);
        if (!existing) {
          PlannerAPI.removeFromCacheAfterDelete(eventObj.id, eventObj.date);
          return { changed: false, isExternal: false };
        }
        const isExternal = !isRecentLocalMutation(eventObj.id);
        removeRecordFromState(eventObj.id, existing.date ?? null, { render: true, syncCache: true });
        return { changed: true, isExternal };
      }

      if ((eventObj.action === "create" || eventObj.action === "update") && eventObj.id) {
        const sb = await PlannerAPI.getSupabaseClient();
        const { data, error } = await sb
          .from("schedules")
          .select(PlannerAPI.SCHEDULE_COLUMNS)
          .eq("id", eventObj.id)
          .maybeSingle();

        if (error) return { changed: false, isExternal: false };
        if (isUserEditingOrDragging()) {
          queuePendingRealtimeEvent(eventObj);
          return { changed: false, isExternal: false };
        }

        if (!data) {
          const existing = findItemById(eventObj.id);
          if (existing) {
            const isExternal = !isRecentLocalMutation(eventObj.id);
            removeRecordFromState(eventObj.id, existing.date ?? null, { render: true, syncCache: true });
            return { changed: true, isExternal };
          }
          return { changed: false, isExternal: false };
        }

        const normalized = PlannerAPI.normalizeScheduleRecord(data, data.date ?? null);
        return mergeNormalizedRecordFromRealtime(normalized);
      }

      // batch / routine 등 id가 없는 브로드캐스트만 전체 새로고침
      const didSync = await syncIfChanged(false, { force: true });
      return { changed: didSync, isExternal: didSync };
    }

    return { changed: false, isExternal: false };
  }

  async function flushPendingRealtimeEvents() {
    if (isFlushingRealtimeEvents || !pendingRealtimeEvents.length) return;
    if (isUserEditingOrDragging()) return;
    if (PlannerAPI.getSettings().mode !== "supabase" || !supabaseSession) return;

    isFlushingRealtimeEvents = true;
    let appliedExternalCount = 0;
    let processedAny = false;

    try {
      while (pendingRealtimeEvents.length > 0) {
        if (isUserEditingOrDragging()) break;
        const batch = pendingRealtimeEvents.splice(0, pendingRealtimeEvents.length);
        // 같은 batch 내에서 full payload가 있는 postgres 이벤트를 먼저 반영하고 동일 id의 broadcast 중복 fetch는 생략
        const postgresIdsInBatch = new Set(
          batch.filter((e) => e.kind === "postgres" && e.id).map((e) => e.id)
        );
        const orderedBatch = [
          ...batch.filter((e) => e.kind === "postgres"),
          ...batch.filter((e) => e.kind !== "postgres")
        ];

        for (let i = 0; i < orderedBatch.length; i += 1) {
          const ev = orderedBatch[i];
          if (isUserEditingOrDragging()) {
            for (let j = i; j < orderedBatch.length; j += 1) {
              queuePendingRealtimeEvent(orderedBatch[j]);
            }
            break;
          }
          if (ev.kind === "broadcast" && ev.id && postgresIdsInBatch.has(ev.id)) {
            continue;
          }
          try {
            const res = await processRealtimeEvent(ev, { fromDeferred: true });
            processedAny = true;
            if (res.changed && res.isExternal) {
              appliedExternalCount += 1;
            }
          } catch {
            // ignore individual flush failure
          }
        }
      }
      if (processedAny) {
        markSyncedNow();
      }
      if (appliedExternalCount > 0) {
        showToast("외부 변경이 있어 새로고침했어요", "🔄");
      }
    } finally {
      isFlushingRealtimeEvents = false;
      if (pendingRealtimeEvents.length > 0 && !isUserEditingOrDragging()) {
        scheduleFlushPendingRealtime();
      }
    }
  }

  function scheduleFlushPendingRealtime(delayMs = 120) {
    if (!pendingRealtimeEvents.length) return;
    clearTimeout(deferredRealtimeFlushTimer);
    deferredRealtimeFlushTimer = setTimeout(() => {
      flushPendingRealtimeEvents();
    }, delayMs);
  }

  async function handleIncomingRealtimeEvent(eventObj) {
    if (isUserEditingOrDragging()) {
      queuePendingRealtimeEvent(eventObj);
      return;
    }
    try {
      const res = await processRealtimeEvent(eventObj, { fromDeferred: false });
      markSyncedNow();
      if (res.changed && res.isExternal) {
        showToast("일정 변경사항이 실시간 반영되었습니다.", "⚡");
      }
    } catch {
      // ignore realtime apply failure
    }
  }

  let realtimeDbSubOk = false;
  let realtimeBroadcastSubOk = false;
  let wasRealtimeConnectedOnce = false;
  let hasDisconnectedRealtime = false;

  async function teardownRealtimeChannels() {
    clearTimeout(realtimeDebounceTimer);
    clearTimeout(deferredRealtimeFlushTimer);
    const dbCh = realtimeChannel;
    const bcCh = realtimeBroadcastChannel;
    const client = realtimeClient;
    realtimeChannel = null;
    realtimeBroadcastChannel = null;
    realtimeClient = null;
    realtimeConfigKey = "";
    realtimeDbSubOk = false;
    realtimeBroadcastSubOk = false;
    if (realtimeConnected) {
      realtimeConnected = false;
      updateApiBadge();
    }
    if (client) {
      for (const ch of [dbCh, bcCh]) {
        if (!ch) continue;
        try {
          await client.removeChannel(ch);
        } catch {
          // ignore cleanup error
        }
      }
    }
  }

  async function disconnectRealtime() {
    realtimeConnGen += 1;
    await teardownRealtimeChannels();
  }

  async function setupRealtimeSync(forceReconnect = false) {
    if (realtimeConnecting) {
      if (forceReconnect) realtimeReconnectQueued = true;
      return;
    }
    if (PlannerAPI.getSettings().mode !== "supabase") {
      await disconnectRealtime();
      updateApiBadge();
      return;
    }

    realtimeConnecting = true;
    const myGen = ++realtimeConnGen;
    try {
      if (!supabaseSession) {
        try {
          supabaseSession = await PlannerAPI.getSupabaseSession();
        } catch {
          supabaseSession = null;
        }
      }
      if (myGen !== realtimeConnGen) return;
      if (!supabaseSession) {
        await disconnectRealtime();
        return;
      }

      const nextKey = `supabase|${supabaseSession.user?.id || ""}`;
      if (!forceReconnect && realtimeChannel && realtimeBroadcastChannel && realtimeConfigKey === nextKey) {
        return;
      }

      const sb = await PlannerAPI.getSupabaseClient();
      if (myGen !== realtimeConnGen) return;
      await teardownRealtimeChannels();
      if (myGen !== realtimeConnGen) return;

      realtimeConfigKey = nextKey;
      realtimeClient = sb;

      const updateConnectionStatus = (channelType, status) => {
        if (myGen !== realtimeConnGen) return;
        if (channelType === "db") {
          realtimeDbSubOk = status === "SUBSCRIBED";
        } else if (channelType === "broadcast") {
          realtimeBroadcastSubOk = status === "SUBSCRIBED";
        }
        if (status === "CLOSED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          if (channelType === "db") realtimeDbSubOk = false;
          if (channelType === "broadcast") realtimeBroadcastSubOk = false;
        }
        const prevConnected = realtimeConnected;
        const nextConnected = isNetworkOnline && (realtimeDbSubOk || realtimeBroadcastSubOk);
        if (prevConnected !== nextConnected) {
          realtimeConnected = nextConnected;
          updateApiBadge();
        }
        if (nextConnected) {
          const shouldCatchUp = hasDisconnectedRealtime;
          hasDisconnectedRealtime = false;
          wasRealtimeConnectedOnce = true;
          if (shouldCatchUp) {
            syncIfChanged(true, { force: true });
            loadDailyWidgetsQuietly(currentDate);
          }
        } else if (wasRealtimeConnectedOnce) {
          hasDisconnectedRealtime = true;
        }
      };

      realtimeChannel = sb
        .channel("muse-schedules-db")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "schedules" },
          (payload) => {
            if (myGen !== realtimeConnGen) return;
            const eventType = String(payload?.eventType || "").toUpperCase();
            const nextRow = payload?.new && Object.keys(payload.new).length ? payload.new : null;
            const oldRow = payload?.old && Object.keys(payload.old).length ? payload.old : null;
            const id = nextRow?.id || oldRow?.id || null;
            const changedDate = nextRow ? nextRow.date ?? null : undefined;
            const oldDate =
              oldRow && Object.prototype.hasOwnProperty.call(oldRow, "date")
                ? (oldRow.date ?? null)
                : undefined;

            if (changedDate) {
              invalidateCarryOverSourceCache(changedDate);
              invalidateCalendarMonthCache(changedDate);
            }
            if (oldDate) {
              invalidateCarryOverSourceCache(oldDate);
              invalidateCalendarMonthCache(oldDate);
            }
            invalidateSearchIndexCache();

            if (changedDate !== undefined && changedDate !== currentDate) {
              PlannerAPI.invalidateScheduleCache(changedDate);
            }
            if (oldDate !== undefined && oldDate !== currentDate) {
              PlannerAPI.invalidateScheduleCache(oldDate);
            }

            const existing = id ? findItemById(id) : null;
            const affectsCurrent =
              existing !== null ||
              changedDate === null ||
              oldDate === null ||
              changedDate === currentDate ||
              oldDate === currentDate;
            if (!affectsCurrent) return;

            handleIncomingRealtimeEvent({
              kind: "postgres",
              eventType,
              id,
              newRow: nextRow,
              oldRow,
              receivedAt: Date.now()
            });
          }
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "planner_ddays" },
          () => {
            if (myGen !== realtimeConnGen) return;
            loadDdaysQuietly();
          }
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "planner_daily_state" },
          (payload) => {
            if (myGen !== realtimeConnGen) return;
            const eventType = String(payload?.eventType || "").toUpperCase();
            const nextRow = payload?.new && Object.keys(payload.new).length ? payload.new : null;
            const oldRow = payload?.old && Object.keys(payload.old).length ? payload.old : null;
            const changedDate = nextRow?.date || oldRow?.date || null;
            if (!changedDate) return;

            if (eventType === "DELETE") {
              PlannerAPI.clearCachedDailyWidgetState(changedDate);
              if (changedDate === currentDate) {
                applyIncomingDailyWidgetState(changedDate, PlannerAPI.createEmptyWidgetsState(), {
                  showToast: true,
                  fromBroadcast: false
                });
              }
              return;
            }

            if (nextRow) {
              const normalized = PlannerAPI.normalizeWidgetsState(nextRow);
              PlannerAPI.setCachedDailyWidgetState(changedDate, normalized);
              if (changedDate === currentDate) {
                applyIncomingDailyWidgetState(changedDate, normalized, {
                  showToast: true,
                  fromBroadcast: false
                });
              }
            }
          }
        )
        .subscribe((status) => updateConnectionStatus("db", status));

      realtimeBroadcastChannel = sb
        .channel("muse-schedules")
        .on("broadcast", { event: "schedules_changed" }, (rawMsg) => {
          if (myGen !== realtimeConnGen) return;
          const payload =
            rawMsg?.payload && typeof rawMsg.payload === "object" ? rawMsg.payload : rawMsg || {};
          const action = String(payload.action || "").toLowerCase();
          const id = payload.id || null;
          const hasDate = Object.prototype.hasOwnProperty.call(payload, "date");
          const hasPrevDate = Object.prototype.hasOwnProperty.call(payload, "prevDate");
          const date = hasDate ? payload.date : undefined;
          const prevDate = hasPrevDate ? payload.prevDate : undefined;

          if (date) {
            invalidateCarryOverSourceCache(date);
            invalidateCalendarMonthCache(date);
          }
          if (prevDate) {
            invalidateCarryOverSourceCache(prevDate);
            invalidateCalendarMonthCache(prevDate);
          }
          invalidateSearchIndexCache();
          if (date !== undefined) PlannerAPI.invalidateScheduleCache(date);
          if (prevDate !== undefined) PlannerAPI.invalidateScheduleCache(prevDate);

          const affectsCurrent =
            date === null ||
            prevDate === null ||
            date === currentDate ||
            prevDate === currentDate ||
            (id && findItemById(id) !== null);
          if (!affectsCurrent) return;

          handleIncomingRealtimeEvent({
            kind: "broadcast",
            action,
            id,
            date,
            prevDate,
            receivedAt: Date.now()
          });
        })
        .on("broadcast", { event: "ddays_changed" }, () => {
          if (myGen !== realtimeConnGen) return;
          loadDdaysQuietly();
        })
        .on("broadcast", { event: "daily_state_changed" }, (rawMsg) => {
          if (myGen !== realtimeConnGen) return;
          const payload =
            rawMsg?.payload && typeof rawMsg.payload === "object" ? rawMsg.payload : rawMsg || {};
          const changedDate = typeof payload.date === "string" ? payload.date.trim() : "";
          if (!changedDate) {
            loadDailyWidgetsQuietly(currentDate, { showExternalToast: true, fromBroadcast: true });
            return;
          }
          if (changedDate !== currentDate) {
            PlannerAPI.clearCachedDailyWidgetState(changedDate);
            return;
          }
          loadDailyWidgetsQuietly(changedDate, { showExternalToast: true, fromBroadcast: true });
        })
        .subscribe((status) => updateConnectionStatus("broadcast", status));
    } catch {
      realtimeConnected = false;
      updateApiBadge();
    } finally {
      realtimeConnecting = false;
      if (realtimeReconnectQueued) {
        realtimeReconnectQueued = false;
        setTimeout(() => setupRealtimeSync(true), 0);
      }
    }
  }

  function switchMobileTab(tab = "timeline") {
    if (!el.appShell) return;
    el.appShell.dataset.mobileTab = tab;
    if (el.mobileTabBar) {
      el.mobileTabBar.querySelectorAll(".mobile-tab-btn").forEach((b) => {
        b.classList.toggle("active", (b.dataset.mobileTab || "timeline") === tab);
      });
    }
    alignDynamicIsland();
  }

  function scrollTimelineToY(offsetY, smooth = true) {
    if (!el.timelineScroll || !el.timelineGrid) return;
    const clampedOffset = Math.max(0, offsetY);
    const performScroll = () => {
      if (el.timelineScroll.scrollHeight > el.timelineScroll.clientHeight + 2) {
        el.timelineScroll.scrollTo({ top: clampedOffset, behavior: smooth ? "smooth" : "auto" });
        return;
      }
      const scroller = document.scrollingElement || document.documentElement;
      const curScrollTop = window.scrollY || scroller.scrollTop || document.body.scrollTop || 0;
      const headerOffset = document.querySelector(".top-header")?.offsetHeight || 56;
      const gridTop = el.timelineGrid.getBoundingClientRect().top + curScrollTop;
      const targetTop = Math.max(0, gridTop + clampedOffset - headerOffset - 12);
      const behavior = smooth ? "smooth" : "auto";
      window.scrollTo({ top: targetTop, behavior });
      if (document.body.scrollHeight > document.body.clientHeight + 2 && document.body !== scroller) {
        document.body.scrollTo({ top: targetTop, behavior });
      }
    };
    requestAnimationFrame(performScroll);
  }

  function scrollToOptimalPosition(smooth = false) {
    const earlyEndMin = getEarlyEndMin();
    const timed = schedules.filter((e) => e.hasStartAt);
    let targetMin = Math.max(earlyEndMin, 540);
    if (isViewingToday()) {
      const nowMin = getNowKstMinutes();
      const firstTimedMin = timed.length ? timed[0].startMin : nowMin;
      targetMin = Math.max(earlyEndMin, Math.min(nowMin, firstTimedMin) - 45);
    } else if (timed.length) {
      targetMin = Math.max(earlyEndMin, timed[0].startMin - 45);
    }
    scrollTimelineToY(minToY(targetMin) - 18, smooth);
  }

  function syncSwrCacheIfCurrent(dateStr, list) {
    const mode = PlannerAPI.getSettings().mode;
    if (mode === "supabase") {
      if (dateStr === null) {
        PlannerAPI.setCachedBacklog(list);
      } else {
        PlannerAPI.setCachedSchedules(dateStr, list);
      }
    }
  }

  function findItemById(id) {
    return schedules.find((s) => s.id === id) || backlogItems.find((b) => b.id === id) || null;
  }

  async function createScheduleAndRecord(payload, toastMsg, options = {}) {
    recordLocalMutation(undefined, payload?.date === null ? null : undefined);
    const created = await PlannerAPI.createSchedule(payload);
    recordLocalMutation(created.id, created.date);
    markSyncedNow();
    if (created.date === null || created.date === currentDate) {
      upsertRecordInState(created, { render: true, syncCache: true });
    } else {
      options.beforeLoadDay?.();
      await loadDay(created.date, false);
    }

    const undoEntry = pushUndoAction(`'${created.title}' 등록`, async () => {
      await deleteScheduleById(created.id, { recordUndo: false, targetDate: created.date });
    });

    if (toastMsg) {
      showUndoToast(toastMsg, "✅", undoEntry);
    }
    return created;
  }

  async function toggleScheduleDone(id, checked, options = {}) {
    const { recordUndo = true } = options;
    const dayIdx = schedules.findIndex((s) => s.id === id);
    const isBacklog = dayIdx === -1;
    const listRef = isBacklog ? backlogItems : schedules;
    const idx = isBacklog ? backlogItems.findIndex((b) => b.id === id) : dayIdx;
    if (idx === -1) return;

    const prev = { ...listRef[idx] };
    const targetDate = isBacklog ? null : (prev.date ?? currentDate);
    recordLocalMutation(id);
    const nextItem = {
      ...prev,
      done: checked,
      done_at: checked ? new Date().toISOString() : null,
      updated_at: new Date().toISOString()
    };
    if (isBacklog) {
      backlogItems[idx] = nextItem;
      syncSwrCacheIfCurrent(null, backlogItems);
    } else if (targetDate === currentDate) {
      schedules[idx] = nextItem;
      syncSwrCacheIfCurrent(targetDate, schedules);
    }
    renderAll();

    try {
      const updated = await PlannerAPI.patchSchedule(id, { done: checked }, targetDate);
      if (updated) {
        recordLocalMutation(id);
        if (isBacklog) {
          const curIdx = backlogItems.findIndex((b) => b.id === id);
          if (curIdx !== -1) backlogItems[curIdx] = updated;
          syncSwrCacheIfCurrent(null, backlogItems);
        } else if (targetDate === currentDate) {
          const curIdx = schedules.findIndex((s) => s.id === id);
          if (curIdx !== -1) schedules[curIdx] = updated;
          syncSwrCacheIfCurrent(targetDate, schedules);
        } else if (PlannerAPI.getSettings().mode === "supabase") {
          PlannerAPI.syncCacheForRecord(updated, targetDate);
        }
        if (isBacklog || targetDate === currentDate) renderAll();
      }
      if (targetDate) invalidateCalendarMonthCache(targetDate);
      invalidateSearchIndexCache();
      markSyncedNow();
      if (recordUndo) {
        const undoEntry = pushUndoAction(`'${prev.title}' 완료 상태`, async () => {
          if (findItemById(id)) {
            await toggleScheduleDone(id, prev.done, { recordUndo: false });
          } else {
            recordLocalMutation(id, targetDate);
            await PlannerAPI.patchSchedule(id, { done: prev.done }, targetDate);
            if (targetDate) invalidateCalendarMonthCache(targetDate);
            invalidateSearchIndexCache();
            markSyncedNow();
          }
        });
        showUndoToast(
          checked ? `'${prev.title}' 완료!` : `'${prev.title}' 완료 해제`,
          checked ? "✅" : "↩️",
          undoEntry
        );
      }
    } catch (err) {
      if (isBacklog) {
        const curIdx = backlogItems.findIndex((b) => b.id === id);
        if (curIdx !== -1) backlogItems[curIdx] = prev;
        syncSwrCacheIfCurrent(null, backlogItems);
        renderAll();
      } else if (targetDate === currentDate) {
        const curIdx = schedules.findIndex((s) => s.id === id);
        if (curIdx !== -1) schedules[curIdx] = prev;
        syncSwrCacheIfCurrent(targetDate, schedules);
        renderAll();
      } else if (PlannerAPI.getSettings().mode === "supabase") {
        PlannerAPI.syncCacheForRecord(prev, targetDate);
      }
      showToast(`완료 저장 실패: ${err.message}`, "⚠️");
    }
  }

  function getMitRankMap() {
    const map = new Map();
    const list = Array.isArray(widgetsState?.mitList) ? widgetsState.mitList : [];
    list.forEach((slot, idx) => {
      if (slot && slot.scheduleId && String(slot.text || "").trim() && !map.has(slot.scheduleId)) {
        map.set(slot.scheduleId, idx + 1);
      }
    });
    return map;
  }

  function getHierarchyMeta(item, mitRankMap, allowMit = true) {
    const isImportant = Boolean(item?.important);
    const mitRank = allowMit && mitRankMap ? mitRankMap.get(item.id) || 0 : 0;
    const isRoutineSubtle = Boolean(item?.template_id) && !isImportant && !mitRank;
    const importantBadge = isImportant
      ? `<span class="badge-important" title="중요 일정">★</span>`
      : "";
    const mitBadge = mitRank
      ? `<span class="badge-mit" title="오늘의 핵심 Top ${mitRank}">🎯 TOP ${mitRank}</span>`
      : "";
    return {
      isImportant,
      mitRank,
      isRoutineSubtle,
      importantBadge,
      mitBadge,
      classSuffix: [
        isImportant ? "is-important" : "",
        mitRank ? "is-mit" : "",
        isRoutineSubtle ? "is-routine" : ""
      ]
        .filter(Boolean)
        .join(" ")
    };
  }

  async function toggleScheduleImportant(id, nextImportant, options = {}) {
    const { recordUndo = true } = options;
    const dayIdx = schedules.findIndex((s) => s.id === id);
    const isBacklog = dayIdx === -1;
    const idx = isBacklog ? backlogItems.findIndex((b) => b.id === id) : dayIdx;
    if (idx === -1) return;

    const prev = { ...(isBacklog ? backlogItems[idx] : schedules[idx]) };
    const targetVal = typeof nextImportant === "boolean" ? nextImportant : !Boolean(prev.important);
    const targetDate = isBacklog ? null : (prev.date ?? currentDate);
    recordLocalMutation(id);

    const applyRecordToView = (record) => {
      if (isBacklog) {
        const curIdx = backlogItems.findIndex((b) => b.id === id);
        if (curIdx !== -1) backlogItems[curIdx] = record;
        syncSwrCacheIfCurrent(null, backlogItems);
        renderAll();
      } else if (targetDate === currentDate) {
        const curIdx = schedules.findIndex((s) => s.id === id);
        if (curIdx !== -1) schedules[curIdx] = record;
        syncSwrCacheIfCurrent(targetDate, schedules);
        renderAll();
      } else if (PlannerAPI.getSettings().mode === "supabase") {
        PlannerAPI.syncCacheForRecord(record, targetDate);
      }
    };

    applyRecordToView({
      ...prev,
      important: targetVal,
      updated_at: new Date().toISOString()
    });

    try {
      const updated = await PlannerAPI.patchSchedule(id, { important: targetVal }, targetDate);
      if (updated) {
        recordLocalMutation(id);
        applyRecordToView(updated);
      }
      if (targetDate) invalidateCalendarMonthCache(targetDate);
      invalidateSearchIndexCache();
      markSyncedNow();
      if (recordUndo) {
        const undoEntry = pushUndoAction(`'${prev.title}' 중요 표시`, async () => {
          if (findItemById(id)) {
            await toggleScheduleImportant(id, Boolean(prev.important), { recordUndo: false });
          } else {
            recordLocalMutation(id, targetDate);
            await PlannerAPI.patchSchedule(id, { important: Boolean(prev.important) }, targetDate);
            if (targetDate) invalidateCalendarMonthCache(targetDate);
            invalidateSearchIndexCache();
            markSyncedNow();
          }
        });
        showUndoToast(
          targetVal ? `'${prev.title}' 중요 표시됨` : `'${prev.title}' 중요 표시 해제`,
          targetVal ? "★" : "☆",
          undoEntry
        );
      }
    } catch (err) {
      applyRecordToView(prev);
      showToast(`중요 상태 저장 실패: ${err.message}`, "⚠️");
    }
  }

  async function deleteScheduleById(id, options = {}) {
    const { recordUndo = true, targetDate } = options;
    const removedDay = schedules.find((s) => s.id === id);
    const removedBacklog = !removedDay ? backlogItems.find((b) => b.id === id) : null;
    const removed = removedDay || removedBacklog;
    const isBacklog = Boolean(removedBacklog) || targetDate === null || (removed && removed.date === null);
    const effectiveDate = targetDate !== undefined ? targetDate : isBacklog ? null : currentDate;

    recordLocalMutation(id);
    removeRecordFromState(id, effectiveDate, { render: true, syncCache: true });

    try {
      await PlannerAPI.deleteSchedule(id, effectiveDate);
      markSyncedNow();
      if (recordUndo && removed) {
        const snapshot = { ...removed };
        const undoEntry = pushUndoAction(`'${snapshot.title}' 삭제`, async () => {
          recordLocalMutation(undefined, snapshot.date);
          const finalRec = await PlannerAPI.createSchedule({
            date: snapshot.date,
            start_at: snapshot.start_at,
            end_at: snapshot.end_at,
            title: snapshot.title,
            type: snapshot.type,
            done: Boolean(snapshot.done),
            important: Boolean(snapshot.important),
            notify_offsets:
              snapshot.date !== null && Array.isArray(snapshot.notify_offsets)
                ? [...snapshot.notify_offsets]
                : null,
            source: snapshot.source,
            memo: snapshot.memo || "",
            template_id: snapshot.template_id ?? null
          });
          recordLocalMutation(finalRec.id, finalRec.date);
          markSyncedNow();
          if (finalRec.date === null || finalRec.date === currentDate) {
            upsertRecordInState(finalRec, { render: true, syncCache: true });
          } else {
            await loadDay(finalRec.date, false);
          }
        });
        showUndoToast(`'${snapshot.title}' 삭제됨`, "🗑️", undoEntry, 5500);
      }
    } catch (err) {
      if (removed) {
        upsertRecordInState(removed, {
          prevDate: effectiveDate,
          render: effectiveDate === null || effectiveDate === currentDate,
          syncCache: true
        });
      }
      showToast(`삭제 실패: ${err.message}`, "⚠️");
    }
  }

  function getSkipReasonLine(memo) {
    return String(memo || "").split(/\r?\n/)[0].trim();
  }

  async function toggleScheduleSkip(id, reason = "", options = {}) {
    const { recordUndo = true } = options;
    const item = findItemById(id);
    if (!item) return null;

    const wasSkipped = PlannerAPI.isScheduleSkipped(item);
    const prev = { ...item };
    const prevDate = item.date ?? null;
    const cleanReason = String(reason || "").replace(/[\r\n]+/g, " ").trim();
    const patchPayload = wasSkipped
      ? { memo: PlannerAPI.clearSkipMemo(item.memo || "") }
      : { memo: PlannerAPI.skipMemo(item.memo || "", cleanReason), done: false };

    recordLocalMutation(id);
    const optimistic = PlannerAPI.normalizeScheduleRecord({ ...item, ...patchPayload }, prevDate);
    upsertRecordInState(optimistic, { prevDate, render: true, syncCache: true });

    try {
      const updated = await PlannerAPI.patchSchedule(id, patchPayload, prevDate);
      if (updated) {
        recordLocalMutation(updated.id);
        upsertRecordInState(updated, { prevDate, render: true, syncCache: true });
      }
      if (prevDate) invalidateCarryOverSourceCache(prevDate);
      markSyncedNow();

      let undoEntry = null;
      if (recordUndo) {
        undoEntry = pushUndoAction(
          wasSkipped ? `'${prev.title}' 건너뜀 복원` : `'${prev.title}' 건너뛰기`,
          async () => {
            recordLocalMutation(id);
            const reverted = await PlannerAPI.patchSchedule(
              id,
              { memo: prev.memo || "", done: Boolean(prev.done) },
              prevDate
            );
            if (reverted) {
              recordLocalMutation(reverted.id);
              upsertRecordInState(reverted, { prevDate, render: true, syncCache: true });
            }
            if (prevDate) invalidateCarryOverSourceCache(prevDate);
            markSyncedNow();
          }
        );
      }

      showUndoToast(
        wasSkipped
          ? `'${prev.title}' 건너뜀을 복원했습니다.`
          : `'${prev.title}' 건너뜀${cleanReason ? ` (${cleanReason})` : ""}`,
        wasSkipped ? "↩️" : "↷",
        undoEntry
      );
      return updated || optimistic;
    } catch (err) {
      upsertRecordInState(prev, { prevDate, render: true, syncCache: true });
      showToast(`건너뛰기 저장 실패: ${err.message}`, "⚠️");
      return null;
    }
  }

  async function postponeScheduleToNextDay(id, options = {}) {
    const { recordUndo = true } = options;
    const item = findItemById(id);
    if (!item) return null;

    const prev = { ...item };
    const prevDate = item.date ?? null;
    const baseDate = prevDate || currentDate;
    const targetDate = PlannerAPI.shiftDateStr(baseDate, 1);

    let nextStartAt = null;
    let nextEndAt = null;
    if (item.hasStartAt && item.startMin !== null) {
      nextStartAt = PlannerAPI.kstMinutesToIso(targetDate, item.startMin);
      nextEndAt =
        item.hasEndAt && item.endMin !== null
          ? PlannerAPI.kstMinutesToIso(targetDate, item.endMin)
          : null;
    }

    const patchPayload = {
      date: targetDate,
      start_at: nextStartAt,
      end_at: nextEndAt
    };

    recordLocalMutation(id);
    const optimistic = PlannerAPI.normalizeScheduleRecord({ ...item, ...patchPayload }, targetDate);
    upsertRecordInState(optimistic, { prevDate, render: true, syncCache: true });

    try {
      const updated = await PlannerAPI.patchSchedule(id, patchPayload, prevDate);
      if (updated) {
        recordLocalMutation(updated.id);
        upsertRecordInState(updated, { prevDate, render: true, syncCache: true });
      }
      if (prevDate) invalidateCarryOverSourceCache(prevDate);
      invalidateCarryOverSourceCache(targetDate);
      invalidateCalendarMonthCache(targetDate);
      markSyncedNow();

      let undoEntry = null;
      if (recordUndo) {
        undoEntry = pushUndoAction(`'${prev.title}' 내일로 미루기`, async () => {
          recordLocalMutation(id);
          const reverted = await PlannerAPI.patchSchedule(
            id,
            { date: prevDate, start_at: prev.start_at, end_at: prev.end_at },
            targetDate
          );
          if (reverted) {
            recordLocalMutation(reverted.id);
            if (reverted.date === null || reverted.date === currentDate) {
              upsertRecordInState(reverted, { prevDate: targetDate, render: true, syncCache: true });
            } else {
              invalidateCalendarMonthCache(targetDate);
              invalidateCalendarMonthCache(reverted.date);
              invalidateSearchIndexCache();
              await loadDay(reverted.date, false);
            }
          }
          if (prevDate) invalidateCarryOverSourceCache(prevDate);
          invalidateCarryOverSourceCache(targetDate);
          markSyncedNow();
        });
      }

      showUndoToast(`'${prev.title}'을(를) ${targetDate}로 미뤘습니다.`, "⏭️", undoEntry);
      return updated || optimistic;
    } catch (err) {
      upsertRecordInState(prev, { prevDate: targetDate, render: true, syncCache: true });
      showToast(`내일로 미루기 실패: ${err.message}`, "⚠️");
      return null;
    }
  }

  async function duplicateScheduleById(id, options = {}) {
    const { recordUndo = true } = options;
    const item = findItemById(id);
    if (!item) return null;

    const targetDate = item.date ?? null;
    const payload = {
      date: targetDate,
      start_at: targetDate === null ? null : item.start_at,
      end_at: targetDate === null ? null : item.end_at,
      title: item.title,
      type: item.type || "schedule",
      done: false,
      important: Boolean(item.important),
      notify_offsets:
        targetDate !== null && Array.isArray(item.notify_offsets) ? [...item.notify_offsets] : null,
      source: "app",
      memo: PlannerAPI.clearSkipMemo(item.memo || ""),
      template_id: null
    };

    try {
      recordLocalMutation();
      const created = await PlannerAPI.createSchedule(payload);
      recordLocalMutation(created.id);
      markSyncedNow();
      if (created.date === null || created.date === currentDate) {
        upsertRecordInState(created, { render: true, syncCache: true });
        if (created.date === currentDate && created.hasStartAt && created.type !== "reminder") {
          selectEventBlock(created.id);
        }
      } else {
        await loadDay(created.date, false);
      }

      let undoEntry = null;
      if (recordUndo) {
        undoEntry = pushUndoAction(`'${created.title}' 복제`, async () => {
          await deleteScheduleById(created.id, { recordUndo: false, targetDate: created.date });
        });
      }
      showUndoToast(`'${created.title}' 복제됨`, "📋", undoEntry);
      return created;
    } catch (err) {
      showToast(`복제 실패: ${err.message}`, "⚠️");
      return null;
    }
  }

  function clearCascadePreview() {
    el.eventsLayer?.querySelectorAll(".event-block.is-cascade-preview").forEach((node) => {
      node.classList.remove("is-cascade-preview");
    });
  }

  function applyCascadePreview(affectedIds) {
    if (!el.eventsLayer) return;
    el.eventsLayer.querySelectorAll(".event-block[data-id]").forEach((node) => {
      node.classList.toggle("is-cascade-preview", Boolean(affectedIds?.has(node.dataset.id)));
    });
  }

  function clearTimelineDropGhost() {
    if (el.ghostPreview) {
      el.ghostPreview.classList.add("hidden");
      el.ghostPreview.classList.remove("is-overlap-drop", "is-cascade-drop");
    }
    clearCascadePreview();
  }

  function findOverlappingEvents(excludeId, startMin, endMinOrNull) {
    if (startMin === null || startMin === undefined) return [];
    const visualEnd =
      endMinOrNull !== null && endMinOrNull !== undefined
        ? endMinOrNull
        : Math.min(1440, startMin + 30);
    return schedules.filter(
      (s) =>
        s.id !== excludeId &&
        s.hasStartAt &&
        s.type !== "reminder" &&
        s.startMin < visualEnd &&
        s.visualEndMin > startMin
    );
  }

  function setCascadeMode(enabled) {
    prefs.cascadeMode = Boolean(enabled);
    PlannerAPI.savePrefs(prefs);
    applyPrefsToUI();
    showToast(
      prefs.cascadeMode
        ? "🔗 연쇄 밀기 켜짐 (드래그 중 Alt 키로 일시 겹치기)"
        : "🔀 겹침 허용 켜짐 (배치·이동 시 나란히 겹쳐 배치)"
    );
  }

  function toggleCascadeMode() {
    setCascadeMode(!prefs.cascadeMode);
  }

  function computeCascadePatches(ev, nextStartMin, nextEndMinOrNull, options = {}) {
    const cascadePatches = [];
    if (options.skipCascade || !prefs.cascadeMode || !ev || ev.type === "reminder" || nextStartMin === null) {
      return cascadePatches;
    }
    const movedAnchorVisualEnd =
      nextEndMinOrNull !== null ? nextEndMinOrNull : Math.min(1440, nextStartMin + 30);
    let cursor = movedAnchorVisualEnd;
    const others = schedules
      .filter((s) => {
        if (
          s.id === ev.id ||
          !s.hasStartAt ||
          isEffectiveDone(s) ||
          PlannerAPI.isScheduleSkipped(s) ||
          s.type === "reminder"
        ) {
          return false;
        }
        // 이동/리사이즈 전부터 이미 겹쳐 있던 일정은 의도된 겹침으로 간주하여 연쇄 밀기에서 제외
        if (ev.hasStartAt && s.startMin < ev.visualEndMin && s.visualEndMin > ev.startMin) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.startMin - b.startMin);

    for (const item of others) {
      if (item.visualEndMin > nextStartMin && item.startMin < cursor) {
        const itemSpan = item.hasEndAt ? item.endMin - item.startMin : null;
        const nextItemStart = clamp(cursor, 0, itemSpan ? 1440 - itemSpan : 1425);
        const nextItemEnd = itemSpan !== null ? nextItemStart + itemSpan : null;
        if (nextItemStart !== item.startMin || nextItemEnd !== (item.hasEndAt ? item.endMin : null)) {
          cascadePatches.push({
            item,
            id: item.id,
            date: item.date,
            nextStartMin: nextItemStart,
            nextEndMin: nextItemEnd,
            patch: {
              start_at: PlannerAPI.kstMinutesToIso(item.date, nextItemStart),
              end_at:
                nextItemEnd !== null ? PlannerAPI.kstMinutesToIso(item.date, nextItemEnd) : null
            }
          });
        }
        cursor = Math.max(
          cursor,
          nextItemEnd !== null ? nextItemEnd : Math.min(1440, nextItemStart + 30)
        );
      }
    }
    return cascadePatches;
  }

  async function commitScheduleTimeChange(ev, nextStartMin, nextEndMinOrNull, options = {}) {
    const {
      recordUndo = true,
      customStartIso,
      customEndIso,
      successToast = null,
      skipCascade = false
    } = options;
    const targetDate = ev.date ?? currentDate;

    const hasCustomStart = customStartIso !== undefined;
    const nextStartIso = hasCustomStart
      ? customStartIso
      : PlannerAPI.kstMinutesToIso(targetDate, nextStartMin);
    const nextEndIso = hasCustomStart
      ? customEndIso ?? null
      : nextEndMinOrNull !== null
        ? PlannerAPI.kstMinutesToIso(targetDate, nextEndMinOrNull)
        : null;

    // 연쇄 밀기 대상 계산 (리마인더·기존 겹침 일정 및 skipCascade 옵션 제외)
    const cascadePatches = !hasCustomStart
      ? computeCascadePatches(ev, nextStartMin, nextEndMinOrNull, { skipCascade })
      : [];
    const affectedSnapshots = [{ ...ev }, ...cascadePatches.map((cp) => ({ ...cp.item }))];

    // 0ms Optimistic 즉시 반영
    const nowIso = new Date().toISOString();
    const patchMap = new Map([[ev.id, { start_at: nextStartIso, end_at: nextEndIso }]]);
    recordLocalMutation(ev.id);
    for (const cp of cascadePatches) {
      patchMap.set(cp.id, cp.patch);
      recordLocalMutation(cp.id);
    }

    if (targetDate === currentDate) {
      schedules = PlannerAPI.sortSchedules(
        schedules.map((item) => {
          const p = patchMap.get(item.id);
          if (!p) return item;
          return PlannerAPI.normalizeScheduleRecord(
            { ...item, start_at: p.start_at, end_at: p.end_at, updated_at: nowIso },
            item.date ?? targetDate
          );
        })
      );
      syncSwrCacheIfCurrent(targetDate, schedules);
      renderAll();
    }

    try {
      const patchResults = await Promise.all([
        PlannerAPI.patchSchedule(ev.id, { start_at: nextStartIso, end_at: nextEndIso }, targetDate),
        ...cascadePatches.map((cp) => PlannerAPI.patchSchedule(cp.id, cp.patch, cp.date ?? targetDate))
      ]);
      const resultMap = new Map(patchResults.filter(Boolean).map((r) => [r.id, r]));
      if (targetDate === currentDate) {
        schedules = PlannerAPI.sortSchedules(schedules.map((item) => resultMap.get(item.id) || item));
        syncSwrCacheIfCurrent(targetDate, schedules);
        renderAll();
      } else if (PlannerAPI.getSettings().mode === "supabase") {
        for (const r of resultMap.values()) {
          PlannerAPI.syncCacheForRecord(r, r.date ?? targetDate);
        }
      }
      markSyncedNow();
      invalidateCalendarMonthCache(targetDate);
      invalidateSearchIndexCache();

      let undoEntry = null;
      if (recordUndo) {
        undoEntry = pushUndoAction(`'${ev.title}' 시간 변경`, async () => {
          const undoMap = new Map(affectedSnapshots.map((snapItem) => [snapItem.id, snapItem]));
          for (const snapItem of affectedSnapshots) {
            recordLocalMutation(snapItem.id);
          }
          if (targetDate === currentDate) {
            schedules = PlannerAPI.sortSchedules(
              schedules.map((item) => {
                const snapItem = undoMap.get(item.id);
                if (!snapItem) return item;
                return PlannerAPI.normalizeScheduleRecord(
                  { ...item, start_at: snapItem.start_at, end_at: snapItem.end_at, updated_at: new Date().toISOString() },
                  snapItem.date ?? targetDate
                );
              })
            );
            syncSwrCacheIfCurrent(targetDate, schedules);
            renderAll();
          }
          const restored = await Promise.all(
            affectedSnapshots.map((snapItem) =>
              PlannerAPI.patchSchedule(
                snapItem.id,
                { start_at: snapItem.start_at, end_at: snapItem.end_at },
                snapItem.date ?? targetDate
              )
            )
          );
          const restoredMap = new Map(restored.filter(Boolean).map((r) => [r.id, r]));
          if (targetDate === currentDate) {
            schedules = PlannerAPI.sortSchedules(schedules.map((item) => restoredMap.get(item.id) || item));
            syncSwrCacheIfCurrent(targetDate, schedules);
            renderAll();
          } else if (PlannerAPI.getSettings().mode === "supabase") {
            for (const r of restoredMap.values()) {
              PlannerAPI.syncCacheForRecord(r, r.date ?? targetDate);
            }
          }
          markSyncedNow();
          invalidateCalendarMonthCache(targetDate);
          invalidateSearchIndexCache();
        });
      }
      if (recordUndo && undoEntry && (!hasCustomStart || successToast)) {
        const defaultMsg =
          cascadePatches.length > 0
            ? `'${ev.title}' 배치됨 · 뒤 일정 ${cascadePatches.length}건 밀림`
            : `'${ev.title}' 시간 변경됨`;
        showUndoToast(
          successToast?.msg || defaultMsg,
          successToast?.icon || "🕒",
          undoEntry,
          4000
        );
      }
      return true;
    } catch (err) {
      const restoreMap = new Map(affectedSnapshots.map((snapItem) => [snapItem.id, snapItem]));
      if (targetDate === currentDate) {
        schedules = PlannerAPI.sortSchedules(
          schedules.map((item) => {
            const snapItem = restoreMap.get(item.id);
            if (!snapItem) return item;
            return PlannerAPI.normalizeScheduleRecord(
              { ...item, start_at: snapItem.start_at, end_at: snapItem.end_at, updated_at: nowIso },
              snapItem.date ?? targetDate
            );
          })
        );
        syncSwrCacheIfCurrent(targetDate, schedules);
        renderAll();
      } else if (PlannerAPI.getSettings().mode === "supabase") {
        for (const snapItem of affectedSnapshots) {
          PlannerAPI.syncCacheForRecord(
            PlannerAPI.normalizeScheduleRecord(snapItem, snapItem.date ?? targetDate),
            snapItem.date ?? targetDate
          );
        }
      }
      showToast(`시간 수정 실패: ${err.message}`, "⚠️");
      return false;
    }
  }

  /* -------------------- 렌더링 -------------------- */

  function renderAll() {
    applyPrefsToUI();
    renderPresets();
    renderLeftPanel();
    renderTimelineGrid();
    renderEvents();
    renderNowState();
    renderRightWidgets();
    lastRenderedMitLinksSig = getMitLinkedIdSignature();
  }

  const DESKTOP_SIDEBAR_MQ = window.matchMedia("(min-width: 961px)");
  const sidebarPeekState = {
    left: {
      open: false,
      handleHovered: false,
      panelHovered: false,
      openTimer: 0,
      closeTimer: 0,
      dragPeek: false,
      keepVisibleForDrag: false
    },
    right: {
      open: false,
      handleHovered: false,
      panelHovered: false,
      openTimer: 0,
      closeTimer: 0,
      dragPeek: false,
      keepVisibleForDrag: false
    }
  };

  function isDesktopSidebarActive() {
    return DESKTOP_SIDEBAR_MQ.matches;
  }

  function isSidebarCollapsed(side) {
    return Boolean(side === "left" ? prefs.leftSidebarCollapsed : prefs.rightSidebarCollapsed);
  }

  function getSidebarEls(side) {
    return side === "left"
      ? {
          panel: el.stagingDock,
          handle: el.leftSidebarHandle,
          toggleBtn: el.leftSidebarToggleBtn,
          checkbox: el.leftSidebarCollapsedCheck
        }
      : {
          panel: el.rightPanel,
          handle: el.rightSidebarHandle,
          toggleBtn: el.rightSidebarToggleBtn,
          checkbox: el.rightSidebarCollapsedCheck
        };
  }

  function clearSidebarTimers(side) {
    const state = sidebarPeekState[side];
    if (!state) return;
    if (state.openTimer) {
      window.clearTimeout(state.openTimer);
      state.openTimer = 0;
    }
    if (state.closeTimer) {
      window.clearTimeout(state.closeTimer);
      state.closeTimer = 0;
    }
  }

  function isTextOrSelectFocusedInside(panel) {
    const active = document.activeElement;
    if (!panel || !active || !panel.contains(active)) return false;
    if (active.isContentEditable) return true;
    const tag = active.tagName;
    if (tag === "TEXTAREA" || tag === "SELECT") return true;
    if (tag === "INPUT") {
      const type = String(active.type || "text").toLowerCase();
      return !new Set(["checkbox", "radio", "button", "submit", "reset"]).has(type);
    }
    return false;
  }

  function shouldKeepSidebarPeekOpen(side) {
    const { panel } = getSidebarEls(side);
    if (isTextOrSelectFocusedInside(panel)) return true;
    if (side === "left") {
      return Boolean(sidebarPeekState.left.dragPeek);
    }
    return Boolean(
      document.querySelector(".right-widgets.widget-order-editing, .right-widgets.widget-drag-active")
    );
  }

  function syncSidebarInertState() {
    const desktop = isDesktopSidebarActive();
    ["left", "right"].forEach((side) => {
      const { panel } = getSidebarEls(side);
      const state = sidebarPeekState[side];
      if (!panel) return;
      if (!desktop) {
        panel.inert = false;
        return;
      }
      panel.inert = isSidebarCollapsed(side) && !state.open && !state.keepVisibleForDrag;
    });
  }

  function openSidebarPeek(side) {
    if (!isDesktopSidebarActive() || !isSidebarCollapsed(side)) return;
    const state = sidebarPeekState[side];
    const { panel, handle } = getSidebarEls(side);
    clearSidebarTimers(side);
    state.keepVisibleForDrag = false;
    state.open = true;
    if (panel) {
      panel.inert = false;
      panel.classList.add("is-peek-open");
    }
    handle?.classList.add("is-hidden-by-peek");
  }

  function closeSidebarPeek(side, { keepVisibleForDrag = false } = {}) {
    const state = sidebarPeekState[side];
    const { panel, handle } = getSidebarEls(side);
    clearSidebarTimers(side);
    state.open = false;
    state.keepVisibleForDrag = Boolean(keepVisibleForDrag);
    panel?.classList.remove("is-peek-open");
    handle?.classList.remove("is-hidden-by-peek");
    syncSidebarInertState();
  }

  function scheduleSidebarPeekOpen(side, delay = 120) {
    const state = sidebarPeekState[side];
    if (state.closeTimer) {
      window.clearTimeout(state.closeTimer);
      state.closeTimer = 0;
    }
    if (state.open || !isDesktopSidebarActive() || !isSidebarCollapsed(side)) return;
    if (state.openTimer) return;
    state.openTimer = window.setTimeout(() => {
      state.openTimer = 0;
      if ((state.handleHovered || state.panelHovered) && isDesktopSidebarActive() && isSidebarCollapsed(side)) {
        openSidebarPeek(side);
      }
    }, delay);
  }

  function scheduleSidebarPeekClose(side, delay = 260) {
    const state = sidebarPeekState[side];
    if (state.openTimer) {
      window.clearTimeout(state.openTimer);
      state.openTimer = 0;
    }
    if (state.closeTimer) {
      window.clearTimeout(state.closeTimer);
    }
    state.closeTimer = window.setTimeout(() => {
      state.closeTimer = 0;
      if (!isDesktopSidebarActive() || !isSidebarCollapsed(side)) return;
      if (state.handleHovered || state.panelHovered || shouldKeepSidebarPeekOpen(side)) return;
      closeSidebarPeek(side);
    }, delay);
  }

  function setSidebarCollapsed(side, collapsed, { toast = true } = {}) {
    const nextCollapsed = Boolean(collapsed);
    if (side === "left") prefs.leftSidebarCollapsed = nextCollapsed;
    else prefs.rightSidebarCollapsed = nextCollapsed;

    const state = sidebarPeekState[side];
    state.handleHovered = false;
    state.panelHovered = false;
    state.dragPeek = false;
    state.keepVisibleForDrag = false;
    closeSidebarPeek(side);

    PlannerAPI.savePrefs(prefs);
    applyPrefsToUI();
    if (toast) {
      const label = side === "left" ? "좌측 사이드바" : "우측 사이드바";
      showToast(
        nextCollapsed ? `${label}를 접었습니다 (가장자리 호버로 열기)` : `${label}를 고정했습니다`,
        nextCollapsed ? "↔️" : "📌"
      );
    }
  }

  function initDesktopSidebars() {
    ["left", "right"].forEach((side) => {
      const state = sidebarPeekState[side];
      const { panel, handle, toggleBtn, checkbox } = getSidebarEls(side);

      handle?.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "touch") return;
        state.handleHovered = true;
        scheduleSidebarPeekOpen(side, 120);
      });
      handle?.addEventListener("pointerleave", (e) => {
        if (e.pointerType === "touch") return;
        state.handleHovered = false;
        scheduleSidebarPeekClose(side, 260);
      });
      handle?.addEventListener("click", () => {
        setSidebarCollapsed(side, false);
      });

      panel?.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "touch") return;
        state.panelHovered = true;
        if (state.closeTimer) {
          window.clearTimeout(state.closeTimer);
          state.closeTimer = 0;
        }
      });
      panel?.addEventListener("pointerleave", (e) => {
        if (e.pointerType === "touch") return;
        state.panelHovered = false;
        scheduleSidebarPeekClose(side, 260);
      });
      panel?.addEventListener("focusout", () => {
        window.requestAnimationFrame(() => {
          if (
            !panel.contains(document.activeElement) &&
            isDesktopSidebarActive() &&
            isSidebarCollapsed(side) &&
            !state.handleHovered &&
            !state.panelHovered &&
            !shouldKeepSidebarPeekOpen(side)
          ) {
            scheduleSidebarPeekClose(side, 180);
          }
        });
      });

      toggleBtn?.addEventListener("click", () => {
        setSidebarCollapsed(side, !isSidebarCollapsed(side));
      });
      checkbox?.addEventListener("change", (e) => {
        setSidebarCollapsed(side, Boolean(e.target.checked), { toast: false });
      });
    });

    const handleBreakpointChange = () => {
      ["left", "right"].forEach((side) => {
        const state = sidebarPeekState[side];
        state.handleHovered = false;
        state.panelHovered = false;
        state.dragPeek = false;
        state.keepVisibleForDrag = false;
        closeSidebarPeek(side);
      });
      syncSidebarInertState();
    };
    if (typeof DESKTOP_SIDEBAR_MQ.addEventListener === "function") {
      DESKTOP_SIDEBAR_MQ.addEventListener("change", handleBreakpointChange);
    } else if (typeof DESKTOP_SIDEBAR_MQ.addListener === "function") {
      DESKTOP_SIDEBAR_MQ.addListener(handleBreakpointChange);
    }
    syncSidebarInertState();
  }

  function applyPrefsToUI() {
    document.documentElement.setAttribute("data-theme", prefs.theme);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", prefs.theme === "light" ? "#f5f7fb" : "#0f1117");
    document.body.classList.toggle("no-dim-completed", prefs.dimCompleted === false);

    if (el.snapSelect) el.snapSelect.value = String(prefs.snapMin);
    if (el.zoomRange) el.zoomRange.value = String(prefs.pxPerMin);
    if (el.zoomValueLabel) el.zoomValueLabel.textContent = `${Number(prefs.pxPerMin).toFixed(2)}x`;
    if (el.defaultDurationSelect) el.defaultDurationSelect.value = String(getDefaultDurationMin());
    const earlyStartHour = Math.round(getEarlyStartMin() / 60);
    const earlyEndHour = Math.round(getEarlyEndMin() / 60);
    if (el.earlyStartHourSelect) el.earlyStartHourSelect.value = String(earlyStartHour);
    if (el.earlyEndHourSelect) el.earlyEndHourSelect.value = String(earlyEndHour);
    if (el.earlyCollapsedCheck) el.earlyCollapsedCheck.checked = Boolean(prefs.earlyCollapsed);
    if (el.cascadeCheck) el.cascadeCheck.checked = Boolean(prefs.cascadeMode);
    if (el.themeSelect) el.themeSelect.value = prefs.theme;
    if (el.dimCompletedCheck) el.dimCompletedCheck.checked = prefs.dimCompleted !== false;
    if (el.trackScheduleDoneCheck) el.trackScheduleDoneCheck.checked = prefs.trackScheduleDone !== false;
    if (el.browserNotifyCheck) el.browserNotifyCheck.checked = Boolean(prefs.browserNotify);
    if (el.showPlacedListCheck) el.showPlacedListCheck.checked = prefs.showPlacedList !== false;
    if (el.placedSection) el.placedSection.classList.toggle("hidden", prefs.showPlacedList === false);
    if (el.showBacklogListCheck) el.showBacklogListCheck.checked = prefs.showBacklogList !== false;
    if (el.backlogSection) el.backlogSection.classList.toggle("hidden", prefs.showBacklogList === false);
    const showPresetBar = Boolean(prefs.showPresetBar);
    if (el.showPresetBarCheck) el.showPresetBarCheck.checked = showPresetBar;
    if (el.showPresetBarPresetTabCheck) el.showPresetBarPresetTabCheck.checked = showPresetBar;
    if (el.presetBar) el.presetBar.classList.toggle("hidden", !showPresetBar);
    [
      [el.untimedSection, el.untimedCollapseBtn, Boolean(prefs.untimedCollapsed)],
      [el.placedSection, el.placedCollapseBtn, Boolean(prefs.placedCollapsed)],
      [el.backlogSection, el.backlogCollapseBtn, Boolean(prefs.backlogCollapsed)],
      [el.reminderSection, el.reminderCollapseBtn, Boolean(prefs.reminderCollapsed)],
    ].forEach(([section, btn, collapsed]) => {
      if (section) section.classList.toggle("is-collapsed", collapsed);
      if (btn) btn.setAttribute("aria-expanded", String(!collapsed));
    });
    if (el.placedTasksOnlyBtn) el.placedTasksOnlyBtn.classList.toggle("is-active", Boolean(prefs.placedTasksOnly));

    const leftCollapsed = Boolean(prefs.leftSidebarCollapsed);
    const rightCollapsed = Boolean(prefs.rightSidebarCollapsed);
    document.documentElement.setAttribute("data-left-sidebar", leftCollapsed ? "collapsed" : "pinned");
    document.documentElement.setAttribute("data-right-sidebar", rightCollapsed ? "collapsed" : "pinned");
    if (el.leftSidebarCollapsedCheck) el.leftSidebarCollapsedCheck.checked = leftCollapsed;
    if (el.rightSidebarCollapsedCheck) el.rightSidebarCollapsedCheck.checked = rightCollapsed;
    [
      ["left", el.leftSidebarToggleBtn, leftCollapsed, "좌측 사이드바", "Alt+["],
      ["right", el.rightSidebarToggleBtn, rightCollapsed, "우측 사이드바", "Alt+]"]
    ].forEach(([side, btn, collapsed, label, shortcut]) => {
      if (btn) {
        btn.classList.toggle("is-unpinned", collapsed);
        btn.setAttribute("aria-pressed", String(collapsed));
        btn.setAttribute("aria-label", collapsed ? `${label} 고정` : `${label} 접기`);
        btn.title = collapsed ? `${label} 고정 (${shortcut})` : `${label} 접기 · 자동 숨김 (${shortcut})`;
      }
      if (!collapsed && (sidebarPeekState[side].open || sidebarPeekState[side].keepVisibleForDrag)) {
        closeSidebarPeek(side);
      }
    });
    syncSidebarInertState();

    if (el.earlyToggleBtn) {
      el.earlyToggleBtn.classList.toggle("active", prefs.earlyCollapsed);
      el.earlyToggleBtn.textContent = prefs.earlyCollapsed ? "🌙 새벽 접힘" : "☀️ 전체 24h";
      el.earlyToggleBtn.title = `새벽 ${String(earlyStartHour).padStart(2, "0")}:00~${String(earlyEndHour).padStart(2, "0")}:00 접기/펼치기`;
    }

    if (el.cascadeToggleBtn) {
      const cascadeOn = Boolean(prefs.cascadeMode);
      el.cascadeToggleBtn.classList.toggle("active", cascadeOn);
      el.cascadeToggleBtn.setAttribute("aria-pressed", String(cascadeOn));
      el.cascadeToggleBtn.textContent = cascadeOn ? "🔗 연쇄 밀기" : "🔀 겹침 허용";
      el.cascadeToggleBtn.title = cascadeOn
        ? "연쇄 밀기 켜짐 — 배치·이동 시 겹치는 뒤 일정이 밀립니다 (클릭: 겹침 허용 · 드래그 중 Alt: 일시 겹치기)"
        : "겹침 허용 중 — 배치·이동 시 기존 일정과 나란히 겹쳐 배치됩니다 (클릭: 연쇄 밀기 켜기)";
    }

    Object.entries(prefs.widgets || {}).forEach(([key, visible]) => {
      const card = document.getElementById(`widget-${key}`);
      if (card) card.classList.toggle("hidden", !visible);
      const cb = el.settingsWidgetChecks?.querySelector(`input[data-widget="${key}"]`);
      if (cb) cb.checked = Boolean(visible);
    });
    applyWidgetOrder();
  }

  // Keep DOM order and reading order aligned; hidden widgets retain their saved position.
  function applyWidgetOrder() {
    const container = document.querySelector(".right-widgets");
    if (!container) return;
    const desired = (prefs.widgetOrder || [])
      .map((key) => document.getElementById(`widget-${key}`))
      .filter(Boolean);
    const current = [...container.querySelectorAll(":scope > .widget-card")];
    const orderMatches =
      desired.length === current.length && desired.every((card, index) => current[index] === card);
    if (!orderMatches) {
      desired.forEach((card) => container.appendChild(card));
    }
    const visible = [...container.querySelectorAll(".widget-card:not(.hidden)")];
    visible.forEach((card, index) => {
      const up = card.querySelector('[data-widget-move="-1"]');
      const down = card.querySelector('[data-widget-move="1"]');
      if (up) up.disabled = index === 0;
      if (down) down.disabled = index === visible.length - 1;
    });
  }

  function setupWidgetOrder() {
    const container = document.querySelector(".right-widgets");
    const edit = document.getElementById("widgetOrderEditBtn");
    const tools = document.getElementById("widgetOrderTools");
    const status = document.getElementById("widgetOrderStatus");
    let editing = false;
    let drag = null;
    let frame = 0;
    const keyOf = (card) => card.id.replace("widget-", "");
    const save = (message) => {
      PlannerAPI.savePrefs(prefs);
      applyWidgetOrder();
      status.textContent = message;
    };
    const clearMarker = () => container.querySelectorAll(".widget-drop-before, .widget-drop-after").forEach((card) => {
      card.classList.remove("widget-drop-before", "widget-drop-after");
    });
    let lastTrackX = NaN;
    let lastTrackY = NaN;
    let lastScrollTop = -1;
    const finish = (commit) => {
      if (!drag) return;
      const { card, target, after, started } = drag;
      cancelAnimationFrame(frame);
      clearMarker();
      card.classList.remove("widget-is-dragging");
      container.classList.remove("widget-drag-active");
      drag = null;
      lastTrackX = NaN;
      lastTrackY = NaN;
      lastScrollTop = -1;
      if (commit && started && target) {
        const order = prefs.widgetOrder.filter((key) => key !== keyOf(card));
        order.splice(order.indexOf(keyOf(target)) + (after ? 1 : 0), 0, keyOf(card));
        prefs.widgetOrder = order;
        save(`${card.querySelector("h3").textContent}의 순서를 저장했습니다.`);
      }
    };
    const track = () => {
      if (!drag) return;
      if (!drag.started) {
        if (Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < 6) {
          frame = requestAnimationFrame(track);
          return;
        }
        drag.started = true;
        drag.card.classList.add("widget-is-dragging");
        container.classList.add("widget-drag-active");
      }
      const bounds = container.getBoundingClientRect();
      let scrolled = false;
      if (drag.y < bounds.top + 45 && container.scrollTop > 0) {
        container.scrollTop -= 9;
        scrolled = true;
      } else if (
        drag.y > bounds.bottom - 45 &&
        container.scrollTop < container.scrollHeight - container.clientHeight
      ) {
        container.scrollTop += 9;
        scrolled = true;
      }
      if (
        !scrolled &&
        drag.x === lastTrackX &&
        drag.y === lastTrackY &&
        container.scrollTop === lastScrollTop
      ) {
        frame = requestAnimationFrame(track);
        return;
      }
      lastTrackX = drag.x;
      lastTrackY = drag.y;
      lastScrollTop = container.scrollTop;
      const cards = [...container.querySelectorAll(".widget-card:not(.hidden)")].filter((card) => card !== drag.card);
      const cardMetrics = cards.map((card) => ({ card, rect: card.getBoundingClientRect() }));
      clearMarker();
      const inside = drag.x >= bounds.left && drag.x <= bounds.right && drag.y >= bounds.top && drag.y <= bounds.bottom;
      if (!inside || !cardMetrics.length) {
        drag.target = null;
        drag.after = false;
      } else {
        const hit =
          cardMetrics.find(({ rect }) => drag.y < rect.top + rect.height / 2) ||
          cardMetrics[cardMetrics.length - 1];
        drag.target = hit.card;
        drag.after =
          hit === cardMetrics[cardMetrics.length - 1] &&
          drag.y >= hit.rect.top + hit.rect.height / 2;
      }
      if (drag.target) drag.target.classList.add(drag.after ? "widget-drop-after" : "widget-drop-before");
      frame = requestAnimationFrame(track);
    };
    container.querySelectorAll(".widget-card").forEach((card) => {
      const title = card.querySelector("h3").textContent;
      const controls = document.createElement("div");
      controls.className = "widget-order-controls";
      controls.innerHTML = '<button type="button" class="widget-order-handle" aria-label="순서 드래그">⠿</button><button type="button" data-widget-move="-1">↑</button><button type="button" data-widget-move="1">↓</button>';
      controls.querySelectorAll("button").forEach((button) => {
        const direction = Number(button.dataset.widgetMove);
        button.setAttribute("aria-label", `${title} ${direction ? direction < 0 ? "위로 이동" : "아래로 이동" : "순서 드래그 (위·아래 방향키로도 이동)"}`);
        const move = (step) => {
          const visible = [...container.querySelectorAll(".widget-card:not(.hidden)")];
          const neighbor = visible[visible.indexOf(card) + step];
          if (!neighbor) return;
          const a = prefs.widgetOrder.indexOf(keyOf(card));
          const b = prefs.widgetOrder.indexOf(keyOf(neighbor));
          [prefs.widgetOrder[a], prefs.widgetOrder[b]] = [prefs.widgetOrder[b], prefs.widgetOrder[a]];
          save(`${title}의 순서를 저장했습니다.`);
          button.focus();
        };
        if (direction) button.addEventListener("click", () => move(direction));
        else {
          button.addEventListener("keydown", (event) => {
            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault();
              move(event.key === "ArrowUp" ? -1 : 1);
            }
          });
          button.addEventListener("pointerdown", (event) => {
            if (!editing || event.button !== 0 || drag) return;
            event.preventDefault();
            drag = { card, id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, started: false, target: null };
            button.setPointerCapture(event.pointerId);
            track();
          });
          button.addEventListener("lostpointercapture", () => finish(false));
        }
      });
      card.prepend(controls);
    });
    window.addEventListener("pointermove", (event) => {
      if (drag && event.pointerId === drag.id) {
        drag.x = event.clientX;
        drag.y = event.clientY;
      }
    });
    window.addEventListener("pointerup", (event) => { if (drag?.id === event.pointerId) finish(true); });
    window.addEventListener("pointercancel", () => finish(false));
    window.addEventListener("blur", () => finish(false));
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") finish(false); });
    edit.addEventListener("click", () => {
      finish(false);
      editing = !editing;
      container.classList.toggle("widget-order-editing", editing);
      tools.classList.toggle("hidden", !editing);
      edit.setAttribute("aria-pressed", String(editing));
      edit.textContent = editing ? "편집 완료" : "순서 편집";
      if (!editing && isDesktopSidebarActive() && isSidebarCollapsed("right") && !sidebarPeekState.right.panelHovered && !sidebarPeekState.right.handleHovered && !shouldKeepSidebarPeekOpen("right")) {
        scheduleSidebarPeekClose("right", 220);
      }
    });
    document.getElementById("widgetOrderResetBtn").addEventListener("click", () => {
      prefs.widgetOrder = ["summary", "pomodoro", "mit", "dday", "habits", "memo"];
      save("기본 위젯 순서로 복원했습니다.");
    });
    applyWidgetOrder();
  }

  function updateApiBadge() {
    const settings = PlannerAPI.getSettings();
    if (settings.mode === "local") {
      el.apiSourceDot.className = "source-dot local";
      el.apiSourceLabel.textContent = "로컬 모드";
    } else if (!isNetworkOnline) {
      el.apiSourceDot.className = "source-dot offline";
      el.apiSourceLabel.textContent = "오프라인";
    } else if (!supabaseSession) {
      el.apiSourceDot.className = "source-dot warn";
      el.apiSourceLabel.textContent = "로그인 필요";
    } else if (realtimeConnected) {
      el.apiSourceDot.className = "source-dot online realtime";
      el.apiSourceLabel.textContent = "실시간 연결";
    } else {
      el.apiSourceDot.className = "source-dot disconnected";
      el.apiSourceLabel.textContent = "연결 끊김";
    }

    if (el.apiSyncTimeLabel) {
      const hhmm = lastSyncedAt ? formatSyncTimeHHMM(lastSyncedAt) : "";
      el.apiSyncTimeLabel.textContent = hhmm ? `마지막 동기화 ${hhmm}` : "";
      el.apiSyncTimeLabel.classList.toggle("hidden", !hhmm);
    }
  }

  let lastRenderedPresetsSig = "";

  function renderPresets() {
    if (!prefs.showPresetBar) {
      lastRenderedPresetsSig = "";
      return;
    }
    const sig = JSON.stringify(prefs.presets || []);
    if (sig === lastRenderedPresetsSig && el.presetList.childElementCount > 0) {
      return;
    }
    lastRenderedPresetsSig = sig;
    el.presetList.innerHTML = "";
    const frag = document.createDocumentFragment();
    for (const p of prefs.presets) {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "preset-pill";
      pill.draggable = true;
      pill.title = "클릭해 빈 시간에 추가하거나 타임라인으로 드래그하세요";
      const durMin = Number(p.durationMin) || 0;
      const durText = durMin > 0 ? `${durMin}m` : "시각만";
      pill.innerHTML = `<span>${escapeHtml(p.icon)}</span><span>${escapeHtml(p.title)}</span><span style="opacity:.62">${escapeHtml(durText)}</span>`;

      pill.addEventListener("click", async () => {
        const startMin = findNextAvailableSlot(p.durationMin || 30);
        const endMin = p.durationMin > 0 ? Math.min(1440, startMin + p.durationMin) : null;
        try {
          await createScheduleAndRecord(
            {
              date: currentDate,
              start_at: PlannerAPI.kstMinutesToIso(currentDate, startMin),
              end_at: endMin !== null ? PlannerAPI.kstMinutesToIso(currentDate, endMin) : null,
              title: `${p.icon} ${p.title}`,
              type: p.type || "schedule",
              source: "app",
              memo: ""
            },
            `${minToTimeStr(startMin)}에 '${p.title}' 일정을 등록했습니다.`
          );
        } catch (err) {
          showToast(`등록 실패: ${err.message}`, "⚠️");
        }
      });

      pill.addEventListener("dragstart", (e) => {
        activeHtmlDragPayload = {
          kind: "preset",
          title: `${p.icon} ${p.title}`,
          durationMin: p.durationMin || 0,
          type: p.type || "schedule"
        };
        e.dataTransfer.setData("text/plain", JSON.stringify(activeHtmlDragPayload));
      });
      pill.addEventListener("dragend", () => {
        activeHtmlDragPayload = null;
        clearTimelineDropGhost();
        scheduleFlushPendingRealtime();
      });

      frag.appendChild(pill);
    }
    el.presetList.appendChild(frag);
  }

  function animateListReorder(container, buildCardsFn) {
    const prevTops = new Map();
    container.querySelectorAll("[data-id]").forEach((node) => {
      prevTops.set(node.dataset.id, node.getBoundingClientRect().top);
    });

    buildCardsFn();

    const measurements = [];
    container.querySelectorAll("[data-id]").forEach((node) => {
      const oldTop = prevTops.get(node.dataset.id);
      if (oldTop === undefined) return;
      const newTop = node.getBoundingClientRect().top;
      const deltaY = oldTop - newTop;
      if (Math.abs(deltaY) < 1.5) return;
      measurements.push([node, deltaY]);
    });

    const movedCards = [];
    for (const [node, deltaY] of measurements) {
      node.style.transition = "none";
      node.style.transform = `translateY(${deltaY}px)`;
      node.style.zIndex = deltaY < 0 ? "5" : "2";
      node.style.position = "relative";
      movedCards.push(node);
    }

    if (!movedCards.length) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        movedCards.forEach((node) => {
          node.style.transition = "transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease";
          node.style.transform = "translateY(0)";
          const clearInline = () => {
            node.style.transition = "";
            node.style.transform = "";
            node.style.zIndex = "";
            node.style.position = "";
          };
          node.addEventListener("transitionend", clearInline, { once: true });
          setTimeout(clearInline, 420);
        });
      });
    });
  }

  function getDockImpBtnHtml(isImportant) {
    const label = isImportant ? "중요 해제" : "중요 표시";
    return `<button type="button" class="mini-btn imp-btn ${isImportant ? "is-important-active" : ""}" title="${label}" aria-label="${label}">${isImportant ? "★" : "☆"}</button>`;
  }

  function bindDockImpBtn(card, itemId) {
    card.querySelector(".imp-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleScheduleImportant(itemId);
    });
  }

  function renderLeftPanel() {
    const sortDoneBottom = (arr) => [
      ...arr.filter((s) => !isEffectiveDone(s)),
      ...arr.filter((s) => isEffectiveDone(s))
    ];
    const mitRankMap = getMitRankMap();

    const untimed = sortDoneBottom(schedules.filter((s) => !s.hasStartAt));
    const reminders = sortDoneBottom(schedules.filter((s) => s.type === "reminder"));

    el.stagedCountBadge.textContent = String(untimed.length);
    el.untimedCount.textContent = String(untimed.length);
    el.reminderSummaryCount.textContent = String(reminders.length);
    if (el.mobileDockBadge) {
      const pendingDockCount = untimed.filter((s) => !isEffectiveDone(s)).length;
      el.mobileDockBadge.textContent = String(pendingDockCount);
      el.mobileDockBadge.classList.toggle("hidden", pendingDockCount === 0);
    }

    const untimedKey =
      `${currentDate}::` +
      untimed
        .map(
          (s) =>
            `${s.id}:${isEffectiveDone(s) ? 1 : 0}:${PlannerAPI.isScheduleSkipped(s) ? 1 : 0}:${isItemCheckable(s) ? 1 : 0}:${s.important ? 1 : 0}:${mitRankMap.get(s.id) || 0}:${s.template_id ? 1 : 0}:${s.type}:${s.title}:${getItemLinkUrl(s) || ""}`
        )
        .join("|");
    if (el.untimedList.dataset.renderKey !== untimedKey) {
      el.untimedList.dataset.renderKey = untimedKey;
      animateListReorder(el.untimedList, () => {
        el.untimedList.innerHTML = "";
        if (!untimed.length) {
          el.untimedList.innerHTML = `<div class="empty-hint">시간 미정 할 일이 없습니다.<br/>위에서 추가하거나 타임라인에서 빼오세요.</div>`;
          return;
        }
        const untimedFrag = document.createDocumentFragment();
        for (const item of untimed) {
          const checkable = isItemCheckable(item);
          const itemDone = isEffectiveDone(item);
          const isSkipped = PlannerAPI.isScheduleSkipped(item);
          const linkUrl = getItemLinkUrl(item);
          const hMeta = getHierarchyMeta(item, mitRankMap);
          const card = document.createElement("div");
          card.className = `dock-card ${itemDone ? "is-done" : ""} ${isSkipped ? "is-skipped" : ""} ${hMeta.classSuffix}`.replace(/\s+/g, " ").trim();
          card.dataset.id = item.id;
          card.dataset.type = item.type;
          card.draggable = true;

          card.innerHTML = `
            <div class="dock-card-top">
              ${checkable ? `<input type="checkbox" class="event-check" ${item.done ? "checked" : ""} title="완료 체크" />` : ""}
              <div class="dock-card-title" title="클릭하여 편집">${isSkipped ? "↷ 건너뜀 · " : ""}${escapeHtml(item.title)}</div>
            </div>
            <div class="dock-card-meta">
              <span>${TYPE_META[item.type]?.label || "일정"}${hMeta.mitBadge ? ` ${hMeta.mitBadge}` : ""}</span>
              <div class="dock-card-actions">
                ${linkUrl ? `<a href="${escapeAttr(linkUrl)}" target="_blank" rel="noopener noreferrer" draggable="false" class="mini-btn memo-link-btn" title="링크 열기: ${escapeAttr(linkUrl)}" aria-label="메모 링크 열기">🔗</a>` : ""}
                ${getDockImpBtnHtml(hMeta.isImportant)}
                <button type="button" class="mini-btn place-btn" title="빈 시간에 배치">+ 배치</button>
                <button type="button" class="mini-btn skip-btn ${isSkipped ? "is-skipped-active" : ""}" title="${isSkipped ? "건너뜀 복원" : "건너뛰기"}" aria-label="${isSkipped ? "건너뜀 복원" : "건너뛰기"}">${isSkipped ? "↩" : "↷"}</button>
                <button type="button" class="mini-btn postpone-btn" title="내일로 미루기 (+1일)">+1일</button>
                <button type="button" class="mini-btn dup-btn" title="복제" aria-label="일정 복제">❐</button>
                <button type="button" class="mini-btn defer-btn" title="나중에 할 일(백로그)로 보관">📦</button>
                <button type="button" class="mini-btn del del-btn" title="삭제">✕</button>
              </div>
            </div>
          `;

          card.querySelector(".memo-link-btn")?.addEventListener("click", (e) => {
            e.stopPropagation();
          });

          bindDockImpBtn(card, item.id);

          card.querySelector(".event-check")?.addEventListener("change", (e) => {
            toggleScheduleDone(item.id, e.target.checked);
          });

          card.querySelector(".dock-card-title").addEventListener("click", () => {
            openEventModal(item.id);
          });

          card.querySelector(".place-btn").addEventListener("click", async () => {
            const liveItem = findItemById(item.id) || item;
            const startMin = findNextAvailableSlot(30);
            const endMin = liveItem.type === "reminder" ? null : Math.min(1440, startMin + 30);
            await commitScheduleTimeChange(liveItem, startMin, endMin);
          });

          card.querySelector(".skip-btn").addEventListener("click", (e) => {
            e.stopPropagation();
            toggleScheduleSkip(item.id);
          });

          card.querySelector(".postpone-btn").addEventListener("click", (e) => {
            e.stopPropagation();
            postponeScheduleToNextDay(item.id);
          });

          card.querySelector(".dup-btn").addEventListener("click", (e) => {
            e.stopPropagation();
            duplicateScheduleById(item.id);
          });

          card.querySelector(".defer-btn").addEventListener("click", () => {
            moveItemBetweenDayAndBacklog(findItemById(item.id) || item, null);
          });

          card.querySelector(".del-btn").addEventListener("click", (e) => {
            e.stopPropagation();
            e.currentTarget.disabled = true;
            deleteScheduleById(item.id);
          });

          card.addEventListener("dragstart", (e) => {
            if (e.target.closest("button, input, a")) {
              e.preventDefault();
              return;
            }
            const liveItem = findItemById(item.id) || item;
            activeHtmlDragPayload = {
              kind: "untimed",
              id: liveItem.id,
              title: liveItem.title,
              durationMin: liveItem.type === "reminder" ? 0 : getDefaultDurationMin(),
              type: liveItem.type
            };
            card.classList.add("is-dragging");
            if (e.dataTransfer) {
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", JSON.stringify(activeHtmlDragPayload));
            }
          });
          card.addEventListener("dragend", () => {
            activeHtmlDragPayload = null;
            sidebarPeekState.left.keepVisibleForDrag = false;
            syncSidebarInertState();
            card.classList.remove("is-dragging");
            clearDockDropTargets();
            clearTimelineDropGhost();
            scheduleFlushPendingRealtime();
          });

          untimedFrag.appendChild(card);
        }
        el.untimedList.appendChild(untimedFrag);
      });
    }

    if (el.placedList && el.placedCount) {
      const placedAll = schedules
        .filter((s) => s.hasStartAt)
        .sort((a, b) => a.startMin - b.startMin);
      const placedFiltered = prefs.placedTasksOnly
        ? placedAll.filter((s) => s.type === "task")
        : placedAll;
      el.placedCount.textContent = String(placedFiltered.length);

      if (prefs.showPlacedList !== false) {
        const placedKey =
          `${currentDate}::` +
          (prefs.placedTasksOnly ? "t:" : "a:") +
          placedFiltered
            .map(
              (s) =>
                `${s.id}:${isEffectiveDone(s) ? 1 : 0}:${PlannerAPI.isScheduleSkipped(s) ? 1 : 0}:${isItemCheckable(s) ? 1 : 0}:${s.important ? 1 : 0}:${mitRankMap.get(s.id) || 0}:${s.template_id ? 1 : 0}:${Array.isArray(s.notify_offsets) ? s.notify_offsets.join(",") : "d"}:${s.startMin}:${s.endMin ?? "n"}:${s.type}:${s.title}:${getItemLinkUrl(s) || ""}`
            )
            .join("|");
        if (el.placedList.dataset.renderKey !== placedKey) {
          el.placedList.dataset.renderKey = placedKey;
          animateListReorder(el.placedList, () => {
            el.placedList.innerHTML = "";
            if (!placedFiltered.length) {
              el.placedList.innerHTML = `<div class="empty-hint">${
                prefs.placedTasksOnly
                  ? "타임라인에 배치된 할 일이 없습니다."
                  : "타임라인에 배치된 일정이 없습니다."
              }</div>`;
              return;
            }
            const placedFrag = document.createDocumentFragment();
            for (const item of placedFiltered) {
              const checkable = isItemCheckable(item);
              const itemDone = isEffectiveDone(item);
              const isSkipped = PlannerAPI.isScheduleSkipped(item);
              const linkUrl = getItemLinkUrl(item);
              const hMeta = getHierarchyMeta(item, mitRankMap);
              const card = document.createElement("div");
              card.className = `dock-card is-placed ${itemDone ? "is-done" : ""} ${isSkipped ? "is-skipped" : ""} ${hMeta.classSuffix}`.replace(/\s+/g, " ").trim();
              card.dataset.id = item.id;
              card.dataset.type = item.type;
              card.draggable = true;

              const timeLabel =
                item.hasEndAt && item.endMin !== null
                  ? `${minToTimeStr(item.startMin)}~${minToTimeStr(item.endMin)}`
                  : minToTimeStr(item.startMin);

              const notifyBadge = getNotifyBadgeHtml(item);

              card.innerHTML = `
                <div class="dock-card-top">
                  ${checkable ? `<input type="checkbox" class="event-check" ${item.done ? "checked" : ""} title="완료 체크" />` : ""}
                  <div class="dock-card-title" title="클릭하여 편집">${PlannerAPI.isScheduleSkipped(item) ? "↷ 건너뜀 · " : ""}${notifyBadge ? `${notifyBadge} ` : ""}${escapeHtml(item.title)}</div>
                </div>
                <div class="dock-card-meta">
                  <span><span class="placed-time-badge">${escapeHtml(timeLabel)}</span> · ${TYPE_META[item.type]?.label || "일정"}${hMeta.mitBadge ? ` ${hMeta.mitBadge}` : ""}</span>
                  <div class="dock-card-actions">
                    ${linkUrl ? `<a href="${escapeAttr(linkUrl)}" target="_blank" rel="noopener noreferrer" draggable="false" class="mini-btn memo-link-btn" title="링크 열기: ${escapeAttr(linkUrl)}" aria-label="메모 링크 열기">🔗</a>` : ""}
                    ${getDockImpBtnHtml(hMeta.isImportant)}
                    <button type="button" class="mini-btn jump-btn" title="타임라인에서 보기">📍</button>
                    <button type="button" class="mini-btn unplace-btn" title="미배치 목록으로 옮기기">↩️</button>
                  </div>
                </div>
              `;

              card.querySelector(".memo-link-btn")?.addEventListener("click", (e) => {
                e.stopPropagation();
              });

              bindDockImpBtn(card, item.id);

              card.querySelector(".event-check")?.addEventListener("change", (e) => {
                toggleScheduleDone(item.id, e.target.checked);
              });

              card.querySelector(".dock-card-title").addEventListener("click", () => {
                openEventModal(item.id);
              });

              card.querySelector(".jump-btn").addEventListener("click", (e) => {
                e.stopPropagation();
                jumpToSchedule(findItemById(item.id) || item);
              });

              card.querySelector(".unplace-btn").addEventListener("click", async () => {
                const liveItem = findItemById(item.id) || item;
                await commitScheduleTimeChange(liveItem, null, null, {
                  customStartIso: null,
                  customEndIso: null,
                  successToast: { msg: "미배치 목록으로 옮겼습니다.", icon: "📥" }
                });
              });

              card.addEventListener("dragstart", (e) => {
                if (e.target.closest("button, input, a")) {
                  e.preventDefault();
                  return;
                }
                const liveItem = findItemById(item.id) || item;
                const dur =
                  liveItem.type === "reminder"
                    ? 0
                    : liveItem.hasEndAt && liveItem.endMin !== null
                      ? Math.max(15, liveItem.endMin - liveItem.startMin)
                      : getDefaultDurationMin();
                activeHtmlDragPayload = {
                  kind: "placed",
                  id: liveItem.id,
                  title: liveItem.title,
                  durationMin: dur,
                  type: liveItem.type
                };
                card.classList.add("is-dragging");
                if (e.dataTransfer) {
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", JSON.stringify(activeHtmlDragPayload));
                }
              });
              card.addEventListener("dragend", () => {
                activeHtmlDragPayload = null;
                sidebarPeekState.left.keepVisibleForDrag = false;
                syncSidebarInertState();
                card.classList.remove("is-dragging");
                clearDockDropTargets();
                clearTimelineDropGhost();
                scheduleFlushPendingRealtime();
              });

              placedFrag.appendChild(card);
            }
            el.placedList.appendChild(placedFrag);
          });
        }
      }
    }

    if (el.backlogList && el.backlogCount) {
      const backlogSorted = sortDoneBottom(backlogItems);
      el.backlogCount.textContent = String(backlogSorted.length);

      if (prefs.showBacklogList !== false) {
        const backlogKey = backlogSorted
          .map(
            (s) =>
              `${s.id}:${isEffectiveDone(s) ? 1 : 0}:${PlannerAPI.isScheduleSkipped(s) ? 1 : 0}:${isItemCheckable(s) ? 1 : 0}:${s.important ? 1 : 0}:${s.type}:${s.title}:${getItemLinkUrl(s) || ""}`
          )
          .join("|");
        if (el.backlogList.dataset.renderKey !== backlogKey) {
          el.backlogList.dataset.renderKey = backlogKey;
          animateListReorder(el.backlogList, () => {
            el.backlogList.innerHTML = "";
            if (!backlogSorted.length) {
              el.backlogList.innerHTML = `<div class="empty-hint">나중에 할 일이 없습니다.<br/>위에서 추가하거나 미배치 카드의 📦 버튼·드래그로 옮기세요.</div>`;
              return;
            }
            const backlogFrag = document.createDocumentFragment();
            for (const item of backlogSorted) {
              const checkable = isItemCheckable(item);
              const itemDone = isEffectiveDone(item);
              const isSkipped = PlannerAPI.isScheduleSkipped(item);
              const linkUrl = getItemLinkUrl(item);
              const hMeta = getHierarchyMeta(item, null, false);
              const card = document.createElement("div");
              card.className = `dock-card is-backlog ${itemDone ? "is-done" : ""} ${isSkipped ? "is-skipped" : ""} ${hMeta.classSuffix}`.replace(/\s+/g, " ").trim();
              card.dataset.id = item.id;
              card.dataset.type = item.type;
              card.draggable = true;

              const notifyBadge = getNotifyBadgeHtml(item);

              card.innerHTML = `
                <div class="dock-card-top">
                  ${checkable ? `<input type="checkbox" class="event-check" ${item.done ? "checked" : ""} title="완료 체크" />` : ""}
                  <div class="dock-card-title" title="클릭하여 편집">${PlannerAPI.isScheduleSkipped(item) ? "↷ 건너뜀 · " : ""}${notifyBadge ? `${notifyBadge} ` : ""}${escapeHtml(item.title)}</div>
                </div>
                <div class="dock-card-meta">
                  <span>${TYPE_META[item.type]?.label || "할 일"}</span>
                  <div class="dock-card-actions">
                    ${linkUrl ? `<a href="${escapeAttr(linkUrl)}" target="_blank" rel="noopener noreferrer" draggable="false" class="mini-btn memo-link-btn" title="링크 열기: ${escapeAttr(linkUrl)}" aria-label="메모 링크 열기">🔗</a>` : ""}
                    ${getDockImpBtnHtml(hMeta.isImportant)}
                    <button type="button" class="mini-btn to-today-btn" title="오늘 미배치 목록으로 옮기기">📌 오늘</button>
                    <button type="button" class="mini-btn del del-btn" title="삭제">✕</button>
                  </div>
                </div>
              `;

              card.querySelector(".memo-link-btn")?.addEventListener("click", (e) => {
                e.stopPropagation();
              });

              bindDockImpBtn(card, item.id);

              card.querySelector(".event-check")?.addEventListener("change", (e) => {
                toggleScheduleDone(item.id, e.target.checked);
              });

              card.querySelector(".dock-card-title").addEventListener("click", () => {
                openEventModal(item.id);
              });

              card.querySelector(".to-today-btn").addEventListener("click", () => {
                moveItemBetweenDayAndBacklog(findItemById(item.id) || item, currentDate);
              });

              card.querySelector(".del-btn").addEventListener("click", (e) => {
                e.stopPropagation();
                e.currentTarget.disabled = true;
                deleteScheduleById(item.id, { targetDate: null });
              });

              card.addEventListener("dragstart", (e) => {
                if (e.target.closest("button, input, a")) {
                  e.preventDefault();
                  return;
                }
                const liveItem = findItemById(item.id) || item;
                activeHtmlDragPayload = {
                  kind: "backlog",
                  id: liveItem.id,
                  title: liveItem.title,
                  durationMin: liveItem.type === "reminder" ? 0 : getDefaultDurationMin(),
                  type: liveItem.type
                };
                card.classList.add("is-dragging");
                if (e.dataTransfer) {
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", JSON.stringify(activeHtmlDragPayload));
                }
              });
              card.addEventListener("dragend", () => {
                activeHtmlDragPayload = null;
                sidebarPeekState.left.keepVisibleForDrag = false;
                syncSidebarInertState();
                card.classList.remove("is-dragging");
                clearDockDropTargets();
                clearTimelineDropGhost();
                scheduleFlushPendingRealtime();
              });

              backlogFrag.appendChild(card);
            }
            el.backlogList.appendChild(backlogFrag);
          });
        }
      }
    }

    const remindersKey =
      `${currentDate}::` +
      reminders
        .map(
          (s) =>
            `${s.id}:${s.done ? 1 : 0}:${PlannerAPI.isScheduleSkipped(s) ? 1 : 0}:${s.important ? 1 : 0}:${Array.isArray(s.notify_offsets) ? s.notify_offsets.join(",") : "d"}:${s.hasStartAt ? s.startMin : "n"}:${s.title}:${getItemLinkUrl(s) || ""}`
        )
        .join("|");
    if (el.reminderHighlightList.dataset.renderKey !== remindersKey) {
      el.reminderHighlightList.dataset.renderKey = remindersKey;
      animateListReorder(el.reminderHighlightList, () => {
        el.reminderHighlightList.innerHTML = "";
        if (!reminders.length) {
          el.reminderHighlightList.innerHTML = `<div class="empty-hint">등록된 알림 일정이 없습니다.</div>`;
          return;
        }
        const remindersFrag = document.createDocumentFragment();
        for (const rem of reminders) {
          const linkUrl = getItemLinkUrl(rem);
          const card = document.createElement("div");
          card.className = `reminder-pill-card ${rem.done ? "is-done" : ""} ${rem.important ? "is-important" : ""}`.trim();
          card.dataset.id = rem.id;
          card.innerHTML = `
            <span class="reminder-pill-time">${rem.hasStartAt ? minToTimeStr(rem.startMin) : "미정"}</span>
            ${rem.important ? `<span class="reminder-pill-star" title="중요 알림">★</span>` : ""}
            <span class="reminder-pill-title" title="${escapeAttr(rem.title)}">${escapeHtml(rem.title)}</span>
            ${linkUrl ? `<a href="${escapeAttr(linkUrl)}" target="_blank" rel="noopener noreferrer" draggable="false" class="mini-btn memo-link-btn" title="링크 열기: ${escapeAttr(linkUrl)}" aria-label="메모 링크 열기">🔗</a>` : ""}
          `;

          card.querySelector(".memo-link-btn")?.addEventListener("click", (e) => {
            e.stopPropagation();
          });

          card.querySelector(".reminder-pill-title").addEventListener("click", (e) => {
            e.stopPropagation();
            openEventModal(rem.id);
          });

          card.addEventListener("click", (e) => {
            e.stopPropagation();
            const liveRem = findItemById(rem.id) || rem;
            if (liveRem.hasStartAt) {
              jumpToSchedule(liveRem);
            } else {
              openEventModal(liveRem.id);
            }
          });

          remindersFrag.appendChild(card);
        }
        el.reminderHighlightList.appendChild(remindersFrag);
      });
    }
  }

  let lastTimelineGridSig = "";

  function renderTimelineGrid() {
    const totalH = getTimelineTotalHeight();
    const earlyStartMin = getEarlyStartMin();
    const earlyEndMin = getEarlyEndMin();
    const earlyStartHour = Math.round(earlyStartMin / 60);
    const earlyEndHour = Math.round(earlyEndMin / 60);
    const trimLateHalf = shouldTrimLateEmptyHalfHour();
    const earlyCount = prefs.earlyCollapsed
      ? schedules.filter(
          (e) =>
            e.hasStartAt &&
            (e.type === "reminder"
              ? e.startMin >= earlyStartMin && e.startMin < earlyEndMin
              : e.visualEndMin > earlyStartMin && e.startMin < earlyEndMin)
        ).length
      : -1;
    const gridSig = `${totalH}|${prefs.pxPerMin}|${earlyStartHour}|${earlyEndHour}|${prefs.earlyCollapsed ? 1 : 0}|${trimLateHalf ? 1 : 0}|${earlyCount}`;
    if (gridSig === lastTimelineGridSig && el.hourRowsLayer.childElementCount > 0) {
      return;
    }
    lastTimelineGridSig = gridSig;

    el.timelineGrid.style.height = `${totalH}px`;
    el.hourRowsLayer.innerHTML = "";

    const earlyStartLabel = `${String(earlyStartHour).padStart(2, "0")}:00`;
    const earlyEndLabel = `${String(earlyEndHour).padStart(2, "0")}:00`;
    const hourPx = 60 * prefs.pxPerMin;

    const gridFrag = document.createDocumentFragment();
    const appendHourRow = (h) => {
      const row = document.createElement("div");
      const isHalfHour = h === 23 && trimLateHalf;
      row.className = isHalfHour ? "hour-row is-half-hour" : "hour-row";
      row.style.height = `${isHalfHour ? 30 * prefs.pxPerMin : hourPx}px`;
      row.innerHTML = `<span class="hour-label">${String(h).padStart(2, "0")}:00</span>`;
      gridFrag.appendChild(row);
    };

    for (let h = earlyEndHour; h < 24; h++) {
      appendHourRow(h);
    }

    if (prefs.earlyCollapsed) {
      for (let h = 0; h < earlyStartHour; h++) {
        appendHourRow(h);
      }

      const banner = document.createElement("div");
      banner.className = "early-collapsed-banner";
      banner.style.height = `${COLLAPSED_EARLY_HEIGHT}px`;
      const bannerRangeLabel = trimLateHalf
        ? `23:30 ~ ${earlyEndLabel}`
        : `새벽 ${earlyStartLabel} ~ ${earlyEndLabel}`;
      banner.innerHTML = `<span>🌙 ${bannerRangeLabel} 접힘 (클릭해 펼치기${earlyCount ? ` · 일정 ${earlyCount}개` : ""})</span>`;
      banner.addEventListener("click", (e) => {
        e.stopPropagation();
        prefs.earlyCollapsed = false;
        PlannerAPI.savePrefs(prefs);
        renderAll();
      });
      gridFrag.appendChild(banner);
    } else {
      for (let h = 0; h < earlyEndHour; h++) {
        appendHourRow(h);
      }
    }
    el.hourRowsLayer.appendChild(gridFrag);
  }

  let lastRenderedEventTimeStatesSig = "";

  function getEventTimeStatesSignature(todayStr = PlannerAPI.todayKst(), nowMin = getNowKstMinutes()) {
    return schedules
      .filter((ev) => ev && ev.hasStartAt)
      .map((ev) => {
        const { isNow, isPast } = getEventTimeState(ev, todayStr, nowMin);
        return `${ev.id}:${isNow ? 1 : 0}:${isPast ? 1 : 0}`;
      })
      .join(",");
  }

  function renderEvents() {
    el.eventsLayer.innerHTML = "";
    const earlyStartMin = getEarlyStartMin();
    const earlyEndMin = getEarlyEndMin();
    const todayStr = PlannerAPI.todayKst();
    const nowMin = getNowKstMinutes();
    lastRenderedEventTimeStatesSig = getEventTimeStatesSignature(todayStr, nowMin);

    const timedEvents = schedules.filter((ev) => {
      if (!ev.hasStartAt) return false;
      if (prefs.earlyCollapsed) {
        if (ev.type === "reminder") {
          if (ev.startMin >= earlyStartMin && ev.startMin < earlyEndMin) return false;
        } else if (ev.startMin >= earlyStartMin && ev.visualEndMin <= earlyEndMin) {
          return false;
        }
      }
      return true;
    });

    const blockEvents = timedEvents.filter((ev) => ev.type !== "reminder");
    const reminderEvents = timedEvents
      .filter((ev) => ev.type === "reminder")
      .sort((a, b) => a.startMin - b.startMin);

    const cols = computeEventColumns(blockEvents);
    const mitRankMap = getMitRankMap();
    const eventsFrag = document.createDocumentFragment();

    for (const ev of blockEvents) {
      const visualStart =
        prefs.earlyCollapsed && ev.startMin >= earlyStartMin && ev.startMin < earlyEndMin
          ? earlyEndMin
          : ev.startMin;
      const visualEnd =
        prefs.earlyCollapsed && visualStart < earlyEndMin && ev.visualEndMin > earlyEndMin
          ? earlyEndMin
          : ev.visualEndMin;
      const top = minToY(visualStart);
      const bottom = endMinToY(visualEnd, visualStart);
      const height = Math.max(26, bottom - top);
      const isCompact = height < 40;
      const isTall = height >= 54;

      const layout = cols.get(ev.id) || { col: 0, totalCols: 1 };
      const widthPct = 100 / layout.totalCols;
      const leftPct = layout.col * widthPct;
      const colAlign =
        layout.totalCols <= 1
          ? "single"
          : layout.col === 0
            ? "start"
            : layout.col === layout.totalCols - 1
              ? "end"
              : "middle";

      const { isNow, isPast } = getEventTimeState(ev, todayStr, nowMin);
      const isFilteredOut = activeTypeFilter !== "all" && ev.type !== activeTypeFilter;

      const block = document.createElement("div");
      const checkable = isItemCheckable(ev);
      const isDone = isEffectiveDone(ev);
      const isSkipped = PlannerAPI.isScheduleSkipped(ev);
      const hMeta = getHierarchyMeta(ev, mitRankMap);
      block.className = [
        "event-block",
        `type-${ev.type}`,
        isCompact ? "is-compact" : "",
        isTall ? "is-tall" : "",
        layout.totalCols >= 2 ? "is-multi-col" : "",
        layout.totalCols >= 3 ? "is-dense-col" : "",
        ev.visualEndMin >= 1380 ? "is-near-bottom" : "",
        isNow ? "is-now" : "",
        isPast ? "is-past" : "",
        isDone ? "is-done" : "",
        isSkipped ? "is-skipped" : "",
        hMeta.isImportant ? "is-important" : "",
        hMeta.mitRank ? "is-mit" : "",
        hMeta.isRoutineSubtle ? "is-routine" : "",
        ev.id === selectedEventId ? "is-selected" : "",
        isFilteredOut ? "is-filtered-out" : ""
      ]
        .filter(Boolean)
        .join(" ");

      block.dataset.id = ev.id;
      block.dataset.cols = String(layout.totalCols);
      block.dataset.colAlign = colAlign;
      block.style.top = `${top}px`;
      block.style.height = `${height - 2}px`;
      block.style.left = `calc(${leftPct}% + 2px)`;
      block.style.width = `calc(${widthPct}% - 4px)`;

      const timeText = formatEventTimeLabel(ev);
      const shortTimeText = formatEventTimeShort(ev);
      const reminderBadge =
        ev.type === "reminder"
          ? `<span class="badge-reminder">🔔 ${minToTimeStr(ev.startMin)}</span>`
          : "";
      const typeBadge =
        ev.type === "task" ? `<span class="badge-type">할 일</span>` : "";
      const srcBadge =
        ev.source === "muse" ? `<span class="badge-src is-muse">Muse</span>` : "";
      const routineBadge =
        ev.template_id ? `<span class="badge-routine" title="반복 루틴에서 자동 생성됨">🔁</span>` : "";
      const notifyBadge = getNotifyBadgeHtml(ev);
      const linkUrl = getItemLinkUrl(ev);
      const linkBadge = linkUrl ? `<span class="badge-link" title="메모에 링크 포함">🔗</span>` : "";

      block.innerHTML = `
        <div class="resize-handle top" title="위로 끌어 시작 시각 조절"></div>
        <div class="event-top-row">
          ${checkable ? `<input type="checkbox" class="event-check" ${ev.done ? "checked" : ""} title="완료 체크" />` : ""}
          <span class="event-title">${PlannerAPI.isScheduleSkipped(ev) ? "↷ 건너뜀 · " : ""}${escapeHtml(ev.title)}</span>
          <div class="event-badges">
            ${isNow ? `<span class="badge-now">NOW</span>` : ""}
            ${hMeta.mitBadge}
            ${notifyBadge}
            ${routineBadge}
            ${linkBadge}
            ${reminderBadge}
            ${typeBadge}
            ${srcBadge}
          </div>
        </div>
        <div class="event-sub-row">
          <span class="event-time-text">
            <span class="event-time-full">${escapeHtml(timeText)}</span>
            <span class="event-time-short">${escapeHtml(shortTimeText)}</span>
          </span>
        </div>
        <div class="event-quick-actions">
          <div class="event-quick-info">
            <div class="event-quick-title-row">
              <span class="event-quick-title">${PlannerAPI.isScheduleSkipped(ev) ? "↷ 건너뜀 · " : ""}${escapeHtml(ev.title)}</span>
              <div class="event-quick-badges">${hMeta.mitBadge}${notifyBadge}${routineBadge}${linkBadge}${typeBadge}${srcBadge}</div>
            </div>
            <div class="event-quick-time">${escapeHtml(timeText)}</div>
          </div>
          <div class="event-quick-btns">
            ${linkUrl ? `<a href="${escapeAttr(linkUrl)}" target="_blank" rel="noopener noreferrer" draggable="false" class="q-btn q-icon q-link" title="링크 열기: ${escapeAttr(linkUrl)}" aria-label="메모 링크 열기">🔗</a>` : ""}
            <button type="button" class="q-btn q-icon ${hMeta.isImportant ? "is-important-active" : ""}" data-act="toggleImportant" title="${hMeta.isImportant ? "중요 해제" : "중요 표시"}" aria-label="${hMeta.isImportant ? "중요 해제" : "중요 표시"}">${hMeta.isImportant ? "★" : "☆"}</button>
            <button type="button" class="q-btn" data-act="minus15" title="15분 줄이기">-15m</button>
            <button type="button" class="q-btn" data-act="plus15" title="15분 늘리기">+15m</button>
            <button type="button" class="q-btn q-icon ${isSkipped ? "is-skipped-active" : ""}" data-act="skip" title="${isSkipped ? "건너뜀 복원" : "건너뛰기"}" aria-label="${isSkipped ? "건너뜀 복원" : "건너뛰기"}">${isSkipped ? "↩" : "↷"}</button>
            <button type="button" class="q-btn" data-act="postpone" title="내일로 미루기 (+1일, 시간 유지)" aria-label="내일로 미루기">+1일</button>
            <button type="button" class="q-btn q-icon" data-act="duplicate" title="일정 복제" aria-label="일정 복제">❐</button>
            <button type="button" class="q-btn q-icon" data-act="edit" title="편집" aria-label="일정 편집">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
            </button>
            <button type="button" class="q-btn q-icon del" data-act="delete" title="삭제" aria-label="일정 삭제">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path></svg>
            </button>
          </div>
        </div>
        <div class="resize-handle bottom" title="아래로 끌어 종료 시각 조절"></div>
      `;

      const blockCheckEl = block.querySelector(".event-check");
      if (blockCheckEl) {
        blockCheckEl.addEventListener("pointerdown", (e) => e.stopPropagation());
        blockCheckEl.addEventListener("change", (e) => {
          e.stopPropagation();
          toggleScheduleDone(ev.id, e.target.checked);
        });
      }

      block.querySelectorAll(".q-btn").forEach((btn) => {
        btn.addEventListener("pointerdown", (e) => e.stopPropagation());
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (btn.classList.contains("q-link")) return;
          handleQuickAction(ev.id, btn.dataset.act);
        });
      });

      block.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        openEventModal(ev.id);
      });

      bindEventPointerInteractions(block, ev);
      eventsFrag.appendChild(block);
    }

    // 알림(reminder)은 블록이 아닌 독립 오버레이 마커 라인으로 렌더링
    let prevRemTop = -999;
    let staggerCol = 0;
    for (const rem of reminderEvents) {
      const top = minToY(rem.startMin);
      if (Math.abs(top - prevRemTop) < 24) {
        staggerCol = (staggerCol + 1) % 2;
      } else {
        staggerCol = 0;
      }
      prevRemTop = top;
      renderReminderMarker(rem, top, staggerCol, eventsFrag);
    }
    el.eventsLayer.appendChild(eventsFrag);
  }

  function renderReminderMarker(ev, top, staggerCol = 0, targetLayer = el.eventsLayer) {
    const { isNow, isPast } = getEventTimeState(ev);
    const isFilteredOut = activeTypeFilter !== "all" && ev.type !== activeTypeFilter;

    const marker = document.createElement("div");
    marker.className = [
      "reminder-line-marker",
      isNow ? "is-now" : "",
      isPast ? "is-past" : "",
      ev.done ? "is-done" : "",
      ev.important ? "is-important" : "",
      isFilteredOut ? "is-filtered-out" : ""
    ]
      .filter(Boolean)
      .join(" ");
    marker.dataset.id = ev.id;
    marker.style.top = `${top}px`;

    const pill = document.createElement("div");
    pill.className = "reminder-marker-pill";
    if (staggerCol > 0) {
      pill.style.setProperty("--stagger-col", String(staggerCol));
    }
    const isMutedNotify = Array.isArray(ev.notify_offsets) && ev.notify_offsets.length === 0;
    pill.innerHTML = `
      ${ev.important ? `<span class="reminder-marker-star" title="중요 알림">★</span>` : ""}
      <span class="reminder-marker-icon" aria-hidden="true">${isMutedNotify ? "🔕" : "🔔"}</span>
      <span class="reminder-marker-time">${minToTimeStr(ev.startMin)}</span>
      <span class="reminder-marker-title">${escapeHtml(ev.title)}</span>
    `;

    const line = document.createElement("div");
    line.className = "reminder-marker-line";

    marker.appendChild(line);
    marker.appendChild(pill);

    bindReminderMarkerInteractions(marker, pill, ev);
    targetLayer.appendChild(marker);
  }

  function isPointInRect(rect, clientX, clientY) {
    return Boolean(
      rect &&
        rect.width > 0 &&
        rect.height > 0 &&
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
    );
  }

  function isPointInElRect(node, clientX, clientY) {
    if (!node || node.classList?.contains("hidden")) return false;
    return isPointInRect(node.getBoundingClientRect(), clientX, clientY);
  }

  function clearDockDropTargets() {
    el.untimedSection?.classList.remove("is-drop-target");
    el.backlogSection?.classList.remove("is-drop-target");
  }

  function syncDockDragState(sourceEl, ghostRef, ev, clientX, clientY, cachedRects = null) {
    const timelineRect = cachedRects?.timeline ?? el.timelineScroll?.getBoundingClientRect() ?? null;
    const isCollapsedDesktopLeft = isDesktopSidebarActive() && isSidebarCollapsed("left");
    let dockRect = cachedRects?.dock ?? el.stagingDock?.getBoundingClientRect() ?? null;
    let backlogRect =
      el.backlogSection && !el.backlogSection.classList?.contains("hidden")
        ? cachedRects?.backlog ?? el.backlogSection.getBoundingClientRect()
        : null;

    if (isCollapsedDesktopLeft) {
      const wsRect = el.workspaceGrid?.getBoundingClientRect();
      const dockWidth = el.stagingDock?.offsetWidth || 270;
      const openLeft = (wsRect ? wsRect.left : 0) + 10;
      const openDockRect = {
        left: openLeft,
        right: openLeft + dockWidth,
        top: (wsRect ? wsRect.top : 0) + 10,
        bottom: (wsRect ? wsRect.bottom : window.innerHeight) - 10,
        width: dockWidth,
        height: Math.max(0, (wsRect ? wsRect.height : window.innerHeight) - 20)
      };
      const edgeTriggerX = (timelineRect ? timelineRect.left : openLeft + 18) + 12;

      if (!sidebarPeekState.left.dragPeek && clientX <= edgeTriggerX) {
        sidebarPeekState.left.dragPeek = true;
        openSidebarPeek("left");
      } else if (sidebarPeekState.left.dragPeek && clientX > openDockRect.right + 16) {
        sidebarPeekState.left.dragPeek = false;
        closeSidebarPeek("left");
      }

      if (sidebarPeekState.left.dragPeek) {
        dockRect = openDockRect;
        backlogRect =
          el.backlogSection && !el.backlogSection.classList?.contains("hidden")
            ? el.backlogSection.getBoundingClientRect()
            : null;
      } else {
        dockRect = null;
        backlogRect = null;
      }
    }

    const isOverDock = !el.stagingDock?.classList?.contains("hidden") && isPointInRect(dockRect, clientX, clientY);
    const isOverBacklog = isOverDock && isPointInRect(backlogRect, clientX, clientY);
    const dockDropTarget = isOverBacklog ? "backlog" : isOverDock ? "untimed" : null;
    const isLeavingTimeline = Boolean(
      isOverDock ||
        (isCollapsedDesktopLeft && sidebarPeekState.left.dragPeek) ||
        (timelineRect && dockRect && dockRect.width > 0 && clientX < timelineRect.left)
    );

    el.stagingDock?.classList.toggle("drop-active", dockDropTarget === "untimed");
    el.backlogSection?.classList.toggle("is-drop-target", dockDropTarget === "backlog");
    sourceEl?.classList.toggle("is-unscheduling", isLeavingTimeline);

    if (isLeavingTimeline) {
      if (!ghostRef.current) {
        const ghost = document.createElement("div");
        ghost.className = "dock-drag-ghost";
        ghost.innerHTML = `<span class="dock-ghost-icon">📥</span><span class="dock-ghost-title">${escapeHtml(ev.title)}</span><span class="dock-ghost-sub">시간 미정으로</span>`;
        document.body.appendChild(ghost);
        ghostRef.current = ghost;
      }
      const iconEl = ghostRef.current.querySelector(".dock-ghost-icon");
      const subEl = ghostRef.current.querySelector(".dock-ghost-sub");
      if (iconEl) iconEl.textContent = dockDropTarget === "backlog" ? "📦" : "📥";
      if (subEl) subEl.textContent = dockDropTarget === "backlog" ? "나중에 할 일로" : "시간 미정으로";
      ghostRef.current.style.left = `${clientX}px`;
      ghostRef.current.style.top = `${clientY}px`;
      ghostRef.current.classList.toggle("is-over-dock", isOverDock);
    } else if (ghostRef.current) {
      ghostRef.current.remove();
      ghostRef.current = null;
    }

    return { isOverDock, isLeavingTimeline, dockDropTarget };
  }

  function clearDockDragState(sourceEl, ghostRef) {
    if (ghostRef?.current) {
      ghostRef.current.remove();
      ghostRef.current = null;
    }
    sourceEl?.classList.remove("is-unscheduling");
    el.stagingDock?.classList.remove("drop-active");
    clearDockDropTargets();
    if (sidebarPeekState.left.dragPeek) {
      sidebarPeekState.left.dragPeek = false;
      if (isDesktopSidebarActive() && isSidebarCollapsed("left")) {
        scheduleSidebarPeekClose("left", 180);
      }
    }
  }

  function bindReminderMarkerInteractions(marker, pill, ev) {
    pill.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
    });
    pill.addEventListener("click", (e) => {
      e.stopPropagation();
      if (window.matchMedia("(max-width: 960px)").matches) {
        marker.classList.toggle("is-expanded");
      }
    });
  }

  async function handleQuickAction(eventId, action) {
    const ev = schedules.find((e) => e.id === eventId);
    if (!ev) return;

    if (action === "edit") {
      openEventModal(eventId);
      return;
    }
    if (action === "toggleImportant") {
      await toggleScheduleImportant(eventId);
      return;
    }
    if (action === "skip") {
      await toggleScheduleSkip(eventId);
      return;
    }
    if (action === "postpone") {
      await postponeScheduleToNextDay(eventId);
      return;
    }
    if (action === "duplicate") {
      await duplicateScheduleById(eventId);
      return;
    }
    if (action === "delete") {
      await deleteScheduleById(eventId);
      return;
    }

    if (!ev.hasStartAt) return;
    if (action === "minus15") {
      const baseEnd = ev.hasEndAt && ev.endMin !== null ? ev.endMin : ev.startMin + 30;
      const nextEnd = Math.max(ev.startMin + 15, baseEnd - 15);
      await commitScheduleTimeChange(ev, ev.startMin, nextEnd);
    } else if (action === "plus15") {
      const baseEnd = ev.hasEndAt && ev.endMin !== null ? ev.endMin : ev.startMin + 15;
      const nextEnd = Math.min(1440, baseEnd + 15);
      await commitScheduleTimeChange(ev, ev.startMin, nextEnd);
    } else if (action === "plus30") {
      const baseEnd = ev.hasEndAt && ev.endMin !== null ? ev.endMin : ev.startMin + 15;
      const nextEnd = Math.min(1440, baseEnd + 30);
      await commitScheduleTimeChange(ev, ev.startMin, nextEnd);
    }
  }

  /* -------------------- 60fps 포인터 드래그 & 상하 리사이즈 -------------------- */

  function selectEventBlock(eventId) {
    if (eventId) clearTouchDraftSlot();
    selectedEventId = eventId;
    if (el.eventsLayer) {
      el.eventsLayer.querySelectorAll(".event-block").forEach((node) => {
        node.classList.toggle("is-selected", Boolean(eventId) && node.dataset.id === eventId);
      });
    }
    if (eventId && !pomoState.isRunning && !pomoState.targetScheduleId && !pomoState.targetManualEmpty) {
      renderPomodoroWidget();
    }
  }

  let lastTouchDraftSig = "";

  function renderTouchDraftSlot() {
    if (!el.ghostPreview) return;
    if (!touchDraftSlot) {
      lastTouchDraftSig = "";
      el.ghostPreview.classList.remove("is-touch-draft");
      el.ghostPreview.classList.add("hidden");
      el.ghostPreview.innerHTML = "";
      return;
    }

    const { startMin, endMin } = touchDraftSlot;
    const earlyStartMin = getEarlyStartMin();
    const earlyEndMin = getEarlyEndMin();
    const draftSig = `${startMin}|${endMin}|${prefs.pxPerMin}|${prefs.earlyCollapsed ? 1 : 0}|${earlyStartMin}|${earlyEndMin}`;
    if (draftSig === lastTouchDraftSig && !el.ghostPreview.classList.contains("hidden")) {
      return;
    }
    lastTouchDraftSig = draftSig;

    const visualStart =
      prefs.earlyCollapsed && startMin >= earlyStartMin && startMin < earlyEndMin ? earlyEndMin : startMin;
    const top = minToY(visualStart);
    const h = Math.max(30, endMinToY(endMin, visualStart) - top);

    el.ghostPreview.style.top = `${top}px`;
    el.ghostPreview.style.height = `${h}px`;
    el.ghostPreview.classList.add("is-touch-draft");
    el.ghostPreview.classList.remove("hidden");
    el.ghostPreview.innerHTML = `
      <div class="ghost-draft-header">
        <span class="ghost-draft-label">+ ${minToTimeStr(startMin)} ~ ${minToTimeStr(endMin)} (${endMin - startMin}분)</span>
        <button type="button" class="ghost-draft-close" aria-label="선택 취소">✕</button>
      </div>
      ${h >= 46 ? '<div class="ghost-draft-hint">탭하여 등록 · 위아래로 끌어 시간 조절</div>' : ""}
      <div class="ghost-draft-handle" aria-hidden="true"></div>
    `;
  }

  function clearTouchDraftSlot() {
    if (!touchDraftSlot) return;
    touchDraftSlot = null;
    renderTouchDraftSlot();
  }

  function bindEventPointerInteractions(block, ev) {
    const topHandle = block.querySelector(".resize-handle.top");
    const bottomHandle = block.querySelector(".resize-handle.bottom");

    const startPointerOp = (mode, downEvent) => {
      if (activePointerDrag) return;
      if (downEvent.button !== 0 && downEvent.pointerType !== "touch") return;
      if (downEvent.target.closest("input, button, .event-quick-actions")) return;

      const isTouch = downEvent.pointerType === "touch";
      const isAlreadySelected = selectedEventId === ev.id;

      // 터치 환경: 선택되지 않은 일정은 이동/리사이즈 불가 (단일 탭으로만 선택/핸들 활성화)
      if (isTouch && !isAlreadySelected) {
        if (mode !== "move") return;

        const tapPointerId = downEvent.pointerId;
        const tapStartX = downEvent.clientX;
        const tapStartY = downEvent.clientY;
        let movedByScroll = false;

        const cleanupTap = () => {
          window.removeEventListener("pointermove", onTapMove);
          window.removeEventListener("pointerup", onTapUp);
          window.removeEventListener("pointercancel", onTapCancel);
        };

        const onTapMove = (mv) => {
          if (mv.pointerId !== tapPointerId) return;
          if (Math.abs(mv.clientY - tapStartY) > 8 || Math.abs(mv.clientX - tapStartX) > 8) {
            movedByScroll = true;
            cleanupTap();
          }
        };

        const onTapUp = (up) => {
          if (up.pointerId !== tapPointerId) return;
          cleanupTap();
          if (!movedByScroll) {
            selectEventBlock(ev.id);
          }
        };

        const onTapCancel = (cancelEv) => {
          if (cancelEv.pointerId !== tapPointerId) return;
          cleanupTap();
        };

        window.addEventListener("pointermove", onTapMove);
        window.addEventListener("pointerup", onTapUp);
        window.addEventListener("pointercancel", onTapCancel);
        return;
      }

      downEvent.stopPropagation();

      const activePointerId = downEvent.pointerId;
      const startClientX = downEvent.clientX;
      const startClientY = downEvent.clientY;
      const origStart = ev.startMin;
      const origHasEnd = ev.hasEndAt && ev.endMin !== null;
      const origVisualDur = ev.visualEndMin - ev.startMin;
      const origRealDur = origHasEnd ? ev.endMin - ev.startMin : null;

      let hasMoved = false;
      let previewStart = origStart;
      let previewVisualEnd = ev.visualEndMin;
      let previewHasEnd = origHasEnd;
      let droppingToDock = null;
      let isLeavingTimelineState = false;
      let isAltPressed = Boolean(downEvent.altKey);
      let lastMoveSig = "";
      const dockGhostRef = { current: null };
      const cachedRects = {
        timeline: el.timelineScroll?.getBoundingClientRect() || null,
        dock: el.stagingDock?.getBoundingClientRect() || null,
        backlog: el.backlogSection?.getBoundingClientRect() || null
      };
      let moveRafId = 0;
      let pendingMoveEvent = null;

      activePointerDrag = true;
      selectedEventId = ev.id;

      const timeSpan = block.querySelector(".event-time-text");
      const timeFullSpan = block.querySelector(".event-time-full");
      const timeShortSpan = block.querySelector(".event-time-short");
      const quickTimeSpan = block.querySelector(".event-quick-time");

      const updateCascadePreview = (targetStart, targetHasEnd, targetVisualEnd, isLeaving) => {
        if (isAltPressed || !prefs.cascadeMode || ev.type === "reminder" || isLeaving || droppingToDock) {
          clearCascadePreview();
          return;
        }
        const previewEnd = targetHasEnd
          ? mode === "move" && origRealDur !== null
            ? targetStart + origRealDur
            : targetVisualEnd
          : null;
        const affectedIds = new Set(computeCascadePatches(ev, targetStart, previewEnd).map((c) => c.id));
        applyCascadePreview(affectedIds);
      };

      const renderPointerPreview = () => {
        const nextMoveSig = `${previewStart}|${previewHasEnd ? 1 : 0}|${previewVisualEnd}|${droppingToDock || ""}|${isLeavingTimelineState ? 1 : 0}|${isAltPressed ? 1 : 0}`;
        if (nextMoveSig === lastMoveSig) return;
        lastMoveSig = nextMoveSig;

        const earlyStartMin = getEarlyStartMin();
        const visualStart =
          prefs.earlyCollapsed && previewStart >= earlyStartMin && previewStart < getEarlyEndMin()
            ? getEarlyEndMin()
            : previewStart;
        const top = minToY(visualStart);
        const height = Math.max(26, endMinToY(previewVisualEnd, visualStart) - top);
        block.style.top = `${top}px`;
        block.style.height = `${height - 2}px`;

        const previewEndForOverlap = previewHasEnd
          ? mode === "move" && origRealDur !== null
            ? previewStart + origRealDur
            : previewVisualEnd
          : null;
        const isOverlapBypass =
          isAltPressed &&
          Boolean(prefs.cascadeMode) &&
          ev.type !== "reminder" &&
          !isLeavingTimelineState &&
          !droppingToDock &&
          findOverlappingEvents(ev.id, previewStart, previewEndForOverlap).length > 0;
        block.classList.toggle("is-overlap-bypass", isOverlapBypass);

        const suffix = isOverlapBypass ? " · 🔀 겹쳐 배치" : "";
        const liveFullTime = (previewHasEnd
          ? `${minToTimeStr(previewStart)} - ${minToTimeStr(previewVisualEnd)} (${previewVisualEnd - previewStart}분)`
          : minToTimeStr(previewStart)) + suffix;
        const liveShortTime = (previewHasEnd
          ? `${minToTimeStr(previewStart)}–${minToTimeStr(previewVisualEnd)}`
          : minToTimeStr(previewStart)) + suffix;
        if (timeFullSpan && timeShortSpan) {
          timeFullSpan.textContent = liveFullTime;
          timeShortSpan.textContent = liveShortTime;
        } else if (timeSpan) {
          timeSpan.textContent = liveFullTime;
        }
        if (quickTimeSpan) {
          quickTimeSpan.textContent = liveFullTime;
        }
        updateCascadePreview(previewStart, previewHasEnd, previewVisualEnd, isLeavingTimelineState);
      };

      const onAltKeyChange = (keyEvent) => {
        if (keyEvent.key !== "Alt") return;
        const nextAlt = keyEvent.type === "keydown";
        if (nextAlt === isAltPressed) return;
        isAltPressed = nextAlt;
        if (hasMoved) renderPointerPreview();
      };

      const cleanupListeners = () => {
        if (moveRafId) {
          cancelAnimationFrame(moveRafId);
          moveRafId = 0;
        }
        pendingMoveEvent = null;
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onCancel);
        window.removeEventListener("blur", onCancel);
        window.removeEventListener("keydown", onAltKeyChange);
        window.removeEventListener("keyup", onAltKeyChange);
      };

      const applyPointerMove = (moveEvent) => {
        if (!moveEvent) return;
        isAltPressed = Boolean(moveEvent.altKey);
        const dy = moveEvent.clientY - startClientY;
        const dx = Math.abs(moveEvent.clientX - startClientX);

        if (!hasMoved && Math.abs(dy) < 4 && dx < 4) return;
        hasMoved = true;
        block.classList.add("is-dragging");

        const deltaMin = snap(dy / prefs.pxPerMin);
        const earlyStartMin = getEarlyStartMin();
        const earlyEndMin = getEarlyEndMin();
        const minBound = getTimelineMinBound();
        let leavingTimeline = false;

        if (mode === "move") {
          const { dockDropTarget, isLeavingTimeline } = syncDockDragState(
            block,
            dockGhostRef,
            ev,
            moveEvent.clientX,
            moveEvent.clientY,
            cachedRects
          );
          droppingToDock = dockDropTarget;
          leavingTimeline = isLeavingTimeline;

          if (isLeavingTimeline) {
            previewStart = origStart;
            previewVisualEnd = ev.visualEndMin;
          } else {
            const origD = toDisplayMin(origStart);
            const maxVisibleD = prefs.earlyCollapsed
              ? Math.max(0, 1440 - earlyEndMin + earlyStartMin - origVisualDur)
              : 1440 - origVisualDur;
            const nextD = clamp(origD + deltaMin, 0, maxVisibleD);
            const rawStart = fromDisplayMin(nextD);
            if (rawStart >= earlyEndMin && rawStart + origVisualDur > 1440) {
              previewStart = Math.max(earlyEndMin, 1440 - origVisualDur);
            } else if (rawStart < earlyEndMin && rawStart + origVisualDur > earlyEndMin) {
              if (origVisualDur > earlyEndMin) {
                previewStart = clamp(earlyEndMin, 0, Math.max(earlyEndMin, 1440 - origVisualDur));
              } else {
                previewStart = Math.max(0, earlyEndMin - origVisualDur);
              }
            } else {
              previewStart = rawStart;
            }
            previewVisualEnd = previewStart + origVisualDur;
          }
        } else if (mode === "resize-bottom") {
          const baseEnd = origHasEnd ? ev.endMin : origStart + 15;
          const maxEnd = origStart < earlyEndMin ? earlyEndMin : 1440;
          previewVisualEnd = clamp(baseEnd + deltaMin, origStart + (prefs.snapMin || 15), maxEnd);
          previewHasEnd = true;
        } else if (mode === "resize-top") {
          const ceiling = origHasEnd ? ev.endMin : origStart + 30;
          const localMinBound = origStart >= earlyEndMin ? earlyEndMin : minBound;
          previewStart = clamp(origStart + deltaMin, localMinBound, ceiling - (prefs.snapMin || 15));
          previewVisualEnd = ceiling;
          previewHasEnd = true;
        }

        isLeavingTimelineState = leavingTimeline;
        renderPointerPreview();
      };

      const onMove = (moveEvent) => {
        if (moveEvent.pointerId !== activePointerId) return;
        pendingMoveEvent = moveEvent;
        if (!hasMoved) {
          const dy = moveEvent.clientY - startClientY;
          const dx = Math.abs(moveEvent.clientX - startClientX);
          if (Math.abs(dy) < 4 && dx < 4) return;
        }
        if (!moveRafId) {
          moveRafId = requestAnimationFrame(() => {
            moveRafId = 0;
            const evToApply = pendingMoveEvent;
            pendingMoveEvent = null;
            applyPointerMove(evToApply);
          });
        }
      };

      const onCancel = (cancelEvent) => {
        if (cancelEvent && cancelEvent.pointerId !== undefined && cancelEvent.pointerId !== activePointerId) {
          return;
        }
        activePointerDrag = false;
        cleanupListeners();
        block.classList.remove("is-dragging", "is-overlap-bypass");
        clearCascadePreview();
        clearDockDragState(block, dockGhostRef);
        if (hasMoved) renderEvents();
        scheduleFlushPendingRealtime();
      };

      const onUp = async (upEvent) => {
        if (upEvent && upEvent.pointerId !== undefined && upEvent.pointerId !== activePointerId) {
          return;
        }
        if (pendingMoveEvent) {
          if (moveRafId) {
            cancelAnimationFrame(moveRafId);
            moveRafId = 0;
          }
          const flushEv = pendingMoveEvent;
          pendingMoveEvent = null;
          applyPointerMove(flushEv);
        }
        const skipCascade = Boolean(upEvent?.altKey || isAltPressed);
        activePointerDrag = false;
        cleanupListeners();
        block.classList.remove("is-dragging", "is-overlap-bypass");
        clearCascadePreview();
        clearDockDragState(block, dockGhostRef);

        try {
          if (!hasMoved) {
            if (isTouch && mode === "move") {
              openEventModal(ev.id);
            } else {
              selectEventBlock(ev.id);
            }
            return;
          }

          if (droppingToDock === "backlog") {
            await moveItemBetweenDayAndBacklog(ev, null);
            return;
          }
          if (droppingToDock) {
            await commitScheduleTimeChange(ev, null, null, {
              customStartIso: null,
              customEndIso: null,
              successToast: { msg: "시간 미정 목록으로 옮겼습니다.", icon: "📥" }
            });
            return;
          }

          const finalEndOrNull = previewHasEnd
            ? mode === "move" && origRealDur !== null
              ? previewStart + origRealDur
              : previewVisualEnd
            : null;

          const changed =
            previewStart !== origStart ||
            previewHasEnd !== origHasEnd ||
            (origHasEnd && finalEndOrNull !== ev.endMin);

          if (changed) {
            await commitScheduleTimeChange(ev, previewStart, finalEndOrNull, { skipCascade });
          } else {
            renderEvents();
          }
        } finally {
          scheduleFlushPendingRealtime();
        }
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);
      window.addEventListener("blur", onCancel);
      window.addEventListener("keydown", onAltKeyChange);
      window.addEventListener("keyup", onAltKeyChange);
    };

    topHandle.addEventListener("pointerdown", (e) => startPointerOp("resize-top", e));
    bottomHandle.addEventListener("pointerdown", (e) => startPointerOp("resize-bottom", e));
    block.addEventListener("pointerdown", (e) => startPointerOp("move", e));
  }

  /* -------------------- 빈 타임라인 드래그 생성 & 카드 드롭 -------------------- */

  function bindTimelineCreationAndDrop() {
    el.hourRowsLayer.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".early-collapsed-banner")) return;

      // 터치 환경: 스크롤과 구분해 1차 탭으로 점선 박스(touchDraftSlot) 표시
      if (e.pointerType === "touch") {
        const tapStartX = e.clientX;
        const tapStartY = e.clientY;
        let movedByScroll = false;

        const cleanupTap = () => {
          window.removeEventListener("pointermove", onTapMove);
          window.removeEventListener("pointerup", onTapUp);
          window.removeEventListener("pointercancel", cleanupTap);
        };

        const onTapMove = (mv) => {
          if (Math.abs(mv.clientY - tapStartY) > 8 || Math.abs(mv.clientX - tapStartX) > 8) {
            movedByScroll = true;
            cleanupTap();
          }
        };

        const onTapUp = () => {
          cleanupTap();
          if (movedByScroll) return;

          if (selectedEventId) {
            selectEventBlock(null);
            return;
          }
          if (touchDraftSlot) {
            clearTouchDraftSlot();
            return;
          }

          const gridRect = el.timelineGrid.getBoundingClientRect();
          const y = tapStartY - gridRect.top;
          const earlyEndMin = getEarlyEndMin();
          const defaultSpan = getDefaultDurationMin();
          const rawAnchor = snap(yToMin(y));
          const zoneMin = rawAnchor < earlyEndMin ? 0 : earlyEndMin;
          const zoneMax = rawAnchor < earlyEndMin ? earlyEndMin : 1440;
          const anchorMin = clamp(rawAnchor, zoneMin, zoneMax - Math.max(15, defaultSpan));
          const endMin = Math.min(zoneMax, anchorMin + defaultSpan);
          touchDraftSlot = { startMin: anchorMin, endMin };
          renderTouchDraftSlot();
        };

        window.addEventListener("pointermove", onTapMove);
        window.addEventListener("pointerup", onTapUp);
        window.addEventListener("pointercancel", cleanupTap);
        return;
      }

      if (activePointerDrag || e.button !== 0) return;

      const activePointerId = e.pointerId;
      activePointerDrag = true;
      const gridRect = el.timelineGrid.getBoundingClientRect();
      const startY = e.clientY - gridRect.top;
      const earlyEndMin = getEarlyEndMin();
      const rawAnchor = snap(yToMin(startY));
      const zoneMin = rawAnchor < earlyEndMin ? 0 : earlyEndMin;
      const zoneMax = rawAnchor < earlyEndMin ? earlyEndMin : 1440;
      const anchorMin = clamp(rawAnchor, zoneMin, Math.max(zoneMin, zoneMax - 15));
      const step = prefs.snapMin || 15;
      let curEndMin = Math.min(zoneMax, anchorMin + Math.max(30, step));
      let curStartMin = anchorMin;
      let dragged = false;
      let lastGhostSig = "";
      let ghostRafId = 0;
      let pendingGhostClientY = null;

      const updateGhost = () => {
        const ghostSig = `${curStartMin}|${curEndMin}`;
        if (ghostSig === lastGhostSig && !el.ghostPreview.classList.contains("hidden")) {
          return;
        }
        lastGhostSig = ghostSig;
        const top = minToY(curStartMin);
        const h = Math.max(22, endMinToY(curEndMin, curStartMin) - top);
        el.ghostPreview.classList.remove("is-touch-draft");
        el.ghostPreview.style.top = `${top}px`;
        el.ghostPreview.style.height = `${h}px`;
        el.ghostPreview.textContent = `+ 새 일정: ${minToTimeStr(curStartMin)} ~ ${minToTimeStr(curEndMin)} (${curEndMin - curStartMin}분)`;
        el.ghostPreview.classList.remove("hidden");
      };

      const cleanup = () => {
        if (ghostRafId) {
          cancelAnimationFrame(ghostRafId);
          ghostRafId = 0;
        }
        pendingGhostClientY = null;
        activePointerDrag = false;
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onCancel);
        window.removeEventListener("blur", onCancel);
        el.ghostPreview.classList.add("hidden");
        scheduleFlushPendingRealtime();
      };

      const applyGhostMove = (clientY) => {
        const y = clientY - el.timelineGrid.getBoundingClientRect().top;
        let dPos;
        if (!prefs.earlyCollapsed) {
          dPos = y / prefs.pxPerMin;
        } else {
          const dCollapseStart = getCollapseStartDisplayMin();
          const collapsedTop = dCollapseStart * prefs.pxPerMin;
          if (y < collapsedTop) {
            dPos = y / prefs.pxPerMin;
          } else {
            const collapsedBottom = collapsedTop + COLLAPSED_EARLY_HEIGHT;
            const ratio = clamp((y - collapsedTop) / Math.max(1, collapsedBottom - collapsedTop), 0, 1);
            dPos = dCollapseStart + ratio * (1440 - dCollapseStart);
          }
        }
        const daySpan = 1440 - earlyEndMin;
        const rawMin =
          anchorMin >= earlyEndMin
            ? earlyEndMin + clamp(dPos, 0, daySpan)
            : clamp(dPos - daySpan, 0, earlyEndMin);
        const hoveredMin = clamp(snap(rawMin), zoneMin, zoneMax);
        curStartMin = Math.min(anchorMin, hoveredMin);
        curEndMin = clamp(Math.max(anchorMin, hoveredMin) + step, curStartMin + step, zoneMax);
        updateGhost();
      };

      const onMove = (mv) => {
        if (mv.pointerId !== activePointerId) return;
        if (Math.abs(mv.clientY - e.clientY) > 6) dragged = true;
        if (!dragged) return;
        pendingGhostClientY = mv.clientY;
        if (!ghostRafId) {
          ghostRafId = requestAnimationFrame(() => {
            ghostRafId = 0;
            const cy = pendingGhostClientY;
            pendingGhostClientY = null;
            if (cy !== null) applyGhostMove(cy);
          });
        }
      };

      const onCancel = (cancelEv) => {
        if (cancelEv && cancelEv.pointerId !== undefined && cancelEv.pointerId !== activePointerId) return;
        cleanup();
      };

      const onUp = (upEv) => {
        if (upEv && upEv.pointerId !== undefined && upEv.pointerId !== activePointerId) return;
        if (dragged && pendingGhostClientY !== null) {
          if (ghostRafId) {
            cancelAnimationFrame(ghostRafId);
            ghostRafId = 0;
          }
          const cy = pendingGhostClientY;
          pendingGhostClientY = null;
          applyGhostMove(cy);
        }
        cleanup();

        if (!dragged) {
          curStartMin = anchorMin;
          curEndMin = Math.min(zoneMax, anchorMin + getDefaultDurationMin());
        }
        openNewEventModal(curStartMin, curEndMin);
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);
      window.addEventListener("blur", onCancel);
    });

    // 모바일/터치 점선 박스(touchDraftSlot): 다시 터치해 끌면 시간 늘리기, 그냥 탭하면 일정 생성 모달 열기
    el.ghostPreview.addEventListener("pointerdown", (e) => {
      if (!touchDraftSlot) return;
      e.stopPropagation();

      if (e.target.closest(".ghost-draft-close")) {
        clearTouchDraftSlot();
        return;
      }

      const startY = e.clientY;
      const origStart = touchDraftSlot.startMin;
      const origEnd = touchDraftSlot.endMin;
      const step = prefs.snapMin || 15;
      const earlyEndMin = getEarlyEndMin();
      const zoneMin = origStart < earlyEndMin ? 0 : earlyEndMin;
      const zoneMax = origStart < earlyEndMin ? earlyEndMin : 1440;
      let draftRafId = 0;

      const cleanupDraft = () => {
        if (draftRafId) {
          cancelAnimationFrame(draftRafId);
          draftRafId = 0;
        }
        window.removeEventListener("pointermove", onDraftMove);
        window.removeEventListener("pointerup", onDraftUp);
        window.removeEventListener("pointercancel", onDraftCancel);
      };

      const onDraftMove = (mv) => {
        if (!touchDraftSlot) return;
        const dy = mv.clientY - startY;
        const deltaMin = snap(dy / prefs.pxPerMin);
        if (deltaMin >= 0) {
          touchDraftSlot.startMin = origStart;
          touchDraftSlot.endMin = clamp(origEnd + deltaMin, origStart + step, zoneMax);
        } else {
          touchDraftSlot.startMin = clamp(origStart + deltaMin, zoneMin, origEnd - step);
          touchDraftSlot.endMin = origEnd;
        }
        if (!draftRafId) {
          draftRafId = requestAnimationFrame(() => {
            draftRafId = 0;
            renderTouchDraftSlot();
          });
        }
      };

      const onDraftCancel = () => {
        cleanupDraft();
      };

      const onDraftUp = () => {
        cleanupDraft();
        if (!touchDraftSlot) return;
        const { startMin, endMin } = touchDraftSlot;
        clearTouchDraftSlot();
        openNewEventModal(startMin, endMin);
      };

      window.addEventListener("pointermove", onDraftMove);
      window.addEventListener("pointerup", onDraftUp);
      window.addEventListener("pointercancel", onDraftCancel);
    });

    el.hourRowsLayer.addEventListener("click", (e) => {
      if (e.target.closest(".early-collapsed-banner")) return;
      if (selectedEventId) {
        selectEventBlock(null);
      }
    });

    let lastDropGhostKey = "";
    const getDropY = (clientY) => {
      let y = clientY - el.timelineGrid.getBoundingClientRect().top;
      if (prefs.earlyCollapsed) {
        y = Math.min(y, Math.max(0, getCollapseStartDisplayMin() * prefs.pxPerMin - 1));
      }
      return y;
    };

    el.timelineScroll.addEventListener("dragover", (e) => {
      if (!activeHtmlDragPayload) return;
      e.preventDefault();
      if (isDesktopSidebarActive() && isSidebarCollapsed("left") && sidebarPeekState.left.open) {
        closeSidebarPeek("left", { keepVisibleForDrag: true });
      }
      if (touchDraftSlot) clearTouchDraftSlot();
      const isAlt = Boolean(e.altKey);
      const span = Math.max(15, activeHtmlDragPayload.durationMin || getDefaultDurationMin());
      const dropStart = clamp(snap(yToMin(getDropY(e.clientY))), getTimelineMinBound(), 1440 - span);
      const dropEnd = dropStart + span;
      const dragEndOrNull =
        activeHtmlDragPayload.durationMin > 0 ? Math.min(1440, dropStart + activeHtmlDragPayload.durationMin) : null;
      const ghostKey = `${activeHtmlDragPayload.kind}|${activeHtmlDragPayload.id || activeHtmlDragPayload.title}|${dropStart}|${span}|${isAlt ? 1 : 0}`;
      if (ghostKey === lastDropGhostKey) return;
      lastDropGhostKey = ghostKey;

      const top = minToY(dropStart);
      const h = Math.max(24, endMinToY(dropEnd, dropStart) - top);
      const canCascadeKind = activeHtmlDragPayload.kind === "untimed" || activeHtmlDragPayload.kind === "placed";
      const dragItem =
        canCascadeKind && activeHtmlDragPayload.id
          ? schedules.find((s) => s.id === activeHtmlDragPayload.id)
          : null;
      const cascadePatches =
        canCascadeKind && !isAlt && dragItem && activeHtmlDragPayload.type !== "reminder"
          ? computeCascadePatches(dragItem, dropStart, dragEndOrNull)
          : [];
      const overlaps =
        activeHtmlDragPayload.type !== "reminder"
          ? findOverlappingEvents(dragItem?.id || null, dropStart, dragEndOrNull)
          : [];

      applyCascadePreview(new Set(cascadePatches.map((c) => c.id)));
      el.ghostPreview.classList.remove("is-touch-draft");
      el.ghostPreview.classList.toggle("is-cascade-drop", cascadePatches.length > 0);
      el.ghostPreview.classList.toggle("is-overlap-drop", cascadePatches.length === 0 && overlaps.length > 0);
      el.ghostPreview.style.top = `${top}px`;
      el.ghostPreview.style.height = `${h}px`;
      if (activeHtmlDragPayload.durationMin <= 0) {
        el.ghostPreview.textContent = `🔔 ${activeHtmlDragPayload.title} (${minToTimeStr(dropStart)})`;
      } else if (cascadePatches.length > 0) {
        el.ghostPreview.textContent = `📥 ${activeHtmlDragPayload.title} (${minToTimeStr(dropStart)} ~ ${minToTimeStr(dropEnd)}) · ↳ ${cascadePatches.length}건 뒤로 밀림 (Alt: 겹쳐 배치)`;
      } else if (overlaps.length > 0) {
        el.ghostPreview.textContent = `🔀 겹쳐 배치 · ${activeHtmlDragPayload.title} (${minToTimeStr(dropStart)} ~ ${minToTimeStr(dropEnd)})`;
      } else {
        el.ghostPreview.textContent = `📥 ${activeHtmlDragPayload.title} (${minToTimeStr(dropStart)} ~ ${minToTimeStr(dropEnd)})`;
      }
      el.ghostPreview.classList.remove("hidden");
    });

    el.timelineScroll.addEventListener("dragleave", (e) => {
      if (!el.timelineScroll.contains(e.relatedTarget)) {
        lastDropGhostKey = "";
        clearTimelineDropGhost();
      }
    });

    el.timelineScroll.addEventListener("drop", async (e) => {
      e.preventDefault();
      lastDropGhostKey = "";
      clearTimelineDropGhost();
      let payload = activeHtmlDragPayload;
      if (!payload) {
        try {
          payload = JSON.parse(e.dataTransfer.getData("text/plain"));
        } catch {
          return;
        }
      }
      if (!payload) return;
      activeHtmlDragPayload = null;

      const span = Math.max(15, payload.durationMin || getDefaultDurationMin());
      const dropStart = clamp(snap(yToMin(getDropY(e.clientY))), getTimelineMinBound(), 1440 - span);
      const dropEnd = payload.durationMin > 0 ? Math.min(1440, dropStart + payload.durationMin) : null;
      const skipCascade = Boolean(e.altKey);

      try {
        if (payload.kind === "untimed" || payload.kind === "placed") {
          const item = schedules.find((s) => s.id === payload.id);
          if (item) await commitScheduleTimeChange(item, dropStart, dropEnd, { skipCascade });
        } else if (payload.kind === "backlog") {
          const item = backlogItems.find((b) => b.id === payload.id);
          if (item) {
            await moveItemBetweenDayAndBacklog(item, currentDate, {
              startMin: dropStart,
              endMin: payload.type === "reminder" ? null : dropEnd
            });
          }
        } else if (payload.kind === "preset") {
          await createScheduleAndRecord({
            date: currentDate,
            start_at: PlannerAPI.kstMinutesToIso(currentDate, dropStart),
            end_at: dropEnd !== null ? PlannerAPI.kstMinutesToIso(currentDate, dropEnd) : null,
            title: payload.title,
            type: payload.type || "schedule",
            source: "app",
            memo: ""
          });
        }
      } catch (err) {
        showToast(`배치 실패: ${err.message}`);
      } finally {
        scheduleFlushPendingRealtime();
      }
    });

    bindDockDropZones();
  }

  function bindDockSectionDropZone(sectionEl, acceptKinds, onDropPayload) {
    if (!sectionEl) return;

    sectionEl.addEventListener("dragover", (e) => {
      if (!activeHtmlDragPayload || !acceptKinds.includes(activeHtmlDragPayload.kind)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
      sectionEl.classList.add("is-drop-target");
    });

    sectionEl.addEventListener("dragleave", (e) => {
      if (!sectionEl.contains(e.relatedTarget)) {
        sectionEl.classList.remove("is-drop-target");
      }
    });

    sectionEl.addEventListener("drop", async (e) => {
      let payload = activeHtmlDragPayload;
      if (!payload) {
        try {
          payload = JSON.parse(e.dataTransfer?.getData("text/plain") || "");
        } catch {
          payload = null;
        }
      }
      if (!payload || !acceptKinds.includes(payload.kind)) return;

      e.preventDefault();
      e.stopPropagation();
      clearDockDropTargets();
      activeHtmlDragPayload = null;
      clearTimelineDropGhost();

      try {
        await onDropPayload(payload);
      } catch (err) {
        showToast(`이동 실패: ${err.message}`);
      } finally {
        scheduleFlushPendingRealtime();
      }
    });
  }

  function bindDockDropZones() {
    bindDockSectionDropZone(el.backlogSection, ["untimed", "placed"], async (payload) => {
      const item = schedules.find((s) => s.id === payload.id);
      if (item) await moveItemBetweenDayAndBacklog(item, null);
    });

    bindDockSectionDropZone(el.untimedSection, ["backlog", "placed"], async (payload) => {
      if (payload.kind === "backlog") {
        const item = backlogItems.find((b) => b.id === payload.id);
        if (item) await moveItemBetweenDayAndBacklog(item, currentDate);
        return;
      }
      if (payload.kind === "placed") {
        const item = schedules.find((s) => s.id === payload.id);
        if (item) {
          await commitScheduleTimeChange(item, null, null, {
            customStartIso: null,
            customEndIso: null,
            successToast: { msg: "미배치 목록으로 옮겼습니다.", icon: "📥" }
          });
        }
      }
    });
  }

  /* -------------------- 현재 시각 NOW Line & Dynamic Island -------------------- */

  const ISLAND_RING_CIRCUMFERENCE = 2 * Math.PI * 7.5;

  function jumpToSchedule(ev) {
    switchMobileTab("timeline");
    setIslandExpanded(false);
    if (!ev || !ev.hasStartAt) {
      scrollToOptimalPosition(true);
      return;
    }
    const earlyStartMin = getEarlyStartMin();
    const earlyEndMin = getEarlyEndMin();
    const hiddenInEarly =
      prefs.earlyCollapsed &&
      (ev.type === "reminder"
        ? ev.startMin >= earlyStartMin && ev.startMin < earlyEndMin
        : ev.startMin >= earlyStartMin && ev.visualEndMin <= earlyEndMin);
    if (hiddenInEarly) {
      prefs.earlyCollapsed = false;
      PlannerAPI.savePrefs(prefs);
      selectedEventId = ev.id;
      renderAll();
    } else {
      selectEventBlock(ev.id);
    }
    scrollTimelineToY(minToY(ev.startMin) - 80, true);
  }

  async function startScheduleNow(ev) {
    if (!ev) return;
    const nowMin = clamp(getNowKstMinutes(), getTimelineMinBound(), 1425);
    const dur = ev.hasEndAt && ev.endMin !== null ? Math.max(15, ev.endMin - ev.startMin) : getDefaultDurationMin();
    const nextEnd = ev.type === "reminder" ? null : Math.min(1440, nowMin + dur);
    await commitScheduleTimeChange(ev, nowMin, nextEnd, {
      successToast: { msg: `'${ev.title}' 일정을 지금 바로 시작합니다!`, icon: "▶" }
    });
  }

  function updateIslandRing(pct, strokeColor) {
    if (!el.islandRingFg) return;
    const clamped = clamp(pct, 0, 100);
    el.islandRingFg.style.stroke = strokeColor;
    el.islandRingFg.style.strokeDashoffset = String(ISLAND_RING_CIRCUMFERENCE * (1 - clamped / 100));
  }

  function alignDynamicIsland() {
    if (!el.nowBanner || !el.islandExpanded) return;
    const bannerRect = el.nowBanner.getBoundingClientRect();
    const panelW = Math.min(420, window.innerWidth - 24);
    const desiredLeft = bannerRect.left + bannerRect.width / 2 - panelW / 2;
    const clampedLeft = clamp(desiredLeft, 12, Math.max(12, window.innerWidth - panelW - 12));
    const offsetPx = clampedLeft - desiredLeft;
    el.nowBanner.style.setProperty("--island-offset-x", `${Math.round(offsetPx)}px`);
  }

  function setIslandExpanded(expanded) {
    if (!el.nowBanner) return;
    if (islandCollapseTimer) {
      clearTimeout(islandCollapseTimer);
      islandCollapseTimer = null;
    }
    if (expanded) {
      alignDynamicIsland();
      el.nowBanner.classList.add("is-expanded");
      islandCollapseTimer = setTimeout(() => {
        setIslandExpanded(false);
      }, ISLAND_AUTO_COLLAPSE_MS);
    } else {
      el.nowBanner.classList.remove("is-expanded");
      if (el.nowBanner.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    }
  }

  function renderNowState() {
    const nowMin = getNowKstMinutes();
    const isToday = isViewingToday();
    lastNowRenderMin = nowMin;

    if (isToday) {
      el.nowLine.classList.remove("hidden");
      el.nowLine.style.top = `${minToY(nowMin)}px`;
      el.nowLineBadge.textContent = minToTimeStr(nowMin);
    } else {
      el.nowLine.classList.add("hidden");
    }

    const getEventActiveEnd = (e) =>
      e.type === "reminder"
        ? e.startMin + 10
        : e.hasEndAt && e.endMin !== null
          ? e.endMin
          : e.startMin + 30;

    const activeNonReminders = isToday
      ? schedules
          .filter((e) => {
            if (!e.hasStartAt || isEffectiveDone(e) || PlannerAPI.isScheduleSkipped(e) || e.type === "reminder") return false;
            const end = getEventActiveEnd(e);
            return e.startMin <= nowMin && nowMin < end;
          })
          .sort((a, b) => {
            // 1) 가장 최근에 시작한 일정 우선 (startMin 내림차순)
            if (b.startMin !== a.startMin) return b.startMin - a.startMin;
            // 2) 할 일(task) 우선
            const aTask = a.type === "task" ? 1 : 0;
            const bTask = b.type === "task" ? 1 : 0;
            if (bTask !== aTask) return bTask - aTask;
            // 3) 구간이 더 짧은(세부적인) 일정 우선
            const aDur = getEventActiveEnd(a) - a.startMin;
            const bDur = getEventActiveEnd(b) - b.startMin;
            return aDur - bDur;
          })
      : [];

    const activeReminders = isToday
      ? schedules.filter((e) => {
          if (!e.hasStartAt || isEffectiveDone(e) || PlannerAPI.isScheduleSkipped(e) || e.type !== "reminder") return false;
          return e.startMin <= nowMin && nowMin < e.startMin + 10;
        })
      : [];

    const activeList = activeNonReminders.length > 0
      ? [...activeNonReminders, ...activeReminders]
      : activeReminders;

    const currentActiveKey = activeList.map((e) => e.id).join(",");
    if (currentActiveKey !== lastActiveIdsKey) {
      lastActiveIdsKey = currentActiveKey;
      selectedNowEventId = activeList[0]?.id ?? null;
    }

    const activeEv = activeList.find((e) => e.id === selectedNowEventId) || activeList[0] || null;
    if (activeEv) {
      selectedNowEventId = activeEv.id;
    }

    const activeIdSet = new Set(activeList.map((e) => e.id));

    if (el.nowSubBadge) {
      if (activeList.length > 1 && activeEv) {
        const otherEvs = activeList.filter((e) => e.id !== activeEv.id);
        const subLabel = otherEvs.length === 1
          ? `+1 ${otherEvs[0].title}`
          : `+${otherEvs.length} ${otherEvs[0].title}`;
        el.nowSubBadge.textContent = subLabel;
        el.nowSubBadge.title = `동시 진행: ${otherEvs.map((e) => e.title).join(", ")} (클릭하여 전환)`;
        el.nowSubBadge.classList.remove("hidden");
        el.nowSubBadge.onclick = (e) => {
          e.stopPropagation();
          const idx = activeList.findIndex((item) => item.id === activeEv.id);
          const nextItem = activeList[(idx + 1) % activeList.length];
          if (nextItem) {
            selectedNowEventId = nextItem.id;
            if (el.nowBanner.classList.contains("is-expanded")) {
              setIslandExpanded(true);
            }
            renderNowState();
          }
        };
      } else {
        el.nowSubBadge.classList.add("hidden");
        el.nowSubBadge.textContent = "";
        el.nowSubBadge.onclick = null;
      }
    }

    if (el.islandActiveTabs) {
      if (activeList.length > 1 && activeEv) {
        el.islandActiveTabs.classList.remove("hidden");
        el.islandActiveTabs.innerHTML = "";
        activeList.forEach((ev) => {
          const btn = document.createElement("button");
          btn.type = "button";
          const isSelected = ev.id === activeEv.id;
          const typeCls = ev.type === "task" ? "is-task" : ev.type === "reminder" ? "is-reminder" : "is-event";
          btn.className = `island-tab-chip ${typeCls}${isSelected ? " is-selected" : ""}`;
          btn.setAttribute("role", "tab");
          btn.setAttribute("aria-selected", isSelected ? "true" : "false");
          btn.title = `${ev.title} (${minToTimeStr(ev.startMin)}${ev.hasEndAt && ev.endMin !== null ? ` ~ ${minToTimeStr(ev.endMin)}` : ""})`;

          const evEnd = getEventActiveEnd(ev);
          const evRemain = Math.max(0, evEnd - nowMin);
          const remainLabel = ev.type === "reminder" ? "알림" : `${evRemain}m`;

          btn.innerHTML =
            `<span class="tab-dot" aria-hidden="true"></span>` +
            `<span class="tab-title">${escapeHtml(ev.title)}</span>` +
            `<span class="tab-remain">${remainLabel}</span>`;

          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            selectedNowEventId = ev.id;
            setIslandExpanded(true);
            renderNowState();
          });
          el.islandActiveTabs.appendChild(btn);
        });
      } else {
        el.islandActiveTabs.classList.add("hidden");
        el.islandActiveTabs.innerHTML = "";
      }
    }

    const nextEv = isToday
      ? schedules
          .filter((e) => e.hasStartAt && !isEffectiveDone(e) && !PlannerAPI.isScheduleSkipped(e) && !activeIdSet.has(e.id) && e.startMin > nowMin)
          .sort((a, b) => a.startMin - b.startMin)[0]
      : null;

    const focusEv = activeEv || nextEv;

    if (activeEv) {
      const isReminder = activeEv.type === "reminder";
      const activeEnd = getEventActiveEnd(activeEv);
      const total = Math.max(1, activeEnd - activeEv.startMin);
      const elapsed = clamp(nowMin - activeEv.startMin, 0, total);
      const pct = Math.round((elapsed / total) * 100);
      const remain = Math.max(0, activeEnd - nowMin);

      el.nowBanner.classList.add("is-active");
      el.nowBannerLabel.textContent = isReminder ? "ALERT" : "NOW";
      el.nowEventTitle.textContent = activeEv.title;
      el.nowRemaining.textContent = isReminder ? minToTimeStr(activeEv.startMin) : `${remain}분 남음`;
      updateIslandRing(pct, isReminder ? "#f59e0b" : "#ef4444");

      el.islandTypeBadge.textContent = TYPE_META[activeEv.type]?.badge || "일정";
      el.nowEventTime.textContent = isReminder
        ? `${minToTimeStr(activeEv.startMin)} 알림`
        : activeEv.hasEndAt
          ? `${minToTimeStr(activeEv.startMin)} ~ ${minToTimeStr(activeEv.endMin)}`
          : `${minToTimeStr(activeEv.startMin)} 시작`;
      el.islandElapsedText.textContent = isReminder ? "설정된 알림 시각" : `${pct}% 진행 · ${elapsed}분 경과`;
      el.nowProgressBar.style.width = `${pct}%`;

      el.nowMinusBtn.classList.toggle("hidden", isReminder);
      el.nowMinusBtn.disabled = activeEv.hasEndAt ? activeEv.endMin - activeEv.startMin <= 15 : true;
      el.nowExtendBtn.classList.toggle("hidden", isReminder);
      el.nowPlus30Btn.classList.toggle("hidden", isReminder);
      el.nowStartNowBtn.classList.add("hidden");
      el.nowDoneBtn.classList.toggle("hidden", !isItemCheckable(activeEv));

      el.nowMinusBtn.onclick = (e) => { e.stopPropagation(); handleQuickAction(activeEv.id, "minus15"); };
      el.nowExtendBtn.onclick = (e) => { e.stopPropagation(); handleQuickAction(activeEv.id, "plus15"); };
      el.nowPlus30Btn.onclick = (e) => { e.stopPropagation(); handleQuickAction(activeEv.id, "plus30"); };
      el.nowJumpBtn.onclick = (e) => { e.stopPropagation(); jumpToSchedule(activeEv); };
      el.nowDoneBtn.onclick = (e) => { e.stopPropagation(); toggleScheduleDone(activeEv.id, true); };
    } else if (nextEv) {
      const minsLeft = Math.max(1, nextEv.startMin - nowMin);
      const prepPct = clamp(Math.round(((60 - Math.min(60, minsLeft)) / 60) * 100), 8, 95);

      el.nowBanner.classList.remove("is-active");
      el.nowBannerLabel.textContent = nextEv.type === "reminder" ? "NEXT 🔔" : "NEXT";
      el.nowEventTitle.textContent = nextEv.title;
      el.nowRemaining.textContent = `${minsLeft}분 뒤`;
      updateIslandRing(prepPct, nextEv.type === "reminder" ? "#f59e0b" : "#6366f1");

      el.islandTypeBadge.textContent = TYPE_META[nextEv.type]?.badge || "예정";
      el.nowEventTime.textContent = nextEv.hasEndAt
        ? `${minToTimeStr(nextEv.startMin)} ~ ${minToTimeStr(nextEv.endMin)}`
        : `${minToTimeStr(nextEv.startMin)} 예정`;
      el.islandElapsedText.textContent = `시작 ${minsLeft}분 전`;
      el.nowProgressBar.style.width = `${prepPct}%`;

      el.nowMinusBtn.classList.add("hidden");
      el.nowExtendBtn.classList.add("hidden");
      el.nowPlus30Btn.classList.add("hidden");
      el.nowDoneBtn.classList.add("hidden");
      el.nowStartNowBtn.classList.remove("hidden");

      el.nowStartNowBtn.onclick = (e) => { e.stopPropagation(); startScheduleNow(nextEv); };
      el.nowJumpBtn.onclick = (e) => { e.stopPropagation(); jumpToSchedule(nextEv); };
    } else {
      const dayStats = PlannerAPI.computeCompletionStats(schedules, prefs);
      const donePct = dayStats.rate ?? 100;

      el.nowBanner.classList.remove("is-active");
      el.nowBannerLabel.textContent = isToday ? "FREE" : currentDate;
      el.nowEventTitle.textContent = isToday ? "진행 중인 일정이 없습니다" : `${currentDate} 일정 보기`;
      el.nowRemaining.textContent = isToday ? "여유 시간" : `${schedules.length}건`;
      updateIslandRing(donePct, "#10b981");

      el.islandTypeBadge.textContent = isToday ? "대기" : currentDate;
      el.nowEventTime.textContent = "타임라인을 클릭하거나 '+ 새 일정' 추가";
      el.islandElapsedText.textContent = `완료 ${dayStats.done}/${dayStats.total}`;
      el.nowProgressBar.style.width = `${donePct}%`;

      el.nowMinusBtn.classList.add("hidden");
      el.nowExtendBtn.classList.add("hidden");
      el.nowPlus30Btn.classList.add("hidden");
      el.nowStartNowBtn.classList.add("hidden");
      el.nowDoneBtn.classList.add("hidden");
      el.nowJumpBtn.onclick = (e) => {
        e.stopPropagation();
        switchMobileTab("timeline");
        setIslandExpanded(false);
        scrollToOptimalPosition(true);
      };
    }

    el.nowBanner?.classList.toggle("is-pomo-running", pomoState.isRunning);
    if (pomoState.isRunning && el.nowRemaining) {
      const pomoEmoji = pomoState.mode === "break" ? "☕" : "🍅";
      el.nowRemaining.textContent = `${pomoEmoji} ${formatPomoClock(pomoState.remainingSec)}`;
    }

    const memoText = focusEv?.memo?.trim() || "";
    if (memoText) {
      el.islandMemoPreview.textContent = memoText;
      el.islandMemoPreview.classList.remove("hidden");
    } else {
      el.islandMemoPreview.classList.add("hidden");
    }

    // 다음 일정 & 남은 알림 하단 스트립
    const upNextEv = nextEv;
    const summaryStats = PlannerAPI.computeCompletionStats(schedules, prefs);
    const targetNoun = prefs.trackScheduleDone !== false ? "항목" : "할 일";

    if (activeEv && upNextEv) {
      el.islandNextInfo.innerHTML = `<span>다음 · <strong>${escapeHtml(upNextEv.title)}</strong></span><span>${minToTimeStr(upNextEv.startMin)}</span>`;
    } else if (!activeEv && nextEv) {
      el.islandNextInfo.innerHTML = `<span>오늘 남은 미완료 ${targetNoun}</span><span>${summaryStats.remaining}건</span>`;
    } else {
      el.islandNextInfo.innerHTML = `<span>이후 예정된 일정 없음</span><span>${targetNoun} ${summaryStats.total}건 중 ${summaryStats.done}건 완료</span>`;
    }

    const remEv =
      schedules.find(
        (e) =>
          e.type === "reminder" &&
          !e.done &&
          !PlannerAPI.isScheduleSkipped(e) &&
          !activeIdSet.has(e.id) &&
          (!isToday || !e.hasStartAt || e.startMin >= nowMin)
      ) ||
      schedules.find(
        (e) =>
          e.type === "reminder" &&
          !e.done &&
          !PlannerAPI.isScheduleSkipped(e) &&
          !activeIdSet.has(e.id)
      );

    if (remEv) {
      el.islandReminderInfo.classList.remove("hidden");
      el.islandReminderInfo.innerHTML = `<span>🔔 ${remEv.hasStartAt ? `${minToTimeStr(remEv.startMin)} ` : ""}${escapeHtml(remEv.title)}</span><span>이동 ›</span>`;
      el.islandReminderInfo.onclick = (e) => {
        e.stopPropagation();
        jumpToSchedule(remEv);
      };
    } else {
      el.islandReminderInfo.classList.add("hidden");
      el.islandReminderInfo.onclick = null;
    }

    if (el.nowBanner?.classList.contains("is-expanded")) {
      alignDynamicIsland();
    }
  }

  /* -------------------- 우측 요약 & 위젯 -------------------- */

  function formatDurationCompact(totalMin) {
    const mins = Math.max(0, Math.round(totalMin || 0));
    if (mins === 0) return "0분";
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}분`;
    if (m === 0) return `${h}시간`;
    return `${h}h ${m}m`;
  }

  function mergeIntervalsDuration(intervals) {
    if (!intervals.length) return 0;
    const sorted = [...intervals].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    let total = 0;
    let [curStart, curEnd] = sorted[0];
    for (let i = 1; i < sorted.length; i += 1) {
      const [s, e] = sorted[i];
      if (s <= curEnd) {
        curEnd = Math.max(curEnd, e);
      } else {
        total += Math.max(0, curEnd - curStart);
        curStart = s;
        curEnd = e;
      }
    }
    return total + Math.max(0, curEnd - curStart);
  }

  function formatPomoClock(sec) {
    const safeSec = Math.max(0, Math.ceil(sec || 0));
    const m = Math.floor(safeSec / 60);
    const s = safeSec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function playPomodoroChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [660, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.14 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.3);
      });
      setTimeout(() => ctx.close().catch(() => {}), 800);
    } catch {
      // ignore WebAudio restrictions
    }
  }

  function renderTimeBudgetSummary(todayStr, nowMin) {
    if (!el.timeBudgetSummary) return;
    const isPastDay = currentDate < todayStr;
    const isToday = currentDate === todayStr;

    let plannedMin = 0;
    let doneMin = 0;
    const remainIntervals = [];
    const windowStart = isToday ? nowMin : 0;

    for (const s of schedules) {
      if (!s.hasStartAt || s.type === "reminder" || PlannerAPI.isScheduleSkipped(s)) continue;
      const start = s.startMin;
      const end = s.hasEndAt && s.endMin !== null ? Math.max(start, s.endMin) : Math.min(1440, start + getDefaultDurationMin());
      const dur = Math.max(0, end - start);
      plannedMin += dur;

      const countedDone = isItemCheckable(s)
        ? isEffectiveDone(s)
        : isPastDay || (isToday && end <= nowMin);

      if (countedDone) {
        doneMin += dur;
      } else if (!isPastDay) {
        const clampedStart = Math.max(windowStart, start);
        const clampedEnd = Math.min(1440, end);
        if (clampedEnd > clampedStart) {
          remainIntervals.push([clampedStart, clampedEnd]);
        }
      }
    }

    let freeMin = 0;
    if (!isPastDay) {
      if (!isToday && prefs.earlyCollapsed) {
        const es = getEarlyStartMin();
        const ee = getEarlyEndMin();
        if (ee > es) remainIntervals.push([es, ee]);
      }
      const busyRemain = mergeIntervalsDuration(remainIntervals);
      freeMin = Math.max(0, 1440 - windowStart - busyRemain);
    }

    el.timeBudgetSummary.innerHTML = `
      <div class="time-budget-chip">
        <span class="time-budget-label">총 계획</span>
        <span class="time-budget-val">${formatDurationCompact(plannedMin)}</span>
      </div>
      <div class="time-budget-chip is-done">
        <span class="time-budget-label">완료 시간</span>
        <span class="time-budget-val">${formatDurationCompact(doneMin)}</span>
      </div>
      <div class="time-budget-chip is-free">
        <span class="time-budget-label">남은 여유</span>
        <span class="time-budget-val">${formatDurationCompact(freeMin)}</span>
      </div>
    `;
  }

  function renderPomodoroTick() {
    const totalSec = Math.max(1, pomoState.durationSec);
    const doneRatio = clamp(Math.round(((totalSec - pomoState.remainingSec) / totalSec) * 100), 0, 100);
    if (el.pomoTimeReadout) {
      el.pomoTimeReadout.textContent = formatPomoClock(pomoState.remainingSec);
    }
    if (el.pomoProgressFill) {
      el.pomoProgressFill.style.width = `${doneRatio}%`;
    }
    if (pomoState.isRunning && el.nowRemaining) {
      const pomoEmoji = pomoState.mode === "break" ? "☕" : "🍅";
      el.nowRemaining.textContent = `${pomoEmoji} ${formatPomoClock(pomoState.remainingSec)}`;
    }
  }

  function renderPomodoroWidget() {
    if (!el.widgetPomodoro) return;

    const stats = widgetsState.pomodoroStats || { sessions: 0, totalMinutes: 0 };
    if (el.pomoSessionBadge) {
      el.pomoSessionBadge.textContent = `${stats.sessions}세션 · ${stats.totalMinutes}분`;
    }

    if (el.pomoTargetSelect) {
      const nowMin = getNowKstMinutes();
      const isToday = isViewingToday();
      const candidates = schedules.filter(
        (s) => s.type !== "reminder" && !isEffectiveDone(s) && !PlannerAPI.isScheduleSkipped(s)
      );
      const activeNowEv = isToday
        ? candidates.find((s) => {
            if (!s.hasStartAt) return false;
            const end = s.hasEndAt && s.endMin !== null ? s.endMin : s.startMin + 30;
            return s.startMin <= nowMin && nowMin < end;
          })
        : null;

      if (!pomoState.isRunning && !pomoState.targetScheduleId && !pomoState.targetManualEmpty) {
        const selectedCandidate = selectedEventId ? candidates.find((s) => s.id === selectedEventId) : null;
        if (selectedCandidate) {
          pomoState.targetScheduleId = selectedCandidate.id;
          pomoState.targetScheduleTitle = selectedCandidate.title || "";
        } else if (activeNowEv) {
          pomoState.targetScheduleId = activeNowEv.id;
          pomoState.targetScheduleTitle = activeNowEv.title || "";
        }
      }

      const foundTarget = pomoState.targetScheduleId ? findItemById(pomoState.targetScheduleId) : null;
      if (foundTarget) {
        pomoState.targetScheduleTitle = foundTarget.title || pomoState.targetScheduleTitle || "";
      } else if (
        pomoState.targetScheduleId &&
        isViewingToday() &&
        !pomoState.isRunning &&
        pomoState.remainingSec === pomoState.durationSec &&
        hasCompletedInitialLoad
      ) {
        pomoState.targetScheduleId = "";
        pomoState.targetScheduleTitle = "";
      }

      if (document.activeElement !== el.pomoTargetSelect) {
        const needsFallback =
          Boolean(pomoState.targetScheduleId) &&
          !candidates.some((c) => c.id === pomoState.targetScheduleId);
        const fallbackLabel = needsFallback
          ? foundTarget
            ? `${foundTarget.done ? "✓ " : ""}${foundTarget.title}`
            : `🔒 ${pomoState.targetScheduleTitle || "집중 중인 일정"}`
          : "";
        const optionsSig =
          candidates
            .map(
              (item) =>
                `${item.id}:${activeNowEv?.id === item.id ? 1 : 0}:${item.hasStartAt ? item.startMin : "n"}:${item.title}`
            )
            .join("|") + `||${pomoState.targetScheduleId}|${fallbackLabel}`;

        if (el.pomoTargetSelect.dataset.optionsSig !== optionsSig) {
          el.pomoTargetSelect.dataset.optionsSig = optionsSig;
          el.pomoTargetSelect.innerHTML = `<option value="">🎯 자유 집중 (일정 미지정)</option>`;
          for (const item of candidates) {
            const opt = document.createElement("option");
            opt.value = item.id;
            const prefix =
              activeNowEv?.id === item.id
                ? "▶ [진행 중] "
                : item.hasStartAt
                  ? `${minToTimeStr(item.startMin)} `
                  : "";
            opt.textContent = `${prefix}${item.title}`;
            el.pomoTargetSelect.appendChild(opt);
          }
          if (needsFallback) {
            const opt = document.createElement("option");
            opt.value = pomoState.targetScheduleId;
            opt.textContent = fallbackLabel;
            el.pomoTargetSelect.appendChild(opt);
          }
        }
        el.pomoTargetSelect.value = pomoState.targetScheduleId || "";
      }
    }

    const totalSec = Math.max(1, pomoState.durationSec);
    const doneRatio = clamp(Math.round(((totalSec - pomoState.remainingSec) / totalSec) * 100), 0, 100);
    const presetMin = Math.round(pomoState.durationSec / 60);

    if (el.pomoTimeReadout) {
      el.pomoTimeReadout.textContent = formatPomoClock(pomoState.remainingSec);
    }
    if (el.pomoProgressFill) {
      el.pomoProgressFill.style.width = `${doneRatio}%`;
    }
    if (el.pomoDisplayBox) {
      el.pomoDisplayBox.classList.toggle("is-running", pomoState.isRunning);
      el.pomoDisplayBox.classList.toggle("is-break", pomoState.mode === "break");
    }
    if (el.pomoModePill) {
      if (!pomoState.isRunning && pomoState.remainingSec === 0) {
        el.pomoModePill.textContent = "DONE! 🎉";
      } else if (pomoState.mode === "break") {
        el.pomoModePill.textContent = pomoState.isRunning ? "BREAK" : `BREAK ${presetMin}m`;
      } else {
        el.pomoModePill.textContent = pomoState.isRunning ? "FOCUSING" : `FOCUS ${presetMin}m`;
      }
    }
    if (el.pomoToggleBtn) {
      el.pomoToggleBtn.classList.toggle("is-running", pomoState.isRunning);
      if (pomoState.isRunning) {
        el.pomoToggleBtn.textContent = "⏸ 일시정지";
      } else if (pomoState.remainingSec < pomoState.durationSec && pomoState.remainingSec > 0) {
        el.pomoToggleBtn.textContent = "▶ 이어서 시작";
      } else {
        el.pomoToggleBtn.textContent = pomoState.mode === "break" ? "☕ 휴식 시작" : "▶ 집중 시작";
      }
    }
    if (el.pomoPresetRow) {
      el.pomoPresetRow.querySelectorAll(".pomo-preset-chip").forEach((btn) => {
        const btnMin = Number(btn.dataset.pomoMin);
        const btnMode = btn.dataset.pomoMode || "focus";
        btn.classList.toggle("active", btnMin === presetMin && btnMode === pomoState.mode);
      });
    }
  }

  function persistPomodoroRuntime() {
    const pausedRemainingSec =
      !pomoState.isRunning &&
      pomoState.remainingSec > 0 &&
      pomoState.remainingSec < pomoState.durationSec
        ? pomoState.remainingSec
        : null;
    PlannerAPI.savePomodoroRuntime({
      mode: pomoState.mode,
      durationSec: pomoState.durationSec,
      endAtMs: pomoState.isRunning ? pomoState.endAtMs : null,
      targetScheduleId: pomoState.targetScheduleId || "",
      pausedRemainingSec,
      targetScheduleTitle: pomoState.targetScheduleTitle || "",
      targetManualEmpty: Boolean(pomoState.targetManualEmpty)
    });
  }

  async function recordCompletedPomodoroSession(completedMin, targetDate = PlannerAPI.todayKst()) {
    if (targetDate === currentDate) {
      if (!widgetsState.pomodoroStats) widgetsState.pomodoroStats = { sessions: 0, totalMinutes: 0 };
      widgetsState.pomodoroStats.sessions += 1;
      widgetsState.pomodoroStats.totalMinutes += completedMin;
      const count = widgetsState.pomodoroStats.sessions;
      renderPomodoroWidget();
      await persistDailyWidgetsState(currentDate, widgetsState, { silent: true });
      return count;
    }
    let targetState;
    try {
      targetState = await PlannerAPI.loadDailyWidgetState(targetDate);
    } catch {
      targetState =
        PlannerAPI.getCachedDailyWidgetState(targetDate) || PlannerAPI.loadWidgetsState(targetDate);
    }
    if (!targetState.pomodoroStats) targetState.pomodoroStats = { sessions: 0, totalMinutes: 0 };
    targetState.pomodoroStats.sessions += 1;
    targetState.pomodoroStats.totalMinutes += completedMin;
    const count = targetState.pomodoroStats.sessions;
    await persistDailyWidgetsState(targetDate, targetState, { silent: true });
    return count;
  }

  function syncPomodoroPushSchedule() {
    if (
      PlannerAPI.getSettings().mode !== "supabase" ||
      !supabaseSession ||
      pushSettings?.enabled === false ||
      pushSettings?.pomodoro_push_enabled === false
    ) {
      void PlannerAPI.cancelPomodoroPush().catch(() => {});
      return;
    }
    if (pomoState.isRunning && pomoState.endAtMs && pomoState.endAtMs > Date.now()) {
      void PlannerAPI.schedulePomodoroPush({
        mode: pomoState.mode,
        duration_min: Math.max(1, Math.round(pomoState.durationSec / 60)),
        target_schedule_id: pomoState.targetScheduleId || "",
        target_title: pomoState.targetScheduleTitle || "",
        ends_at: pomoState.endAtMs
      }).catch(() => {});
    } else {
      void PlannerAPI.cancelPomodoroPush().catch(() => {});
    }
  }

  async function handlePomodoroComplete(options = {}) {
    if (pomoState.timerId) {
      clearInterval(pomoState.timerId);
      pomoState.timerId = null;
    }
    const endedAtMs = options.endedAtMs ?? pomoState.endAtMs;
    pomoState.isRunning = false;
    pomoState.endAtMs = null;
    pomoState.remainingSec = 0;
    PlannerAPI.clearPomodoroRuntime();
    if (!options.fromExpiredRestore) {
      void PlannerAPI.cancelPomodoroPush().catch(() => {});
    }

    const completedMin = Math.max(1, Math.round(pomoState.durationSec / 60));
    const wasBreak = pomoState.mode === "break";
    const targetEv = pomoState.targetScheduleId ? findItemById(pomoState.targetScheduleId) : null;

    let todaySessionsCount = widgetsState.pomodoroStats?.sessions || 0;
    if (!wasBreak) {
      const targetDate = options.targetDate || PlannerAPI.todayKst();
      todaySessionsCount = await recordCompletedPomodoroSession(completedMin, targetDate);
    }

    playPomodoroChime();

    const serverPomoPushActive =
      isCurrentDevicePushSubscribed &&
      PlannerAPI.getSettings().mode === "supabase" &&
      Boolean(supabaseSession) &&
      pushSettings?.enabled !== false &&
      pushSettings?.pomodoro_push_enabled !== false;

    if (
      prefs.browserNotify &&
      typeof Notification !== "undefined" &&
      Notification.permission === "granted" &&
      !(options.fromExpiredRestore && serverPomoPushActive)
    ) {
      showSystemNotification(
        wasBreak ? "☕ 휴식 타이머 종료" : `🍅 ${completedMin}분 집중 완료!`,
        {
          body: targetEv
            ? `집중 대상: ${targetEv.title}`
            : wasBreak
              ? "다시 집중을 시작할 준비가 되었습니다."
              : "잠시 휴식을 취하거나 완료를 체크하세요.",
          tag: endedAtMs ? `muse-pomo-${endedAtMs}` : `pomo_${Date.now()}`
        }
      );
    }

    if (!wasBreak && targetEv && isItemCheckable(targetEv) && !targetEv.done) {
      showToast(`🍅 '${targetEv.title}' ${completedMin}분 집중 완료!`, "🍅", {
        durationMs: 8000,
        action: {
          label: "완료 체크",
          onClick: async () => {
            await toggleScheduleDone(targetEv.id, true);
          }
        }
      });
    } else if (!wasBreak) {
      showToast(`🍅 ${completedMin}분 집중 완료! (${todaySessionsCount}세션 누적)`, "🍅", {
        durationMs: 6500,
        action: {
          label: "☕ 5분 휴식",
          onClick: () => {
            setPomodoroPreset(5, "break");
            startPomodoro();
          }
        }
      });
    } else {
      showToast("☕ 휴식 시간이 끝났습니다! 다음 집중을 시작해 보세요.", "☕", { durationMs: 5000 });
    }

    renderPomodoroWidget();
    renderNowState();
  }

  function tickPomodoro() {
    if (!pomoState.isRunning || !pomoState.endAtMs) return;
    const remain = Math.max(0, Math.ceil((pomoState.endAtMs - Date.now()) / 1000));
    if (remain <= 0) {
      if (!hasCompletedInitialLoad) {
        pomoState.remainingSec = 0;
        return;
      }
      handlePomodoroComplete();
      return;
    }
    if (remain !== pomoState.remainingSec) {
      pomoState.remainingSec = remain;
      renderPomodoroTick();
    }
  }

  function startPomodoro() {
    if (pomoState.isRunning) return;
    if (pomoState.remainingSec <= 0) {
      pomoState.remainingSec = pomoState.durationSec;
    }
    pomoState.isRunning = true;
    pomoState.endAtMs = Date.now() + pomoState.remainingSec * 1000;
    if (pomoState.timerId) clearInterval(pomoState.timerId);
    pomoState.timerId = setInterval(tickPomodoro, 500);
    persistPomodoroRuntime();
    syncPomodoroPushSchedule();
    renderPomodoroWidget();
    renderNowState();
  }

  function pausePomodoro() {
    if (!pomoState.isRunning) return;
    if (pomoState.endAtMs) {
      pomoState.remainingSec = Math.max(0, Math.ceil((pomoState.endAtMs - Date.now()) / 1000));
    }
    pomoState.isRunning = false;
    pomoState.endAtMs = null;
    if (pomoState.timerId) {
      clearInterval(pomoState.timerId);
      pomoState.timerId = null;
    }
    persistPomodoroRuntime();
    syncPomodoroPushSchedule();
    renderPomodoroWidget();
    renderNowState();
  }

  function setPomodoroPreset(minutes, mode = "focus") {
    if (pomoState.timerId) {
      clearInterval(pomoState.timerId);
      pomoState.timerId = null;
    }
    pomoState.isRunning = false;
    pomoState.endAtMs = null;
    pomoState.mode = mode === "break" ? "break" : "focus";
    const sec = clamp(Number(minutes) || 25, 1, 120) * 60;
    pomoState.durationSec = sec;
    pomoState.remainingSec = sec;
    persistPomodoroRuntime();
    syncPomodoroPushSchedule();
    renderPomodoroWidget();
    renderNowState();
  }

  function extendPomodoroMinutes(extraMin = 5) {
    const maxSec = 120 * 60;
    const addSec = extraMin * 60;
    if (!pomoState.isRunning && pomoState.remainingSec === 0) {
      pomoState.durationSec = Math.min(maxSec, addSec);
      pomoState.remainingSec = pomoState.durationSec;
    } else {
      pomoState.durationSec = Math.min(maxSec, pomoState.durationSec + addSec);
      pomoState.remainingSec = Math.min(maxSec, pomoState.remainingSec + addSec);
    }
    if (pomoState.isRunning && pomoState.endAtMs) {
      pomoState.endAtMs = Math.min(Date.now() + maxSec * 1000, pomoState.endAtMs + addSec * 1000);
    }
    persistPomodoroRuntime();
    syncPomodoroPushSchedule();
    renderPomodoroWidget();
    renderNowState();
  }

  function resetPomodoro() {
    if (pomoState.timerId) {
      clearInterval(pomoState.timerId);
      pomoState.timerId = null;
    }
    pomoState.isRunning = false;
    pomoState.endAtMs = null;
    pomoState.remainingSec = pomoState.durationSec;
    PlannerAPI.clearPomodoroRuntime();
    syncPomodoroPushSchedule();
    renderPomodoroWidget();
    renderNowState();
  }

  function restorePomodoroRuntime() {
    const saved = PlannerAPI.loadPomodoroRuntime();
    if (!saved) return;

    pomoState.mode = saved.mode === "break" ? "break" : "focus";
    pomoState.durationSec = saved.durationSec;
    pomoState.targetScheduleId = saved.targetScheduleId || "";
    pomoState.targetScheduleTitle = saved.targetScheduleTitle || "";
    pomoState.targetManualEmpty = Boolean(saved.targetManualEmpty);

    if (saved.endAtMs !== null) {
      const remain = Math.ceil((saved.endAtMs - Date.now()) / 1000);
      if (remain > 0) {
        pomoState.isRunning = true;
        pomoState.endAtMs = saved.endAtMs;
        pomoState.remainingSec = Math.min(pomoState.durationSec, remain);
        if (pomoState.timerId) clearInterval(pomoState.timerId);
        pomoState.timerId = setInterval(tickPomodoro, 500);
      } else {
        const elapsedSinceEndMs = Date.now() - saved.endAtMs;
        if (elapsedSinceEndMs <= 24 * 60 * 60 * 1000) {
          pomoState.isRunning = false;
          pomoState.endAtMs = null;
          pomoState.remainingSec = 0;
          pendingExpiredPomoCompletion = {
            completedDate: PlannerAPI.getKstDateFromMs(saved.endAtMs) || PlannerAPI.todayKst(),
            endedAtMs: saved.endAtMs
          };
        } else {
          PlannerAPI.clearPomodoroRuntime();
          pomoState.isRunning = false;
          pomoState.endAtMs = null;
          pomoState.remainingSec = pomoState.durationSec;
        }
      }
    } else if (saved.pausedRemainingSec !== null) {
      pomoState.isRunning = false;
      pomoState.endAtMs = null;
      pomoState.remainingSec = saved.pausedRemainingSec;
    } else {
      pomoState.isRunning = false;
      pomoState.endAtMs = null;
      pomoState.remainingSec = pomoState.durationSec;
    }

    renderPomodoroWidget();
    renderNowState();
  }

  function finalizeRestoredPomodoro() {
    hasCompletedInitialLoad = true;
    if (pendingExpiredPomoCompletion) {
      const info = pendingExpiredPomoCompletion;
      pendingExpiredPomoCompletion = null;
      handlePomodoroComplete({
        targetDate: info.completedDate,
        fromExpiredRestore: true,
        endedAtMs: info.endedAtMs
      });
      return;
    }
    if (pomoState.isRunning) {
      tickPomodoro();
      syncPomodoroPushSchedule();
      renderPomodoroWidget();
      renderNowState();
    } else {
      renderPomodoroWidget();
    }
  }

  function renderMitQuickPickTray() {
    if (!el.mitQuickPickTray) return;
    el.mitQuickPickTray.classList.toggle("hidden", !mitQuickPickOpen);
    if (!mitQuickPickOpen) return;

    const list = widgetsState.mitList || [];
    const linkedIds = new Set(list.map((m) => m.scheduleId).filter(Boolean));
    const candidates = schedules.filter(
      (s) => s.type !== "reminder" && !isEffectiveDone(s) && !PlannerAPI.isScheduleSkipped(s) && !linkedIds.has(s.id)
    );

    el.mitQuickPickTray.innerHTML = "";
    if (!candidates.length) {
      el.mitQuickPickTray.innerHTML = `<span class="widget-hint" style="margin:0">가져올 수 있는 오늘 미완료 일정이 없습니다</span>`;
      return;
    }

    for (const item of candidates.slice(0, 8)) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "mit-quick-chip";
      chip.textContent = `+ ${item.important ? "★ " : ""}${item.title}`;
      chip.title = item.title;
      chip.addEventListener("click", () => {
        const emptySlot = list.find((s) => !s.text.trim());
        if (!emptySlot) {
          showToast("핵심 목표 3칸이 모두 찼습니다. 슬롯을 비운 뒤 선택해 주세요.", "🎯");
          return;
        }
        emptySlot.text = item.title;
        emptySlot.done = false;
        emptySlot.scheduleId = item.id;
        persistDailyWidgetsState(currentDate, widgetsState);
        if (!list.some((s) => !s.text.trim())) {
          mitQuickPickOpen = false;
        }
        renderMitWidget(true);
        renderLeftPanel();
        renderEvents();
      });
      el.mitQuickPickTray.appendChild(chip);
    }
  }

  function renderMitWidget(forceRebuild = false) {
    if (!el.mitSlotList) return;
    if (!Array.isArray(widgetsState.mitList) || widgetsState.mitList.length !== 3) {
      widgetsState.mitList = [
        { slot: 1, text: "", done: false, scheduleId: null },
        { slot: 2, text: "", done: false, scheduleId: null },
        { slot: 3, text: "", done: false, scheduleId: null }
      ];
    }

    const list = widgetsState.mitList;
    let doneCount = 0;
    let syncedDirty = false;

    const resolvedSlots = list.map((slot) => {
      const linked = slot.scheduleId ? findItemById(slot.scheduleId) : null;
      let effectiveDone = Boolean(slot.done);
      if (linked && isItemCheckable(linked)) {
        effectiveDone = Boolean(linked.done);
        if (slot.done !== effectiveDone) {
          slot.done = effectiveDone;
          syncedDirty = true;
        }
      }
      if (slot.text.trim() && effectiveDone) doneCount += 1;
      return { slot, linked, effectiveDone };
    });

    if (syncedDirty && dailyWidgetsSyncedDate === currentDate) {
      persistDailyWidgetsState(currentDate, widgetsState, { silent: true });
    }

    if (el.mitProgressBadge) {
      el.mitProgressBadge.textContent = `${doneCount}/3`;
    }

    renderMitQuickPickTray();

    const activeEl = document.activeElement;
    if (!forceRebuild && activeEl && el.mitSlotList.contains(activeEl) && activeEl.classList?.contains("mit-input")) {
      return;
    }

    el.mitSlotList.innerHTML = "";
    resolvedSlots.forEach(({ slot, linked, effectiveDone }, idx) => {
      const row = document.createElement("div");
      row.className = `mit-slot-row ${effectiveDone && slot.text.trim() ? "is-done" : ""}`;
      row.innerHTML = `
        <span class="mit-rank-badge">${idx + 1}</span>
        <input type="checkbox" class="event-check mit-check" ${effectiveDone ? "checked" : ""} ${slot.text.trim() ? "" : "disabled"} />
        <input type="text" class="mit-input" value="${escapeAttr(slot.text)}" placeholder="오늘의 핵심 목표 ${idx + 1}..." />
        ${linked ? `<button type="button" class="mit-linked-dot" title="연결된 일정 위치로 이동">🔗</button>` : ""}
        ${slot.text.trim() ? `<button type="button" class="mit-clear-btn" title="비우기">✕</button>` : ""}
      `;

      const checkEl = row.querySelector(".mit-check");
      const inputEl = row.querySelector(".mit-input");
      const linkedBtn = row.querySelector(".mit-linked-dot");
      const clearBtn = row.querySelector(".mit-clear-btn");

      checkEl.addEventListener("change", async (e) => {
        const nextDone = e.target.checked;
        slot.done = nextDone;
        persistDailyWidgetsState(currentDate, widgetsState);
        if (linked && isItemCheckable(linked)) {
          await toggleScheduleDone(linked.id, nextDone);
        } else {
          renderMitWidget(true);
        }
      });

      inputEl.addEventListener("keydown", (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === "Enter") {
          e.preventDefault();
          inputEl.blur();
        }
      });

      inputEl.addEventListener("change", () => {
        const nextVal = inputEl.value.trim();
        slot.text = nextVal;
        if (!nextVal) {
          slot.done = false;
          slot.scheduleId = null;
        } else if (linked && linked.title !== nextVal) {
          slot.scheduleId = null;
        }
        persistDailyWidgetsState(currentDate, widgetsState);
        renderMitWidget(true);
        renderLeftPanel();
        renderEvents();
      });

      if (linkedBtn && linked) {
        linkedBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          jumpToSchedule(linked);
        });
      }

      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          slot.text = "";
          slot.done = false;
          slot.scheduleId = null;
          persistDailyWidgetsState(currentDate, widgetsState);
          renderMitWidget(true);
          renderLeftPanel();
          renderEvents();
        });
      }

      el.mitSlotList.appendChild(row);
    });
  }

  function parseUtcMidnight(ymd) {
    const [y, m, d] = String(ymd || "").split("-").map(Number);
    return Date.UTC(y, (m || 1) - 1, d || 1);
  }

  async function loadDdaysQuietly() {
    const token = ++ddayLoadToken;
    const settings = PlannerAPI.getSettings();
    if (ddays.length === 0 && settings.mode === "supabase") {
      const cached = PlannerAPI.getCachedDdays?.();
      if (cached && cached.length > 0) {
        ddays = cached;
        renderDdayWidget();
      }
    }
    try {
      const fresh = await PlannerAPI.fetchDdays();
      if (token !== ddayLoadToken) return;
      ddays = fresh;
      renderDdayWidget();
      if (el.calendarPopover && !el.calendarPopover.classList.contains("hidden")) {
        renderCalendarPopover({ skipFetch: true });
      }
    } catch {
      // D-Day 조회 실패 시 기존 캐시 유지
    }
  }

  function renderDdayWidget() {
    if (!el.ddayList) return;
    const list = Array.isArray(ddays) ? ddays : [];
    if (el.ddayCountBadge) {
      el.ddayCountBadge.textContent = String(list.length);
    }

    el.ddayList.innerHTML = "";
    if (!list.length) {
      el.ddayList.innerHTML = `<div class="empty-hint">시험, 마감일 등 D-Day를 추가해 보세요</div>`;
      return;
    }

    const todayUtc = parseUtcMidnight(PlannerAPI.todayKst());
    const enriched = list
      .map((item) => {
        const diffDays = Math.round((parseUtcMidnight(item.date) - todayUtc) / 86400000);
        return { ...item, diffDays };
      })
      .sort((a, b) => {
        const aPast = a.diffDays < 0 ? 1 : 0;
        const bPast = b.diffDays < 0 ? 1 : 0;
        if (aPast !== bPast) return aPast - bPast;
        return aPast ? b.diffDays - a.diffDays : a.diffDays - b.diffDays;
      });

    for (const item of enriched) {
      const card = document.createElement("div");
      card.className = "dday-card";
      card.title = `${item.date} 일정 보기`;

      let badgeLabel = `D-${item.diffDays}`;
      let badgeCls = "";
      if (item.diffDays === 0) {
        badgeLabel = "D-Day";
        badgeCls = "is-dday";
      } else if (item.diffDays < 0) {
        badgeLabel = `D+${Math.abs(item.diffDays)}`;
        badgeCls = "is-past";
      } else if (item.diffDays <= 3) {
        badgeCls = "is-urgent";
      }

      card.innerHTML = `
        <div class="dday-card-main">
          <span class="dday-icon">${escapeHtml(item.icon || "📌")}</span>
          <div class="dday-text-col">
            <span class="dday-card-title">${escapeHtml(item.title)}</span>
            <span class="dday-card-date">${escapeHtml(item.date)}</span>
          </div>
        </div>
        <div class="dday-card-right">
          <span class="dday-badge ${badgeCls}">${badgeLabel}</span>
          <button type="button" class="mini-btn del del-dday-btn" title="삭제">✕</button>
        </div>
      `;

      card.addEventListener("click", (e) => {
        if (e.target.closest(".del-dday-btn")) return;
        loadDay(item.date);
        showToast(`📅 ${item.date} (${item.title}) 일정으로 이동했습니다.`, item.icon || "⏳");
      });

      card.querySelector(".del-dday-btn").addEventListener("click", async (e) => {
        e.stopPropagation();
        const prev = [...ddays];
        ddays = ddays.filter((d) => d.id !== item.id);
        renderDdayWidget();
        if (el.calendarPopover && !el.calendarPopover.classList.contains("hidden")) {
          renderCalendarPopover({ skipFetch: true });
        }
        try {
          await PlannerAPI.deleteDday(item.id);
        } catch (err) {
          ddays = prev;
          renderDdayWidget();
          if (el.calendarPopover && !el.calendarPopover.classList.contains("hidden")) {
            renderCalendarPopover({ skipFetch: true });
          }
          showToast(`D-Day 삭제 실패: ${err.message}`, "⚠️");
        }
      });

      el.ddayList.appendChild(card);
    }
  }

  function updateHabitCount(habitId, delta) {
    if (!widgetsState.habitCounts) widgetsState.habitCounts = {};
    const cur = Math.max(0, Number(widgetsState.habitCounts[habitId]) || 0);
    const next = clamp(cur + delta, 0, 999);
    widgetsState.habitCounts[habitId] = next;
    persistDailyWidgetsState(currentDate, widgetsState);
    renderHabitsWidget();
  }

  function renderHabitsWidget() {
    if (!el.habitList) return;
    const habits = Array.isArray(prefs.habits) ? prefs.habits : [];
    const counts = widgetsState.habitCounts || {};
    let completedCount = 0;

    el.habitList.classList.toggle("is-editing", habitEditMode);
    if (el.habitToggleFormBtn) {
      el.habitToggleFormBtn.textContent = habitEditMode ? "완료" : "편집";
    }
    if (el.addHabitForm) {
      el.addHabitForm.classList.toggle("hidden", !habitEditMode);
    }

    el.habitList.innerHTML = "";
    if (!habits.length) {
      if (el.habitProgressBadge) el.habitProgressBadge.textContent = "0/0";
      el.habitList.innerHTML = `<div class="empty-hint">상단 '편집'을 눌러 데일리 습관을 추가해 보세요</div>`;
      return;
    }

    for (const h of habits) {
      const target = Math.max(1, Number(h.target) || 1);
      const count = Math.max(0, Number(counts[h.id]) || 0);
      const completed = count >= target;
      if (completed) completedCount += 1;
      const pct = Math.min(100, Math.round((count / target) * 100));

      const card = document.createElement("div");
      card.className = `habit-card ${completed ? "is-completed" : ""}`;
      card.innerHTML = `
        <div class="habit-card-top">
          <div class="habit-card-name">
            <span>${escapeHtml(h.icon || "💧")}</span>
            <span>${escapeHtml(h.title)}${completed ? " ✓" : ""}</span>
          </div>
          <div class="habit-controls">
            <button type="button" class="habit-step-btn habit-minus-btn" aria-label="횟수 감소">-</button>
            <span class="habit-count-pill">${count}/${target}</span>
            <button type="button" class="habit-step-btn habit-plus-btn" aria-label="횟수 증가">+</button>
            <button type="button" class="mini-btn del del-habit-btn" title="습관 삭제">✕</button>
          </div>
        </div>
        <div class="habit-progress-mini">
          <div class="habit-progress-fill" style="width:${pct}%"></div>
        </div>
      `;

      card.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        updateHabitCount(h.id, 1);
      });
      card.querySelector(".habit-minus-btn").addEventListener("click", () => updateHabitCount(h.id, -1));
      card.querySelector(".habit-plus-btn").addEventListener("click", () => updateHabitCount(h.id, 1));
      card.querySelector(".del-habit-btn").addEventListener("click", () => {
        prefs.habits = (prefs.habits || []).filter((item) => item.id !== h.id);
        PlannerAPI.savePrefs(prefs);
        renderHabitsWidget();
      });

      el.habitList.appendChild(card);
    }

    if (el.habitProgressBadge) {
      el.habitProgressBadge.textContent = `${completedCount}/${habits.length}`;
    }
  }

  function renderSummaryWidget(todayStr = PlannerAPI.todayKst(), nowMin = getNowKstMinutes()) {
    const dayStats = PlannerAPI.computeCompletionStats(schedules, prefs);
    const pct = dayStats.total ? dayStats.rate : 0;
    const trackScheduleDone = prefs.trackScheduleDone !== false;

    if (el.statTotalLabel) el.statTotalLabel.textContent = trackScheduleDone ? "완료 대상" : "전체 할 일";
    if (el.statRemainingLabel) el.statRemainingLabel.textContent = trackScheduleDone ? "남은 항목" : "남은 할 일";
    el.completionPercent.textContent = `${pct}%`;
    el.statTotalCount.textContent = `${dayStats.total}개`;
    el.statDoneCount.textContent = `${dayStats.done}개`;
    el.statRemainingCount.textContent = `${dayStats.remaining}개`;

    renderTimeBudgetSummary(todayStr, nowMin);

    const statsByType = {
      schedule: { total: 0, done: 0 },
      task: { total: 0, done: 0 },
      reminder: { total: 0, done: 0 }
    };
    for (const s of schedules) {
      if (PlannerAPI.isScheduleSkipped(s)) continue;
      const bucket = statsByType[s.type];
      if (!bucket) continue;
      if (s.type !== "reminder" && PlannerAPI.isScheduleSkipped(s)) continue;
      bucket.total += 1;
      if (s.type === "reminder") {
        const passed =
          s.hasStartAt &&
          (currentDate < todayStr || (currentDate === todayStr && s.startMin <= nowMin));
        if (passed) bucket.done += 1;
      } else if (s.type === "schedule" && !trackScheduleDone) {
        const end =
          s.hasEndAt && s.endMin !== null
            ? s.endMin
            : s.hasStartAt
              ? s.startMin + getDefaultDurationMin()
              : null;
        const passed =
          currentDate < todayStr || (currentDate === todayStr && end !== null && end <= nowMin);
        if (passed) bucket.done += 1;
      } else if (s.done) {
        bucket.done += 1;
      }
    }

    el.typeBreakdownBars.innerHTML = "";
    const breakdownFrag = document.createDocumentFragment();
    for (const key of ["schedule", "task", "reminder"]) {
      const meta = TYPE_META[key];
      const { total, done } = statsByType[key] || { total: 0, done: 0 };
      const ratio = total ? Math.round((done / total) * 100) : 0;
      const row = document.createElement("div");
      row.className = "cat-bar-row";
      row.innerHTML = `
        <span class="cat-bar-label">${meta.label}</span>
        <div class="cat-bar-track">
          <div class="cat-bar-fill" style="width:${ratio}%; background:${meta.color}"></div>
        </div>
        <span class="cat-bar-time">${done}/${total}건</span>
      `;
      breakdownFrag.appendChild(row);
    }
    el.typeBreakdownBars.appendChild(breakdownFrag);
  }

  function renderRightWidgets() {
    renderSummaryWidget();

    renderPomodoroWidget();
    renderMitWidget();
    renderDdayWidget();
    renderHabitsWidget();

    if (document.activeElement !== el.dailyMemo) {
      el.dailyMemo.value = widgetsState.memo || "";
    }
  }

  /* -------------------- 모달: 일정 생성 / 편집 -------------------- */

  let activeTimePickerTarget = null; // 'start' | 'end' | null
  let modalCurrentDurationMin = 30;

  function formatKoreanAmPmTime(totalMin) {
    const m = clamp(Math.round(Number(totalMin) || 0), 0, 1439);
    const h24 = Math.floor(m / 60);
    const mm = String(m % 60).padStart(2, "0");
    const period = h24 < 12 ? "오전" : "오후";
    const h12 = String(h24 % 12 || 12).padStart(2, "0");
    return {
      main: `${period} ${h12}:${mm}`,
      sub: `${String(h24).padStart(2, "0")}:${mm}`
    };
  }

  function formatDurationKorean(durMin) {
    if (!Number.isFinite(durMin) || durMin <= 0) return "없음";
    if (durMin < 60) return `${durMin}분`;
    const h = Math.floor(durMin / 60);
    const rem = durMin % 60;
    return rem === 0 ? `${h}시간` : `${h}시간 ${rem}분`;
  }

  function closeSnapTimePopover() {
    activeTimePickerTarget = null;
    el.snapTimePopover?.classList.add("hidden");
    el.editStartPickerBtn?.classList.remove("is-open");
    el.editEndPickerBtn?.classList.remove("is-open");
    el.editStartPickerBtn?.setAttribute("aria-expanded", "false");
    el.editEndPickerBtn?.setAttribute("aria-expanded", "false");
  }

  function syncSnapPopoverSelection() {
    if (!el.snapTimePopover || el.snapTimePopover.classList.contains("hidden") || !activeTimePickerTarget) {
      return;
    }
    const targetInput = activeTimePickerTarget === "end" ? el.editEnd : el.editStart;
    const sMin = PlannerAPI.hhmmToMinutes(el.editStart?.value) ?? 540;
    const curMin = PlannerAPI.hhmmToMinutes(targetInput?.value) ?? sMin;
    const curHour = Math.floor(curMin / 60);
    const curMinute = curMin % 60;
    const minStartHour = activeTimePickerTarget === "end" ? Math.floor(sMin / 60) : 0;

    el.snapHourGrid?.querySelectorAll(".snap-hour-btn").forEach((btn) => {
      const h = Number(btn.dataset.hour);
      btn.classList.toggle("is-active", h === curHour);
      btn.classList.toggle("is-before-start", activeTimePickerTarget === "end" && h < minStartHour);
    });
    el.snapTimePopover.querySelectorAll(".snap-min-btn").forEach((btn) => {
      const m = Number(btn.dataset.min);
      btn.classList.toggle("is-active", m === curMinute);
    });
  }

  function openSnapTimePopover(target) {
    if (!el.snapTimePopover) return;
    if (activeTimePickerTarget === target && !el.snapTimePopover.classList.contains("hidden")) {
      closeSnapTimePopover();
      return;
    }
    activeTimePickerTarget = target;
    if (el.snapPopoverTitle) {
      el.snapPopoverTitle.textContent = target === "end" ? "종료 시각 선택" : "시작 시각 선택";
    }
    el.editStartPickerBtn?.classList.toggle("is-open", target === "start");
    el.editEndPickerBtn?.classList.toggle("is-open", target === "end");
    el.editStartPickerBtn?.setAttribute("aria-expanded", target === "start" ? "true" : "false");
    el.editEndPickerBtn?.setAttribute("aria-expanded", target === "end" ? "true" : "false");
    el.snapTimePopover.classList.remove("hidden");
    syncSnapPopoverSelection();
    requestAnimationFrame(() => {
      el.snapTimePopover?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }

  function syncCustomTimePickerUi() {
    const sMin = PlannerAPI.hhmmToMinutes(el.editStart?.value) ?? 540;
    const startFmt = formatKoreanAmPmTime(sMin);
    if (el.editStartDisplay) el.editStartDisplay.textContent = startFmt.main;
    if (el.editStartSub) el.editStartSub.textContent = startFmt.sub;

    const isReminder = el.editType?.value === "reminder";
    const hasEnd = !isReminder && Boolean(el.editHasEndCheck?.checked) && Boolean(el.editEnd?.value);
    let activeDur = null;

    if (hasEnd) {
      const eMin = PlannerAPI.hhmmToMinutes(el.editEnd.value) ?? Math.min(1439, sMin + 30);
      const dur = Math.max(0, eMin - sMin);
      if (dur > 0) modalCurrentDurationMin = dur;
      activeDur = dur;
      const endFmt = formatKoreanAmPmTime(eMin);
      if (el.editEndDisplay) el.editEndDisplay.textContent = endFmt.main;
      if (el.editEndSub) el.editEndSub.textContent = endFmt.sub;
      el.editEndPickerBtn?.classList.remove("is-disabled");
      if (el.editDurationBadge) el.editDurationBadge.textContent = formatDurationKorean(dur);
    } else {
      if (el.editEndDisplay) el.editEndDisplay.textContent = "종료 시각 없음";
      if (el.editEndSub) el.editEndSub.textContent = "탭하여 지정";
      el.editEndPickerBtn?.classList.add("is-disabled");
      if (el.editDurationBadge) el.editDurationBadge.textContent = "없음";
    }

    el.editDurationBar?.querySelectorAll(".dur-chip").forEach((chip) => {
      const val = chip.dataset.dur;
      const active = val === "none" ? !hasEnd : hasEnd && Number(val) === activeDur;
      chip.classList.toggle("is-active", active);
    });

    syncSnapPopoverSelection();
  }

  function setModalStartMinutes(nextStartMin, { preserveDuration = true } = {}) {
    const sMin = clamp(Math.round(nextStartMin), 0, 1435);
    if (el.editStart) el.editStart.value = minToTimeStr(sMin);
    if (preserveDuration && el.editHasEndCheck?.checked && el.editType?.value !== "reminder") {
      const dur = Math.max(5, modalCurrentDurationMin || getDefaultDurationMin());
      const eMin = clamp(sMin + dur, Math.min(1439, sMin + 5), 1439);
      if (el.editEnd) el.editEnd.value = minToTimeStr(eMin);
    }
    syncCustomTimePickerUi();
  }

  function setModalEndMinutes(nextEndMin) {
    const sMin = PlannerAPI.hhmmToMinutes(el.editStart?.value) ?? 540;
    const minEnd = Math.min(1439, sMin + 5);
    const eMin = clamp(Math.round(nextEndMin), minEnd, 1439);
    if (el.editHasEndCheck) el.editHasEndCheck.checked = true;
    if (el.editEnd) {
      el.editEnd.disabled = false;
      el.editEnd.value = minToTimeStr(eMin);
    }
    modalCurrentDurationMin = Math.max(5, eMin - sMin);
    syncCustomTimePickerUi();
  }

  function applyModalDurationChip(durValue) {
    if (durValue === "none") {
      if (el.editHasEndCheck) el.editHasEndCheck.checked = false;
      syncTimeFieldsVisibility();
      if (activeTimePickerTarget === "end") closeSnapTimePopover();
      return;
    }
    const dur = Number(durValue);
    if (!Number.isFinite(dur) || dur <= 0) return;
    modalCurrentDurationMin = dur;
    if (el.editHasEndCheck) el.editHasEndCheck.checked = true;
    const sMin = PlannerAPI.hhmmToMinutes(el.editStart?.value) ?? 540;
    const eMin = clamp(sMin + dur, Math.min(1439, sMin + 5), 1439);
    if (el.editEnd) el.editEnd.value = minToTimeStr(eMin);
    syncTimeFieldsVisibility();
  }

  function initSnapTimePickerGrid() {
    if (!el.snapHourGrid || el.snapHourGrid.childElementCount > 0) return;
    const groups = [
      { label: "새벽", hours: [0, 1, 2, 3, 4, 5] },
      { label: "오전", hours: [6, 7, 8, 9, 10, 11] },
      { label: "오후", hours: [12, 13, 14, 15, 16, 17] },
      { label: "저녁", hours: [18, 19, 20, 21, 22, 23] }
    ];
    const frag = document.createDocumentFragment();
    for (const group of groups) {
      const row = document.createElement("div");
      row.className = "snap-hour-row";
      const tag = document.createElement("span");
      tag.className = "snap-row-tag";
      tag.textContent = group.label;
      row.appendChild(tag);

      const cells = document.createElement("div");
      cells.className = "snap-hour-cells";
      for (const h of group.hours) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "snap-hour-btn";
        btn.dataset.hour = String(h);
        btn.textContent = String(h).padStart(2, "0");
        cells.appendChild(btn);
      }
      row.appendChild(cells);
      frag.appendChild(row);
    }
    el.snapHourGrid.appendChild(frag);
  }

  function syncTimeFieldsVisibility() {
    const isBacklog = Boolean(el.editBacklogCheck?.checked);
    const isReminder = el.editType?.value === "reminder";
    if (el.editDate) {
      el.editDate.disabled = isBacklog;
      el.editDate.required = !isBacklog;
    }
    if (el.editTimedCheck) {
      if (isBacklog) el.editTimedCheck.checked = false;
      el.editTimedCheck.disabled = isBacklog;
    }

    const timed = !isBacklog && el.editTimedCheck.checked;
    el.editTimeFields.classList.toggle("hidden", !timed);
    el.editStart.required = timed;

    const endField = el.editEndField || el.editEnd?.closest(".field");
    if (endField) endField.classList.toggle("hidden", isReminder);
    el.editDurationBar?.classList.toggle("hidden", isReminder);
    el.editNotifyField?.classList.toggle("hidden", !timed);
    const doneRow = el.editDone?.closest(".checkbox-row-inline");
    if (doneRow) doneRow.classList.toggle("hidden", !isItemCheckable(el.editType?.value || "schedule"));

    if (!timed || (isReminder && activeTimePickerTarget === "end")) {
      closeSnapTimePopover();
    }

    if (isReminder) {
      el.editHasEndCheck.checked = false;
      el.editEnd.disabled = true;
      el.editEnd.value = "";
      el.editDone.checked = false;
      syncCustomTimePickerUi();
      return;
    }

    el.editEnd.disabled = !el.editHasEndCheck.checked;
    if (!el.editHasEndCheck.checked) {
      el.editEnd.value = "";
    } else if (!el.editEnd.value && el.editStart.value) {
      const sMin = PlannerAPI.hhmmToMinutes(el.editStart.value) ?? 540;
      const dur = Math.max(5, modalCurrentDurationMin || getDefaultDurationMin());
      el.editEnd.value = minToTimeStr(Math.min(1439, sMin + dur));
    }
    syncCustomTimePickerUi();
  }

  function closeEventModal() {
    closeSnapTimePopover();
    el.modalSkipReasonBox?.classList.add("hidden");
    el.eventModal?.classList.add("hidden");
    scheduleFlushPendingRealtime();
  }

  function renderModalUntimedPicker(defaultStartMin, defaultEndMin) {
    if (!el.modalUntimedPicker || !el.modalUntimedChips) return;
    const pending = schedules.filter(
      (s) => !s.hasStartAt && !isEffectiveDone(s) && !PlannerAPI.isScheduleSkipped(s)
    );
    if (!pending.length) {
      el.modalUntimedPicker.classList.add("hidden");
      el.modalUntimedChips.innerHTML = "";
      return;
    }

    el.modalUntimedPicker.classList.remove("hidden");
    el.modalUntimedChips.innerHTML = "";

    for (const item of pending) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `modal-untimed-chip type-${item.type}`;
      const icon = TYPE_META[item.type]?.icon || "📌";
      chip.innerHTML = `<span class="chip-icon">${icon}</span><span class="chip-title">${escapeHtml(item.title)}</span>`;
      chip.addEventListener("click", async () => {
        const pickedStart = PlannerAPI.hhmmToMinutes(el.editStart.value) ?? defaultStartMin;
        const pickedEndRaw = el.editHasEndCheck.checked
          ? PlannerAPI.hhmmToMinutes(el.editEnd.value) ?? defaultEndMin
          : null;
        const finalEnd =
          item.type === "reminder" || !el.editHasEndCheck.checked
            ? null
            : pickedEndRaw !== null && pickedEndRaw > pickedStart
              ? Math.min(1440, pickedEndRaw)
              : Math.min(1440, pickedStart + getDefaultDurationMin());

        closeEventModal();
        await commitScheduleTimeChange(item, pickedStart, finalEnd, {
          successToast: { msg: `${minToTimeStr(pickedStart)}에 "${item.title}" 배치됨`, icon: "📥" }
        });
      });
      el.modalUntimedChips.appendChild(chip);
    }
  }

  function openNewEventModal(startMin = 600, endMin = 660) {
    el.eventModalTitle.textContent = "새 일정 추가";
    el.editEventId.value = "";
    el.editTitle.value = "";
    el.editDate.value = currentDate;
    el.editType.value = "schedule";
    if (el.editBacklogCheck) el.editBacklogCheck.checked = false;
    el.editTimedCheck.checked = true;
    modalCurrentDurationMin = Math.max(5, endMin - startMin) || getDefaultDurationMin();
    el.editStart.value = minToTimeStr(Math.min(1439, startMin));
    el.editHasEndCheck.checked = true;
    el.editEnd.value = minToTimeStr(Math.min(1439, endMin));
    el.editDone.checked = false;
    if (el.editImportant) el.editImportant.checked = false;
    setEventModalNotifyUi(null);
    el.editMemo.value = "";
    updateEditMemoLinkPreview();
    el.modalSkipStatusBanner?.classList.add("hidden");
    el.eventModalQuickActions?.classList.add("hidden");
    el.modalSkipReasonBox?.classList.add("hidden");
    if (el.modalSkipReasonInput) el.modalSkipReasonInput.value = "";
    el.deleteEventModalBtn.classList.add("hidden");
    closeSnapTimePopover();
    syncTimeFieldsVisibility();
    renderModalUntimedPicker(startMin, endMin);
    el.eventModal.classList.remove("hidden");
    setTimeout(() => el.editTitle.focus(), 40);
  }

  function openEventModal(eventId) {
    const ev = findItemById(eventId);
    if (!ev) return;
    const isBacklog = ev.date === null;
    if (el.modalUntimedPicker) el.modalUntimedPicker.classList.add("hidden");
    el.eventModalTitle.textContent = isBacklog ? "나중에 할 일 편집" : "일정 세부 편집";
    el.editEventId.value = ev.id;
    el.editTitle.value = ev.title;
    el.editDate.value = ev.date || currentDate;
    el.editType.value = ev.type || "schedule";
    if (el.editBacklogCheck) el.editBacklogCheck.checked = isBacklog;
    el.editTimedCheck.checked = !isBacklog && ev.hasStartAt;
    modalCurrentDurationMin =
      ev.hasStartAt && ev.hasEndAt && ev.endMin !== null
        ? Math.max(5, ev.endMin - ev.startMin)
        : getDefaultDurationMin();
    el.editStart.value = ev.hasStartAt ? minToTimeStr(Math.min(1439, ev.startMin)) : "09:00";
    el.editHasEndCheck.checked = ev.hasStartAt && ev.hasEndAt && ev.endMin !== null;
    el.editEnd.value =
      ev.hasStartAt && ev.hasEndAt && ev.endMin !== null
        ? minToTimeStr(Math.min(1439, ev.endMin))
        : "";
    el.editDone.checked = ev.done;
    if (el.editImportant) el.editImportant.checked = Boolean(ev.important);
    setEventModalNotifyUi(ev.notify_offsets ?? null);
    el.editMemo.value = ev.memo || "";
    updateEditMemoLinkPreview();
    const isSkipped = PlannerAPI.isScheduleSkipped(ev);
    if (el.modalSkipStatusBanner) {
      el.modalSkipStatusBanner.textContent = isSkipped ? `현재 상태: ${getSkipReasonLine(ev.memo)}` : "";
      el.modalSkipStatusBanner.classList.toggle("hidden", !isSkipped);
    }
    el.eventModalQuickActions?.classList.remove("hidden");
    el.modalSkipReasonBox?.classList.add("hidden");
    if (el.modalSkipReasonInput) el.modalSkipReasonInput.value = "";
    if (el.modalSkipBtn) {
      el.modalSkipBtn.textContent = isSkipped ? "↩ 건너뜀 복원" : "↷ 건너뛰기";
      el.modalSkipBtn.classList.toggle("is-skipped-active", isSkipped);
    }
    el.deleteEventModalBtn.classList.remove("hidden");
    closeSnapTimePopover();
    syncTimeFieldsVisibility();
    el.eventModal.classList.remove("hidden");
    setTimeout(() => el.editTitle.focus(), 40);
  }

  /* -------------------- 모달: 커스텀 프리셋 -------------------- */

  function setPresetDurationValue(mins) {
    const num = Number(mins);
    const snapped = Number.isFinite(num) ? clamp(Math.round(num / 5) * 5, 0, 240) : 30;
    const durStr = String(snapped);
    if (el.presetDuration) el.presetDuration.value = durStr;
    if (el.presetDurLabel) el.presetDurLabel.textContent = snapped > 0 ? `${snapped}분` : "시작만";
    if (el.presetDurationSelect) {
      const hasOption = [...el.presetDurationSelect.options].some((o) => o.value === durStr);
      if (hasOption) {
        el.presetDurationSelect.value = durStr;
      } else {
        el.presetDurationSelect.selectedIndex = -1;
      }
    }
    if (el.presetDurMinusBtn) el.presetDurMinusBtn.disabled = snapped <= 0;
    if (el.presetDurPlusBtn) el.presetDurPlusBtn.disabled = snapped >= 240;
  }

  function resetPresetForm() {
    if (el.presetEditId) el.presetEditId.value = "";
    if (el.presetIcon) el.presetIcon.value = "⚡";
    if (el.presetTitle) el.presetTitle.value = "";
    setPresetDurationValue(30);
    if (el.presetType) el.presetType.value = "schedule";
    if (el.presetSubmitBtn) el.presetSubmitBtn.textContent = "추가";
    if (el.presetCancelEditBtn) el.presetCancelEditBtn.classList.add("hidden");
    renderPresetManager();
  }

  function startPresetEdit(p) {
    if (!p) return;
    if (el.presetEditId) el.presetEditId.value = p.id;
    if (el.presetIcon) el.presetIcon.value = p.icon || "⚡";
    if (el.presetTitle) el.presetTitle.value = p.title || "";
    setPresetDurationValue(Number(p.durationMin || 0));
    if (el.presetType) el.presetType.value = p.type || "schedule";
    if (el.presetSubmitBtn) el.presetSubmitBtn.textContent = "저장";
    if (el.presetCancelEditBtn) el.presetCancelEditBtn.classList.remove("hidden");
    renderPresetManager();
    el.presetTitle?.focus();
  }

  function renderPresetManager() {
    el.presetManageList.innerHTML = "";
    const editingId = el.presetEditId?.value || "";
    prefs.presets.forEach((p, idx) => {
      const row = document.createElement("div");
      row.className = "preset-manage-item" + (editingId && editingId === p.id ? " is-editing" : "");
      const durMin = Number(p.durationMin) || 0;
      const durLabel = durMin > 0 ? `${durMin}분` : "시작 시각만";
      const typeLabel = TYPE_META[p.type]?.label || p.type || "일정";
      row.innerHTML = `
        <span>${escapeHtml(p.icon)} <strong>${escapeHtml(p.title)}</strong> (${escapeHtml(durLabel)} · ${escapeHtml(typeLabel)})</span>
        <div class="preset-item-actions">
          <button type="button" class="mini-btn edit" title="프리셋 편집">편집</button>
          <button type="button" class="mini-btn del" title="프리셋 삭제">삭제</button>
        </div>
      `;
      row.querySelector(".edit").addEventListener("click", () => {
        startPresetEdit(p);
      });
      row.querySelector(".del").addEventListener("click", () => {
        const wasEditing = el.presetEditId?.value === p.id;
        prefs.presets.splice(idx, 1);
        PlannerAPI.savePrefs(prefs);
        if (wasEditing) {
          resetPresetForm();
        } else {
          renderPresetManager();
        }
        renderPresets();
      });
      el.presetManageList.appendChild(row);
    });
  }

  /* -------------------- 모달: API 설정 -------------------- */

  function updateSupabaseAuthUi() {
    const signedIn = Boolean(supabaseSession?.user);
    el.sbSignedInBox.classList.toggle("hidden", !signedIn);
    el.sbLoginFormBox.classList.toggle("hidden", signedIn);
    if (signedIn) {
      el.sbUserEmail.textContent = supabaseSession.user.email || supabaseSession.user.id || "로그인됨";
    }
    updateAuthGateVisibility();
  }

  function updateAuthGateVisibility() {
    if (!el.authGate) return;
    const isLocalMode = PlannerAPI.getSettings().mode === "local";
    const shouldShowGate = !isLocalMode && !supabaseSession;
    el.authGate.classList.toggle("hidden", !shouldShowGate);
    if (shouldShowGate && el.authGateEmail && !el.authGateEmail.value) {
      setTimeout(() => el.authGateEmail?.focus(), 40);
    }
  }

  function showSystemNotification(title, options) {
    if ("serviceWorker" in navigator && typeof navigator.serviceWorker.getRegistration === "function") {
      navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
          if (reg && typeof reg.showNotification === "function") {
            return reg.showNotification(title, {
              icon: "./icons/icon-192.png",
              badge: "./icons/icon-192.png",
              ...options
            });
          }
          new Notification(title, options);
        })
        .catch(() => {
          try {
            new Notification(title, options);
          } catch {
            // ignore
          }
        });
      return;
    }
    try {
      new Notification(title, options);
    } catch {
      // ignore browser notification failures
    }
  }

  function getNotifyBadgeHtml(item) {
    if (!item || !item.hasStartAt || !Array.isArray(item.notify_offsets)) return "";
    if (item.notify_offsets.length === 0) {
      return `<span class="badge-notify-mute" title="이 일정 푸시 알림 끔">🔕</span>`;
    }
    const label = item.notify_offsets
      .map((m) => (m === 0 ? "정각" : m === 60 ? "1시간 전" : `${m}분 전`))
      .join(", ");
    return `<span class="badge-notify-custom" title="개별 푸시 알림: ${escapeAttr(label)}">🔔</span>`;
  }

  function resetEditNotifyChipsToDefault() {
    if (!el.editNotifyOffsetsChips) return;
    el.editNotifyOffsetsChips.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.checked = cb.value === "0" || cb.value === "10";
    });
  }

  function setEventModalNotifyUi(notifyOffsets) {
    if (!el.editNotifyModeSelect || !el.editNotifyOffsetsChips) return;
    if (!Array.isArray(notifyOffsets)) {
      el.editNotifyModeSelect.value = "default";
      el.editNotifyOffsetsChips.classList.add("hidden");
      resetEditNotifyChipsToDefault();
      return;
    }
    if (notifyOffsets.length === 0) {
      el.editNotifyModeSelect.value = "mute";
      el.editNotifyOffsetsChips.classList.add("hidden");
      resetEditNotifyChipsToDefault();
      return;
    }
    el.editNotifyModeSelect.value = "custom";
    el.editNotifyOffsetsChips.classList.remove("hidden");
    el.editNotifyOffsetsChips.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.checked = notifyOffsets.includes(Number(cb.value));
    });
  }

  function readEventModalNotifyOffsets() {
    if (Boolean(el.editBacklogCheck?.checked) || !el.editTimedCheck?.checked) {
      return null;
    }
    const mode = el.editNotifyModeSelect?.value || "default";
    if (mode === "default") return null;
    if (mode === "mute") return [];
    const offsets = [
      ...(el.editNotifyOffsetsChips?.querySelectorAll('input[type="checkbox"]:checked') || [])
    ]
      .map((cb) => Number(cb.value))
      .filter((n) => Number.isInteger(n))
      .sort((a, b) => a - b);
    return offsets.length ? offsets : null;
  }

  function checkBrowserNotifications() {
    if (!prefs.browserNotify || !isViewingToday()) return;
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    if (
      isCurrentDevicePushSubscribed &&
      PlannerAPI.getSettings().mode === "supabase" &&
      supabaseSession &&
      pushSettings?.enabled !== false
    ) {
      return;
    }

    const nowMin = getNowKstMinutes();
    for (const ev of schedules) {
      if (!ev || isEffectiveDone(ev) || PlannerAPI.isScheduleSkipped(ev) || !ev.hasStartAt) continue;
      const offsets = Array.isArray(ev.notify_offsets) ? ev.notify_offsets : [0];
      if (offsets.length === 0) continue;

      for (const offsetMin of offsets) {
        const targetMin = ev.startMin - offsetMin;
        const diff = nowMin - targetMin;
        if (diff < 0 || diff > 2) continue;

        const key = `${currentDate}:${ev.id}:${ev.startMin}:${offsetMin}`;
        if (notifiedEventKeys.has(key)) continue;
        notifiedEventKeys.add(key);

        const startMs = ev.start_at ? Date.parse(ev.start_at) : NaN;
        const pushAlignedTag = Number.isFinite(startMs)
          ? `muse-sched-${ev.id}-${startMs}-${offsetMin}`
          : key;
        const prefix =
          offsetMin > 0
            ? ev.type === "reminder"
              ? `🔔 ${offsetMin}분 후 알림`
              : `⏰ ${offsetMin}분 후 시작`
            : ev.type === "reminder"
              ? "🔔 알림"
              : "📅 시작";
        showSystemNotification(`${prefix}: ${ev.title}`, {
          body: formatEventTimeLabel(ev),
          tag: pushAlignedTag
        });
      }
    }
  }

  function urlBase64ToUint8Array(base64String) {
    const clean = String(base64String || "").trim().replace(/-/g, "+").replace(/_/g, "/");
    const padding = "=".repeat((4 - (clean.length % 4)) % 4);
    const raw = window.atob(clean + padding);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) {
      out[i] = raw.charCodeAt(i);
    }
    return out;
  }

  function uint8ArrayToBase64Url(buf) {
    if (!buf) return "";
    const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function isIosDevice() {
    const ua = navigator.userAgent || "";
    return (
      /iPhone|iPad|iPod/i.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    );
  }

  function isStandalonePwa() {
    return Boolean(
      window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone === true
    );
  }

  function detectDeviceLabel() {
    const ua = navigator.userAgent || "";
    let os = "웹";
    if (/iPhone/i.test(ua)) os = "iPhone";
    else if (/iPad/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
      os = "iPad";
    } else if (/Android/i.test(ua)) os = "Android";
    else if (/Windows/i.test(ua)) os = "Windows";
    else if (/Mac OS X|Macintosh/i.test(ua)) os = "Mac";
    else if (/Linux/i.test(ua)) os = "Linux";

    let browser = "Browser";
    if (/Edg\//i.test(ua)) browser = "Edge";
    else if (/SamsungBrowser/i.test(ua)) browser = "삼성 인터넷";
    else if (/CriOS/i.test(ua) || (/Chrome\//i.test(ua) && !/Edg\//i.test(ua))) browser = "Chrome";
    else if (/FxiOS|Firefox\//i.test(ua)) browser = "Firefox";
    else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = "Safari";

    return `${os} · ${browser}${isStandalonePwa() ? " (앱)" : ""}`;
  }

  function formatPushTimeHint(isoStr) {
    if (!isoStr) return "발송 이력 없음";
    const ms = Date.parse(isoStr);
    if (!Number.isFinite(ms)) return "발송 이력 없음";
    const d = new Date(ms);
    const kst = new Intl.DateTimeFormat("ko-KR", {
      timeZone: "Asia/Seoul",
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(d);
    return `최근 수신 ${kst}`;
  }

  async function getActiveServiceWorkerRegistration(waitUntilReady = false) {
    if (!("serviceWorker" in navigator)) return null;
    try {
      const existing =
        (await navigator.serviceWorker.getRegistration("./")) ||
        (await navigator.serviceWorker.getRegistration());
      if (existing || !waitUntilReady) {
        if (existing?.active || !waitUntilReady) return existing || null;
      }
      return await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((resolve) => setTimeout(() => resolve(existing || null), 6000))
      ]);
    } catch {
      return null;
    }
  }

  function applyPushRulesToUI() {
    const isLoggedIn = PlannerAPI.getSettings().mode === "supabase" && Boolean(supabaseSession);
    const s = PlannerAPI.normalizePushSettings(pushSettings);
    if (el.pushMasterEnabledCheck) {
      el.pushMasterEnabledCheck.checked = s.enabled;
      el.pushMasterEnabledCheck.disabled = !isLoggedIn;
    }
    if (el.pushTargetScopeSelect) {
      el.pushTargetScopeSelect.value = s.target_scope;
      el.pushTargetScopeSelect.disabled = !isLoggedIn;
    }
    el.pushOffsetsChips?.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      const val = Number(cb.value);
      cb.checked = s.offsets_min.includes(val);
      cb.disabled = !isLoggedIn;
    });
    el.pushReminderOffsetsChips?.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      const val = Number(cb.value);
      cb.checked = s.reminder_offsets_min.includes(val);
      cb.disabled = !isLoggedIn;
    });
    if (el.pushQuietEnabledCheck) {
      el.pushQuietEnabledCheck.checked = s.quiet_enabled;
      el.pushQuietEnabledCheck.disabled = !isLoggedIn;
    }
    if (el.pushQuietStartSelect) {
      el.pushQuietStartSelect.value = s.quiet_start;
      el.pushQuietStartSelect.disabled = !isLoggedIn || !s.quiet_enabled;
    }
    if (el.pushQuietEndSelect) {
      el.pushQuietEndSelect.value = s.quiet_end;
      el.pushQuietEndSelect.disabled = !isLoggedIn || !s.quiet_enabled;
    }
    if (el.pushQuietBypassCheck) {
      el.pushQuietBypassCheck.checked = s.quiet_bypass_important;
      el.pushQuietBypassCheck.disabled = !isLoggedIn || !s.quiet_enabled;
    }
    if (el.settingsPushRulesSection) {
      el.settingsPushRulesSection.classList.toggle("is-disabled", !isLoggedIn);
    }

    if (el.pushMorningEnabledCheck) {
      el.pushMorningEnabledCheck.checked = s.morning_briefing_enabled;
      el.pushMorningEnabledCheck.disabled = !isLoggedIn;
    }
    if (el.pushMorningTimeSelect) {
      el.pushMorningTimeSelect.value = s.morning_briefing_time;
      el.pushMorningTimeSelect.disabled = !isLoggedIn || !s.morning_briefing_enabled;
    }
    if (el.pushMorningSkipOffdaysCheck) {
      el.pushMorningSkipOffdaysCheck.checked = s.morning_briefing_skip_offdays;
      el.pushMorningSkipOffdaysCheck.disabled = !isLoggedIn || !s.morning_briefing_enabled;
    }
    if (el.pushEveningEnabledCheck) {
      el.pushEveningEnabledCheck.checked = s.evening_summary_enabled;
      el.pushEveningEnabledCheck.disabled = !isLoggedIn;
    }
    if (el.pushEveningTimeSelect) {
      el.pushEveningTimeSelect.value = s.evening_summary_time;
      el.pushEveningTimeSelect.disabled = !isLoggedIn || !s.evening_summary_enabled;
    }
    if (el.pushPomodoroEnabledCheck) {
      el.pushPomodoroEnabledCheck.checked = s.pomodoro_push_enabled;
      el.pushPomodoroEnabledCheck.disabled = !isLoggedIn;
    }
    if (el.settingsPushDigestSection) {
      el.settingsPushDigestSection.classList.toggle("is-disabled", !isLoggedIn);
    }
  }

  function renderPushDeviceList() {
    if (!el.pushDeviceList) return;
    const isLoggedIn = PlannerAPI.getSettings().mode === "supabase" && Boolean(supabaseSession);
    if (!isLoggedIn) {
      el.pushDeviceList.innerHTML = `<div class="push-device-empty">계정에 로그인하면 등록된 기기 목록이 표시됩니다.</div>`;
      return;
    }
    if (!pushSubscriptions.length) {
      el.pushDeviceList.innerHTML = `<div class="push-device-empty">아직 등록된 푸시 기기가 없습니다. 위에서 '푸시 켜기'를 활성화해 보세요.</div>`;
      return;
    }

    el.pushDeviceList.innerHTML = pushSubscriptions
      .map((sub) => {
        const isCurrent = Boolean(currentPushEndpoint && sub.endpoint === currentPushEndpoint);
        const statusParts = [
          sub.enabled ? "수신 활성" : "일시 중지",
          formatPushTimeHint(sub.last_success_at)
        ];
        return `
          <div class="push-device-item" data-sub-id="${escapeAttr(sub.id)}">
            <div class="push-device-info">
              <div class="push-device-title-row">
                <span class="push-device-title">${escapeHtml(sub.device_label || "웹 브라우저")}</span>
                ${isCurrent ? `<span class="push-device-current-badge">현재 기기</span>` : ""}
              </div>
              <span class="push-device-meta">${escapeHtml(statusParts.join(" · "))}</span>
              ${sub.last_error ? `<span class="push-device-error">최근 오류: ${escapeHtml(sub.last_error)}</span>` : ""}
            </div>
            <button type="button" class="btn-danger btn-xs push-device-delete-btn" data-sub-id="${escapeAttr(sub.id)}">해제</button>
          </div>
        `;
      })
      .join("");

    el.pushDeviceList.querySelectorAll(".push-device-delete-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const subId = btn.dataset.subId;
        const target = pushSubscriptions.find((s) => s.id === subId);
        if (!target) return;
        btn.disabled = true;
        try {
          await PlannerAPI.deletePushSubscription({ id: subId });
          if (currentPushEndpoint && target.endpoint === currentPushEndpoint) {
            const reg = await getActiveServiceWorkerRegistration(false);
            const browserSub = await reg?.pushManager?.getSubscription().catch(() => null);
            if (browserSub && browserSub.endpoint === currentPushEndpoint) {
              await browserSub.unsubscribe().catch(() => {});
            }
            currentPushEndpoint = "";
            isCurrentDevicePushSubscribed = false;
          }
          showToast(`'${target.device_label}' 기기 푸시 등록을 해제했습니다.`);
          await refreshPushUiState();
        } catch (err) {
          btn.disabled = false;
          showToast(`기기 해제 실패: ${err.message}`, "⚠️");
        }
      });
    });
  }

  function renderPushStatusAndBanner() {
    const isSupabaseMode = PlannerAPI.getSettings().mode === "supabase";
    const isLoggedIn = isSupabaseMode && Boolean(supabaseSession);
    const hasPushApi =
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      typeof Notification !== "undefined";
    const iosNeedsInstall = isIosDevice() && !isStandalonePwa();
    const perm = typeof Notification !== "undefined" ? Notification.permission : "unsupported";

    let badgeText = "꺼짐";
    let badgeClass = "is-off";
    let bannerHtml = "";
    let bannerKind = "is-info";

    if (!isLoggedIn) {
      badgeText = "로그인 필요";
      badgeClass = "is-warn";
      bannerKind = "is-info";
      bannerHtml = `
        <span class="push-env-banner-text">백그라운드 푸시는 <strong>가계부 계정 로그인 모드</strong>에서 동작합니다. (현재: ${isSupabaseMode ? "미로그인" : "로컬 모드"})</span>
        <button type="button" id="pushOpenAccountBtn" class="btn-secondary btn-xs">계정 탭으로 이동</button>
      `;
    } else if (iosNeedsInstall) {
      badgeText = "홈 화면 설치 필요";
      badgeClass = "is-warn";
      bannerKind = "is-warn";
      bannerHtml = `
        <span class="push-env-banner-text">iPhone · iPad는 Safari 하단 <strong>공유(□↑) → '홈 화면에 추가'</strong>로 설치한 앱에서 열어야 푸시 알림을 받을 수 있습니다.</span>
      `;
    } else if (!hasPushApi) {
      badgeText = "미지원 브라우저";
      badgeClass = "is-warn";
      bannerKind = "is-warn";
      bannerHtml = `<span class="push-env-banner-text">현재 브라우저는 백그라운드 Web Push API를 지원하지 않습니다. Chrome · Edge · Safari PWA에서 이용해 주세요.</span>`;
    } else if (!pushConfig?.configured) {
      badgeText = "서버 키 미설정";
      badgeClass = "is-warn";
      bannerKind = "is-warn";
      bannerHtml = `<span class="push-env-banner-text">푸시 서버의 VAPID 키가 확인되지 않았습니다. Edge Function 배포 상태를 확인해 주세요.</span>`;
    } else if (perm === "denied") {
      badgeText = "권한 차단됨";
      badgeClass = "is-warn";
      bannerKind = "is-warn";
      bannerHtml = `<span class="push-env-banner-text">이 사이트의 알림 권한이 차단되어 있습니다. 브라우저 사이트 설정에서 알림을 '허용'으로 바꾼 뒤 다시 켜 주세요.</span>`;
    } else if (isCurrentDevicePushSubscribed && pushSettings?.enabled === false) {
      badgeText = "규칙 일시중지";
      badgeClass = "is-warn";
      bannerKind = "is-info";
      bannerHtml = `<span class="push-env-banner-text">이 기기는 등록되어 있지만 아래 '서버 푸시 전체 활성화'가 꺼져 있어 알림이 보류 중입니다.</span>`;
    } else if (isCurrentDevicePushSubscribed) {
      badgeText = "이 기기 활성";
      badgeClass = "is-on";
    }

    if (el.pushStatusBadge) {
      el.pushStatusBadge.textContent = badgeText;
      el.pushStatusBadge.className = `push-status-badge ${badgeClass}`;
    }

    if (el.pushEnvBanner) {
      if (bannerHtml) {
        el.pushEnvBanner.innerHTML = bannerHtml;
        el.pushEnvBanner.className = `push-env-banner ${bannerKind}`;
        el.pushEnvBanner.classList.remove("hidden");
        el.pushEnvBanner.querySelector("#pushOpenAccountBtn")?.addEventListener("click", () => {
          setActiveSettingsTab("account");
        });
      } else {
        el.pushEnvBanner.innerHTML = "";
        el.pushEnvBanner.className = "push-env-banner hidden";
      }
    }

    if (el.pushDeviceEnabledCheck) {
      el.pushDeviceEnabledCheck.checked = Boolean(isLoggedIn && isCurrentDevicePushSubscribed);
      el.pushDeviceEnabledCheck.disabled =
        isPushBusy || !isLoggedIn || iosNeedsInstall || !hasPushApi || !pushConfig?.configured;
    }

    if (el.pushTestBtn) {
      const hasAnyEnabledDevice = pushSubscriptions.some((s) => s.enabled);
      const canTest = isLoggedIn && pushConfig?.configured && hasAnyEnabledDevice;
      el.pushTestBtn.disabled = isPushBusy || !canTest;
      if (el.pushMorningTestBtn) el.pushMorningTestBtn.disabled = isPushBusy || !canTest;
      if (el.pushEveningTestBtn) el.pushEveningTestBtn.disabled = isPushBusy || !canTest;
    }
  }

  async function refreshPushUiState(options = {}) {
    const token = ++pushUiLoadToken;
    const isSupabaseMode = PlannerAPI.getSettings().mode === "supabase";
    const isLoggedIn = isSupabaseMode && Boolean(supabaseSession);

    const hasPushApi =
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      typeof Notification !== "undefined";

    if (hasPushApi) {
      const reg = await getActiveServiceWorkerRegistration(false);
      const browserSub = await reg?.pushManager?.getSubscription().catch(() => null);
      if (token !== pushUiLoadToken) return;
      currentPushEndpoint = browserSub?.endpoint || "";
    } else {
      currentPushEndpoint = "";
    }

    if (!isLoggedIn) {
      pushSubscriptions = [];
      pushSettings = PlannerAPI.getDefaultPushSettings();
      isCurrentDevicePushSubscribed = false;
      renderPushStatusAndBanner();
      renderPushDeviceList();
      applyPushRulesToUI();
      return;
    }

    const [cfgRes, settingsRes, subsRes] = await Promise.allSettled([
      PlannerAPI.getPushConfig(Boolean(options.forceConfig)),
      PlannerAPI.fetchPushSettings(),
      PlannerAPI.fetchPushSubscriptions()
    ]);

    if (token !== pushUiLoadToken) return;

    if (cfgRes.status === "fulfilled" && cfgRes.value) {
      pushConfig = cfgRes.value;
    }
    if (settingsRes.status === "fulfilled" && settingsRes.value) {
      pushSettings = settingsRes.value;
    }
    if (subsRes.status === "fulfilled" && Array.isArray(subsRes.value)) {
      pushSubscriptions = subsRes.value;
    }

    const matchingSub = currentPushEndpoint
      ? pushSubscriptions.find((s) => s.endpoint === currentPushEndpoint && s.enabled)
      : null;
    isCurrentDevicePushSubscribed = Boolean(matchingSub);

    renderPushStatusAndBanner();
    renderPushDeviceList();
    applyPushRulesToUI();
    syncPomodoroPushSchedule();
  }

  async function toggleCurrentDevicePush(enable) {
    if (isPushBusy) return;
    isPushBusy = true;
    renderPushStatusAndBanner();

    try {
      if (!enable) {
        const reg = await getActiveServiceWorkerRegistration(false);
        const browserSub = await reg?.pushManager?.getSubscription().catch(() => null);
        const endpointToDelete = browserSub?.endpoint || currentPushEndpoint;
        if (browserSub) {
          await browserSub.unsubscribe().catch(() => {});
        }
        if (endpointToDelete) {
          await PlannerAPI.deletePushSubscription({ endpoint: endpointToDelete });
        }
        currentPushEndpoint = "";
        isCurrentDevicePushSubscribed = false;
        showToast("이 기기의 백그라운드 푸시 알림을 껐습니다.");
        await refreshPushUiState();
        return;
      }

      if (PlannerAPI.getSettings().mode !== "supabase" || !supabaseSession) {
        throw new Error("가계부 계정으로 로그인한 뒤 푸시 알림을 켤 수 있습니다.");
      }
      if (isIosDevice() && !isStandalonePwa()) {
        throw new Error("iOS에서는 홈 화면에 추가한 앱에서 열어야 푸시를 켤 수 있습니다.");
      }
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || typeof Notification === "undefined") {
        throw new Error("이 브라우저는 Web Push 알림을 지원하지 않습니다.");
      }
      if (Notification.permission === "denied") {
        throw new Error("브라우저 알림 권한이 차단되어 있습니다. 사이트 설정에서 허용해 주세요.");
      }
      if (Notification.permission !== "granted") {
        const perm = await Notification.requestPermission();
        if (perm !== "granted") {
          throw new Error("알림 권한이 허용되지 않았습니다.");
        }
      }

      const cfg = await PlannerAPI.getPushConfig(true);
      if (!cfg?.configured || !cfg.vapidPublicKey) {
        throw new Error("푸시 서버 VAPID 공개 키가 설정되지 않았습니다.");
      }

      const reg = await getActiveServiceWorkerRegistration(true);
      if (!reg || !reg.pushManager) {
        throw new Error("서비스 워커가 아직 준비되지 않았습니다. HTTPS 환경인지 확인해 주세요.");
      }

      let sub = await reg.pushManager.getSubscription();
      if (sub) {
        const existingKey = sub.options?.applicationServerKey
          ? uint8ArrayToBase64Url(sub.options.applicationServerKey)
          : "";
        if (existingKey && existingKey !== cfg.vapidPublicKey) {
          await sub.unsubscribe().catch(() => {});
          sub = null;
        }
      }

      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(cfg.vapidPublicKey)
        });
      }

      const subJson = typeof sub.toJSON === "function" ? sub.toJSON() : {};
      const endpoint = subJson.endpoint || sub.endpoint;
      const p256dh =
        subJson.keys?.p256dh ||
        (typeof sub.getKey === "function" ? uint8ArrayToBase64Url(sub.getKey("p256dh")) : "");
      const auth =
        subJson.keys?.auth ||
        (typeof sub.getKey === "function" ? uint8ArrayToBase64Url(sub.getKey("auth")) : "");

      if (!endpoint || !p256dh || !auth) {
        throw new Error("브라우저 푸시 구독 키를 가져오지 못했습니다.");
      }

      await PlannerAPI.upsertPushSubscription({
        endpoint,
        p256dh,
        auth,
        device_label: detectDeviceLabel(),
        user_agent: navigator.userAgent || "",
        enabled: true
      });

      currentPushEndpoint = endpoint;
      isCurrentDevicePushSubscribed = true;
      showToast("이 기기에서 백그라운드 푸시 알림을 켰습니다.", "🔔");
      await refreshPushUiState();
    } finally {
      isPushBusy = false;
      renderPushStatusAndBanner();
    }
  }

  const WEEKDAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"];

  function formatWeekdaysLabel(days = []) {
    const sorted = [...new Set(days.map(Number))].sort((a, b) => a - b);
    if (sorted.length === 7) return "매일";
    if (sorted.length === 5 && sorted.join(",") === "1,2,3,4,5") return "평일";
    if (sorted.length === 2 && sorted.join(",") === "0,6") return "주말";
    return sorted.map((d) => WEEKDAY_NAMES[d] || "").filter(Boolean).join("·");
  }

  function routineNotifyOffsetsToSelectValue(offsets) {
    if (!Array.isArray(offsets)) return "default";
    if (offsets.length === 0) return "mute";
    return [...offsets].sort((a, b) => a - b).join(",");
  }

  function selectValueToRoutineNotifyOffsets(val) {
    if (!val || val === "default") return null;
    if (val === "mute") return [];
    return val
      .split(",")
      .map(Number)
      .filter((n) => Number.isInteger(n))
      .sort((a, b) => a - b);
  }

  function formatRoutineNotifyBadgeText(offsets) {
    if (!Array.isArray(offsets)) return "";
    if (offsets.length === 0) return "🔕 알림 끔";
    const labels = offsets.map((m) => (m === 0 ? "정각" : m === 60 ? "1시간 전" : `${m}분 전`));
    return `🔔 ${labels.join("+")}`;
  }

  function resetRoutineForm() {
    if (el.routineEditId) el.routineEditId.value = "";
    if (el.routineTitle) el.routineTitle.value = "";
    if (el.routineType) el.routineType.value = "schedule";
    if (el.routineUntimedCheck) el.routineUntimedCheck.checked = false;
    if (el.routineTime) {
      el.routineTime.disabled = false;
      el.routineTime.value = "23:00";
    }
    if (el.routineDuration) {
      el.routineDuration.disabled = false;
      el.routineDuration.value = "30";
    }
    if (el.routineSkipHolidaysCheck) el.routineSkipHolidaysCheck.checked = false;
    if (el.routineNotifySelect) el.routineNotifySelect.value = "default";
    el.routineWeekdayBar
      ?.querySelectorAll('.routine-weekday-chips input[type="checkbox"]')
      .forEach((cb) => {
        cb.checked = true;
      });
    if (el.routineSubmitBtn) el.routineSubmitBtn.textContent = "+ 루틴 추가";
    el.routineCancelEditBtn?.classList.add("hidden");
    el.routineManageList
      ?.querySelectorAll(".routine-manage-item.is-editing")
      .forEach((node) => node.classList.remove("is-editing"));
  }

  function startRoutineEdit(rt) {
    if (!rt) return;
    if (el.routineEditId) el.routineEditId.value = rt.id;
    if (el.routineTitle) el.routineTitle.value = rt.title || "";
    if (el.routineType) el.routineType.value = rt.type || "schedule";

    const untimed = !rt.start_time;
    if (el.routineUntimedCheck) el.routineUntimedCheck.checked = untimed;
    if (el.routineTime) {
      el.routineTime.disabled = untimed;
      el.routineTime.value = rt.start_time || "23:00";
    }
    if (el.routineDuration) {
      el.routineDuration.disabled = untimed;
      const durVal = String(rt.duration_min ?? 30);
      if (![...el.routineDuration.options].some((opt) => opt.value === durVal)) {
        const opt = document.createElement("option");
        opt.value = durVal;
        opt.textContent = `${durVal}분`;
        el.routineDuration.appendChild(opt);
      }
      el.routineDuration.value = durVal;
    }
    if (el.routineSkipHolidaysCheck) el.routineSkipHolidaysCheck.checked = Boolean(rt.skip_holidays);
    if (el.routineNotifySelect) {
      const notifyVal = routineNotifyOffsetsToSelectValue(rt.notify_offsets);
      if (![...el.routineNotifySelect.options].some((opt) => opt.value === notifyVal)) {
        const opt = document.createElement("option");
        opt.value = notifyVal;
        opt.textContent = formatRoutineNotifyBadgeText(rt.notify_offsets);
        el.routineNotifySelect.appendChild(opt);
      }
      el.routineNotifySelect.value = notifyVal;
    }

    const activeDays = Array.isArray(rt.weekdays) ? rt.weekdays.map(Number) : [0, 1, 2, 3, 4, 5, 6];
    el.routineWeekdayBar
      ?.querySelectorAll('.routine-weekday-chips input[type="checkbox"]')
      .forEach((cb) => {
        cb.checked = activeDays.includes(Number(cb.value));
      });

    if (el.routineSubmitBtn) el.routineSubmitBtn.textContent = "💾 루틴 저장";
    el.routineCancelEditBtn?.classList.remove("hidden");
    el.routineManageList?.querySelectorAll(".routine-manage-item").forEach((node) => {
      node.classList.toggle("is-editing", node.dataset.id === rt.id);
    });
    el.routineTitle?.focus();
  }

  async function loadAndRenderRoutines() {
    if (!el.routineManageList) return;
    const settings = PlannerAPI.getSettings();
    if (settings.mode === "supabase" && !supabaseSession) {
      el.routineManageList.innerHTML = `<div class="empty-hint">로그인 후 반복 루틴을 관리할 수 있습니다.</div>`;
      return;
    }

    try {
      const list = await PlannerAPI.fetchRoutineTemplates();
      el.routineManageList.innerHTML = "";
      if (!list.length) {
        el.routineManageList.innerHTML = `<div class="empty-hint">등록된 반복 루틴이 없습니다. 아래에서 매일·요일별 루틴을 추가해 보세요.</div>`;
        return;
      }

      const editingId = el.routineEditId?.value || "";
      for (const rt of list) {
        const row = document.createElement("div");
        row.className = `routine-manage-item ${rt.enabled ? "" : "is-disabled"} ${editingId === rt.id ? "is-editing" : ""}`;
        row.dataset.id = rt.id;
        const timeStr = rt.start_time ? `${rt.start_time}` : "시간 미정";
        const durStr = rt.start_time && rt.duration_min > 0 ? ` · ${rt.duration_min}분` : rt.start_time ? " · 시작만" : "";
        const dayStr = formatWeekdaysLabel(rt.weekdays);
        const typeLabel = TYPE_META[rt.type]?.label || "일정";
        const holidayBadge = rt.skip_holidays
          ? `<span class="routine-holiday-badge">공휴일 제외</span>`
          : "";
        const notifyText = formatRoutineNotifyBadgeText(rt.notify_offsets);
        const notifyBadge = notifyText
          ? `<span class="routine-notify-badge ${Array.isArray(rt.notify_offsets) && rt.notify_offsets.length === 0 ? "is-muted" : ""}">${escapeHtml(notifyText)}</span>`
          : "";

        row.innerHTML = `
          <label class="routine-item-toggle" title="루틴 활성화/비활성화">
            <input type="checkbox" class="routine-enable-cb" ${rt.enabled ? "checked" : ""} />
          </label>
          <div class="routine-item-info">
            <div class="routine-item-title">${escapeHtml(rt.title)}</div>
            <div class="routine-item-meta">
              <span class="routine-day-badge">${escapeHtml(dayStr)}</span>
              ${holidayBadge}
              ${notifyBadge}
              <span>${escapeHtml(timeStr + durStr)} · ${escapeHtml(typeLabel)}</span>
            </div>
          </div>
          <div class="routine-item-actions">
            <button type="button" class="mini-btn edit-routine-btn" title="루틴 편집">✏️</button>
            <button type="button" class="mini-btn del" title="루틴 삭제">✕</button>
          </div>
        `;

        row.querySelector(".routine-enable-cb").addEventListener("change", async (e) => {
          const enabled = e.target.checked;
          try {
            await PlannerAPI.patchRoutineTemplate(rt.id, { enabled });
            row.classList.toggle("is-disabled", !enabled);
            if (enabled) {
              const added = await PlannerAPI.applyRoutinesForDate(currentDate);
              if (added > 0) await loadDay(currentDate, false);
            }
            showToast(enabled ? "루틴을 활성화했습니다." : "루틴을 일시 중지했습니다.");
          } catch (err) {
            e.target.checked = !enabled;
            showToast(`루틴 변경 실패: ${err.message}`, "⚠️");
          }
        });

        row.querySelector(".edit-routine-btn").addEventListener("click", () => {
          startRoutineEdit(rt);
        });

        row.querySelector(".del").addEventListener("click", async () => {
          try {
            await PlannerAPI.deleteRoutineTemplate(rt.id);
            if (el.routineEditId?.value === rt.id) {
              resetRoutineForm();
            }
            await loadAndRenderRoutines();
            showToast(`'${rt.title}' 루틴을 삭제했습니다.`);
          } catch (err) {
            showToast(`루틴 삭제 실패: ${err.message}`, "⚠️");
          }
        });

        el.routineManageList.appendChild(row);
      }
    } catch (err) {
      el.routineManageList.innerHTML = `<div class="empty-hint">루틴 목록 조회 실패: ${escapeHtml(err.message)}</div>`;
    }
  }

  function renderAppVersionInfo() {
    if (el.appVersionBadge) {
      el.appVersionBadge.textContent = APP_VERSION;
    }
    if (el.settingsFooterVersion) {
      el.settingsFooterVersion.textContent = APP_VERSION;
    }
    if (!el.appChangelogList) return;
    el.appChangelogList.innerHTML = APP_CHANGELOG.map((entry, idx) => {
      const latestBadge = idx === 0
        ? `<span class="version-changelog-latest">최신</span>`
        : "";
      const itemsHtml = (entry.items || [])
        .map((text) => `<li>${escapeHtml(text)}</li>`)
        .join("");
      return `
        <div class="version-changelog-item">
          <div class="version-changelog-head">
            <span class="version-changelog-tag">${escapeHtml(entry.version)}</span>
            ${latestBadge}
            <span class="version-changelog-date">${escapeHtml(entry.date || "")}</span>
          </div>
          <ul class="version-changelog-ul">${itemsHtml}</ul>
        </div>
      `;
    }).join("");
  }

  const SETTINGS_TABS = ["general", "notifications", "routines", "presets", "account"];

  function setActiveSettingsTab(tabKey = "general", scrollTargetEl = null) {
    const activeTab = SETTINGS_TABS.includes(tabKey) ? tabKey : "general";
    el.settingsTabBar?.querySelectorAll(".settings-tab-btn").forEach((btn) => {
      const isSelected = btn.dataset.settingsTab === activeTab;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-selected", String(isSelected));
    });
    el.settingsModalBody?.querySelectorAll(".settings-tab-panel").forEach((panel) => {
      panel.classList.toggle("hidden", panel.dataset.settingsPanel !== activeTab);
    });

    if (activeTab === "notifications") {
      void refreshPushUiState();
    } else if (activeTab === "routines") {
      loadAndRenderRoutines();
    } else if (activeTab === "presets") {
      renderPresetManager();
    } else if (activeTab === "account") {
      renderAppVersionInfo();
      updateSupabaseAuthUi();
    }

    requestAnimationFrame(() => {
      if (scrollTargetEl && typeof scrollTargetEl.scrollIntoView === "function") {
        scrollTargetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (el.settingsModalBody) {
        el.settingsModalBody.scrollTop = 0;
      }
    });
  }

  function closeApiSettingsModal() {
    el.apiModal?.classList.add("hidden");
    resetRoutineForm();
    resetPresetForm();
  }

  function openApiSettingsModal(tabOrSection = "general", scrollTargetEl = null) {
    let tabKey = "general";
    let scrollEl = scrollTargetEl;
    if (typeof tabOrSection === "string" && SETTINGS_TABS.includes(tabOrSection)) {
      tabKey = tabOrSection;
    } else if (tabOrSection && typeof tabOrSection === "object" && "nodeType" in tabOrSection) {
      if (
        tabOrSection === el.settingsPushDeviceSection ||
        tabOrSection === el.settingsPushRulesSection ||
        tabOrSection === el.settingsPushDigestSection ||
        tabOrSection === el.settingsForegroundNotifySection
      ) {
        tabKey = "notifications";
      } else if (tabOrSection === el.settingsRoutineSection) {
        tabKey = "routines";
      } else if (tabOrSection === el.settingsPresetSection) {
        tabKey = "presets";
      } else if (tabOrSection === el.settingsAccountSection) {
        tabKey = "account";
      } else {
        tabKey = "general";
        scrollEl = tabOrSection;
      }
    }

    renderAppVersionInfo();
    updateSupabaseAuthUi();
    renderPresetManager();
    applyPrefsToUI();
    el.apiModal.classList.remove("hidden");
    setActiveSettingsTab(tabKey, scrollEl);
  }

  /* -------------------- 전역 검색 & 빠른 명령 팔레트 -------------------- */

  function escapeRegExp(str = "") {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlightSearchMatch(text, tokens = []) {
    const raw = String(text || "");
    const cleanTokens = [...new Set((tokens || []).filter(Boolean))].sort((a, b) => b.length - a.length);
    if (!cleanTokens.length || !raw) return escapeHtml(raw);
    const re = new RegExp(`(${cleanTokens.map(escapeRegExp).join("|")})`, "ig");
    let out = "";
    let lastIdx = 0;
    let match;
    while ((match = re.exec(raw)) !== null) {
      if (match.index > lastIdx) {
        out += escapeHtml(raw.slice(lastIdx, match.index));
      }
      out += `<mark>${escapeHtml(match[0])}</mark>`;
      lastIdx = match.index + match[0].length;
      if (match[0].length === 0) break;
    }
    if (lastIdx < raw.length) {
      out += escapeHtml(raw.slice(lastIdx));
    }
    return out;
  }

  function highlightElementBriefly(node) {
    if (!node) return;
    node.classList.remove("is-search-highlight");
    void node.offsetWidth;
    node.classList.add("is-search-highlight");
    window.setTimeout(() => {
      node.classList.remove("is-search-highlight");
    }, 2000);
  }

  function getCommandPaletteQuickActions() {
    const todayStr = PlannerAPI.todayKst();
    const nextThemeLabel = prefs.theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환";
    return [
      {
        kind: "action",
        id: "act-today",
        icon: "📅",
        title: "오늘로 이동",
        sub: `현재 날짜 → ${todayStr}`,
        badge: "이동",
        keywords: "오늘 today 이동 날짜",
        run: () => loadDay(todayStr)
      },
      {
        kind: "action",
        id: "act-new",
        icon: "➕",
        title: "새 일정 추가",
        sub: "빈 시간에 새 일정·할 일 등록",
        badge: "생성",
        keywords: "새 일정 추가 등록 new event",
        run: () => {
          const dur = getDefaultDurationMin();
          const next = findNextAvailableSlot(dur);
          openNewEventModal(next, Math.min(1440, next + dur));
        }
      },
      {
        kind: "action",
        id: "act-notifications",
        icon: "🔔",
        title: "푸시 알림 설정",
        sub: "백그라운드 푸시 기기·사전 알림·방해 금지 설정",
        badge: "알림",
        keywords: "푸시 알림 백그라운드 push notification",
        run: () => openApiSettingsModal("notifications")
      },
      {
        kind: "action",
        id: "act-routines",
        icon: "🔁",
        title: "반복 루틴 관리",
        sub: "매일·요일별 반복 루틴 추가/편집",
        badge: "루틴",
        keywords: "반복 루틴 관리 routine",
        run: () => openApiSettingsModal("routines")
      },
      {
        kind: "action",
        id: "act-cascade",
        icon: prefs.cascadeMode ? "🔀" : "🔗",
        title: prefs.cascadeMode ? "겹침 허용으로 전환" : "연쇄 밀기 켜기",
        sub: prefs.cascadeMode
          ? "현재 연쇄 밀기 켜짐 → 배치·이동 시 나란히 겹쳐 배치"
          : "현재 겹침 허용 중 → 배치·이동 시 뒤 일정 함께 밀기",
        badge: prefs.cascadeMode ? "밀기 ON" : "겹침",
        keywords: "연쇄 밀기 겹침 허용 cascade overlap",
        run: () => toggleCascadeMode()
      },
      {
        kind: "action",
        id: "act-left-sidebar",
        icon: prefs.leftSidebarCollapsed ? "📌" : "◧",
        title: prefs.leftSidebarCollapsed ? "좌측 사이드바 고정" : "좌측 사이드바 접기",
        sub: prefs.leftSidebarCollapsed
          ? "시간 미정 할 일 패널을 화면에 항상 고정 (Alt+[)"
          : "좌측 패널을 숨기고 마우스 호버로 열기 (Alt+[)",
        badge: prefs.leftSidebarCollapsed ? "고정" : "접기",
        keywords: "좌측 사이드바 패널 접기 고정 숨김 도크 sidebar left",
        run: () => setSidebarCollapsed("left", !isSidebarCollapsed("left"))
      },
      {
        kind: "action",
        id: "act-right-sidebar",
        icon: prefs.rightSidebarCollapsed ? "📌" : "◨",
        title: prefs.rightSidebarCollapsed ? "우측 사이드바 고정" : "우측 사이드바 접기",
        sub: prefs.rightSidebarCollapsed
          ? "오늘 요약·위젯 패널을 화면에 항상 고정 (Alt+])"
          : "우측 패널을 숨기고 마우스 호버로 열기 (Alt+])",
        badge: prefs.rightSidebarCollapsed ? "고정" : "접기",
        keywords: "우측 사이드바 패널 접기 고정 숨김 위젯 sidebar right",
        run: () => setSidebarCollapsed("right", !isSidebarCollapsed("right"))
      },
      {
        kind: "action",
        id: "act-focus-layout",
        icon: prefs.leftSidebarCollapsed && prefs.rightSidebarCollapsed ? "🖥️" : "🧘",
        title:
          prefs.leftSidebarCollapsed && prefs.rightSidebarCollapsed
            ? "양쪽 사이드바 모두 고정"
            : "타임라인 집중 보기 (양쪽 사이드바 접기)",
        sub:
          prefs.leftSidebarCollapsed && prefs.rightSidebarCollapsed
            ? "좌·우 사이드바를 모두 기본 고정 상태로 복원"
            : "좌·우 사이드바를 모두 접어 타임라인을 최대 너비로 보기",
        badge: prefs.leftSidebarCollapsed && prefs.rightSidebarCollapsed ? "복원" : "집중",
        keywords: "타임라인 집중 보기 양쪽 사이드바 접기 고정 풀화면 focus layout",
        run: () => {
          const bothCollapsed = isSidebarCollapsed("left") && isSidebarCollapsed("right");
          prefs.leftSidebarCollapsed = !bothCollapsed;
          prefs.rightSidebarCollapsed = !bothCollapsed;
          ["left", "right"].forEach((side) => {
            const st = sidebarPeekState[side];
            st.handleHovered = false;
            st.panelHovered = false;
            st.dragPeek = false;
            st.keepVisibleForDrag = false;
            closeSidebarPeek(side);
          });
          PlannerAPI.savePrefs(prefs);
          applyPrefsToUI();
          showToast(
            bothCollapsed ? "양쪽 사이드바를 모두 고정했습니다" : "양쪽 사이드바를 모두 접었습니다",
            bothCollapsed ? "📌" : "🧘"
          );
        }
      },
      {
        kind: "action",
        id: "act-settings",
        icon: "⚙️",
        title: "플래너 설정 열기",
        sub: "스냅·테마·위젯·계정 설정",
        badge: "설정",
        keywords: "플래너 설정 settings",
        run: () => openApiSettingsModal("general")
      },
      {
        kind: "action",
        id: "act-theme",
        icon: prefs.theme === "dark" ? "☀️" : "🌙",
        title: "테마 전환",
        sub: nextThemeLabel,
        badge: "테마",
        keywords: "테마 전환 다크 라이트 theme dark light",
        run: () => {
          prefs.theme = prefs.theme === "dark" ? "light" : "dark";
          PlannerAPI.savePrefs(prefs);
          applyPrefsToUI();
          showToast(prefs.theme === "light" ? "라이트 모드로 전환했습니다" : "다크 모드로 전환했습니다");
        }
      },
      {
        kind: "action",
        id: "act-carryover",
        icon: "↩️",
        title: "최근 7일 미완료 선택 이월",
        sub: "지난 7일 내 남은 일정을 선택해 가져오기",
        badge: "이월",
        keywords: "이월 최근 7일 미완료 가져오기 carryover",
        run: () => openCarryOverModal()
      }
    ];
  }

  function getMergedSearchSchedules() {
    const byId = new Map();
    const rangeItems = Array.isArray(searchIndexCache.items) ? searchIndexCache.items : [];
    for (const item of rangeItems) {
      if (!item || item.date === currentDate) continue;
      byId.set(item.id, item);
    }
    for (const item of schedules || []) {
      if (!item) continue;
      byId.set(item.id, item);
    }
    return [...byId.values()];
  }

  async function ensureSearchRangeLoaded() {
    const today = PlannerAPI.todayKst();
    const from = PlannerAPI.shiftDateStr(today, -45);
    const to = PlannerAPI.shiftDateStr(today, 45);
    if (
      searchIndexCache.fetchedAt > 0 &&
      Date.now() - searchIndexCache.fetchedAt < 20000 &&
      searchIndexCache.from === from &&
      searchIndexCache.to === to
    ) {
      if (el.cmdPaletteStatus) el.cmdPaletteStatus.textContent = "";
      return;
    }

    const token = ++searchFetchToken;
    if (el.cmdPaletteStatus) {
      el.cmdPaletteStatus.textContent = `최근/예정 일정(${from} ~ ${to}) 검색 인덱스 불러오는 중...`;
    }
    try {
      const tasks = [PlannerAPI.fetchSchedulesRange(from, to)];
      const needBacklog = !Array.isArray(backlogItems) || backlogItems.length === 0;
      if (needBacklog) {
        tasks.push(PlannerAPI.fetchBacklog().catch(() => null));
      }
      const [rangeRows, fetchedBacklog] = await Promise.all(tasks);
      if (token !== searchFetchToken) return;
      if (Array.isArray(fetchedBacklog) && fetchedBacklog.length > 0 && backlogItems.length === 0) {
        backlogItems = fetchedBacklog;
        renderLeftPanel();
      }
      searchIndexCache = {
        fetchedAt: Date.now(),
        from,
        to,
        items: Array.isArray(rangeRows) ? rangeRows : []
      };
      if (
        el.commandPaletteModal &&
        !el.commandPaletteModal.classList.contains("hidden")
      ) {
        if (el.cmdPaletteStatus) el.cmdPaletteStatus.textContent = "";
        renderCommandPaletteList();
      }
    } catch (err) {
      if (
        token === searchFetchToken &&
        el.commandPaletteModal &&
        !el.commandPaletteModal.classList.contains("hidden") &&
        el.cmdPaletteStatus
      ) {
        el.cmdPaletteStatus.textContent = `일부 일정 불러오기 실패 (${err.message}) · 현재 날짜·백로그만 검색`;
      }
    }
  }

  function buildCommandPaletteSections(query) {
    const rawQuery = String(query || "").trim();
    const tokens = rawQuery
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const actions = getCommandPaletteQuickActions();
    const allSchedules = getMergedSearchSchedules();
    const allBacklog = Array.isArray(backlogItems) ? backlogItems : [];
    const allDdays = Array.isArray(ddays) ? ddays : [];

    if (!tokens.length) {
      const sections = [{ title: "⚡ 빠른 명령", entries: actions }];
      const curDayEntries = (schedules || []).slice(0, 6).map((item) => ({
        kind: "schedule",
        id: `sch-${item.id}`,
        icon: TYPE_META[item.type]?.icon || "📅",
        title: item.title,
        important: Boolean(item.important),
        sub: `${item.date} · ${item.hasStartAt ? formatEventTimeShort(item) : "시간 미정"}${
          PlannerAPI.isScheduleSkipped(item) ? " · 건너뜀" : item.done ? " · 완료" : ""
        }`,
        badge: TYPE_META[item.type]?.label || "일정",
        item
      }));
      if (curDayEntries.length) {
        sections.push({ title: `📅 ${currentDate} 일정`, entries: curDayEntries });
      }
      const todayUtc = parseUtcMidnight(PlannerAPI.todayKst());
      const upcomingDdays = [...allDdays]
        .sort((a, b) => Math.abs(parseUtcMidnight(a.date) - todayUtc) - Math.abs(parseUtcMidnight(b.date) - todayUtc))
        .slice(0, 3)
        .map((d) => {
          const diff = Math.round((parseUtcMidnight(d.date) - todayUtc) / 86400000);
          const badge = diff === 0 ? "D-Day" : diff > 0 ? `D-${diff}` : `D+${Math.abs(diff)}`;
          return {
            kind: "dday",
            id: `dday-${d.id}`,
            icon: d.icon || "⏳",
            title: d.title,
            sub: `${d.date}${d.memo ? ` · ${d.memo}` : ""}`,
            badge,
            item: d
          };
        });
      if (upcomingDdays.length) {
        sections.push({ title: "⏳ D-Day", entries: upcomingDdays });
      }
      return { sections, tokens };
    }

    const matchesAllTokens = (haystack) => tokens.every((tk) => haystack.includes(tk));

    const matchedActions = actions.filter((act) =>
      matchesAllTokens(`${act.title} ${act.sub} ${act.keywords}`.toLowerCase())
    );

    const curUtc = parseUtcMidnight(currentDate);
    const matchedSchedules = allSchedules
      .map((item) => {
        const titleLower = String(item.title || "").toLowerCase();
        const memoLower = String(item.memo || "").toLowerCase();
        const combined = `${titleLower} ${memoLower} ${item.date || ""} ${item.important ? "중요 ★" : ""}`;
        if (!matchesAllTokens(combined)) return null;
        const titleMatchScore = tokens.every((tk) => titleLower.includes(tk)) ? 0 : 1;
        const dateDist = item.date ? Math.abs(parseUtcMidnight(item.date) - curUtc) : 999999999;
        return { item, titleMatchScore, dateDist };
      })
      .filter(Boolean)
      .sort((a, b) => {
        if (a.titleMatchScore !== b.titleMatchScore) return a.titleMatchScore - b.titleMatchScore;
        if (a.dateDist !== b.dateDist) return a.dateDist - b.dateDist;
        return String(a.item.title || "").localeCompare(String(b.item.title || ""));
      })
      .slice(0, 20)
      .map(({ item }) => ({
        kind: "schedule",
        id: `sch-${item.id}`,
        icon: TYPE_META[item.type]?.icon || "📅",
        title: item.title,
        important: Boolean(item.important),
        sub: `${item.date} · ${item.hasStartAt ? formatEventTimeShort(item) : "시간 미정"}${
          PlannerAPI.isScheduleSkipped(item) ? " · 건너뜀" : item.done ? " · 완료" : ""
        }${item.memo ? ` · ${String(item.memo).replace(/\s+/g, " ").slice(0, 48)}` : ""}`,
        badge: item.date === currentDate ? "오늘/선택일" : item.date,
        item
      }));

    const matchedBacklog = allBacklog
      .filter((item) => {
        const combined = `${item.title || ""} ${item.memo || ""} ${item.important ? "중요 ★" : ""}`.toLowerCase();
        return matchesAllTokens(combined);
      })
      .slice(0, 10)
      .map((item) => ({
        kind: "backlog",
        id: `bl-${item.id}`,
        icon: "📦",
        title: item.title,
        important: Boolean(item.important),
        sub: item.memo ? String(item.memo).replace(/\s+/g, " ").slice(0, 60) : "나중에 할 일(백로그)",
        badge: "백로그",
        item
      }));

    const todayUtc = parseUtcMidnight(PlannerAPI.todayKst());
    const matchedDdays = allDdays
      .filter((d) => matchesAllTokens(`${d.title || ""} ${d.memo || ""} ${d.date || ""}`.toLowerCase()))
      .slice(0, 8)
      .map((d) => {
        const diff = Math.round((parseUtcMidnight(d.date) - todayUtc) / 86400000);
        const badge = diff === 0 ? "D-Day" : diff > 0 ? `D-${diff}` : `D+${Math.abs(diff)}`;
        return {
          kind: "dday",
          id: `dday-${d.id}`,
          icon: d.icon || "⏳",
          title: d.title,
          sub: `${d.date}${d.memo ? ` · ${d.memo}` : ""}`,
          badge,
          item: d
        };
      });

    const sections = [];
    if (matchedSchedules.length) sections.push({ title: `📅 일정 (${matchedSchedules.length})`, entries: matchedSchedules });
    if (matchedBacklog.length) sections.push({ title: `📦 나중에 할 일 (${matchedBacklog.length})`, entries: matchedBacklog });
    if (matchedDdays.length) sections.push({ title: `⏳ D-Day (${matchedDdays.length})`, entries: matchedDdays });
    if (matchedActions.length) sections.push({ title: "⚡ 빠른 명령", entries: matchedActions });

    return { sections, tokens };
  }

  function updateCommandPaletteActiveRow() {
    if (!el.cmdPaletteList) return;
    const rows = el.cmdPaletteList.querySelectorAll(".cmd-palette-item");
    rows.forEach((row, idx) => {
      const active = idx === cmdPaletteActiveIdx;
      row.classList.toggle("is-active", active);
      row.setAttribute("aria-selected", String(active));
      if (active) {
        row.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function renderCommandPaletteList() {
    if (!el.cmdPaletteList) return;
    const query = el.cmdPaletteInput?.value || "";
    const { sections, tokens } = buildCommandPaletteSections(query);
    const flat = [];
    el.cmdPaletteList.innerHTML = "";

    if (!sections.length) {
      cmdPaletteEntries = [];
      cmdPaletteActiveIdx = 0;
      el.cmdPaletteList.innerHTML = `<div class="carryover-empty">'${escapeHtml(query.trim())}'에 일치하는 일정·백로그·D-Day·명령이 없습니다.</div>`;
      return;
    }

    const frag = document.createDocumentFragment();
    for (const sec of sections) {
      const titleEl = document.createElement("div");
      titleEl.className = "cmd-palette-section-title";
      titleEl.setAttribute("role", "presentation");
      titleEl.textContent = sec.title;
      frag.appendChild(titleEl);

      for (const entry of sec.entries) {
        const idx = flat.length;
        flat.push(entry);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cmd-palette-item";
        btn.setAttribute("role", "option");
        btn.dataset.cmdIdx = String(idx);
        btn.innerHTML = `
          <div class="cmd-palette-item-main">
            <span class="cmd-palette-item-icon">${escapeHtml(entry.icon || "🔎")}</span>
            <div class="cmd-palette-item-text">
              <div class="cmd-palette-item-title">${entry.important ? `<span class="cmd-palette-imp-badge" title="중요 일정">★</span>` : ""}${highlightSearchMatch(entry.title, tokens)}</div>
              <div class="cmd-palette-item-sub">${highlightSearchMatch(entry.sub, tokens)}</div>
            </div>
          </div>
          <span class="cmd-palette-badge">${escapeHtml(entry.badge || "")}</span>
        `;
        frag.appendChild(btn);
      }
    }

    cmdPaletteEntries = flat;
    cmdPaletteActiveIdx = clamp(cmdPaletteActiveIdx, 0, Math.max(0, flat.length - 1));
    el.cmdPaletteList.appendChild(frag);
    updateCommandPaletteActiveRow();
  }

  function openCommandPalette() {
    if (!el.commandPaletteModal) return;
    closeCalendarPopover();
    if (el.cmdPaletteInput) el.cmdPaletteInput.value = "";
    cmdPaletteActiveIdx = 0;
    renderCommandPaletteList();
    el.commandPaletteModal.classList.remove("hidden");
    setTimeout(() => el.cmdPaletteInput?.focus(), 20);
    void ensureSearchRangeLoaded();
  }

  function closeCommandPalette() {
    el.commandPaletteModal?.classList.add("hidden");
  }

  async function executePaletteItem(entry) {
    if (!entry) return;
    closeCommandPalette();

    if (entry.kind === "action") {
      await entry.run();
      return;
    }

    if (entry.kind === "dday") {
      await loadDay(entry.item.date);
      showToast(`📅 ${entry.item.date} (${entry.item.title}) 일정으로 이동했습니다.`, entry.item.icon || "⏳");
      return;
    }

    if (entry.kind === "backlog") {
      let prefsChanged = false;
      if (prefs.showBacklogList === false) {
        prefs.showBacklogList = true;
        prefsChanged = true;
      }
      if (prefs.backlogCollapsed) {
        prefs.backlogCollapsed = false;
        prefsChanged = true;
      }
      if (prefsChanged) {
        PlannerAPI.savePrefs(prefs);
        applyPrefsToUI();
        renderLeftPanel();
      }
      switchMobileTab("dock");
      requestAnimationFrame(() => {
        const escId =
          typeof CSS !== "undefined" && CSS.escape
            ? CSS.escape(entry.item.id)
            : String(entry.item.id).replace(/["\\]/g, "\\$&");
        const card = el.backlogList?.querySelector(`.dock-card[data-id="${escId}"]`);
        if (card) {
          card.scrollIntoView({ behavior: "smooth", block: "center" });
          highlightElementBriefly(card);
        }
      });
      return;
    }

    if (entry.kind === "schedule") {
      const targetDate = entry.item.date;
      if (targetDate && targetDate !== currentDate) {
        await loadDay(targetDate, false);
      }
      focusScheduleById(entry.item.id, entry.item);
    }
  }

  function clearUrlFocusParam() {
    try {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("focus")) return;
      url.searchParams.delete("focus");
      window.history.replaceState({}, "", url.toString());
    } catch {
      // ignore history errors
    }
  }

  function consumePendingFocusSchedule() {
    if (!pendingFocusScheduleId) return;
    const targetId = pendingFocusScheduleId;
    pendingFocusScheduleId = "";
    focusScheduleById(targetId);
    clearUrlFocusParam();
  }

  function focusScheduleById(scheduleId, fallbackItem = null) {
    const live = findItemById(scheduleId) || fallbackItem;
    if (!live) return false;
    if (live.hasStartAt) {
      jumpToSchedule(live);
      return true;
    }
    if (prefs.untimedCollapsed) {
      prefs.untimedCollapsed = false;
      PlannerAPI.savePrefs(prefs);
      applyPrefsToUI();
    }
    switchMobileTab("dock");
    requestAnimationFrame(() => {
      const escId =
        typeof CSS !== "undefined" && CSS.escape
          ? CSS.escape(live.id)
          : String(live.id).replace(/["\\]/g, "\\$&");
      const card = el.untimedList?.querySelector(`.dock-card[data-id="${escId}"]`);
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        highlightElementBriefly(card);
      }
    });
    return true;
  }

  /* -------------------- 이벤트 바인딩 -------------------- */

  function bindControls() {
    el.datePicker?.addEventListener("change", (e) => {
      if (e.target.value) loadDay(e.target.value);
    });

    el.datePickerBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (el.calendarPopover?.classList.contains("hidden")) {
        openCalendarPopover();
      } else {
        closeCalendarPopover();
      }
    });

    el.calPrevMonthBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      shiftCalendarMonth(-1);
    });

    el.calNextMonthBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      shiftCalendarMonth(1);
    });

    el.calTodayBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      closeCalendarPopover();
      loadDay(PlannerAPI.todayKst());
    });

    el.calendarPopover?.addEventListener("click", (e) => {
      e.stopPropagation();
    });

    document.addEventListener("click", (e) => {
      if (
        el.calendarPopover &&
        !el.calendarPopover.classList.contains("hidden") &&
        !el.dateNav?.contains(e.target)
      ) {
        closeCalendarPopover();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeCalendarPopover();
      }
    });

    el.prevDayBtn.addEventListener("click", () => {
      closeCalendarPopover();
      loadDay(PlannerAPI.shiftDateStr(currentDate, -1));
    });
    el.nextDayBtn.addEventListener("click", () => {
      closeCalendarPopover();
      loadDay(PlannerAPI.shiftDateStr(currentDate, 1));
    });
    el.todayBtn.addEventListener("click", () => {
      closeCalendarPopover();
      loadDay(PlannerAPI.todayKst());
    });

    el.snapSelect?.addEventListener("change", (e) => {
      prefs.snapMin = Number(e.target.value);
      PlannerAPI.savePrefs(prefs);
      showToast(`스냅 간격: ${prefs.snapMin}분`);
    });

    el.zoomRange?.addEventListener("input", (e) => {
      prefs.pxPerMin = Number(e.target.value);
      if (el.zoomValueLabel) {
        el.zoomValueLabel.textContent = `${prefs.pxPerMin.toFixed(2)}x`;
      }
      if (!zoomRafId) {
        zoomRafId = requestAnimationFrame(() => {
          zoomRafId = null;
          renderTimelineGrid();
          renderEvents();
          renderNowState();
        });
      }
    });
    el.zoomRange?.addEventListener("change", (e) => {
      prefs.pxPerMin = Number(e.target.value);
      PlannerAPI.savePrefs(prefs);
    });

    el.defaultDurationSelect?.addEventListener("change", (e) => {
      prefs.defaultDurationMin = Number(e.target.value);
      PlannerAPI.savePrefs(prefs);
      showToast(`새 일정 기본 길이: ${getDefaultDurationMin()}분`);
    });

    el.earlyStartHourSelect?.addEventListener("change", (e) => {
      const startHour = clamp(Number(e.target.value), 0, 11);
      prefs.earlyStartHour = startHour;
      if ((Number(prefs.earlyEndHour) || 7) <= startHour) {
        prefs.earlyEndHour = Math.min(12, startHour + 1);
      }
      PlannerAPI.savePrefs(prefs);
      renderAll();
      const sLabel = `${String(Math.round(getEarlyStartMin() / 60)).padStart(2, "0")}:00`;
      const eLabel = `${String(Math.round(getEarlyEndMin() / 60)).padStart(2, "0")}:00`;
      showToast(`새벽 접기 기준: ${sLabel} ~ ${eLabel}`);
    });

    el.earlyEndHourSelect?.addEventListener("change", (e) => {
      const endHour = clamp(Number(e.target.value), 1, 12);
      prefs.earlyEndHour = endHour;
      if ((Number(prefs.earlyStartHour) || 0) >= endHour) {
        prefs.earlyStartHour = Math.max(0, endHour - 1);
      }
      PlannerAPI.savePrefs(prefs);
      renderAll();
      const sLabel = `${String(Math.round(getEarlyStartMin() / 60)).padStart(2, "0")}:00`;
      const eLabel = `${String(Math.round(getEarlyEndMin() / 60)).padStart(2, "0")}:00`;
      showToast(`새벽 접기 기준: ${sLabel} ~ ${eLabel}`);
    });

    el.earlyCollapsedCheck?.addEventListener("change", (e) => {
      prefs.earlyCollapsed = e.target.checked;
      PlannerAPI.savePrefs(prefs);
      renderAll();
    });

    el.cascadeCheck?.addEventListener("change", (e) => {
      setCascadeMode(e.target.checked);
    });

    el.cascadeToggleBtn?.addEventListener("click", () => {
      toggleCascadeMode();
    });

    el.earlyToggleBtn.addEventListener("click", () => {
      prefs.earlyCollapsed = !prefs.earlyCollapsed;
      PlannerAPI.savePrefs(prefs);
      renderAll();
    });

    el.openRoutinesBtn?.addEventListener("click", () => {
      openApiSettingsModal("routines");
    });

    el.settingsTabBar?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-settings-tab]");
      if (!btn) return;
      setActiveSettingsTab(btn.dataset.settingsTab);
    });

    el.routineUntimedCheck?.addEventListener("change", (e) => {
      if (el.routineTime) el.routineTime.disabled = e.target.checked;
      if (el.routineDuration) el.routineDuration.disabled = e.target.checked;
    });

    el.routineWeekdayBar?.querySelectorAll("[data-day-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const kind = btn.dataset.dayPreset;
        const target =
          kind === "none"
            ? []
            : kind === "weekdays"
              ? [1, 2, 3, 4, 5]
              : kind === "weekend"
                ? [0, 6]
                : [0, 1, 2, 3, 4, 5, 6];
        el.routineWeekdayBar.querySelectorAll('.routine-weekday-chips input[type="checkbox"]').forEach((cb) => {
          cb.checked = target.includes(Number(cb.value));
        });
      });
    });

    el.routineCancelEditBtn?.addEventListener("click", () => {
      resetRoutineForm();
    });

    el.addRoutineForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (el.addRoutineForm.dataset.submitting === "1") return;
      const title = el.routineTitle.value.trim();
      if (!title) return;

      const weekdays = [...el.routineWeekdayBar.querySelectorAll('.routine-weekday-chips input[type="checkbox"]:checked')].map(
        (cb) => Number(cb.value)
      );
      if (!weekdays.length) {
        showToast("반복할 요일을 1개 이상 선택해 주세요.", "⚠️");
        return;
      }

      const untimed = Boolean(el.routineUntimedCheck?.checked);
      const startTime = untimed ? null : el.routineTime?.value || null;
      const durationMin = untimed ? 0 : Number(el.routineDuration?.value ?? 30);
      const skipHolidays = Boolean(el.routineSkipHolidaysCheck?.checked);
      const notifyOffsets = selectValueToRoutineNotifyOffsets(el.routineNotifySelect?.value || "default");
      const editId = el.routineEditId?.value?.trim() || "";

      const submitBtn = el.addRoutineForm.querySelector('button[type="submit"]');
      el.addRoutineForm.dataset.submitting = "1";
      if (submitBtn) submitBtn.disabled = true;

      try {
        if (editId) {
          await PlannerAPI.patchRoutineTemplate(editId, {
            title,
            type: el.routineType?.value || "schedule",
            start_time: startTime,
            duration_min: durationMin,
            weekdays,
            skip_holidays: skipHolidays,
            notify_offsets: notifyOffsets
          });
          resetRoutineForm();
          await loadAndRenderRoutines();
          showToast(`루틴 '${title}'을(를) 수정했습니다. (이후 날짜부터 반영)`, "✏️");
        } else {
          const routineType = el.routineType?.value || "schedule";
          await PlannerAPI.createRoutineTemplate({
            title,
            type: routineType,
            start_time: startTime,
            duration_min: durationMin,
            weekdays,
            skip_holidays: skipHolidays,
            notify_offsets: notifyOffsets,
            enabled: true
          });
          resetRoutineForm();
          await loadAndRenderRoutines();
          const todayKst = PlannerAPI.todayKst();
          const routineStartMin = PlannerAPI.hhmmToMinutes(startTime);
          const includesCurrentWeekday = weekdays.includes(PlannerAPI.getKstWeekday(currentDate));
          const currentHolidayName = getKoreanHolidayName(currentDate);
          const isPastToday =
            currentDate === todayKst &&
            includesCurrentWeekday &&
            routineStartMin !== null &&
            routineStartMin < getNowKstMinutes();

          const applied = await PlannerAPI.applyRoutinesForDate(currentDate, { includePast: false });
          if (applied > 0) {
            await loadDay(currentDate, false);
            showToast(`루틴 '${title}'을(를) 추가하고 현재 날짜에도 바로 반영했습니다.`, "🔁");
          } else if (skipHolidays && currentHolidayName) {
            showToast(
              `루틴 '${title}'을(를) 추가했습니다. ${currentDate}은 공휴일(${currentHolidayName})이라 자동 생성을 건너뛰었습니다.`,
              "🔁"
            );
          } else if (isPastToday) {
            showToast(
              `루틴 '${title}'을(를) 추가했습니다. 오늘(${startTime})은 이미 지나 내일부터 적용됩니다.`,
              "🔁"
            );
          } else {
            showToast(`루틴 '${title}'을(를) 추가했습니다.`, "🔁");
          }
        }
      } catch (err) {
        showToast(`루틴 저장 실패: ${err.message}`, "⚠️");
      } finally {
        el.addRoutineForm.dataset.submitting = "";
        if (submitBtn) submitBtn.disabled = false;
      }
    });

    el.applyRoutinesNowBtn?.addEventListener("click", async () => {
      try {
        let added = await PlannerAPI.applyRoutinesForDate(currentDate, {
          includePast: false,
          force: true
        });
        if (added === 0 && currentDate === PlannerAPI.todayKst()) {
          const includePast = window.confirm(
            "현재 시각 이후에 새로 반영할 루틴이 없습니다. 이미 지난 시간의 오늘 루틴도 포함해 반영할까요?"
          );
          if (includePast) {
            added = await PlannerAPI.applyRoutinesForDate(currentDate, {
              includePast: true,
              force: true
            });
          }
        }
        if (added > 0) {
          await loadDay(currentDate, false);
          showToast(`현재 날짜(${currentDate})에 루틴 ${added}건을 반영했습니다.`, "🔁");
        } else {
          showToast("현재 날짜에 새로 반영할 루틴이 없습니다.");
        }
      } catch (err) {
        showToast(`루틴 반영 실패: ${err.message}`, "⚠️");
      }
    });

    el.themeSelect?.addEventListener("change", (e) => {
      prefs.theme = e.target.value === "light" ? "light" : "dark";
      PlannerAPI.savePrefs(prefs);
      applyPrefsToUI();
      showToast(prefs.theme === "light" ? "라이트 모드로 전환했습니다" : "다크 모드로 전환했습니다");
    });

    el.dimCompletedCheck?.addEventListener("change", (e) => {
      prefs.dimCompleted = e.target.checked;
      PlannerAPI.savePrefs(prefs);
      applyPrefsToUI();
      showToast(prefs.dimCompleted ? "완료 일정을 흐리게 표시합니다." : "완료 일정을 선명하게 표시합니다.");
    });

    el.trackScheduleDoneCheck?.addEventListener("change", (e) => {
      prefs.trackScheduleDone = e.target.checked;
      PlannerAPI.savePrefs(prefs);
      applyPrefsToUI();
      renderAll();
      showToast(
        prefs.trackScheduleDone
          ? "일정(📅) 완료 체크박스를 사용합니다."
          : "일정(📅)은 완료 체크 없이 시간 경과로 관리합니다."
      );
    });

    el.showPlacedListCheck?.addEventListener("change", (e) => {
      prefs.showPlacedList = e.target.checked;
      PlannerAPI.savePrefs(prefs);
      applyPrefsToUI();
      renderAll();
      showToast(prefs.showPlacedList ? "좌측 배치 목록을 표시합니다." : "좌측 배치 목록을 숨겼습니다.");
    });

    el.showBacklogListCheck?.addEventListener("change", (e) => {
      prefs.showBacklogList = e.target.checked;
      PlannerAPI.savePrefs(prefs);
      applyPrefsToUI();
      renderAll();
      showToast(prefs.showBacklogList ? "나중에 할 일(백로그)을 표시합니다." : "나중에 할 일(백로그)을 숨겼습니다.");
    });

    const setShowPresetBar = (visible) => {
      prefs.showPresetBar = Boolean(visible);
      PlannerAPI.savePrefs(prefs);
      applyPrefsToUI();
      renderPresets();
      showToast(prefs.showPresetBar ? "빠른 블록 바를 표시합니다." : "빠른 블록 바를 숨겼습니다.", "⚡");
    };

    [el.showPresetBarCheck, el.showPresetBarPresetTabCheck].forEach((checkbox) => {
      checkbox?.addEventListener("change", (e) => {
        setShowPresetBar(e.target.checked);
      });
    });

    [
      [el.untimedCollapseBtn, "untimedCollapsed"],
      [el.placedCollapseBtn, "placedCollapsed"],
      [el.backlogCollapseBtn, "backlogCollapsed"],
      [el.reminderCollapseBtn, "reminderCollapsed"],
    ].forEach(([btn, prefKey]) => {
      btn?.addEventListener("click", () => {
        prefs[prefKey] = !prefs[prefKey];
        PlannerAPI.savePrefs(prefs);
        applyPrefsToUI();
      });
    });

    el.carryOverBtn?.addEventListener("click", () => {
      openCarryOverModal();
    });

    el.carryOverSelectAllCheck?.addEventListener("change", () => {
      const checked = Boolean(el.carryOverSelectAllCheck.checked);
      const visible = getVisibleCarryOverItems();
      for (const item of visible) {
        if (checked) carryOverSelectedIds.add(item.id);
        else carryOverSelectedIds.delete(item.id);
      }
      renderCarryOverModalList();
    });

    el.carryOverExcludeRoutinesCheck?.addEventListener("change", () => {
      renderCarryOverModalList();
    });

    el.carryOverConfirmBtn?.addEventListener("click", () => {
      void confirmCarryOverSelection();
    });

    el.openSearchPaletteBtn?.addEventListener("click", () => {
      openCommandPalette();
    });

    el.cmdPaletteInput?.addEventListener("input", () => {
      cmdPaletteActiveIdx = 0;
      renderCommandPaletteList();
    });

    el.cmdPaletteInput?.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (cmdPaletteEntries.length > 0) {
          cmdPaletteActiveIdx = (cmdPaletteActiveIdx + 1) % cmdPaletteEntries.length;
          updateCommandPaletteActiveRow();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (cmdPaletteEntries.length > 0) {
          cmdPaletteActiveIdx =
            (cmdPaletteActiveIdx - 1 + cmdPaletteEntries.length) % cmdPaletteEntries.length;
          updateCommandPaletteActiveRow();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        const selected = cmdPaletteEntries[cmdPaletteActiveIdx];
        if (selected) void executePaletteItem(selected);
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeCommandPalette();
      }
    });

    el.cmdPaletteList?.addEventListener("click", (e) => {
      e.stopPropagation();
      const itemBtn = e.target.closest(".cmd-palette-item");
      if (!itemBtn) return;
      const idx = Number(itemBtn.dataset.cmdIdx);
      const entry = cmdPaletteEntries[idx];
      if (entry) void executePaletteItem(entry);
    });

    el.addBacklogForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (el.addBacklogForm.dataset.submitting === "1") return;
      const title = el.newBacklogTitle?.value?.trim() || "";
      if (!title) return;
      el.addBacklogForm.dataset.submitting = "1";
      el.newBacklogTitle.value = "";
      try {
        await createScheduleAndRecord(
          {
            date: null,
            start_at: null,
            end_at: null,
            title,
            type: "task",
            source: "app",
            memo: ""
          },
          `'${title}'을(를) 나중에 할 일에 보관했습니다.`
        );
      } catch (err) {
        if (el.newBacklogTitle && !el.newBacklogTitle.value) {
          el.newBacklogTitle.value = title;
        }
        showToast(`백로그 등록 실패: ${err.message}`, "⚠️");
      } finally {
        delete el.addBacklogForm.dataset.submitting;
      }
    });

    el.placedTasksOnlyBtn?.addEventListener("click", () => {
      prefs.placedTasksOnly = !prefs.placedTasksOnly;
      PlannerAPI.savePrefs(prefs);
      applyPrefsToUI();
      renderAll();
      showToast(prefs.placedTasksOnly ? "배치 목록: 할 일만 표시" : "배치 목록: 전체 표시");
    });

    el.browserNotifyCheck?.addEventListener("change", async (e) => {
      if (!e.target.checked) {
        prefs.browserNotify = false;
        PlannerAPI.savePrefs(prefs);
        showToast("브라우저 정각 알림을 껐습니다.");
        return;
      }

      if (typeof Notification === "undefined") {
        e.target.checked = false;
        prefs.browserNotify = false;
        PlannerAPI.savePrefs(prefs);
        showToast("이 브라우저는 데스크톱 알림을 지원하지 않습니다.", "⚠️");
        return;
      }

      if (Notification.permission === "granted") {
        prefs.browserNotify = true;
        PlannerAPI.savePrefs(prefs);
        showToast("브라우저 정각 알림이 켜졌습니다.", "🔔");
        return;
      }

      if (Notification.permission === "denied") {
        e.target.checked = false;
        prefs.browserNotify = false;
        PlannerAPI.savePrefs(prefs);
        showToast("브라우저 알림 권한이 차단되어 있습니다. 사이트 설정에서 허용해 주세요.", "⚠️");
        return;
      }

      const result = await Notification.requestPermission();
      if (result === "granted") {
        prefs.browserNotify = true;
        PlannerAPI.savePrefs(prefs);
        applyPrefsToUI();
        showToast("브라우저 정각 알림이 활성화되었습니다.", "🔔");
      } else {
        e.target.checked = false;
        prefs.browserNotify = false;
        PlannerAPI.savePrefs(prefs);
        applyPrefsToUI();
        showToast("알림 권한이 허용되지 않았습니다.", "⚠️");
      }
    });

    async function persistPushSettingsPatch(patch, toastMsg = "") {
      const seq = ++pushSettingsSeq;
      const prev = pushSettings;
      const nextLocal = PlannerAPI.normalizePushSettings({ ...pushSettings, ...patch });
      pushSettings = nextLocal;
      applyPushRulesToUI();
      renderPushStatusAndBanner();
      try {
        const saved = await PlannerAPI.savePushSettings(nextLocal);
        if (seq !== pushSettingsSeq) return;
        pushSettings = saved;
        applyPushRulesToUI();
        renderPushStatusAndBanner();
        if (toastMsg) showToast(toastMsg, "🔔");
      } catch (err) {
        if (seq !== pushSettingsSeq) return;
        pushSettings = prev;
        applyPushRulesToUI();
        renderPushStatusAndBanner();
        showToast(`푸시 규칙 저장 실패: ${err.message}`, "⚠️");
      }
    }

    el.pushDeviceEnabledCheck?.addEventListener("change", async (e) => {
      const wantEnable = e.target.checked;
      try {
        await toggleCurrentDevicePush(wantEnable);
      } catch (err) {
        e.target.checked = isCurrentDevicePushSubscribed;
        showToast(err.message || "푸시 설정을 변경하지 못했습니다.", "⚠️");
      }
    });

    el.pushTestBtn?.addEventListener("click", async () => {
      if (isPushBusy) return;
      isPushBusy = true;
      renderPushStatusAndBanner();
      const prevLabel = el.pushTestBtn.textContent;
      el.pushTestBtn.textContent = "발송 중...";
      try {
        const res = await PlannerAPI.sendTestPush();
        if (res?.delivered > 0) {
          showToast(`테스트 푸시를 ${res.delivered}개 기기로 보냈습니다.`, "🔔");
        } else {
          showToast("테스트 푸시 전송에 실패했습니다. 기기 상태를 확인해 주세요.", "⚠️");
        }
        await refreshPushUiState();
      } catch (err) {
        showToast(`테스트 푸시 실패: ${err.message}`, "⚠️");
      } finally {
        isPushBusy = false;
        el.pushTestBtn.textContent = prevLabel;
        renderPushStatusAndBanner();
      }
    });

    el.pushMasterEnabledCheck?.addEventListener("change", (e) => {
      void persistPushSettingsPatch(
        { enabled: e.target.checked },
        e.target.checked ? "서버 푸시 알림을 켰습니다." : "서버 푸시 알림을 일시 중지했습니다."
      );
      syncPomodoroPushSchedule();
    });

    el.pushTargetScopeSelect?.addEventListener("change", (e) => {
      void persistPushSettingsPatch({ target_scope: e.target.value }, "푸시 알림 대상을 저장했습니다.");
    });

    el.pushOffsetsChips?.addEventListener("change", (e) => {
      if (!(e.target instanceof HTMLInputElement)) return;
      const offsets = [...el.pushOffsetsChips.querySelectorAll('input[type="checkbox"]:checked')]
        .map((cb) => Number(cb.value))
        .filter((n) => Number.isInteger(n))
        .sort((a, b) => a - b);
      if (offsets.length === 0) {
        showToast("선택된 시점이 없어 일정·할 일 푸시가 울리지 않습니다.", "ℹ️");
      }
      void persistPushSettingsPatch({ offsets_min: offsets });
    });

    el.pushReminderOffsetsChips?.addEventListener("change", (e) => {
      if (!(e.target instanceof HTMLInputElement)) return;
      const offsets = [...el.pushReminderOffsetsChips.querySelectorAll('input[type="checkbox"]:checked')]
        .map((cb) => Number(cb.value))
        .filter((n) => Number.isInteger(n))
        .sort((a, b) => a - b);
      if (offsets.length === 0) {
        showToast("선택된 시점이 없어 알림(🔔) 푸시가 울리지 않습니다.", "ℹ️");
      }
      void persistPushSettingsPatch({ reminder_offsets_min: offsets });
    });

    el.pushQuietEnabledCheck?.addEventListener("change", (e) => {
      void persistPushSettingsPatch(
        { quiet_enabled: e.target.checked },
        e.target.checked ? "방해 금지 시간을 켰습니다." : "방해 금지 시간을 껐습니다."
      );
    });

    el.pushQuietStartSelect?.addEventListener("change", (e) => {
      void persistPushSettingsPatch({ quiet_start: e.target.value }, "방해 금지 시작 시각을 저장했습니다.");
    });

    el.pushQuietEndSelect?.addEventListener("change", (e) => {
      void persistPushSettingsPatch({ quiet_end: e.target.value }, "방해 금지 종료 시각을 저장했습니다.");
    });

    el.pushQuietBypassCheck?.addEventListener("change", (e) => {
      void persistPushSettingsPatch({ quiet_bypass_important: e.target.checked });
    });

    el.pushMorningEnabledCheck?.addEventListener("change", (e) => {
      void persistPushSettingsPatch(
        { morning_briefing_enabled: e.target.checked },
        e.target.checked ? "아침 브리핑 푸시를 켰습니다." : "아침 브리핑 푸시를 껐습니다."
      );
    });

    el.pushMorningTimeSelect?.addEventListener("change", (e) => {
      void persistPushSettingsPatch(
        { morning_briefing_time: e.target.value },
        `아침 브리핑 시각을 ${e.target.value}로 저장했습니다.`
      );
    });

    el.pushMorningSkipOffdaysCheck?.addEventListener("change", (e) => {
      void persistPushSettingsPatch({ morning_briefing_skip_offdays: e.target.checked });
    });

    el.pushEveningEnabledCheck?.addEventListener("change", (e) => {
      void persistPushSettingsPatch(
        { evening_summary_enabled: e.target.checked },
        e.target.checked ? "저녁 미완료 리마인더를 켰습니다." : "저녁 미완료 리마인더를 껐습니다."
      );
    });

    el.pushEveningTimeSelect?.addEventListener("change", (e) => {
      void persistPushSettingsPatch(
        { evening_summary_time: e.target.value },
        `저녁 리마인더 시각을 ${e.target.value}로 저장했습니다.`
      );
    });

    el.pushPomodoroEnabledCheck?.addEventListener("change", (e) => {
      void persistPushSettingsPatch(
        { pomodoro_push_enabled: e.target.checked },
        e.target.checked
          ? "뽀모도로 백그라운드 종료 푸시를 켰습니다."
          : "뽀모도로 백그라운드 종료 푸시를 껐습니다."
      );
      syncPomodoroPushSchedule();
    });

    const bindDigestTestBtn = (btn, digestType, label) => {
      btn?.addEventListener("click", async () => {
        if (isPushBusy) return;
        isPushBusy = true;
        renderPushStatusAndBanner();
        const prev = btn.textContent;
        btn.textContent = "발송 중...";
        try {
          const res = await PlannerAPI.sendTestDigestPush(digestType);
          if (res?.delivered > 0) {
            showToast(`${label} 미리보기를 ${res.delivered}개 기기로 보냈습니다.`, "🔔");
          } else {
            showToast(`${label} 미리보기 발송에 실패했습니다.`, "⚠️");
          }
          await refreshPushUiState();
        } catch (err) {
          showToast(`미리보기 실패: ${err.message}`, "⚠️");
        } finally {
          isPushBusy = false;
          btn.textContent = prev;
          renderPushStatusAndBanner();
        }
      });
    };
    bindDigestTestBtn(el.pushMorningTestBtn, "morning", "아침 브리핑");
    bindDigestTestBtn(el.pushEveningTestBtn, "evening", "저녁 리마인더");

    el.editNotifyModeSelect?.addEventListener("change", (e) => {
      const mode = e.target.value;
      el.editNotifyOffsetsChips?.classList.toggle("hidden", mode !== "custom");
      if (mode === "custom" && el.editNotifyOffsetsChips) {
        const checked = el.editNotifyOffsetsChips.querySelectorAll('input[type="checkbox"]:checked');
        if (checked.length === 0) {
          el.editNotifyOffsetsChips.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
            cb.checked = cb.value === "0" || cb.value === "10";
          });
        }
      }
    });

    el.settingsWidgetChecks?.querySelectorAll("input[data-widget]").forEach((cb) => {
      cb.addEventListener("change", () => {
        prefs.widgets[cb.dataset.widget] = cb.checked;
        PlannerAPI.savePrefs(prefs);
        applyPrefsToUI();
      });
    });

    el.resetPresetsBtn?.addEventListener("click", () => {
      prefs.presets = PlannerAPI.getDefaultPresets();
      PlannerAPI.savePrefs(prefs);
      resetPresetForm();
      renderPresets();
      showToast("빠른 블록 프리셋을 기본값으로 복원했습니다.", "⚡");
    });

    el.resetAllPrefsBtn?.addEventListener("click", () => {
      if (
        !window.confirm(
          "테마, 스냅, 줌, 위젯, 프리셋 등 모든 로컬 설정을 기본값으로 되돌릴까요?\n(저장된 일정 데이터와 로그인 세션은 유지됩니다.)"
        )
      ) {
        return;
      }
      prefs = PlannerAPI.resetPrefsToDefault();
      renderPresetManager();
      renderPresets();
      renderAll();
      showToast("모든 플래너 설정을 기본값으로 초기화했습니다.", "🔄");
    });

    el.undoBtn.addEventListener("click", () => {
      undoLastAction();
    });

    el.syncNowBtn.addEventListener("click", async () => {
      invalidateCarryOverSourceCache();
      invalidateCalendarMonthCache();
      invalidateSearchIndexCache();
      const ok = await loadDay(currentDate, false);
      if (ok) showToast("일정을 새로고침했습니다.", "🔄");
    });

    const compactBar = el.nowBanner.querySelector(".island-compact");
    if (compactBar) {
      compactBar.addEventListener("click", (e) => {
        e.stopPropagation();
        const willExpand = !el.nowBanner.classList.contains("is-expanded");
        setIslandExpanded(willExpand);
      });
    }
    if (el.islandExpanded) {
      el.islandExpanded.addEventListener("pointerdown", () => {
        if (el.nowBanner.classList.contains("is-expanded")) {
          setIslandExpanded(true);
        }
      });
    }
    el.nowBanner.addEventListener("mouseenter", () => {
      alignDynamicIsland();
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        setIslandExpanded(true);
      }
    });
    el.nowBanner.addEventListener("mouseleave", () => {
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        setIslandExpanded(false);
      }
    });
    el.nowBanner.addEventListener("focusin", alignDynamicIsland);
    window.addEventListener("resize", () => {
      if (islandAlignRafId) cancelAnimationFrame(islandAlignRafId);
      islandAlignRafId = requestAnimationFrame(() => {
        islandAlignRafId = null;
        alignDynamicIsland();
      });
    });
    document.addEventListener("pointerdown", (e) => {
      if (el.nowBanner.classList.contains("is-expanded") && !el.nowBanner.contains(e.target)) {
        setIslandExpanded(false);
      }
    });
    document.addEventListener("click", (e) => {
      if (el.nowBanner.classList.contains("is-expanded") && !el.nowBanner.contains(e.target)) {
        setIslandExpanded(false);
      }
    });

    el.typeFilterBar.querySelectorAll(".filter-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTypeFilter = btn.dataset.type;
        el.typeFilterBar.querySelectorAll(".filter-chip").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderEvents();
      });
    });

    const openQuickNewEvent = () => {
      const dur = getDefaultDurationMin();
      const next = findNextAvailableSlot(dur);
      openNewEventModal(next, Math.min(1440, next + dur));
    };

    el.addEventBtn.addEventListener("click", openQuickNewEvent);
    if (el.mobileAddFab) {
      el.mobileAddFab.addEventListener("click", openQuickNewEvent);
    }
    if (el.mobileUndoFab) {
      el.mobileUndoFab.addEventListener("click", () => undoLastAction());
    }

    // 모바일 반응형: 날짜 네비게이션을 타임라인 바로 위로 이동 & 하단 탭 전환
    const mobileMq = window.matchMedia("(max-width: 960px)");
    const syncResponsiveDateNav = () => {
      if (!el.dateNav || !el.desktopDateSlot || !el.mobileDateSlot) return;
      const targetSlot = mobileMq.matches ? el.mobileDateSlot : el.desktopDateSlot;
      if (el.dateNav.parentElement !== targetSlot) {
        targetSlot.appendChild(el.dateNav);
      }
      alignDynamicIsland();
    };
    syncResponsiveDateNav();
    if (mobileMq.addEventListener) {
      mobileMq.addEventListener("change", syncResponsiveDateNav);
    } else {
      window.addEventListener("resize", syncResponsiveDateNav);
    }

    if (el.mobileTabBar && el.appShell) {
      el.mobileTabBar.querySelectorAll(".mobile-tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          switchMobileTab(btn.dataset.mobileTab || "timeline");
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });
    }

    // 좌측 시간 미정 할 일 추가
    el.addStagedForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (el.addStagedForm.dataset.submitting === "1") return;
      const title = el.newStagedTitle.value.trim();
      if (!title) return;
      el.addStagedForm.dataset.submitting = "1";
      try {
        el.newStagedTitle.value = "";
        await createScheduleAndRecord(
          {
            date: currentDate,
            start_at: null,
            end_at: null,
            title,
            type: "task",
            source: "app",
            memo: ""
          },
          "시간 미정 할 일을 등록했습니다."
        );
      } catch (err) {
        el.newStagedTitle.value = title;
        showToast(`등록 실패: ${err.message}`, "⚠️");
      } finally {
        el.addStagedForm.dataset.submitting = "";
      }
    });

    // 우측 위젯 이벤트 바인딩 (뽀모도로 / 핵심 Top 3 / D-Day / 습관 / 유튜브 / 메모)
    el.pomoTargetSelect?.addEventListener("change", (e) => {
      const val = e.target.value;
      pomoState.targetScheduleId = val;
      pomoState.targetScheduleTitle = val ? findItemById(val)?.title || "" : "";
      pomoState.targetManualEmpty = !val;
      persistPomodoroRuntime();
      if (pomoState.isRunning) syncPomodoroPushSchedule();
    });
    el.pomoPresetRow?.querySelectorAll(".pomo-preset-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        setPomodoroPreset(Number(btn.dataset.pomoMin), btn.dataset.pomoMode || "focus");
      });
    });
    el.pomoToggleBtn?.addEventListener("click", () => {
      if (pomoState.isRunning) {
        pausePomodoro();
      } else {
        startPomodoro();
      }
    });
    el.pomoPlus5Btn?.addEventListener("click", () => extendPomodoroMinutes(5));
    el.pomoResetBtn?.addEventListener("click", () => resetPomodoro());

    el.mitQuickPickToggleBtn?.addEventListener("click", () => {
      mitQuickPickOpen = !mitQuickPickOpen;
      renderMitQuickPickTray();
    });

    el.ddayToggleFormBtn?.addEventListener("click", () => {
      if (!el.addDdayForm) return;
      const willOpen = el.addDdayForm.classList.contains("hidden");
      el.addDdayForm.classList.toggle("hidden", !willOpen);
      if (willOpen) {
        if (el.newDdayDate && !el.newDdayDate.value) {
          el.newDdayDate.value = currentDate;
        }
        el.newDdayTitle?.focus();
      }
    });
    el.addDdayForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (el.addDdayForm.dataset.submitting === "1") return;
      const title = el.newDdayTitle?.value.trim() || "";
      const date = el.newDdayDate?.value || "";
      if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
      const icon = el.newDdayIcon?.value.trim() || "📌";
      const submitBtn = el.addDdayForm.querySelector('button[type="submit"]');
      el.addDdayForm.dataset.submitting = "1";
      if (submitBtn) submitBtn.disabled = true;
      try {
        const created = await PlannerAPI.createDday({ title, date, icon });
        ddays = [...ddays.filter((d) => d.id !== created.id), created];
        el.newDdayTitle.value = "";
        el.addDdayForm.classList.add("hidden");
        renderDdayWidget();
        if (el.calendarPopover && !el.calendarPopover.classList.contains("hidden")) {
          renderCalendarPopover({ skipFetch: true });
        }
        showToast(`⏳ '${title}' D-Day를 추가했습니다.`, icon);
      } catch (err) {
        showToast(`D-Day 추가 실패: ${err.message}`, "⚠️");
      } finally {
        el.addDdayForm.dataset.submitting = "";
        if (submitBtn) submitBtn.disabled = false;
      }
    });

    el.habitToggleFormBtn?.addEventListener("click", () => {
      habitEditMode = !habitEditMode;
      renderHabitsWidget();
      if (habitEditMode) el.newHabitTitle?.focus();
    });
    el.addHabitForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = el.newHabitTitle?.value.trim() || "";
      if (!title) return;
      const icon = el.newHabitIcon?.value.trim() || "💧";
      const target = clamp(Math.round(Number(el.newHabitTarget?.value) || 1), 1, 99);
      if (!Array.isArray(prefs.habits)) prefs.habits = [];
      prefs.habits.push({ id: PlannerAPI.uid("hb"), icon, title, target });
      PlannerAPI.savePrefs(prefs);
      el.newHabitTitle.value = "";
      el.newHabitTarget.value = "1";
      renderHabitsWidget();
      showToast(`${icon} '${title}' 습관을 추가했습니다.`, icon);
    });

    el.dailyMemo.addEventListener("input", (e) => {
      widgetsState.memo = e.target.value;
      memoSavePendingDate = currentDate;
      clearTimeout(memoSaveTimer);
      memoSaveTimer = setTimeout(() => {
        flushMemoSave();
      }, 400);
      updateMemoSavedHint(isSupabaseSignedIn() ? "saving" : "saved");
    });
    el.dailyMemo.addEventListener("blur", () => {
      flushMemoSave();
    });
    window.addEventListener("beforeunload", () => {
      flushMemoSave();
    });

    setupWidgetOrder();
    initDesktopSidebars();

    el.widgetConfigBtn?.addEventListener("click", () => {
      openApiSettingsModal("general", el.settingsDisplaySection);
    });

    el.editMemo?.addEventListener("input", updateEditMemoLinkPreview);

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".event-block") && selectedEventId) {
        selectEventBlock(null);
      }
    });

    // 일정 편집 모달 제어
    initSnapTimePickerGrid();
    el.editBacklogCheck?.addEventListener("change", syncTimeFieldsVisibility);
    el.editTimedCheck.addEventListener("change", syncTimeFieldsVisibility);
    el.editHasEndCheck.addEventListener("change", syncTimeFieldsVisibility);
    el.editType.addEventListener("change", syncTimeFieldsVisibility);

    el.editStart?.addEventListener("change", () => {
      const sMin = PlannerAPI.hhmmToMinutes(el.editStart.value);
      if (sMin !== null) setModalStartMinutes(sMin);
    });
    el.editEnd?.addEventListener("change", () => {
      const eMin = PlannerAPI.hhmmToMinutes(el.editEnd.value);
      if (eMin !== null) setModalEndMinutes(eMin);
    });

    el.editStartPickerBtn?.addEventListener("click", () => openSnapTimePopover("start"));
    el.editEndPickerBtn?.addEventListener("click", () => {
      if (!el.editHasEndCheck.checked) {
        el.editHasEndCheck.checked = true;
        syncTimeFieldsVisibility();
      }
      openSnapTimePopover("end");
    });

    const handleTriggerWheel = (target) => (e) => {
      e.preventDefault();
      const step = prefs.snapMin || 15;
      const dir = e.deltaY < 0 ? 1 : -1;
      if (target === "start") {
        const cur = PlannerAPI.hhmmToMinutes(el.editStart.value) ?? 540;
        setModalStartMinutes(cur + dir * step);
      } else {
        if (!el.editHasEndCheck.checked) {
          el.editHasEndCheck.checked = true;
          syncTimeFieldsVisibility();
        }
        const sMin = PlannerAPI.hhmmToMinutes(el.editStart.value) ?? 540;
        const cur = PlannerAPI.hhmmToMinutes(el.editEnd.value) ?? Math.min(1439, sMin + modalCurrentDurationMin);
        setModalEndMinutes(cur + dir * step);
      }
    };

    const handleTriggerKeydown = (target) => (e) => {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
      e.preventDefault();
      const step = prefs.snapMin || 15;
      const dir = e.key === "ArrowUp" ? 1 : -1;
      if (target === "start") {
        const cur = PlannerAPI.hhmmToMinutes(el.editStart.value) ?? 540;
        setModalStartMinutes(cur + dir * step);
      } else {
        if (!el.editHasEndCheck.checked) {
          el.editHasEndCheck.checked = true;
          syncTimeFieldsVisibility();
        }
        const sMin = PlannerAPI.hhmmToMinutes(el.editStart.value) ?? 540;
        const cur = PlannerAPI.hhmmToMinutes(el.editEnd.value) ?? Math.min(1439, sMin + modalCurrentDurationMin);
        setModalEndMinutes(cur + dir * step);
      }
    };

    el.editStartPickerBtn?.addEventListener("wheel", handleTriggerWheel("start"), { passive: false });
    el.editEndPickerBtn?.addEventListener("wheel", handleTriggerWheel("end"), { passive: false });
    el.editStartPickerBtn?.addEventListener("keydown", handleTriggerKeydown("start"));
    el.editEndPickerBtn?.addEventListener("keydown", handleTriggerKeydown("end"));

    el.editTimeFields?.querySelectorAll(".time-step-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const stepVal = btn.dataset.timeStep;
        if (stepVal === "now") {
          const snapUnit = prefs.snapMin || 15;
          const snappedNow = Math.round(getNowKstMinutes() / snapUnit) * snapUnit;
          setModalStartMinutes(clamp(snappedNow, 0, 1435));
          return;
        }
        const delta = Number(stepVal);
        if (!Number.isFinite(delta)) return;
        const cur = PlannerAPI.hhmmToMinutes(el.editStart.value) ?? 540;
        setModalStartMinutes(cur + delta);
      });
    });

    el.editDurationBar?.querySelectorAll(".dur-chip").forEach((chip) => {
      chip.addEventListener("click", () => applyModalDurationChip(chip.dataset.dur));
    });

    el.snapPopoverCloseBtn?.addEventListener("click", closeSnapTimePopover);
    el.snapTimePopover?.addEventListener("click", (e) => {
      const hourBtn = e.target.closest(".snap-hour-btn");
      if (hourBtn) {
        const h = Number(hourBtn.dataset.hour);
        const target = activeTimePickerTarget || "start";
        const targetInput = target === "end" ? el.editEnd : el.editStart;
        const sMin = PlannerAPI.hhmmToMinutes(el.editStart.value) ?? 540;
        const curMin = PlannerAPI.hhmmToMinutes(targetInput.value) ?? sMin;
        const nextMin = h * 60 + (curMin % 60);
        if (target === "end") {
          setModalEndMinutes(nextMin);
        } else {
          setModalStartMinutes(nextMin);
        }
        return;
      }

      const minBtn = e.target.closest(".snap-min-btn");
      if (minBtn) {
        const m = Number(minBtn.dataset.min);
        const target = activeTimePickerTarget || "start";
        const targetInput = target === "end" ? el.editEnd : el.editStart;
        const sMin = PlannerAPI.hhmmToMinutes(el.editStart.value) ?? 540;
        const curMin = PlannerAPI.hhmmToMinutes(targetInput.value) ?? sMin;
        const nextMin = Math.floor(curMin / 60) * 60 + m;
        if (target === "end") {
          setModalEndMinutes(nextMin);
        } else {
          setModalStartMinutes(nextMin);
        }
        closeSnapTimePopover();
        return;
      }

      const fineBtn = e.target.closest(".snap-fine-btn");
      if (fineBtn) {
        const delta = Number(fineBtn.dataset.fine);
        const target = activeTimePickerTarget || "start";
        const targetInput = target === "end" ? el.editEnd : el.editStart;
        const sMin = PlannerAPI.hhmmToMinutes(el.editStart.value) ?? 540;
        const curMin = PlannerAPI.hhmmToMinutes(targetInput.value) ?? sMin;
        if (target === "end") {
          setModalEndMinutes(curMin + delta);
        } else {
          setModalStartMinutes(curMin + delta);
        }
        return;
      }

      const presetBtn = e.target.closest(".snap-preset-btn");
      if (presetBtn) {
        const presetMin = PlannerAPI.hhmmToMinutes(presetBtn.dataset.quickTime);
        if (presetMin !== null) {
          if (activeTimePickerTarget === "end") {
            setModalEndMinutes(presetMin);
          } else {
            setModalStartMinutes(presetMin);
          }
          closeSnapTimePopover();
        }
      }
    });

    el.eventModal?.addEventListener("click", (e) => {
      if (!activeTimePickerTarget || el.snapTimePopover?.classList.contains("hidden")) return;
      if (
        e.target.closest("#snapTimePopover") ||
        e.target.closest("#editStartPickerBtn") ||
        e.target.closest("#editEndPickerBtn")
      ) {
        return;
      }
      closeSnapTimePopover();
    });

    el.eventForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (el.eventForm.dataset.submitting === "1") return;
      const id = el.editEventId.value;
      const isBacklog = Boolean(el.editBacklogCheck?.checked);
      const dateVal = isBacklog ? null : el.editDate.value || currentDate;
      const titleVal = el.editTitle.value.trim();
      if (!titleVal) return;

      const typeVal = el.editType.value;
      const isReminder = typeVal === "reminder";
      let startAt = null;
      let endAt = null;
      if (!isBacklog && el.editTimedCheck.checked) {
        const startMin = PlannerAPI.hhmmToMinutes(el.editStart.value);
        if (startMin === null) {
          showToast("시작 시각을 입력해 주세요.");
          return;
        }
        startAt = PlannerAPI.kstMinutesToIso(dateVal, startMin);

        if (!isReminder && el.editHasEndCheck.checked && el.editEnd.value) {
          const endMin = PlannerAPI.hhmmToMinutes(el.editEnd.value);
          if (endMin === null || endMin <= startMin) {
            showToast("종료 시각은 시작 시각보다 뒤여야 합니다.");
            return;
          }
          endAt = PlannerAPI.kstMinutesToIso(dateVal, endMin);
        }
      }

      const prevEv = id ? findItemById(id) : null;
      const doneVal = isReminder
        ? false
        : isItemCheckable(typeVal)
          ? el.editDone.checked
          : Boolean(prevEv?.done);

      const memoVal = doneVal ? PlannerAPI.clearSkipMemo(el.editMemo.value) : el.editMemo.value;
      const notifyOffsetsVal = readEventModalNotifyOffsets();
      const payload = {
        date: dateVal,
        title: titleVal,
        type: typeVal,
        start_at: startAt,
        end_at: endAt,
        done: doneVal,
        important: Boolean(el.editImportant?.checked),
        notify_offsets: notifyOffsetsVal,
        memo: memoVal
      };

      const submitBtn = el.eventForm.querySelector('button[type="submit"]');
      el.eventForm.dataset.submitting = "1";
      if (submitBtn) submitBtn.disabled = true;

      try {
        if (id) {
          const dateHint = prevEv ? prevEv.date : currentDate;
          recordLocalMutation(id, dateHint === null || dateVal === null ? null : undefined);
          const updated = await PlannerAPI.patchSchedule(id, payload, dateHint);
          recordLocalMutation(id, updated?.date ?? dateVal);
          markSyncedNow();
          closeEventModal();
          if (updated && (updated.date === null || updated.date === currentDate)) {
            upsertRecordInState(updated, { prevDate: dateHint, render: true, syncCache: true });
          } else if (dateVal) {
            removeRecordFromState(id, dateHint, { render: false, syncCache: true });
            invalidateCalendarMonthCache(dateVal);
            invalidateCalendarMonthCache(dateHint);
            invalidateSearchIndexCache();
            await loadDay(dateVal, false);
          }
          let editUndoEntry = null;
          if (prevEv) {
            const snapPatch = {
              date: prevEv.date,
              title: prevEv.title,
              type: prevEv.type,
              start_at: prevEv.start_at,
              end_at: prevEv.end_at,
              done: prevEv.done,
              important: Boolean(prevEv.important),
              notify_offsets: Array.isArray(prevEv.notify_offsets) ? [...prevEv.notify_offsets] : null,
              memo: prevEv.memo || ""
            };
            editUndoEntry = pushUndoAction(`'${prevEv.title}' 수정`, async () => {
              recordLocalMutation(id, snapPatch.date === null || payload.date === null ? null : undefined);
              const reverted = await PlannerAPI.patchSchedule(id, snapPatch, payload.date);
              recordLocalMutation(id, reverted?.date ?? snapPatch.date);
              markSyncedNow();
              if (reverted && (reverted.date === null || reverted.date === currentDate)) {
                upsertRecordInState(reverted, { prevDate: payload.date, render: true, syncCache: true });
              } else if (snapPatch.date) {
                removeRecordFromState(id, payload.date, { render: false, syncCache: true });
                invalidateCalendarMonthCache(payload.date || "");
                invalidateCalendarMonthCache(snapPatch.date);
                invalidateSearchIndexCache();
                await loadDay(snapPatch.date, false);
              }
            });
          }
          showUndoToast(isBacklog ? "나중에 할 일을 수정했습니다." : "일정을 수정했습니다.", "✏️", editUndoEntry);
        } else {
          await createScheduleAndRecord(
            {
              ...payload,
              source: "app"
            },
            isBacklog ? `'${titleVal}'을(를) 나중에 할 일에 등록했습니다.` : "새 일정을 등록했습니다.",
            { beforeLoadDay: closeEventModal }
          );
          closeEventModal();
        }
      } catch (err) {
        showToast(`저장 실패: ${err.message}`, "⚠️");
      } finally {
        el.eventForm.dataset.submitting = "";
        if (submitBtn) submitBtn.disabled = false;
      }
    });

    el.deleteEventModalBtn.addEventListener("click", async () => {
      const id = el.editEventId.value;
      if (!id) return;
      const target = findItemById(id);
      closeEventModal();
      await deleteScheduleById(id, { targetDate: target ? target.date ?? null : undefined });
    });

    el.modalSkipBtn?.addEventListener("click", async () => {
      const id = el.editEventId.value;
      if (!id) return;
      const item = findItemById(id);
      if (!item) return;
      if (PlannerAPI.isScheduleSkipped(item)) {
        closeEventModal();
        await toggleScheduleSkip(id);
        return;
      }
      const willOpen = el.modalSkipReasonBox?.classList.contains("hidden");
      el.modalSkipReasonBox?.classList.toggle("hidden", !willOpen);
      if (willOpen) {
        if (el.modalSkipReasonInput) el.modalSkipReasonInput.value = "";
        setTimeout(() => el.modalSkipReasonInput?.focus(), 20);
      }
    });

    el.modalSkipReasonBox?.querySelectorAll(".skip-reason-chip").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = el.editEventId.value;
        if (!id) return;
        const reason = btn.dataset.skipReason || "";
        closeEventModal();
        await toggleScheduleSkip(id, reason);
      });
    });

    const submitModalSkipReason = async () => {
      const id = el.editEventId.value;
      if (!id) return;
      const reason = el.modalSkipReasonInput?.value?.trim() || "";
      closeEventModal();
      await toggleScheduleSkip(id, reason);
    };

    el.modalSkipConfirmBtn?.addEventListener("click", () => {
      void submitModalSkipReason();
    });

    el.modalSkipReasonInput?.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Enter") {
        e.preventDefault();
        void submitModalSkipReason();
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        el.modalSkipReasonBox?.classList.add("hidden");
      }
    });

    el.modalSkipCancelBtn?.addEventListener("click", () => {
      el.modalSkipReasonBox?.classList.add("hidden");
    });

    el.modalPostponeBtn?.addEventListener("click", async () => {
      const id = el.editEventId.value;
      if (!id) return;
      closeEventModal();
      await postponeScheduleToNextDay(id);
    });

    el.modalDuplicateBtn?.addEventListener("click", async () => {
      const id = el.editEventId.value;
      if (!id) return;
      closeEventModal();
      await duplicateScheduleById(id);
    });

    // 빠른 블록 프리셋 편집 & 통합 설정 모달 열기
    el.editPresetsBtn?.addEventListener("click", () => {
      resetPresetForm();
      openApiSettingsModal("presets");
    });

    el.presetCancelEditBtn?.addEventListener("click", () => {
      resetPresetForm();
    });

    el.presetDurMinusBtn?.addEventListener("click", () => {
      setPresetDurationValue((Number(el.presetDuration?.value) || 0) - 5);
    });
    el.presetDurPlusBtn?.addEventListener("click", () => {
      setPresetDurationValue((Number(el.presetDuration?.value) || 0) + 5);
    });
    el.presetDurationSelect?.addEventListener("change", (e) => {
      setPresetDurationValue(e.target.value);
    });

    el.addPresetForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = el.presetTitle.value.trim();
      if (!title) return;
      const editId = el.presetEditId?.value?.trim() || "";
      const payload = {
        icon: el.presetIcon.value.trim() || "⚡",
        title,
        durationMin: Number(el.presetDuration.value),
        type: el.presetType.value || "schedule"
      };
      if (editId) {
        const target = prefs.presets.find((item) => item.id === editId);
        if (target) {
          Object.assign(target, payload);
        }
        PlannerAPI.savePrefs(prefs);
        resetPresetForm();
        renderPresets();
        showToast("빠른 블록 프리셋을 수정했습니다.", "💾");
      } else {
        prefs.presets.push({
          id: PlannerAPI.uid("pre"),
          ...payload
        });
        PlannerAPI.savePrefs(prefs);
        resetPresetForm();
        renderPresets();
        showToast("빠른 블록 프리셋을 추가했습니다.", "⚡");
      }
    });

    // 통합 설정 & 계정 모달
    el.openSettingsBtn?.addEventListener("click", () => openApiSettingsModal("general"));
    el.openApiModalBtn?.addEventListener("click", () => openApiSettingsModal("account"));

    async function performSupabaseLogin() {
      const email = el.sbLoginEmail.value.trim();
      const password = el.sbLoginPassword.value;
      if (!email || !password) {
        showToast("이메일과 비밀번호를 모두 입력해 주세요.", "⚠️");
        return;
      }
      el.sbLoginBtn.disabled = true;
      el.sbLoginBtn.textContent = "로그인 중...";
      try {
        const hadListener = authListenerBound;
        supabaseSession = await PlannerAPI.signInSupabase(email, password);
        await ensureSupabaseAuthListener();
        el.sbLoginPassword.value = "";
        updateSupabaseAuthUi();
        updateApiBadge();
        closeApiSettingsModal();
        const syncTasks = [loadDay(currentDate)];
        if (!hadListener) {
          syncTasks.push(loadDdaysQuietly(), syncCloudPrefs(), refreshPushUiState());
        } else {
          syncTasks.push(refreshPushUiState());
        }
        await Promise.all(syncTasks);
        if (!hasCompletedInitialLoad) finalizeRestoredPomodoro();
        consumePendingFocusSchedule();
        const expectedKey = `supabase|${supabaseSession?.user?.id || ""}`;
        if (!realtimeConnecting && (!realtimeChannel || realtimeConfigKey !== expectedKey)) {
          await setupRealtimeSync(true);
        }
        showToast("가계부 계정으로 로그인되었습니다.", "✅");
      } catch (err) {
        showToast(`로그인 실패: ${err.message}`, "⚠️");
      } finally {
        el.sbLoginBtn.disabled = false;
        el.sbLoginBtn.textContent = "로그인";
      }
    }

    el.sbLoginBtn.addEventListener("click", performSupabaseLogin);

    el.sbLogoutBtn.addEventListener("click", async () => {
      try {
        await PlannerAPI.signOutSupabase();
      } catch {
        // ignore signOut errors
      }
      invalidateAllAsyncLoads();
      supabaseSession = null;
      await disconnectRealtime();
      closeApiSettingsModal();
      updateSupabaseAuthUi();
      updateApiBadge();
      schedules = [];
      backlogItems = [];
      ddays = [];
      widgetsState = PlannerAPI.createEmptyWidgetsState();
      updateMemoSavedHint("idle");
      undoStack = [];
      selectedEventId = null;
      pendingRealtimeEvents = [];
      notifiedEventKeys.clear();
      pushSubscriptions = [];
      pushSettings = PlannerAPI.getDefaultPushSettings();
      isCurrentDevicePushSubscribed = false;
      invalidateCarryOverSourceCache();
      invalidateCalendarMonthCache();
      invalidateSearchIndexCache();
      updateUndoButton();
      renderAll();
      showToast("로그아웃했습니다.");
    });

    el.authGateForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = el.authGateEmail.value.trim();
      const password = el.authGatePassword.value;
      el.authGateError.classList.add("hidden");
      el.authGateSubmitBtn.disabled = true;
      el.authGateSubmitBtn.textContent = "로그인 중...";
      try {
        const hadListener = authListenerBound;
        supabaseSession = await PlannerAPI.signInSupabase(email, password);
        await ensureSupabaseAuthListener();
        el.authGatePassword.value = "";
        updateSupabaseAuthUi();
        updateApiBadge();
        const syncTasks = [loadDay(currentDate)];
        if (!hadListener) {
          syncTasks.push(loadDdaysQuietly(), syncCloudPrefs(), refreshPushUiState());
        } else {
          syncTasks.push(refreshPushUiState());
        }
        await Promise.all(syncTasks);
        if (!hasCompletedInitialLoad) finalizeRestoredPomodoro();
        consumePendingFocusSchedule();
        const expectedKey = `supabase|${supabaseSession?.user?.id || ""}`;
        if (!realtimeConnecting && (!realtimeChannel || realtimeConfigKey !== expectedKey)) {
          await setupRealtimeSync(true);
        }
        showToast("가계부 계정으로 로그인되었습니다.", "✅");
      } catch (err) {
        el.authGateError.textContent = err.message || "이메일 또는 비밀번호를 확인해 주세요.";
        el.authGateError.classList.remove("hidden");
      } finally {
        el.authGateSubmitBtn.disabled = false;
        el.authGateSubmitBtn.textContent = "로그인";
      }
    });

    el.authGateLocalBtn?.addEventListener("click", async () => {
      PlannerAPI.saveSettings({ mode: "local", localExplicit: true });
      supabaseSession = null;
      await disconnectRealtime();
      updateSupabaseAuthUi();
      updateApiBadge();
      await Promise.all([loadDay(currentDate), loadDdaysQuietly()]);
      if (!hasCompletedInitialLoad) finalizeRestoredPomodoro();
      consumePendingFocusSchedule();
      showToast("로컬 모드로 시작했습니다.", "🧪");
    });

    el.apiSettingsForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!supabaseSession) {
        await performSupabaseLogin();
      } else {
        closeApiSettingsModal();
      }
    });

    // 모달 닫기
    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.dataset.close;
        if (targetId === "eventModal") {
          closeEventModal();
        } else if (targetId === "apiModal") {
          closeApiSettingsModal();
        } else {
          document.getElementById(targetId)?.classList.add("hidden");
        }
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach((bd) => {
      bd.addEventListener("click", (e) => {
        if (e.target === bd) {
          if (bd === el.eventModal) {
            closeEventModal();
          } else if (bd === el.apiModal) {
            closeApiSettingsModal();
          } else {
            bd.classList.add("hidden");
          }
        }
      });
    });

    document.addEventListener("keydown", (e) => {
      const isAuthGateOpen = el.authGate && !el.authGate.classList.contains("hidden");
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key.toLowerCase() === "k" || e.code === "KeyK") &&
        !e.altKey &&
        !isAuthGateOpen
      ) {
        e.preventDefault();
        if (el.commandPaletteModal && !el.commandPaletteModal.classList.contains("hidden")) {
          closeCommandPalette();
        } else {
          openCommandPalette();
        }
        return;
      }

      const activeEl = document.activeElement;
      const tag = activeEl?.tagName;
      const inputType = tag === "INPUT" ? String(activeEl.type || "text").toLowerCase() : "";
      const nonTextInput = new Set(["checkbox", "radio", "range", "button", "submit", "reset", "file", "color"]);
      const isEditingText =
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        Boolean(activeEl?.isContentEditable) ||
        (tag === "INPUT" && !nonTextInput.has(inputType));
      const hasBlockingOverlay = Boolean(
        document.querySelector(".modal-backdrop:not(.hidden), #authGate:not(.hidden)")
      );

      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key.toLowerCase() === "z" || e.code === "KeyZ") &&
        !e.shiftKey &&
        !e.altKey &&
        !isEditingText &&
        !hasBlockingOverlay
      ) {
        e.preventDefault();
        undoLastAction();
        return;
      }

      if (
        e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey &&
        !isEditingText &&
        !hasBlockingOverlay &&
        isDesktopSidebarActive()
      ) {
        if (e.code === "BracketLeft") {
          e.preventDefault();
          setSidebarCollapsed("left", !isSidebarCollapsed("left"));
          return;
        }
        if (e.code === "BracketRight") {
          e.preventDefault();
          setSidebarCollapsed("right", !isSidebarCollapsed("right"));
          return;
        }
      }

      if (e.key === "Escape") {
        closeSidebarPeek("left");
        closeSidebarPeek("right");
        if (
          el.eventModal &&
          !el.eventModal.classList.contains("hidden") &&
          el.snapTimePopover &&
          !el.snapTimePopover.classList.contains("hidden")
        ) {
          closeSnapTimePopover();
          return;
        }
        setIslandExpanded(false);
        clearTouchDraftSlot();
        const wasEventModalOpen = el.eventModal && !el.eventModal.classList.contains("hidden");
        const wasApiModalOpen = el.apiModal && !el.apiModal.classList.contains("hidden");
        closeSnapTimePopover();
        document.querySelectorAll(".modal-backdrop").forEach((m) => m.classList.add("hidden"));
        if (wasApiModalOpen) {
          resetRoutineForm();
          resetPresetForm();
        }
        if (wasEventModalOpen) {
          scheduleFlushPendingRealtime();
        }
        return;
      }
      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        selectedEventId &&
        !isEditingText &&
        !hasBlockingOverlay
      ) {
        e.preventDefault();
        deleteScheduleById(selectedEventId);
      }
    });

    bindTimelineCreationAndDrop();
  }

  /* -------------------- 부트스트랩 -------------------- */

  bindControls();
  restorePomodoroRuntime();

  async function syncCloudPrefs() {
    try {
      const synced = await PlannerAPI.syncPrefsFromCloud?.();
      if (!synced) return;
      prefs = synced;
      applyPrefsToUI();
      renderAll();
    } catch {
      // ignore
    }
  }

  async function ensureSupabaseAuthListener() {
    if (authListenerBound) return;
    try {
      const sb = await PlannerAPI.getSupabaseClient().catch(() => null);
      if (!sb || authListenerBound) return;
      authListenerBound = true;
      sb.auth.onAuthStateChange((event, session) => {
        if (event === "INITIAL_SESSION") return;
        const prevUserId = supabaseSession?.user?.id || null;
        const nextUserId = session?.user?.id || null;
        supabaseSession = session || null;
        updateApiBadge();
        updateSupabaseAuthUi();
        if (supabaseSession) {
          if (event === "SIGNED_IN" || prevUserId !== nextUserId) {
            setupRealtimeSync(prevUserId !== nextUserId);
            syncCloudPrefs();
            loadDdaysQuietly();
            loadDailyWidgetsQuietly(currentDate);
            void refreshPushUiState();
          }
        } else {
          invalidateAllAsyncLoads();
          disconnectRealtime();
          pushSubscriptions = [];
          pushSettings = PlannerAPI.getDefaultPushSettings();
          isCurrentDevicePushSubscribed = false;
        }
      });
    } catch {
      // ignore listener setup error
    }
  }

  (async function bootstrap() {
    const settings = PlannerAPI.getSettings();
    if (settings.mode === "supabase") {
      try {
        supabaseSession = await PlannerAPI.getSupabaseSession();
        await ensureSupabaseAuthListener();
      } catch {
        supabaseSession = null;
      }
    } else {
      supabaseSession = null;
    }

    updateSupabaseAuthUi();
    lastMinuteSweepMin = getNowKstMinutes();
    if (settings.mode === "local") {
      await Promise.all([loadDay(currentDate), loadDdaysQuietly()]);
      finalizeRestoredPomodoro();
      consumePendingFocusSchedule();
    } else if (supabaseSession) {
      await Promise.all([loadDay(currentDate), syncCloudPrefs(), loadDdaysQuietly(), refreshPushUiState()]);
      finalizeRestoredPomodoro();
      consumePendingFocusSchedule();
    } else {
      updateApiBadge();
    }
    setupRealtimeSync();
  })();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("message", async (event) => {
      const msg = event.data;
      if (!msg) return;
      if (msg.type === "muse:notification-action-done") {
        if (msg.date) {
          PlannerAPI.invalidateScheduleCache(msg.date);
          invalidateCalendarMonthCache(msg.date);
        }
        invalidateSearchIndexCache();
        if (isAutoSyncPaused()) {
          queuePendingRealtimeEvent({
            kind: "broadcast",
            action: "batch",
            date: msg.date || currentDate,
            receivedAt: Date.now()
          });
        } else {
          await syncIfChanged(false, { force: true });
        }
        return;
      }
      if (msg.type !== "muse:notification-click") return;
      closeEventModal();
      closeApiSettingsModal();
      closeCommandPalette();
      el.carryOverModal?.classList.add("hidden");
      if (msg.date && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(msg.date) && msg.date !== currentDate) {
        await loadDay(msg.date, false);
      } else if (msg.scheduleId && !findItemById(msg.scheduleId)) {
        await loadDay(currentDate, false);
      }
      if (msg.scheduleId) {
        focusScheduleById(msg.scheduleId);
      }
    });
  }

  window.addEventListener("online", () => {
    isNetworkOnline = true;
    updateApiBadge();
    setupRealtimeSync(true);
    syncIfChanged(true, { force: true });
    loadDailyWidgetsQuietly(currentDate);
  });

  window.addEventListener("offline", () => {
    isNetworkOnline = false;
    realtimeConnected = false;
    updateApiBadge();
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      if (pomoState.isRunning) tickPomodoro();
      const curMin = getNowKstMinutes();
      if (curMin !== lastMinuteSweepMin) {
        lastMinuteSweepMin = curMin;
        if (getEventTimeStatesSignature() !== lastRenderedEventTimeStatesSig) {
          renderEvents();
        }
        renderNowState();
        renderSummaryWidget();
      }
      if (PlannerAPI.getSettings().mode === "supabase" && supabaseSession) {
        syncIfChanged(true, { force: true });
        syncCloudPrefs();
        loadDdaysQuietly();
        loadDailyWidgetsQuietly(currentDate);
        setupRealtimeSync();
      }
      checkBrowserNotifications();
      if (pendingRealtimeEvents.length > 0) {
        scheduleFlushPendingRealtime(60);
      }
    }
  });
  window.addEventListener("focus", () => {
    if (realtimeConnected && Date.now() - lastSyncCheckAt < 15000) return;
    syncIfChanged(true);
  });

  setInterval(() => {
    checkBrowserNotifications();
    if (!document.hidden && !activePointerDrag && !activeHtmlDragPayload) {
      const curMin = getNowKstMinutes();
      if (curMin !== lastMinuteSweepMin) {
        lastMinuteSweepMin = curMin;
        if (getEventTimeStatesSignature() !== lastRenderedEventTimeStatesSig) {
          renderEvents();
        }
        renderNowState();
        renderSummaryWidget();
      }
    }

    const now = Date.now();
    // 실시간 연결 중에는 폴링하지 않고, 연결 끊김 상태일 때만 백업 폴링 수행
    if (!realtimeConnected && now - lastIntervalPollAt >= 5000) {
      lastIntervalPollAt = now;
      syncIfChanged(true);
    }
  }, 5000);

  /* -------------------- 새 버전 업데이트 알림 배너 -------------------- */
  (function initUpdateBanner() {
    if (!el.updateBanner) return;

    const UPDATE_CHECK_INTERVAL_MS = 5 * 60 * 1000;
    const UPDATE_CHECK_MIN_GAP_MS = 2 * 60 * 1000;
    const TRACKED_ASSET_PATHS = ["./index.html", "./css/style.css", "./js/app.js", "./js/api.js"];
    let updateAvailable = false;
    let updateDismissed = false;
    let updateCheckInFlight = false;
    let lastUpdateCheckAt = 0;
    let baselineAssetSignature = "";

    function readBundleSignature(doc) {
      if (!doc) return "";
      const cssHref =
        doc.querySelector('link[rel="stylesheet"][href*="css/style.css"]')?.getAttribute("href") || "";
      const apiSrc = doc.querySelector('script[src*="js/api.js"]')?.getAttribute("src") || "";
      const appSrc = doc.querySelector('script[src*="js/app.js"]')?.getAttribute("src") || "";
      if (!appSrc && !apiSrc && !cssHref) return "";
      return `${cssHref}|${apiSrc}|${appSrc}`;
    }

    const loadedSignature = readBundleSignature(document);

    function readResponseAssetToken(res) {
      if (!res || !res.ok) return "";
      const etag = res.headers.get("etag") || "";
      if (etag) return etag;
      const lastModified = res.headers.get("last-modified") || "";
      const contentLength = res.headers.get("content-length") || "";
      return lastModified ? `${lastModified}:${contentLength}` : "";
    }

    async function fetchAssetTokens(paths = TRACKED_ASSET_PATHS) {
      const tokens = await Promise.all(
        paths.map(async (assetPath) => {
          const url = new URL(assetPath, window.location.href);
          url.searchParams.set("deploy-check", String(Date.now()));
          const res = await fetch(url.toString(), { method: "HEAD", cache: "no-store" });
          return readResponseAssetToken(res);
        })
      );
      if (tokens.some((t) => !t)) return null;
      return tokens;
    }

    async function initBaselineAssetSignature() {
      if (window.location.protocol === "file:" || loadedSignature) return;
      try {
        const tokens = await fetchAssetTokens();
        if (tokens) baselineAssetSignature = tokens.join("|");
      } catch {
        // 오프라인 상태면 이후 첫 온라인 체크 시 기준 시그니처를 기록한다.
      }
    }

    function showUpdateBanner() {
      updateAvailable = true;
      if (!updateDismissed) {
        el.updateBanner.classList.remove("hidden");
      }
    }

    async function checkForAppUpdate() {
      if (window.location.protocol === "file:") return;
      if (updateAvailable || updateCheckInFlight) return;
      if (!loadedSignature && !baselineAssetSignature) return;
      if (Date.now() - lastUpdateCheckAt < UPDATE_CHECK_MIN_GAP_MS) return;

      updateCheckInFlight = true;
      lastUpdateCheckAt = Date.now();
      try {
        window.__museSwRegistration?.update?.().catch(() => {});
        const checkUrl = new URL("./index.html", window.location.href);
        checkUrl.searchParams.set("deploy-check", String(Date.now()));
        const htmlRes = await fetch(checkUrl.toString(), { cache: "no-store" });

        if (htmlRes.ok && loadedSignature) {
          const html = await htmlRes.text();
          const parsed = new DOMParser().parseFromString(html, "text/html");
          const deployedSignature = readBundleSignature(parsed);
          if (deployedSignature) {
            if (deployedSignature !== loadedSignature) {
              showUpdateBanner();
            }
            return;
          }
        }

        const staticTokens = await fetchAssetTokens(TRACKED_ASSET_PATHS.slice(1)).catch(() => null);
        const indexToken = readResponseAssetToken(htmlRes);
        const currentAssetSignature =
          indexToken && staticTokens ? [indexToken, ...staticTokens].join("|") : "";
        if (currentAssetSignature) {
          if (!baselineAssetSignature) {
            baselineAssetSignature = currentAssetSignature;
          } else if (currentAssetSignature !== baselineAssetSignature) {
            showUpdateBanner();
          }
        }
      } catch {
        // 네트워크가 없으면 다음 확인 때 다시 시도한다.
      } finally {
        updateCheckInFlight = false;
      }
    }

    el.updateBannerReloadBtn?.addEventListener("click", async () => {
      try {
        if ("caches" in window) {
          const keys = await caches.keys();
          await Promise.all(
            keys.filter((k) => k.startsWith("muse-planner-")).map((k) => caches.delete(k))
          );
        }
      } catch {
        // ignore cache cleanup error
      }
      const nextUrl = new URL("./", window.location.href);
      nextUrl.searchParams.set("v", String(Date.now()));
      window.location.replace(nextUrl.toString());
    });

    el.updateBannerDismissBtn?.addEventListener("click", () => {
      updateDismissed = true;
      el.updateBanner.classList.add("hidden");
    });

    window.addEventListener("muse:app-update-available", showUpdateBanner);
    window.addEventListener("focus", () => {
      void checkForAppUpdate();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        void checkForAppUpdate();
      }
    });
    window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void checkForAppUpdate();
      }
    }, UPDATE_CHECK_INTERVAL_MS);

    void initBaselineAssetSignature();
  })();
})();
