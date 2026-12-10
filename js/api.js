/**
 * Muse Elastic Planner - 일정 API & 로컬 스토리지 어댑터
 *
 * - supabase : Supabase Auth + PostgREST (`schedules`, `routine_templates`) 실시간 연동
 * - local    : 오프라인/테스트용 브라우저 localStorage 저장
 */

(function (global) {
  const SETTINGS_KEY = "muse_planner_api_settings_v2";
  const DAY_STORAGE_PREFIX = "muse_planner_schedules_day_v2_";
  const BACKLOG_STORAGE_KEY = "muse_planner_backlog_v1";
  const SCHEDULE_CACHE_PREFIX = "muse_planner_cache_day_v3_";
  const BACKLOG_CACHE_KEY = "muse_planner_cache_backlog_v2";
  const LEGACY_CACHE_PREFIX = "muse_planner_agent_cache_v2_";
  const LEGACY_BACKLOG_CACHE_KEY = "muse_planner_agent_backlog_cache_v1";
  const WIDGETS_STORAGE_PREFIX = "muse_planner_widgets_v2_";
  const DAILY_STATE_CACHE_PREFIX = "muse_planner_cache_daily_state_v1_";
  const DAILY_STATE_MIGRATED_PREFIX = "muse_planner_daily_state_migrated_v1_";
  const POMO_RUNTIME_STORAGE_KEY = "muse_planner_pomodoro_runtime_v1";
  const PREFS_KEY = "muse_planner_ui_prefs_v2";
  const ROUTINE_TEMPLATES_KEY = "muse_planner_routine_templates_v2";
  const ROUTINE_APPLIED_PREFIX = "muse_planner_routine_applied_v2_";
  const DDAYS_STORAGE_KEY = "muse_planner_ddays_v1";
  const DDAYS_CACHE_KEY = "muse_planner_cache_ddays_v1";

  const KST_TIMEZONE = "Asia/Seoul";
  const SUPABASE_DEFAULT_URL = "https://vetwwxmujaiwwwpjurpr.supabase.co";
  const SUPABASE_DEFAULT_ANON_KEY =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZldHd3eG11amFpd3d3cGp1cnByIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMwOTQxNDEsImV4cCI6MjEwODY3MDE0MX0.XYxgyeN-vWZ5MDtJGG4hJaIdNH29L1eFQNnCivoXr6M";
  const SCHEDULE_COLUMNS =
    "id, date, start_at, end_at, title, type, done, done_at, source, memo, template_id, important, notify_offsets, created_at, updated_at";
  let importantColumnSupported = true;
  let notifyOffsetsColumnSupported = true;
  let routineNotifyOffsetsSupported = true;
  const IMPORTANT_COLUMN_MIGRATION_ERR =
    "DB에 important 컬럼이 아직 없습니다. Supabase에서 backend/schedules_important.sql을 먼저 실행해 주세요.";
  const NOTIFY_OFFSETS_MIGRATION_ERR =
    "DB에 notify_offsets 컬럼이 아직 없습니다. Supabase에서 backend/push_notifications_v2.sql을 먼저 실행해 주세요.";

  function getActiveScheduleColumns() {
    const cols = [
      "id",
      "date",
      "start_at",
      "end_at",
      "title",
      "type",
      "done",
      "done_at",
      "source",
      "memo",
      "template_id"
    ];
    if (importantColumnSupported) cols.push("important");
    if (notifyOffsetsColumnSupported) cols.push("notify_offsets");
    cols.push("created_at", "updated_at");
    return cols.join(", ");
  }

  function isMissingColumnError(error, colName) {
    if (!error) return false;
    const code = String(error.code || "");
    const text = `${error.message || ""} ${error.details || ""} ${error.hint || ""}`;
    if (!new RegExp(`\\b${colName}\\b`, "i").test(text)) return false;
    return (
      code === "42703" ||
      code === "PGRST204" ||
      /column|schema cache|does not exist|could not find/i.test(text)
    );
  }

  async function runScheduleQueryWithFallback(runFn) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const res = await runFn(getActiveScheduleColumns(), {
        useImportant: importantColumnSupported,
        useNotifyOffsets: notifyOffsetsColumnSupported
      });
      if (!res?.error) return res;
      if (importantColumnSupported && isMissingColumnError(res.error, "important")) {
        importantColumnSupported = false;
        continue;
      }
      if (notifyOffsetsColumnSupported && isMissingColumnError(res.error, "notify_offsets")) {
        notifyOffsetsColumnSupported = false;
        continue;
      }
      return res;
    }
    return runFn(getActiveScheduleColumns(), {
      useImportant: importantColumnSupported,
      useNotifyOffsets: notifyOffsetsColumnSupported
    });
  }
  const DDAY_COLUMNS = "id, title, target_date, icon, memo, created_at, updated_at";
  const DAILY_STATE_COLUMNS = "date, mit, habit_counts, pomodoro, memo, created_at, updated_at";

  const DEFAULT_SETTINGS = {
    mode: "supabase", // 'supabase' | 'local'
    localExplicit: false,
    supabaseExplicit: false
  };
  const LOCAL_DEMO_SEEDED_KEY = "muse_planner_local_demo_seeded_v1";

  const DEFAULT_PREFS = {
    theme: "dark",
    snapMin: 15,
    pxPerMin: 1.45,
    cascadeMode: true,
    earlyCollapsed: true,
    earlyStartHour: 0,
    earlyEndHour: 7,
    defaultDurationMin: 30,
    dimCompleted: true,
    trackScheduleDone: true,
    browserNotify: false,
    showPlacedList: true,
    placedTasksOnly: false,
    showPresetBar: false,
    untimedCollapsed: false,
    placedCollapsed: false,
    showBacklogList: true,
    backlogCollapsed: false,
    reminderCollapsed: false,
    leftSidebarCollapsed: false,
    rightSidebarCollapsed: false,
    widgetOrder: ["summary", "pomodoro", "mit", "dday", "habits", "memo"],
    widgets: {
      summary: true,
      pomodoro: true,
      mit: true,
      dday: true,
      habits: true,
      memo: true
    },
    ddays: [],
    habits: [
      { id: "hb-water", icon: "🥛", title: "물 마시기", target: 8 },
      { id: "hb-vitamin", icon: "💊", title: "영양제 챙기기", target: 1 },
      { id: "hb-stretch", icon: "🧘", title: "스트레칭", target: 1 }
    ],
    presets: [
      { id: "pre_schedule", icon: "📅", title: "집중 일정", durationMin: 60, type: "schedule" },
      { id: "pre_task", icon: "✅", title: "할 일", durationMin: 30, type: "task" },
      { id: "pre_reminder", icon: "🔔", title: "체크 알림", durationMin: 0, type: "reminder" },
      { id: "pre_routine", icon: "🏃", title: "운동/루틴", durationMin: 60, type: "schedule" },
      { id: "pre_break", icon: "☕", title: "휴식/정리", durationMin: 15, type: "schedule" }
    ]
  };

  function uid(prefix = "local") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeSetItem(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (err) {
      const isQuota =
        err &&
        (err.name === "QuotaExceededError" ||
          err.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
          err.code === 22 ||
          err.code === 1014);
      if (isQuota) {
        try {
          const scheduleKeys = [];
          const dailyStateKeys = [];
          const miscCacheKeys = [];
          for (let i = 0; i < localStorage.length; i += 1) {
            const k = localStorage.key(i);
            if (!k || k === key) continue;
            if (k.startsWith(SCHEDULE_CACHE_PREFIX)) scheduleKeys.push(k);
            else if (k.startsWith(DAILY_STATE_CACHE_PREFIX)) dailyStateKeys.push(k);
            else if (k === BACKLOG_CACHE_KEY || k === DDAYS_CACHE_KEY) miscCacheKeys.push(k);
          }
          scheduleKeys.sort();
          dailyStateKeys.sort();
          const evictionQueue = [...scheduleKeys, ...dailyStateKeys, ...miscCacheKeys];
          for (const evictKey of evictionQueue) {
            localStorage.removeItem(evictKey);
            try {
              localStorage.setItem(key, value);
              return true;
            } catch {
              // continue evicting until quota is freed
            }
          }
        } catch {
          return false;
        }
      }
      return false;
    }
  }

  function clampInt(val, min, max, fallback) {
    if (val === null || val === undefined || val === "" || typeof val === "boolean") return fallback;
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  /* -------------------- 한국 시간(KST, Asia/Seoul) 유틸 -------------------- */

  const KST_DATETIME_FORMATTER = new Intl.DateTimeFormat("en-CA", {
    timeZone: KST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });

  function getKstDateTimeParts(dateObj = new Date()) {
    if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) {
      return { date: "", hour: NaN, minute: NaN, totalMin: NaN };
    }
    const map = {};
    for (const part of KST_DATETIME_FORMATTER.formatToParts(dateObj)) {
      if (part.type !== "literal") {
        map[part.type] = part.value;
      }
    }
    const hourNum = Number(map.hour) === 24 ? 0 : Number(map.hour);
    const minuteNum = Number(map.minute);
    return {
      date: `${map.year}-${map.month}-${map.day}`,
      hour: hourNum,
      minute: minuteNum,
      totalMin: hourNum * 60 + minuteNum
    };
  }

  function todayKst() {
    return getKstDateTimeParts(new Date()).date;
  }

  function getKstDateFromMs(ms) {
    if (typeof ms !== "number" || !Number.isFinite(ms)) return "";
    return getKstDateTimeParts(new Date(ms)).date;
  }

  function nowKstMinutes() {
    return getKstDateTimeParts(new Date()).totalMin;
  }

  function shiftDateStr(dateStr, deltaDays) {
    const [y, m, d] = String(dateStr || "").split("-").map(Number);
    if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return "";
    const utc = new Date(Date.UTC(y, m - 1, d + deltaDays));
    if (Number.isNaN(utc.getTime())) return "";
    const yy = String(utc.getUTCFullYear()).padStart(4, "0");
    const mm = String(utc.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(utc.getUTCDate()).padStart(2, "0");
    return `${yy}-${mm}-${dd}`;
  }

  function kstMinutesToIso(dateStr, totalMin) {
    if (totalMin === null || totalMin === undefined) return null;
    const clamped = clampInt(totalMin, 0, 1440, 540);
    if (clamped === 1440) {
      const nextDate = shiftDateStr(dateStr, 1);
      return `${nextDate}T00:00:00+09:00`;
    }
    const hh = String(Math.floor(clamped / 60)).padStart(2, "0");
    const mm = String(clamped % 60).padStart(2, "0");
    return `${dateStr}T${hh}:${mm}:00+09:00`;
  }

  function hhmmToMinutes(str) {
    if (!str) return null;
    const [hh, mm] = String(str).split(":").map(Number);
    if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null;
    return clampInt(hh * 60 + mm, 0, 1440, 540);
  }

  function minutesToHhmm(totalMin) {
    const m = clampInt(totalMin, 0, 1440, 540);
    const hh = String(Math.floor(m / 60)).padStart(2, "0");
    const mm = String(m % 60).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  /* -------------------- 설정 & 환경변수 분리 로드 -------------------- */

  function isLocalDevEnvironment() {
    try {
      const proto = window.location?.protocol;
      const host = String(window.location?.hostname || "").toLowerCase();
      if (proto === "file:") return true;
      if (!host) return false;
      if (host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host.endsWith(".local")) {
        return true;
      }
      if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
      if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
      const m172 = host.match(/^172\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/);
      if (m172 && Number(m172[1]) >= 16 && Number(m172[1]) <= 31) return true;
      return false;
    } catch {
      return false;
    }
  }

  function getSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.mode === "local" && parsed.localExplicit === true) {
          return { mode: "local", localExplicit: true, supabaseExplicit: false };
        }
        if (parsed && parsed.mode === "supabase" && parsed.supabaseExplicit === true) {
          return { mode: "supabase", localExplicit: false, supabaseExplicit: true };
        }
      }
    } catch {
      // ignore storage errors
    }
    if (isLocalDevEnvironment()) {
      return {
        mode: "local",
        localExplicit: true,
        supabaseExplicit: false
      };
    }
    return {
      ...DEFAULT_SETTINGS,
      mode: "supabase"
    };
  }

  function saveSettings(next) {
    const mode = next?.mode === "local" ? "local" : "supabase";
    const merged = {
      mode,
      localExplicit: mode === "local" ? Boolean(next?.localExplicit) : false,
      supabaseExplicit: mode === "supabase" ? Boolean(next?.supabaseExplicit) : false
    };
    safeSetItem(SETTINGS_KEY, JSON.stringify(merged));
    return merged;
  }

  let cloudPrefsSyncTimer = null;
  let lastCloudPushedPrefsSig = "";

  function normalizePrefs(parsed) {
    if (!parsed || typeof parsed !== "object") return structuredCloneSafe(DEFAULT_PREFS);

    const snapNum = Number(parsed.snapMin);
    const zoomNum = Number(parsed.pxPerMin);
    const durNum = Number(parsed.defaultDurationMin);
    const earlyStartHour = clampInt(parsed.earlyStartHour, 0, 11, DEFAULT_PREFS.earlyStartHour);
    let earlyEndHour = clampInt(parsed.earlyEndHour, 1, 12, DEFAULT_PREFS.earlyEndHour);
    if (earlyEndHour <= earlyStartHour) {
      earlyEndHour = Math.min(12, earlyStartHour + 1);
    }
    const updatedAt = Number(parsed._updatedAt);
    const normalizedWidgets = {};
    for (const key of Object.keys(DEFAULT_PREFS.widgets)) {
      normalizedWidgets[key] =
        parsed.widgets && typeof parsed.widgets[key] === "boolean"
          ? parsed.widgets[key]
          : DEFAULT_PREFS.widgets[key];
    }
    return {
      theme: parsed.theme === "light" ? "light" : "dark",
      snapMin: [5, 10, 15, 30].includes(snapNum) ? snapNum : DEFAULT_PREFS.snapMin,
      pxPerMin: Number.isFinite(zoomNum) ? Math.max(1.0, Math.min(2.4, zoomNum)) : DEFAULT_PREFS.pxPerMin,
      cascadeMode: typeof parsed.cascadeMode === "boolean" ? parsed.cascadeMode : DEFAULT_PREFS.cascadeMode,
      earlyCollapsed: typeof parsed.earlyCollapsed === "boolean" ? parsed.earlyCollapsed : DEFAULT_PREFS.earlyCollapsed,
      earlyStartHour,
      earlyEndHour,
      defaultDurationMin: [15, 30, 45, 60, 90].includes(durNum) ? durNum : DEFAULT_PREFS.defaultDurationMin,
      dimCompleted: typeof parsed.dimCompleted === "boolean" ? parsed.dimCompleted : DEFAULT_PREFS.dimCompleted,
      trackScheduleDone: typeof parsed.trackScheduleDone === "boolean" ? parsed.trackScheduleDone : DEFAULT_PREFS.trackScheduleDone,
      browserNotify: typeof parsed.browserNotify === "boolean" ? parsed.browserNotify : DEFAULT_PREFS.browserNotify,
      showPlacedList: typeof parsed.showPlacedList === "boolean" ? parsed.showPlacedList : DEFAULT_PREFS.showPlacedList,
      placedTasksOnly: typeof parsed.placedTasksOnly === "boolean" ? parsed.placedTasksOnly : DEFAULT_PREFS.placedTasksOnly,
      showPresetBar: typeof parsed.showPresetBar === "boolean" ? parsed.showPresetBar : DEFAULT_PREFS.showPresetBar,
      untimedCollapsed: typeof parsed.untimedCollapsed === "boolean" ? parsed.untimedCollapsed : DEFAULT_PREFS.untimedCollapsed,
      placedCollapsed: typeof parsed.placedCollapsed === "boolean" ? parsed.placedCollapsed : DEFAULT_PREFS.placedCollapsed,
      showBacklogList: typeof parsed.showBacklogList === "boolean" ? parsed.showBacklogList : DEFAULT_PREFS.showBacklogList,
      backlogCollapsed: typeof parsed.backlogCollapsed === "boolean" ? parsed.backlogCollapsed : DEFAULT_PREFS.backlogCollapsed,
      reminderCollapsed: typeof parsed.reminderCollapsed === "boolean" ? parsed.reminderCollapsed : DEFAULT_PREFS.reminderCollapsed,
      leftSidebarCollapsed:
        typeof parsed.leftSidebarCollapsed === "boolean"
          ? parsed.leftSidebarCollapsed
          : DEFAULT_PREFS.leftSidebarCollapsed,
      rightSidebarCollapsed:
        typeof parsed.rightSidebarCollapsed === "boolean"
          ? parsed.rightSidebarCollapsed
          : DEFAULT_PREFS.rightSidebarCollapsed,
      widgetOrder: [...new Set([
        ...(Array.isArray(parsed.widgetOrder) ? parsed.widgetOrder.filter((key) => DEFAULT_PREFS.widgetOrder.includes(key)) : []),
        ...DEFAULT_PREFS.widgetOrder
      ])],
      widgets: normalizedWidgets,
      ddays: Array.isArray(parsed.ddays)
        ? parsed.ddays
            .filter((d) => d && d.title && /^\d{4}-\d{2}-\d{2}$/.test(String(d.date || "")))
            .map((d) => ({
              id: String(d.id || uid("dday")),
              icon: Array.from(String(d.icon || "📌").trim()).slice(0, 8).join("") || "📌",
              title: String(d.title).trim(),
              date: String(d.date)
            }))
        : [],
      habits: Array.isArray(parsed.habits)
        ? parsed.habits
            .filter((h) => h && h.title)
            .map((h) => ({
              id: String(h.id || uid("hb")),
              icon: Array.from(String(h.icon || "💧").trim()).slice(0, 8).join("") || "💧",
              title: String(h.title).trim(),
              target: clampInt(h.target, 1, 99, 1)
            }))
        : structuredCloneSafe(DEFAULT_PREFS.habits),
      presets: Array.isArray(parsed.presets)
        ? parsed.presets
            .filter((p) => p && typeof p === "object" && String(p.title || "").trim())
            .map((p) => {
              const type = ["schedule", "task", "reminder"].includes(p.type) ? p.type : "schedule";
              const icon = Array.from(String(p.icon || "⚡").trim()).slice(0, 8).join("") || "⚡";
              return {
                id: String(p.id || uid("pre")),
                icon,
                title: String(p.title).trim().slice(0, 60),
                durationMin: type === "reminder" ? 0 : clampInt(p.durationMin, 0, 1440, 30),
                type
              };
            })
        : structuredCloneSafe(DEFAULT_PREFS.presets),
      _updatedAt: Number.isFinite(updatedAt) && updatedAt > 0 ? updatedAt : 0
    };
  }

  function getPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return structuredCloneSafe(DEFAULT_PREFS);
      return normalizePrefs(JSON.parse(raw));
    } catch {
      return structuredCloneSafe(DEFAULT_PREFS);
    }
  }

  let cloudPrefsPushChain = Promise.resolve();
  let cloudPrefsPushSeq = 0;

  async function pushPrefsToCloudNow(prefs) {
    if (cloudPrefsSyncTimer) {
      clearTimeout(cloudPrefsSyncTimer);
      cloudPrefsSyncTimer = null;
    }
    if (getSettings().mode !== "supabase") return;
    const normalized = normalizePrefs(prefs);
    const sig = JSON.stringify({ ...normalized, _updatedAt: 0 });
    const seq = ++cloudPrefsPushSeq;
    const run = cloudPrefsPushChain.then(async () => {
      if (seq < cloudPrefsPushSeq || sig === lastCloudPushedPrefsSig) return;
      const sb = await getSupabaseClient().catch(() => null);
      if (!sb) return;
      const { data: sessData } = await sb.auth.getSession();
      if (!sessData?.session) return;
      const { error } = await sb.auth.updateUser({
        data: {
          planner_prefs: normalized
        }
      });
      if (!error) {
        lastCloudPushedPrefsSig = sig;
      }
    });
    const safeRun = run.catch(() => {});
    cloudPrefsPushChain = safeRun;
    return safeRun;
  }

  function scheduleCloudPrefsPush(prefs) {
    if (getSettings().mode !== "supabase") return;
    if (cloudPrefsSyncTimer) clearTimeout(cloudPrefsSyncTimer);
    cloudPrefsSyncTimer = setTimeout(() => {
      cloudPrefsSyncTimer = null;
      pushPrefsToCloudNow(prefs);
    }, 500);
  }

  function savePrefs(prefs, options = {}) {
    const normalized = normalizePrefs(prefs);
    if (!options.preserveUpdatedAt) {
      normalized._updatedAt = Date.now();
    }
    if (prefs && typeof prefs === "object") {
      prefs._updatedAt = normalized._updatedAt;
    }
    safeSetItem(PREFS_KEY, JSON.stringify(normalized));
    if (!options.skipCloudSync) {
      scheduleCloudPrefsPush(normalized);
    }
  }

  async function syncPrefsFromCloud() {
    if (getSettings().mode !== "supabase") return null;
    try {
      const sb = await getSupabaseClient().catch(() => null);
      if (!sb) return null;
      const { data: sessData } = await sb.auth.getSession();
      if (!sessData?.session) return null;

      const { data: userData, error: userError } = await sb.auth
        .getUser()
        .catch((err) => ({ data: null, error: err }));
      if (userError || !userData?.user) return null;
      const cloudRaw = userData.user.user_metadata?.planner_prefs;
      const local = getPrefs();
      const cloudUpdatedAt = Number(cloudRaw?._updatedAt) || 0;
      const localUpdatedAt = Number(local?._updatedAt) || 0;

      if (cloudRaw && typeof cloudRaw === "object") {
        lastCloudPushedPrefsSig = JSON.stringify({ ...normalizePrefs(cloudRaw), _updatedAt: 0 });
      }
      if (cloudRaw && typeof cloudRaw === "object" && cloudUpdatedAt > localUpdatedAt) {
        const synced = normalizePrefs(cloudRaw);
        savePrefs(synced, { skipCloudSync: true, preserveUpdatedAt: true });
        return synced;
      }
      if (localUpdatedAt > cloudUpdatedAt) {
        await pushPrefsToCloudNow(local);
      }
      return null;
    } catch {
      return null;
    }
  }

  function getDefaultPresets() {
    return structuredCloneSafe(DEFAULT_PREFS.presets);
  }

  function resetPrefsToDefault() {
    const fresh = structuredCloneSafe(DEFAULT_PREFS);
    savePrefs(fresh);
    return fresh;
  }

  /* -------------------- 스키마 정규화 (DB <-> 프론트 모델) -------------------- */

  // 기존 서버와 호환되도록 메모 첫 줄에 사람이 읽을 수 있는 상태를 저장한다.
  const SKIP_LINE = /^\[건너뜀\](?: [^\r\n]*)?(?:\r?\n|$)/;
  function isScheduleSkipped(item) {
    return !item.done && SKIP_LINE.test(String(item.memo || ""));
  }
  function clearSkipMemo(memo) {
    return String(memo || "").replace(SKIP_LINE, "");
  }
  function skipMemo(memo, reason = "") {
    const note = String(reason).replace(/[\r\n]+/g, " ").trim();
    return `[건너뜀]${note ? ` ${note}` : ""}\n${clearSkipMemo(memo)}`;
  }

  function extractFirstUrl(text) {
    const match = String(text || "").match(/https?:\/\/[^\s<>"'`]+/i);
    if (!match) return null;
    const cleaned = match[0].replace(/[),.;:!?\]}>]+$/, "");
    try {
      const parsed = new URL(cleaned);
      return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : null;
    } catch {
      return null;
    }
  }

  function isCompletionEligible(item, prefsObj = getPrefs()) {
    return Boolean(
      item &&
        (item.type === "task" ||
          (item.type === "schedule" && prefsObj?.trackScheduleDone !== false))
    );
  }

  function computeCompletionStats(rows = [], prefsObj = getPrefs()) {
    const list = Array.isArray(rows) ? rows : [];
    const activeRows = list.filter((item) => !isScheduleSkipped(item));
    const eligibleRows = list.filter((item) => isCompletionEligible(item, prefsObj));
    const skippedCount = eligibleRows.filter((item) => isScheduleSkipped(item)).length;
    const targets = activeRows.filter((item) => isCompletionEligible(item, prefsObj));
    const doneRows = targets.filter((item) => Boolean(item.done));
    const durationMin = (item) =>
      item && item.start_at && item.end_at
        ? Math.max(0, (Date.parse(item.end_at) - Date.parse(item.start_at)) / 60000) || 0
        : 0;
    return {
      total: targets.length,
      done: doneRows.length,
      remaining: targets.length - doneRows.length,
      skipped: skippedCount,
      rate: targets.length ? Math.round((doneRows.length / targets.length) * 100) : null,
      planned: activeRows.reduce((sum, item) => sum + durationMin(item), 0),
      completed: doneRows.reduce((sum, item) => sum + durationMin(item), 0)
    };
  }

  const PUSH_ALLOWED_OFFSETS = [0, 5, 10, 15, 30, 60];

  function normalizeNotifyOffsets(raw) {
    if (raw === null || raw === undefined) return null;
    if (!Array.isArray(raw)) return null;
    const clean = [
      ...new Set(
        raw
          .map((n) => Number(n))
          .filter((n) => Number.isInteger(n) && PUSH_ALLOWED_OFFSETS.includes(n))
      )
    ];
    return clean.sort((a, b) => a - b);
  }

  function normalizeScheduleRecord(raw, fallbackDate) {
    raw = raw && typeof raw === "object" ? raw : {};
    const isBacklog = raw.date === null || (raw.date === undefined && fallbackDate === null);
    const dateStr = isBacklog ? null : raw.date || fallbackDate || todayKst();
    const type = ["schedule", "task", "reminder"].includes(raw.type) ? raw.type : "schedule";
    const source = raw.source === "muse" ? "muse" : "app";
    const hasExplicitStartAt = Object.prototype.hasOwnProperty.call(raw, "start_at");
    const hasExplicitEndAt = Object.prototype.hasOwnProperty.call(raw, "end_at");

    let startMin = null;
    let endMin = null;
    let hasStartAt = false;
    let hasEndAt = false;

    if (!isBacklog && raw.start_at) {
      const sp = getKstDateTimeParts(new Date(raw.start_at));
      if (Number.isFinite(sp.totalMin)) {
        startMin = dateStr && sp.date < dateStr ? 0 : sp.totalMin;
        hasStartAt = true;
      }
    } else if (!isBacklog && !hasExplicitStartAt && typeof raw.startMin === "number") {
      startMin = clampInt(raw.startMin, 0, 1425, 540);
      hasStartAt = true;
    }

    if (!isBacklog && raw.end_at && hasStartAt) {
      const ep = getKstDateTimeParts(new Date(raw.end_at));
      if (Number.isFinite(ep.totalMin)) {
        const candidateEnd = dateStr && ep.date > dateStr ? 1440 : ep.totalMin;
        endMin = Math.min(1440, Math.max(startMin, candidateEnd));
        hasEndAt = true;
      }
    } else if (!isBacklog && !hasExplicitEndAt && typeof raw.endMin === "number" && hasStartAt) {
      endMin = Math.min(1440, Math.max(startMin, clampInt(raw.endMin, 0, 1440, startMin + 30)));
      hasEndAt = true;
    }

    // 종료 시각이 없는 알림/시작점 일정도 타임라인 블록 높이를 갖도록 visualEndMin 계산
    const visualEndMin = hasStartAt
      ? hasEndAt
        ? Math.min(1440, Math.max(startMin + 15, endMin))
        : Math.min(1440, startMin + (type === "reminder" ? 28 : 30))
      : null;

    return {
      id: raw.id || uid("loc"),
      date: dateStr,
      title: raw.title || "(제목 없음)",
      type,
      source,
      done: Boolean(raw.done),
      done_at: raw.done_at || null,
      memo: raw.memo ?? "",
      template_id: raw.template_id ?? null,
      important: Boolean(raw.important),
      notify_offsets: normalizeNotifyOffsets(raw.notify_offsets),
      start_at: isBacklog ? null : raw.start_at || (hasStartAt ? kstMinutesToIso(dateStr, startMin) : null),
      end_at: isBacklog ? null : raw.end_at || (hasEndAt ? kstMinutesToIso(dateStr, endMin) : null),
      hasStartAt,
      hasEndAt,
      startMin,
      endMin,
      visualEndMin,
      created_at: raw.created_at || null,
      updated_at: raw.updated_at || null
    };
  }

  function sortSchedules(items) {
    return [...items].sort((a, b) => {
      if (a.hasStartAt && !b.hasStartAt) return -1;
      if (!a.hasStartAt && b.hasStartAt) return 1;
      if (a.hasStartAt && b.hasStartAt && a.startMin !== b.startMin) {
        return a.startMin - b.startMin;
      }
      return String(a.created_at || "").localeCompare(String(b.created_at || ""));
    });
  }

  /* -------------------- 로컬 데모 / 오프라인 저장소 -------------------- */

  function loadLocalSchedules(dateStr) {
    const key = DAY_STORAGE_PREFIX + dateStr;
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return sortSchedules(parsed.map((item) => normalizeScheduleRecord(item, dateStr)));
        }
      }
    } catch {
      // fall through
    }
    return [];
  }

  function saveLocalSchedules(dateStr, items) {
    safeSetItem(DAY_STORAGE_PREFIX + dateStr, JSON.stringify(sortSchedules(items)));
  }

  function loadLocalBacklog() {
    try {
      const raw = localStorage.getItem(BACKLOG_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? sortSchedules(parsed.map((item) => normalizeScheduleRecord({ ...item, date: null }, null)))
        : [];
    } catch {
      return [];
    }
  }

  function saveLocalBacklog(items) {
    safeSetItem(BACKLOG_STORAGE_KEY, JSON.stringify(sortSchedules(items)));
  }

  function ensureLocalDemoSeed(dateStr) {
    if (!isLocalDevEnvironment()) return;
    try {
      if (localStorage.getItem(LOCAL_DEMO_SEEDED_KEY)) return;
      if (loadLocalSchedules(dateStr).length > 0) return;
      localStorage.setItem(LOCAL_DEMO_SEEDED_KEY, "1");

      const demoItems = [
        { start: "07:00", end: "07:30", title: "출근준비", type: "schedule", source: "app", template_id: "demo-rt-morning" },
        { start: "08:00", end: "08:15", title: "✈️ 디코 제출 및 항공권 체크", type: "task", source: "muse" },
        { start: "09:00", end: "09:30", title: "오전 스프린트 데일리 스크럼", type: "schedule", source: "muse" },
        { start: "09:00", end: "09:30", title: "디자인 시스템 시안 리뷰", type: "schedule", source: "muse" },
        { start: "12:00", end: "12:30", title: "코드 리뷰 & PR 머지", type: "schedule", source: "muse" },
        { start: "12:00", end: "12:30", title: "기획서 피드백 반영", type: "schedule", source: "muse" },
        { start: "12:00", end: "13:00", title: "점심", type: "schedule", source: "app", template_id: "demo-rt-lunch" },
        { start: "12:30", end: "13:00", title: "오후 배포 체크리스트 점검", type: "task", source: "muse" },
        { start: "14:00", end: null, title: "📦 무신사 체험단 발송 예정 (온살 펩타이드 세럼)", type: "reminder", source: "muse" }
      ];

      const nowIso = new Date().toISOString();
      const seeded = demoItems.map((item, idx) => {
        const startMin = hhmmToMinutes(item.start);
        const endMin = item.end ? hhmmToMinutes(item.end) : null;
        return normalizeScheduleRecord(
          {
            id: uid(`demo${idx}`),
            date: dateStr,
            start_at: kstMinutesToIso(dateStr, startMin),
            end_at: endMin !== null ? kstMinutesToIso(dateStr, endMin) : null,
            title: item.title,
            type: item.type,
            done: false,
            done_at: null,
            source: item.source,
            memo: "",
            template_id: item.template_id ?? null,
            created_at: nowIso,
            updated_at: nowIso
          },
          dateStr
        );
      });
      saveLocalSchedules(dateStr, seeded);
    } catch {
      // ignore storage errors
    }
  }

  /* -------------------- 우측 보조 위젯 (로컬 저장 + Supabase 일간 동기화) -------------------- */

  function normalizeMitList(rawList) {
    const arr = Array.isArray(rawList) ? rawList : [];
    return [0, 1, 2].map((idx) => {
      const item = arr[idx];
      if (typeof item === "string") {
        return {
          slot: idx + 1,
          text: item.trim(),
          done: false,
          scheduleId: null
        };
      }
      const rawScheduleId = item && (item.scheduleId ?? item.schedule_id);
      return {
        slot: idx + 1,
        text: item && typeof item.text === "string" ? item.text : "",
        done: Boolean(item && item.done),
        scheduleId: typeof rawScheduleId === "string" && rawScheduleId.trim() ? rawScheduleId.trim() : null
      };
    });
  }

  function normalizeHabitCounts(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const out = {};
    for (const [k, v] of Object.entries(raw)) {
      const n = Number(v);
      if (Number.isFinite(n) && n > 0) {
        out[String(k)] = Math.min(999, Math.round(n));
      }
    }
    return out;
  }

  function normalizePomodoroStats(raw) {
    const sessions = Number(raw?.sessions);
    const totalMinutes = Number(raw?.totalMinutes ?? raw?.total_minutes);
    return {
      sessions: Number.isFinite(sessions) && sessions > 0 ? Math.round(sessions) : 0,
      totalMinutes: Number.isFinite(totalMinutes) && totalMinutes > 0 ? Math.round(totalMinutes) : 0
    };
  }

  function createEmptyWidgetsState() {
    return {
      memo: "",
      mitList: normalizeMitList([]),
      habitCounts: {},
      pomodoroStats: { sessions: 0, totalMinutes: 0 },
      updated_at: null
    };
  }

  function normalizeWidgetsState(raw) {
    if (!raw || typeof raw !== "object") return createEmptyWidgetsState();
    return {
      memo: typeof raw.memo === "string" ? raw.memo : "",
      mitList: normalizeMitList(raw.mitList ?? raw.mit),
      habitCounts: normalizeHabitCounts(raw.habitCounts ?? raw.habit_counts),
      pomodoroStats: normalizePomodoroStats(raw.pomodoroStats ?? raw.pomodoro),
      updated_at: raw.updated_at || null
    };
  }

  function hasNonEmptyWidgetsState(state) {
    const norm = normalizeWidgetsState(state);
    if (norm.memo.trim()) return true;
    if (norm.mitList.some((m) => m.text.trim() || m.done || m.scheduleId)) return true;
    if (Object.keys(norm.habitCounts).length > 0) return true;
    if (norm.pomodoroStats.sessions > 0 || norm.pomodoroStats.totalMinutes > 0) return true;
    return false;
  }

  function toDailyStateRow(dateStr, state) {
    const norm = normalizeWidgetsState(state);
    return {
      date: dateStr,
      mit: norm.mitList,
      habit_counts: norm.habitCounts,
      pomodoro: norm.pomodoroStats,
      memo: norm.memo
    };
  }

  function loadWidgetsState(dateStr) {
    const key = WIDGETS_STORAGE_PREFIX + dateStr;
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        return normalizeWidgetsState(JSON.parse(raw));
      }
    } catch {
      // fallback
    }
    return createEmptyWidgetsState();
  }

  function saveWidgetsState(dateStr, state) {
    const norm = normalizeWidgetsState(state);
    safeSetItem(
      WIDGETS_STORAGE_PREFIX + dateStr,
      JSON.stringify({
        memo: norm.memo,
        mitList: norm.mitList,
        habitCounts: norm.habitCounts,
        pomodoroStats: norm.pomodoroStats
      })
    );
  }

  function getCachedDailyWidgetState(dateStr) {
    if (!dateStr) return null;
    try {
      const raw = localStorage.getItem(DAILY_STATE_CACHE_PREFIX + dateStr);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? normalizeWidgetsState(parsed) : null;
    } catch {
      return null;
    }
  }

  function setCachedDailyWidgetState(dateStr, state) {
    if (!dateStr) return;
    const norm = normalizeWidgetsState(state);
    safeSetItem(DAILY_STATE_CACHE_PREFIX + dateStr, JSON.stringify(norm));
  }

  function clearCachedDailyWidgetState(target = "all") {
    try {
      if (target === "all") {
        const toRemove = [];
        for (let i = 0; i < localStorage.length; i += 1) {
          const k = localStorage.key(i);
          if (k && k.startsWith(DAILY_STATE_CACHE_PREFIX)) toRemove.push(k);
        }
        toRemove.forEach((k) => localStorage.removeItem(k));
        return;
      }
      if (typeof target === "string" && target) {
        localStorage.removeItem(DAILY_STATE_CACHE_PREFIX + target);
      }
    } catch {
      // ignore storage errors
    }
  }

  function isDailyStateMigrated(dateStr) {
    try {
      return Boolean(dateStr && localStorage.getItem(DAILY_STATE_MIGRATED_PREFIX + dateStr) === "1");
    } catch {
      return false;
    }
  }

  const dailyStateMigrationPromises = new Map();
  const dailyStateWriteChains = new Map();
  const dailyStateWriteSeq = new Map();

  async function maybeMigrateTodayLocalWidgetState(sb, dateStr) {
    if (!dateStr || dateStr !== todayKst() || isDailyStateMigrated(dateStr)) return null;
    let raw = null;
    try {
      raw = localStorage.getItem(WIDGETS_STORAGE_PREFIX + dateStr);
    } catch {
      raw = null;
    }
    if (!raw) {
      safeSetItem(DAILY_STATE_MIGRATED_PREFIX + dateStr, "1");
      return null;
    }
    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch {
      safeSetItem(DAILY_STATE_MIGRATED_PREFIX + dateStr, "1");
      return null;
    }
    if (!hasNonEmptyWidgetsState(parsed)) {
      safeSetItem(DAILY_STATE_MIGRATED_PREFIX + dateStr, "1");
      return null;
    }

    if (!dailyStateMigrationPromises.has(dateStr)) {
      const migrationTask = (async () => {
        const { data, error } = await sb
          .from("planner_daily_state")
          .insert(toDailyStateRow(dateStr, parsed))
          .select(DAILY_STATE_COLUMNS)
          .single();

        if (!error && data) {
          safeSetItem(DAILY_STATE_MIGRATED_PREFIX + dateStr, "1");
          return normalizeWidgetsState(data);
        }
        if (error && error.code === "23505") {
          const { data: existing } = await sb
            .from("planner_daily_state")
            .select(DAILY_STATE_COLUMNS)
            .eq("date", dateStr)
            .maybeSingle();
          safeSetItem(DAILY_STATE_MIGRATED_PREFIX + dateStr, "1");
          return existing ? normalizeWidgetsState(existing) : null;
        }
        return null;
      })().finally(() => {
        dailyStateMigrationPromises.delete(dateStr);
      });
      dailyStateMigrationPromises.set(dateStr, migrationTask);
    }
    return dailyStateMigrationPromises.get(dateStr);
  }

  async function loadDailyWidgetState(dateStr) {
    const targetDate = dateStr || todayKst();
    const settings = getSettings();
    if (settings.mode === "supabase") {
      await requireSupabaseSession();
      const sb = await getSupabaseClient();
      const { data, error } = await sb
        .from("planner_daily_state")
        .select(DAILY_STATE_COLUMNS)
        .eq("date", targetDate)
        .maybeSingle();
      if (error) throw new Error(error.message);

      if (data) {
        const normalized = normalizeWidgetsState(data);
        setCachedDailyWidgetState(targetDate, normalized);
        return normalized;
      }

      if (targetDate === todayKst()) {
        const migrated = await maybeMigrateTodayLocalWidgetState(sb, targetDate);
        if (migrated) {
          setCachedDailyWidgetState(targetDate, migrated);
          return migrated;
        }
      }

      const empty = createEmptyWidgetsState();
      clearCachedDailyWidgetState(targetDate);
      return empty;
    }
    return loadWidgetsState(targetDate);
  }

  async function saveDailyWidgetState(dateStr, state) {
    const targetDate = dateStr || todayKst();
    const normalized = normalizeWidgetsState(state);
    const settings = getSettings();
    if (settings.mode !== "supabase") {
      saveWidgetsState(targetDate, normalized);
      return normalized;
    }

    setCachedDailyWidgetState(targetDate, normalized);
    const seq = (dailyStateWriteSeq.get(targetDate) || 0) + 1;
    dailyStateWriteSeq.set(targetDate, seq);

    const prevChain = dailyStateWriteChains.get(targetDate) || Promise.resolve();
    const nextChain = prevChain
      .catch(() => {})
      .then(async () => {
        if (seq < (dailyStateWriteSeq.get(targetDate) || 0)) {
          return getCachedDailyWidgetState(targetDate) || normalized;
        }
        await requireSupabaseSession();
        const sb = await getSupabaseClient();
        const { data, error } = await sb
          .from("planner_daily_state")
          .upsert(toDailyStateRow(targetDate, normalized), { onConflict: "date" })
          .select(DAILY_STATE_COLUMNS)
          .single();
        if (error) throw new Error(error.message);
        const saved = normalizeWidgetsState(data);
        if (targetDate === todayKst()) {
          safeSetItem(DAILY_STATE_MIGRATED_PREFIX + targetDate, "1");
        }
        if (seq === (dailyStateWriteSeq.get(targetDate) || 0)) {
          setCachedDailyWidgetState(targetDate, saved);
        }
        return saved;
      });

    dailyStateWriteChains.set(targetDate, nextChain);
    const cleanup = () => {
      if (dailyStateWriteChains.get(targetDate) === nextChain) {
        dailyStateWriteChains.delete(targetDate);
      }
    };
    nextChain.then(cleanup, cleanup);
    return nextChain;
  }

  function loadPomodoroRuntime() {
    try {
      const raw = localStorage.getItem(POMO_RUNTIME_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;

      const mode = parsed.mode === "break" ? "break" : "focus";
      const durationSec = clampInt(parsed.durationSec, 60, 7200, 25 * 60);
      const endAtMs =
        typeof parsed.endAtMs === "number" && Number.isFinite(parsed.endAtMs) && parsed.endAtMs > 0
          ? parsed.endAtMs
          : null;
      const targetScheduleId = typeof parsed.targetScheduleId === "string" ? parsed.targetScheduleId : "";
      const pausedRemainingSec = endAtMs
        ? null
        : typeof parsed.pausedRemainingSec === "number" &&
            Number.isFinite(parsed.pausedRemainingSec) &&
            parsed.pausedRemainingSec > 0
          ? Math.min(durationSec, Math.round(parsed.pausedRemainingSec))
          : null;
      const targetScheduleTitle =
        typeof parsed.targetScheduleTitle === "string" ? parsed.targetScheduleTitle : "";
      const targetManualEmpty = Boolean(parsed.targetManualEmpty);

      return {
        mode,
        durationSec,
        endAtMs,
        targetScheduleId,
        pausedRemainingSec,
        targetScheduleTitle,
        targetManualEmpty
      };
    } catch {
      return null;
    }
  }

  function savePomodoroRuntime(state) {
    if (!state || typeof state !== "object") return;
    const durationSec = clampInt(state.durationSec, 60, 7200, 25 * 60);
    const endAtMs =
      typeof state.endAtMs === "number" && Number.isFinite(state.endAtMs) && state.endAtMs > 0
        ? state.endAtMs
        : null;
    const pausedRemainingSec = endAtMs
      ? null
      : typeof state.pausedRemainingSec === "number" &&
          Number.isFinite(state.pausedRemainingSec) &&
          state.pausedRemainingSec > 0
        ? Math.min(durationSec, Math.round(state.pausedRemainingSec))
        : null;

    safeSetItem(
      POMO_RUNTIME_STORAGE_KEY,
      JSON.stringify({
        mode: state.mode === "break" ? "break" : "focus",
        durationSec,
        endAtMs,
        targetScheduleId: typeof state.targetScheduleId === "string" ? state.targetScheduleId : "",
        pausedRemainingSec,
        targetScheduleTitle: typeof state.targetScheduleTitle === "string" ? state.targetScheduleTitle : "",
        targetManualEmpty: Boolean(state.targetManualEmpty)
      })
    );
  }

  function clearPomodoroRuntime() {
    try {
      localStorage.removeItem(POMO_RUNTIME_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }

  /* -------------------- 통합 SWR 로컬 캐시 관리 -------------------- */

  function cleanupLegacyCaches() {
    try {
      const toRemove = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (!k) continue;
        if (k === LEGACY_BACKLOG_CACHE_KEY || k.startsWith(LEGACY_CACHE_PREFIX)) {
          toRemove.push(k);
        }
      }
      toRemove.forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore storage errors
    }
  }

  cleanupLegacyCaches();

  function getCachedSchedules(dateStr) {
    if (!dateStr) return null;
    try {
      const raw = localStorage.getItem(SCHEDULE_CACHE_PREFIX + dateStr);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return null;
      return sortSchedules(parsed.map((item) => normalizeScheduleRecord(item, dateStr)));
    } catch {
      return null;
    }
  }

  function setCachedSchedules(dateStr, items) {
    if (!dateStr || !Array.isArray(items)) return;
    const key = SCHEDULE_CACHE_PREFIX + dateStr;
    if (!safeSetItem(key, JSON.stringify(sortSchedules(items)))) {
      try {
        localStorage.removeItem(key);
      } catch {
        // ignore storage errors
      }
    }
  }

  function clearCachedSchedules(dateStr) {
    if (!dateStr) return;
    invalidateScheduleCache(dateStr);
  }

  function getCachedBacklog() {
    try {
      const raw = localStorage.getItem(BACKLOG_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return null;
      return sortSchedules(parsed.map((item) => normalizeScheduleRecord({ ...item, date: null }, null)));
    } catch {
      return null;
    }
  }

  function setCachedBacklog(items) {
    if (!Array.isArray(items)) return;
    if (!safeSetItem(BACKLOG_CACHE_KEY, JSON.stringify(sortSchedules(items)))) {
      try {
        localStorage.removeItem(BACKLOG_CACHE_KEY);
      } catch {
        // ignore storage errors
      }
    }
  }

  function invalidateScheduleCache(target = "all") {
    try {
      if (target === "all") {
        localStorage.removeItem(BACKLOG_CACHE_KEY);
        const toRemove = [];
        for (let i = 0; i < localStorage.length; i += 1) {
          const k = localStorage.key(i);
          if (k && k.startsWith(SCHEDULE_CACHE_PREFIX)) toRemove.push(k);
        }
        toRemove.forEach((k) => localStorage.removeItem(k));
        return;
      }
      if (target === null || target === "backlog") {
        localStorage.removeItem(BACKLOG_CACHE_KEY);
        return;
      }
      if (typeof target === "string" && target) {
        localStorage.removeItem(SCHEDULE_CACHE_PREFIX + target);
      }
    } catch {
      // ignore storage errors
    }
  }

  function syncCacheForRecord(normalized, prevDate = undefined) {
    if (!normalized) return;
    if (prevDate === undefined) {
      // 이전 날짜를 모르면 다른 날짜 캐시에 동일 id가 남아 있지 않도록 정리
      try {
        const keys = [];
        for (let i = 0; i < localStorage.length; i += 1) {
          const k = localStorage.key(i);
          if (k && k.startsWith(SCHEDULE_CACHE_PREFIX)) keys.push(k);
        }
        for (const k of keys) {
          const d = k.slice(SCHEDULE_CACHE_PREFIX.length);
          if (d !== normalized.date) {
            const raw = localStorage.getItem(k);
            if (!raw || !raw.includes(normalized.id)) continue;
            const list = getCachedSchedules(d);
            if (list && list.some((item) => item.id === normalized.id)) {
              setCachedSchedules(d, list.filter((item) => item.id !== normalized.id));
            }
          }
        }
      } catch {
        // ignore
      }
    } else if (typeof prevDate === "string" && prevDate && prevDate !== normalized.date) {
      const oldCached = getCachedSchedules(prevDate);
      if (oldCached) {
        setCachedSchedules(prevDate, oldCached.filter((item) => item.id !== normalized.id));
      }
    }

    if (normalized.date === null) {
      const cachedBacklog = getCachedBacklog();
      if (cachedBacklog) {
        setCachedBacklog([...cachedBacklog.filter((item) => item.id !== normalized.id), normalized]);
      }
    } else {
      const cachedDay = getCachedSchedules(normalized.date);
      if (cachedDay) {
        setCachedSchedules(normalized.date, [...cachedDay.filter((item) => item.id !== normalized.id), normalized]);
      }
      if (prevDate === null || prevDate === undefined) {
        const cachedBacklog = getCachedBacklog();
        if (cachedBacklog && cachedBacklog.some((item) => item.id === normalized.id)) {
          setCachedBacklog(cachedBacklog.filter((item) => item.id !== normalized.id));
        }
      }
    }
  }

  /* -------------------- Supabase Auth & DB 어댑터 -------------------- */

  let supabaseClientPromise = null;
  const appliedRoutineDates = new Set();

  async function getSupabaseClient() {
    if (!supabaseClientPromise) {
      supabaseClientPromise = import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm")
        .then(({ createClient }) =>
          createClient(SUPABASE_DEFAULT_URL, SUPABASE_DEFAULT_ANON_KEY, {
            auth: {
              persistSession: true,
              autoRefreshToken: true,
              detectSessionInUrl: false
            }
          })
        )
        .catch((err) => {
          supabaseClientPromise = null;
          throw err;
        });
    }
    return supabaseClientPromise;
  }

  async function getSupabaseSession() {
    const sb = await getSupabaseClient();
    const { data, error } = await sb.auth.getSession();
    if (error) throw new Error(error.message);
    return data?.session ?? null;
  }

  async function signInSupabase(email, password) {
    const sb = await getSupabaseClient();
    const { data, error } = await sb.auth.signInWithPassword({
      email: String(email || "").trim(),
      password: String(password || "")
    });
    if (error) throw new Error(error.message || "로그인에 실패했습니다.");
    importantColumnSupported = true;
    notifyOffsetsColumnSupported = true;
    routineNotifyOffsetsSupported = true;
    appliedRoutineDates.clear();
    lastCloudPushedPrefsSig = "";
    const cur = getSettings();
    saveSettings({ ...cur, mode: "supabase", localExplicit: false, supabaseExplicit: true });
    return data?.session ?? null;
  }

  async function signOutSupabase() {
    if (cloudPrefsSyncTimer) {
      clearTimeout(cloudPrefsSyncTimer);
      cloudPrefsSyncTimer = null;
    }
    lastCloudPushedPrefsSig = "";
    appliedRoutineDates.clear();
    invalidateScheduleCache("all");
    clearCachedDdays();
    clearCachedDailyWidgetState("all");
    const sb = await getSupabaseClient();
    const { error } = await sb.auth.signOut();
    if (error) throw new Error(error.message);
  }

  async function requireSupabaseSession() {
    const session = await getSupabaseSession();
    if (!session) {
      throw new Error("로그인이 필요합니다. 상단 '로그인 필요' 버튼을 눌러 가계부 계정으로 로그인하세요.");
    }
    return session;
  }

  async function fetchSchedules(dateStr, options = {}) {
    const { applyRoutines = true } = options;
    const settings = getSettings();
    if (settings.mode === "supabase") {
      await requireSupabaseSession();
      const sb = await getSupabaseClient();
      if (applyRoutines) {
        try {
          await applyRoutinesForDate(dateStr, { includePast: false, supabaseClient: sb });
        } catch {
          // 루틴 적용 실패 시에도 기존 일정 조회는 유지
        }
      }
      const { data, error } = await runScheduleQueryWithFallback((cols) =>
        sb
          .from("schedules")
          .select(cols)
          .eq("date", dateStr)
          .order("start_at", { ascending: true, nullsFirst: false })
          .order("created_at", { ascending: true })
      );
      if (error) throw new Error(error.message);
      const normalized = sortSchedules(
        (Array.isArray(data) ? data : []).map((r) => normalizeScheduleRecord(r, dateStr))
      );
      setCachedSchedules(dateStr, normalized);
      return normalized;
    }
    ensureLocalDemoSeed(dateStr);
    if (applyRoutines) {
      applyLocalRoutinesForDate(dateStr);
    }
    return loadLocalSchedules(dateStr);
  }

  async function fetchSchedulesRange(fromStr, toStr) {
    const settings = getSettings();
    if (settings.mode === "supabase") {
      await requireSupabaseSession();
      const sb = await getSupabaseClient();
      const rows = [];
      const pageSize = 1000;
      for (let offset = 0; ; offset += pageSize) {
        const { data, error } = await runScheduleQueryWithFallback((cols) =>
          sb
            .from("schedules")
            .select(cols)
            .gte("date", fromStr)
            .lte("date", toStr)
            .order("date", { ascending: true })
            .order("start_at", { ascending: true, nullsFirst: false })
            .order("created_at", { ascending: true })
            .order("id", { ascending: true })
            .range(offset, offset + pageSize - 1)
        );
        if (error) throw new Error(error.message);
        rows.push(...(data || []));
        if (!data || data.length < pageSize) break;
      }
      return sortSchedules(rows.map((r) => normalizeScheduleRecord(r, r.date)));
    }
    const items = [];
    let cursor = fromStr;
    let guard = 0;
    while (cursor && cursor <= toStr && guard < 400) {
      items.push(...loadLocalSchedules(cursor));
      if (cursor >= toStr) break;
      const next = shiftDateStr(cursor, 1);
      if (!next || next <= cursor) break;
      cursor = next;
      guard += 1;
    }
    return items;
  }

  async function fetchBacklog() {
    const settings = getSettings();
    if (settings.mode === "supabase") {
      await requireSupabaseSession();
      const sb = await getSupabaseClient();
      const { data, error } = await runScheduleQueryWithFallback((cols) =>
        sb
          .from("schedules")
          .select(cols)
          .is("date", null)
          .order("created_at", { ascending: true })
      );
      if (error) throw new Error(error.message);
      const normalized = sortSchedules(
        (Array.isArray(data) ? data : []).map((r) => normalizeScheduleRecord(r, null))
      );
      setCachedBacklog(normalized);
      return normalized;
    }
    return loadLocalBacklog();
  }

  function removeFromCacheAfterDelete(id, dateHint = undefined) {
    if (!id) return;
    if (dateHint === null) {
      const cached = getCachedBacklog();
      if (cached) setCachedBacklog(cached.filter((item) => item.id !== id));
      return;
    }
    if (typeof dateHint === "string" && dateHint) {
      const cached = getCachedSchedules(dateHint);
      if (cached) setCachedSchedules(dateHint, cached.filter((item) => item.id !== id));
      return;
    }
    const cachedBacklog = getCachedBacklog();
    if (cachedBacklog) {
      setCachedBacklog(cachedBacklog.filter((item) => item.id !== id));
    }
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && k.startsWith(SCHEDULE_CACHE_PREFIX)) keys.push(k);
      }
      for (const k of keys) {
        const raw = localStorage.getItem(k);
        if (!raw || !raw.includes(id)) continue;
        const d = k.slice(SCHEDULE_CACHE_PREFIX.length);
        const list = getCachedSchedules(d);
        if (list && list.some((item) => item.id === id)) {
          setCachedSchedules(d, list.filter((item) => item.id !== id));
        }
      }
    } catch {
      // ignore
    }
  }

  async function createSchedule(payload) {
    const isBacklog = payload?.date === null;
    const targetDate = isBacklog ? null : payload?.date || todayKst();
    const settings = getSettings();
    if (settings.mode === "supabase") {
      await requireSupabaseSession();
      const sb = await getSupabaseClient();
      if (!importantColumnSupported && payload?.important) {
        throw new Error(IMPORTANT_COLUMN_MIGRATION_ERR);
      }
      const wantsNotifyOffsets = !isBacklog && Array.isArray(payload?.notify_offsets);
      if (!notifyOffsetsColumnSupported && wantsNotifyOffsets) {
        throw new Error(NOTIFY_OFFSETS_MIGRATION_ERR);
      }
      const insertRow = {
        date: targetDate,
        start_at: isBacklog ? null : payload.start_at ?? null,
        end_at: isBacklog ? null : payload.end_at ?? null,
        title: String(payload.title || "").trim(),
        type: payload.type || "schedule",
        done: Boolean(payload.done),
        done_at: payload.done ? new Date().toISOString() : null,
        source: payload.source || "app",
        memo: payload.memo ?? null
      };
      if (payload?.template_id !== undefined) {
        insertRow.template_id = payload.template_id ?? null;
      }
      const { data, error } = await runScheduleQueryWithFallback((cols, { useImportant, useNotifyOffsets }) => {
        if (!useImportant && payload?.important) {
          throw new Error(IMPORTANT_COLUMN_MIGRATION_ERR);
        }
        if (!useNotifyOffsets && wantsNotifyOffsets) {
          throw new Error(NOTIFY_OFFSETS_MIGRATION_ERR);
        }
        const row = { ...insertRow };
        if (useImportant) row.important = Boolean(payload?.important);
        if (useNotifyOffsets && !isBacklog && payload?.notify_offsets !== undefined) {
          row.notify_offsets = normalizeNotifyOffsets(payload.notify_offsets);
        }
        return sb.from("schedules").insert(row).select(cols).single();
      });
      if (error) throw new Error(error.message);
      const normalized = normalizeScheduleRecord(data, targetDate);
      syncCacheForRecord(normalized, targetDate);
      return normalized;
    }

    const created = normalizeScheduleRecord(
      {
        ...payload,
        id: uid("loc"),
        date: targetDate,
        start_at: isBacklog ? null : payload.start_at ?? null,
        end_at: isBacklog ? null : payload.end_at ?? null,
        done: Boolean(payload.done),
        done_at: payload.done ? new Date().toISOString() : null,
        important: Boolean(payload?.important),
        notify_offsets: isBacklog ? null : normalizeNotifyOffsets(payload?.notify_offsets),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      targetDate
    );
    if (isBacklog) {
      const list = loadLocalBacklog();
      list.push(created);
      saveLocalBacklog(list);
    } else {
      const list = loadLocalSchedules(targetDate);
      list.push(created);
      saveLocalSchedules(targetDate, list);
    }
    return created;
  }

  const PATCHABLE_SCHEDULE_FIELDS = new Set([
    "date",
    "start_at",
    "end_at",
    "title",
    "type",
    "done",
    "done_at",
    "source",
    "memo",
    "template_id",
    "important",
    "notify_offsets"
  ]);

  async function patchSchedule(id, patch, dateHint) {
    const settings = getSettings();
    if (settings.mode === "supabase") {
      await requireSupabaseSession();
      const sb = await getSupabaseClient();
      const updates = {};
      for (const [k, v] of Object.entries(patch || {})) {
        if (PATCHABLE_SCHEDULE_FIELDS.has(k)) {
          updates[k] = v;
        }
      }
      if (updates.date === null) {
        updates.start_at = null;
        updates.end_at = null;
      }
      if ("done" in updates && !("done_at" in updates)) {
        updates.done_at = updates.done ? new Date().toISOString() : null;
      }
      if ("notify_offsets" in updates) {
        updates.notify_offsets = normalizeNotifyOffsets(updates.notify_offsets);
      }
      if (updates.date === null) {
        updates.notify_offsets = null;
      }
      const wantsImportant = "important" in updates;
      const requestedImportant = Boolean(updates.important);
      const wantsNotifyOffsets = "notify_offsets" in updates && Array.isArray(updates.notify_offsets);
      const hasOtherUpdates = Object.keys(updates).some((k) => k !== "important");
      if (!importantColumnSupported && wantsImportant && (requestedImportant || !hasOtherUpdates)) {
        throw new Error(IMPORTANT_COLUMN_MIGRATION_ERR);
      }
      if (!notifyOffsetsColumnSupported && wantsNotifyOffsets && Object.keys(updates).length === 1) {
        throw new Error(NOTIFY_OFFSETS_MIGRATION_ERR);
      }
      const { data, error } = await runScheduleQueryWithFallback((cols, { useImportant, useNotifyOffsets }) => {
        if (!useImportant && wantsImportant && (requestedImportant || !hasOtherUpdates)) {
          throw new Error(IMPORTANT_COLUMN_MIGRATION_ERR);
        }
        if (!useNotifyOffsets && wantsNotifyOffsets) {
          throw new Error(NOTIFY_OFFSETS_MIGRATION_ERR);
        }
        const payloadToSend = Object.fromEntries(
          Object.entries(updates).filter(([k]) => {
            if (k === "important" && !useImportant) return false;
            if (k === "notify_offsets" && !useNotifyOffsets) return false;
            return true;
          })
        );
        if (Object.keys(payloadToSend).length === 0) {
          return sb.from("schedules").select(cols).eq("id", id).single();
        }
        return sb.from("schedules").update(payloadToSend).eq("id", id).select(cols).single();
      });
      if (error) throw new Error(error.message);
      const normalized = normalizeScheduleRecord(data, "date" in updates ? updates.date : dateHint);
      syncCacheForRecord(normalized, dateHint);
      return normalized;
    }

    const sourceIsBacklog = dateHint === null;
    const sourceDateStr = sourceIsBacklog ? null : dateHint || todayKst();
    const sourceList = sourceIsBacklog ? loadLocalBacklog() : loadLocalSchedules(sourceDateStr);
    const idx = sourceList.findIndex((item) => item.id === id);
    if (idx === -1) {
      throw new Error("일정을 찾을 수 없습니다.");
    }
    const prev = sourceList[idx];
    const nextDate = "date" in patch ? patch.date : prev.date;
    const nextIsBacklog = nextDate === null;
    const nextRaw = {
      id: prev.id,
      date: nextDate,
      title: patch.title ?? prev.title,
      type: patch.type ?? prev.type,
      source: patch.source ?? prev.source,
      memo: "memo" in patch ? patch.memo : prev.memo,
      template_id: "template_id" in patch ? patch.template_id : prev.template_id,
      important: "important" in patch ? Boolean(patch.important) : Boolean(prev.important),
      notify_offsets: nextIsBacklog
        ? null
        : "notify_offsets" in patch
          ? normalizeNotifyOffsets(patch.notify_offsets)
          : normalizeNotifyOffsets(prev.notify_offsets),
      start_at: nextIsBacklog ? null : "start_at" in patch ? patch.start_at : prev.start_at,
      end_at: nextIsBacklog ? null : "end_at" in patch ? patch.end_at : prev.end_at,
      done: "done" in patch ? patch.done : prev.done,
      done_at:
        "done" in patch
          ? patch.done
            ? prev.done_at || new Date().toISOString()
            : null
          : prev.done_at,
      created_at: prev.created_at,
      updated_at: new Date().toISOString()
    };
    const normalized = normalizeScheduleRecord(nextRaw, nextRaw.date);
    if (nextDate === sourceDateStr) {
      sourceList[idx] = normalized;
      if (sourceIsBacklog) saveLocalBacklog(sourceList);
      else saveLocalSchedules(sourceDateStr, sourceList);
    } else {
      const remaining = sourceList.filter((item) => item.id !== id);
      if (sourceIsBacklog) saveLocalBacklog(remaining);
      else saveLocalSchedules(sourceDateStr, remaining);

      const destList = nextIsBacklog ? loadLocalBacklog() : loadLocalSchedules(nextDate);
      destList.push(normalized);
      if (nextIsBacklog) saveLocalBacklog(destList);
      else saveLocalSchedules(nextDate, destList);
    }
    return normalized;
  }

  async function deleteSchedule(id, dateHint) {
    const settings = getSettings();
    if (settings.mode === "supabase") {
      await requireSupabaseSession();
      const sb = await getSupabaseClient();
      const { error } = await sb.from("schedules").delete().eq("id", id);
      if (error) throw new Error(error.message);
      removeFromCacheAfterDelete(id, dateHint);
      return;
    }

    if (dateHint === null) {
      const list = loadLocalBacklog().filter((item) => item.id !== id);
      saveLocalBacklog(list);
      return;
    }
    const dateStr = dateHint || todayKst();
    const list = loadLocalSchedules(dateStr).filter((item) => item.id !== id);
    saveLocalSchedules(dateStr, list);
  }

  async function fetchCarryOverCandidates(fromDateStr, targetItems = []) {
    const prevItems = await fetchSchedules(fromDateStr, { applyRoutines: false });
    const existingKeys = new Set(
      (targetItems || []).map((item) => `${item.type}:${String(item.title || "").trim()}`)
    );
    return prevItems.filter((item) => {
      if (item.done || isScheduleSkipped(item) || item.hasStartAt || item.template_id) return false;
      const key = `${item.type}:${String(item.title || "").trim()}`;
      return !existingKeys.has(key);
    });
  }

  async function carryOverUntimedFromDate(fromDateStr, toDateStr, targetItems = []) {
    const candidates = await fetchCarryOverCandidates(fromDateStr, targetItems);
    const moved = [];
    for (const item of candidates) {
      const updated = await patchSchedule(
        item.id,
        { date: toDateStr, start_at: null, end_at: null },
        fromDateStr
      );
      moved.push(updated);
    }
    return { count: moved.length, items: moved };
  }

  /**
   * targetDateStr 이전 N일(기본 7일) 동안의 미완료·미건너뜀 일정/할 일을 조회한다.
   * 배치된 항목과 반복 루틴(template_id) 항목도 포함해 반환하며, UI에서 필터링한다.
   */
  async function fetchRecentCarryOverCandidates(targetDateStr, targetItems = [], options = {}) {
    const days = clampInt(options.days, 1, 30, 7);
    const fromStr = shiftDateStr(targetDateStr, -days);
    const toStr = shiftDateStr(targetDateStr, -1);
    const rawItems = await fetchSchedulesRange(fromStr, toStr);
    const existingKeys = new Set(
      (targetItems || []).map((item) => `${item.type}:${String(item.title || "").trim()}`)
    );
    const filtered = rawItems.filter((item) => {
      if (!item || item.done || isScheduleSkipped(item) || item.type === "reminder") return false;
      const key = `${item.type}:${String(item.title || "").trim()}`;
      return !existingKeys.has(key);
    });
    return filtered.sort((a, b) => {
      if (a.date !== b.date) return String(b.date || "").localeCompare(String(a.date || ""));
      if (!a.hasStartAt && b.hasStartAt) return -1;
      if (a.hasStartAt && !b.hasStartAt) return 1;
      if (a.hasStartAt && b.hasStartAt && a.startMin !== b.startMin) {
        return a.startMin - b.startMin;
      }
      return String(a.created_at || "").localeCompare(String(b.created_at || ""));
    });
  }

  /**
   * 선택한 항목들을 toDateStr의 미배치 목록(start_at/end_at null)으로 이월하고
   * 실행 취소(Undo) 복원을 위한 원본 스냅샷 목록을 함께 반환한다.
   */
  async function carryOverSelectedItems(selectedItems = [], toDateStr) {
    const moved = [];
    const snapshots = [];
    for (const item of selectedItems || []) {
      if (!item || !item.id) continue;
      snapshots.push({
        id: item.id,
        date: item.date ?? null,
        start_at: item.start_at ?? null,
        end_at: item.end_at ?? null,
        title: item.title || ""
      });
      const updated = await patchSchedule(
        item.id,
        { date: toDateStr, start_at: null, end_at: null },
        item.date
      );
      moved.push(updated);
    }
    return { count: moved.length, items: moved, snapshots };
  }

  /* -------------------- 반복 루틴 템플릿 CRUD & 날짜별 적용 -------------------- */

  const ROUTINE_COLUMNS_BASE =
    "id, title, type, start_time, duration_min, weekdays, memo, enabled, skip_holidays";

  function getActiveRoutineColumns() {
    return routineNotifyOffsetsSupported
      ? `${ROUTINE_COLUMNS_BASE}, notify_offsets, created_at, updated_at`
      : `${ROUTINE_COLUMNS_BASE}, created_at, updated_at`;
  }

  async function runRoutineQueryWithFallback(runFn) {
    let res = await runFn(getActiveRoutineColumns(), routineNotifyOffsetsSupported);
    if (res?.error && routineNotifyOffsetsSupported && isMissingColumnError(res.error, "notify_offsets")) {
      routineNotifyOffsetsSupported = false;
      res = await runFn(getActiveRoutineColumns(), false);
    }
    return res;
  }

  const holidayYearCache = new Map();
  let lunarFormatter = null;
  for (const locale of ["en-u-ca-dangi", "en-u-ca-chinese"]) {
    try {
      const fmt = new Intl.DateTimeFormat(locale, {
        timeZone: "UTC",
        month: "numeric",
        day: "numeric"
      });
      if (/dangi|chinese/i.test(fmt.resolvedOptions().calendar || "")) {
        lunarFormatter = fmt;
        break;
      }
    } catch {
      // try next calendar locale
    }
  }

  function parseHolidayDateParts(dateStr) {
    const [y, m, d] = String(dateStr || todayKst())
      .split("-")
      .map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return {
      year: dt.getUTCFullYear(),
      month: dt.getUTCMonth() + 1,
      monthIdx: dt.getUTCMonth(),
      day: dt.getUTCDate(),
      dow: dt.getUTCDay()
    };
  }

  function formatHolidayYmd(year, monthIdx, day) {
    const dt = new Date(Date.UTC(year, monthIdx, day));
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const d = String(dt.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getLunarMonthDay(utcDate) {
    if (!lunarFormatter) return null;
    try {
      const parts = lunarFormatter.formatToParts(utcDate);
      const m = parts.find((p) => p.type === "month")?.value;
      const d = parts.find((p) => p.type === "day")?.value;
      if (!m || !d || !/^\d+$/.test(m)) return null;
      return `${Number(m)}-${Number(d)}`;
    } catch {
      return null;
    }
  }

  function getKoreanHolidaysForYear(year) {
    if (!Number.isFinite(year)) return new Map();
    if (holidayYearCache.has(year)) return holidayYearCache.get(year);

    const holidays = new Map();
    const solarFixed = [
      ["01-01", "신정", false],
      ["03-01", "삼일절", true],
      ["05-05", "어린이날", true],
      ["06-06", "현충일", false],
      ["08-15", "광복절", true],
      ["10-03", "개천절", true],
      ["10-09", "한글날", true],
      ["12-25", "성탄절", true]
    ];

    const subCandidates = [];
    for (const [md, name, hasSub] of solarFixed) {
      const ymd = `${year}-${md}`;
      holidays.set(ymd, name);
      if (hasSub) {
        const dow = parseHolidayDateParts(ymd).dow;
        if (dow === 0 || dow === 6) subCandidates.push(ymd);
      }
    }

    // 음력 공휴일(설날·부처님오신날·추석)은 연초/연말 전후 포함 스캔
    const scanStart = Date.UTC(year - 1, 11, 20);
    const scanEnd = Date.UTC(year + 1, 0, 10);
    const addLunarHoliday = (ymd, name) => {
      if (!ymd.startsWith(`${year}-`)) return false;
      const prev = holidays.get(ymd);
      holidays.set(ymd, prev ? `${prev} · ${name}` : name);
      return Boolean(prev);
    };

    const seollalDays = [];
    const chuseokDays = [];
    for (let ts = scanStart; ts <= scanEnd; ts += 86400000) {
      const dt = new Date(ts);
      const md = getLunarMonthDay(dt);
      if (md === "1-1") {
        const prevYmd = formatHolidayYmd(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate() - 1);
        const curYmd = formatHolidayYmd(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
        const nextYmd = formatHolidayYmd(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate() + 1);
        addLunarHoliday(prevYmd, "설날 연휴");
        addLunarHoliday(curYmd, "설날");
        addLunarHoliday(nextYmd, "설날 연휴");
        seollalDays.push(prevYmd, curYmd, nextYmd);
      } else if (md === "4-8") {
        const curYmd = formatHolidayYmd(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
        const overlapped = addLunarHoliday(curYmd, "부처님오신날");
        if (curYmd.startsWith(`${year}-`)) {
          const dow = new Date(ts).getUTCDay();
          if (dow === 0 || dow === 6 || overlapped) subCandidates.push(curYmd);
        }
      } else if (md === "8-15") {
        const prevYmd = formatHolidayYmd(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate() - 1);
        const curYmd = formatHolidayYmd(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
        const nextYmd = formatHolidayYmd(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate() + 1);
        addLunarHoliday(prevYmd, "추석 연휴");
        addLunarHoliday(curYmd, "추석");
        addLunarHoliday(nextYmd, "추석 연휴");
        chuseokDays.push(prevYmd, curYmd, nextYmd);
      }
    }

    // 설날·추석 연휴는 일요일 또는 다른 공휴일과 겹칠 때 대체공휴일 적용
    [seollalDays, chuseokDays].forEach((group) => {
      const inYear = group.filter((d) => d.startsWith(`${year}-`));
      const hasConflict = inYear.some(
        (d) => parseHolidayDateParts(d).dow === 0 || (holidays.get(d) || "").includes(" · ")
      );
      if (hasConflict) {
        const last = inYear.pop();
        if (last) subCandidates.push(last);
      }
    });

    // 대체공휴일 배정 (해당일 이후 첫 번째 비공휴일 평일)
    subCandidates.sort();
    for (const baseYmd of subCandidates) {
      const p = parseHolidayDateParts(baseYmd);
      for (let offset = 1; offset <= 10; offset += 1) {
        const candYmd = formatHolidayYmd(p.year, p.monthIdx, p.day + offset);
        if (!candYmd.startsWith(`${year}-`)) break;
        const cDow = parseHolidayDateParts(candYmd).dow;
        if (cDow !== 0 && cDow !== 6 && !holidays.has(candYmd)) {
          holidays.set(candYmd, "대체공휴일");
          break;
        }
      }
    }

    holidayYearCache.set(year, holidays);
    return holidays;
  }

  function getKoreanHolidayName(dateStr) {
    if (!dateStr) return "";
    const { year } = parseHolidayDateParts(dateStr);
    if (!Number.isFinite(year)) return "";
    return getKoreanHolidaysForYear(year).get(dateStr) || "";
  }

  function getKstWeekday(dateStr) {
    return new Date(`${dateStr}T12:00:00Z`).getUTCDay();
  }

  function normalizeWeekdays(raw) {
    if (!Array.isArray(raw)) return [0, 1, 2, 3, 4, 5, 6];
    const clean = [...new Set(raw.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort(
      (a, b) => a - b
    );
    return clean.length ? clean : [0, 1, 2, 3, 4, 5, 6];
  }

  function normalizeRoutineTemplate(raw) {
    const startTimeRaw = typeof raw?.start_time === "string" ? raw.start_time.trim() : "";
    const startTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(startTimeRaw) ? startTimeRaw : null;
    return {
      id: raw?.id || uid("rt"),
      title: String(raw?.title || "").trim() || "(루틴)",
      type: ["schedule", "task", "reminder"].includes(raw?.type) ? raw.type : "schedule",
      start_time: startTime,
      duration_min: clampInt(raw?.duration_min, 0, 1440, 30),
      weekdays: normalizeWeekdays(raw?.weekdays),
      memo: raw?.memo ?? "",
      enabled: raw?.enabled !== false,
      skip_holidays: Boolean(raw?.skip_holidays),
      notify_offsets: normalizeNotifyOffsets(raw?.notify_offsets),
      created_at: raw?.created_at || null,
      updated_at: raw?.updated_at || null
    };
  }

  function loadLocalRoutines() {
    try {
      const raw = localStorage.getItem(ROUTINE_TEMPLATES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(normalizeRoutineTemplate) : [];
    } catch {
      return [];
    }
  }

  function saveLocalRoutines(list) {
    safeSetItem(ROUTINE_TEMPLATES_KEY, JSON.stringify(list));
  }

  function applyLocalRoutinesForDate(dateStr, options = {}) {
    const { includePast = false } = options;
    const templates = loadLocalRoutines().filter((t) => t.enabled);
    if (!templates.length) return 0;

    let appliedIds = [];
    try {
      const raw = localStorage.getItem(ROUTINE_APPLIED_PREFIX + dateStr);
      appliedIds = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(appliedIds)) appliedIds = [];
    } catch {
      appliedIds = [];
    }

    const appliedSet = new Set(appliedIds);
    const initialAppliedSize = appliedSet.size;
    const dow = getKstWeekday(dateStr);
    const isHoliday = Boolean(getKoreanHolidayName(dateStr));
    const { date: todayStr, totalMin: nowMin } = getKstDateTimeParts(new Date());
    const dayList = loadLocalSchedules(dateStr);
    let updatedCount = 0;

    for (const tpl of templates) {
      if (!tpl.weekdays.includes(dow)) continue;
      if (tpl.skip_holidays && isHoliday) continue;

      const startMin = tpl.start_time ? hhmmToMinutes(tpl.start_time) : null;
      const matchingExisting = dayList.find((item) => {
        if (String(item.title || "").trim() !== String(tpl.title || "").trim()) return false;
        if (startMin === null) return !item.hasStartAt;
        return item.hasStartAt && item.startMin === startMin;
      });

      if (matchingExisting) {
        if (!matchingExisting.template_id) {
          matchingExisting.template_id = tpl.id;
          updatedCount += 1;
        }
        appliedSet.add(tpl.id);
        continue;
      }

      if (appliedSet.has(tpl.id)) continue;

      if (!includePast && (dateStr < todayStr || (dateStr === todayStr && startMin !== null && startMin < nowMin))) {
        continue;
      }

      appliedSet.add(tpl.id);
      const startAt = startMin !== null ? kstMinutesToIso(dateStr, startMin) : null;
      const endAt =
        startAt && tpl.duration_min > 0
          ? startMin + tpl.duration_min > 1440
            ? new Date(Date.parse(startAt) + tpl.duration_min * 60000).toISOString()
            : kstMinutesToIso(dateStr, startMin + tpl.duration_min)
          : null;

      dayList.push(
        normalizeScheduleRecord(
          {
            id: uid("loc"),
            date: dateStr,
            start_at: startAt,
            end_at: endAt,
            title: tpl.title,
            type: tpl.type,
            done: false,
            done_at: null,
            source: "app",
            memo: tpl.memo || "",
            template_id: tpl.id,
            notify_offsets: normalizeNotifyOffsets(tpl.notify_offsets),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          dateStr
        )
      );
      updatedCount += 1;
    }

    if (appliedSet.size !== initialAppliedSize) {
      safeSetItem(ROUTINE_APPLIED_PREFIX + dateStr, JSON.stringify([...appliedSet]));
    }
    if (updatedCount > 0) {
      saveLocalSchedules(dateStr, dayList);
    }
    return updatedCount;
  }

  async function fetchRoutineTemplates() {
    const settings = getSettings();
    if (settings.mode === "supabase") {
      await requireSupabaseSession();
      const sb = await getSupabaseClient();
      const { data, error } = await runRoutineQueryWithFallback((cols) =>
        sb
          .from("routine_templates")
          .select(cols)
          .order("start_time", { ascending: true, nullsFirst: false })
          .order("created_at", { ascending: true })
      );
      if (error) throw new Error(error.message);
      return (Array.isArray(data) ? data : []).map(normalizeRoutineTemplate);
    }
    return loadLocalRoutines();
  }

  async function createRoutineTemplate(payload) {
    const clean = {
      title: String(payload?.title || "").trim(),
      type: ["schedule", "task", "reminder"].includes(payload?.type) ? payload.type : "schedule",
      start_time:
        typeof payload?.start_time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(payload.start_time.trim())
          ? payload.start_time.trim()
          : null,
      duration_min: clampInt(payload?.duration_min, 0, 1440, 30),
      weekdays: normalizeWeekdays(payload?.weekdays),
      memo: payload?.memo ? String(payload.memo) : null,
      enabled: payload?.enabled !== false,
      skip_holidays: Boolean(payload?.skip_holidays),
      notify_offsets: normalizeNotifyOffsets(payload?.notify_offsets)
    };

    const settings = getSettings();
    if (settings.mode === "supabase") {
      await requireSupabaseSession();
      const sb = await getSupabaseClient();
      const wantsNotifyOffsets = Array.isArray(clean.notify_offsets);
      if (!routineNotifyOffsetsSupported && wantsNotifyOffsets) {
        throw new Error(NOTIFY_OFFSETS_MIGRATION_ERR);
      }
      const { data, error } = await runRoutineQueryWithFallback((cols, useNotifyOffsets) => {
        if (!useNotifyOffsets && wantsNotifyOffsets) {
          throw new Error(NOTIFY_OFFSETS_MIGRATION_ERR);
        }
        const row = useNotifyOffsets
          ? clean
          : Object.fromEntries(Object.entries(clean).filter(([k]) => k !== "notify_offsets"));
        return sb.from("routine_templates").insert(row).select(cols).single();
      });
      if (error) throw new Error(error.message);
      appliedRoutineDates.clear();
      return normalizeRoutineTemplate(data);
    }

    const list = loadLocalRoutines();
    const created = normalizeRoutineTemplate({
      id: uid("rt"),
      ...clean,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    list.push(created);
    saveLocalRoutines(list);
    return created;
  }

  async function patchRoutineTemplate(id, patch) {
    const src = patch && typeof patch === "object" ? patch : {};
    const updateBody = {};
    if ("title" in src) updateBody.title = String(src.title || "").trim();
    if ("type" in src) updateBody.type = ["schedule", "task", "reminder"].includes(src.type) ? src.type : "schedule";
    if ("start_time" in src) {
      updateBody.start_time =
        typeof src.start_time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(src.start_time.trim())
          ? src.start_time.trim()
          : null;
    }
    if ("duration_min" in src) updateBody.duration_min = clampInt(src.duration_min, 0, 1440, 30);
    if ("weekdays" in src) updateBody.weekdays = normalizeWeekdays(src.weekdays);
    if ("memo" in src) updateBody.memo = src.memo ? String(src.memo) : null;
    if ("enabled" in src) updateBody.enabled = Boolean(src.enabled);
    if ("skip_holidays" in src) updateBody.skip_holidays = Boolean(src.skip_holidays);
    if ("notify_offsets" in src) updateBody.notify_offsets = normalizeNotifyOffsets(src.notify_offsets);

    const settings = getSettings();
    if (settings.mode === "supabase") {
      await requireSupabaseSession();
      const sb = await getSupabaseClient();
      if (Object.keys(updateBody).length === 0) {
        const { data, error } = await runRoutineQueryWithFallback((cols) =>
          sb.from("routine_templates").select(cols).eq("id", id).single()
        );
        if (error) throw new Error(error.message);
        return normalizeRoutineTemplate(data);
      }
      const wantsNotifyOffsets = "notify_offsets" in updateBody && Array.isArray(updateBody.notify_offsets);
      if (!routineNotifyOffsetsSupported && wantsNotifyOffsets && Object.keys(updateBody).length === 1) {
        throw new Error(NOTIFY_OFFSETS_MIGRATION_ERR);
      }
      const { data, error } = await runRoutineQueryWithFallback((cols, useNotifyOffsets) => {
        if (!useNotifyOffsets && wantsNotifyOffsets) {
          throw new Error(NOTIFY_OFFSETS_MIGRATION_ERR);
        }
        const bodyToSend = useNotifyOffsets
          ? updateBody
          : Object.fromEntries(Object.entries(updateBody).filter(([k]) => k !== "notify_offsets"));
        if (Object.keys(bodyToSend).length === 0) {
          return sb.from("routine_templates").select(cols).eq("id", id).single();
        }
        return sb.from("routine_templates").update(bodyToSend).eq("id", id).select(cols).single();
      });
      if (error) throw new Error(error.message);
      appliedRoutineDates.clear();
      return normalizeRoutineTemplate(data);
    }

    const list = loadLocalRoutines();
    const idx = list.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error("루틴 템플릿을 찾을 수 없습니다.");
    const updated = normalizeRoutineTemplate({
      ...list[idx],
      ...updateBody,
      updated_at: new Date().toISOString()
    });
    list[idx] = updated;
    saveLocalRoutines(list);
    return updated;
  }

  async function deleteRoutineTemplate(id) {
    const settings = getSettings();
    if (settings.mode === "supabase") {
      await requireSupabaseSession();
      const sb = await getSupabaseClient();
      const { error } = await sb.from("routine_templates").delete().eq("id", id);
      if (error) throw new Error(error.message);
      appliedRoutineDates.clear();
      return;
    }

    const list = loadLocalRoutines().filter((t) => t.id !== id);
    saveLocalRoutines(list);
  }

  async function applyRoutinesForDate(dateStr, options = {}) {
    const { includePast = false, force = false, supabaseClient = null } = options;
    const settings = getSettings();
    if (settings.mode === "supabase") {
      if (!includePast && dateStr < todayKst()) return 0;
      if (!includePast && !force && appliedRoutineDates.has(dateStr)) return 0;
      let sb = supabaseClient;
      if (!sb) {
        await requireSupabaseSession();
        sb = await getSupabaseClient();
      }
      const { data, error } = await sb.rpc("apply_routines_for_date", {
        target_date: dateStr,
        include_past: Boolean(includePast)
      });
      if (error) throw new Error(error.message);
      const inserted = Number(data) || 0;
      if (!includePast) appliedRoutineDates.add(dateStr);
      if (inserted > 0) invalidateScheduleCache(dateStr);
      return inserted;
    }
    return applyLocalRoutinesForDate(dateStr, options);
  }

  /* -------------------- D-Day (planner_ddays + 로컬 폴백) -------------------- */

  function normalizeDdayRecord(row) {
    const targetDate = String(row?.target_date || row?.date || "").trim();
    return {
      id: String(row?.id || uid("dday")),
      title: String(row?.title || "").trim(),
      target_date: targetDate,
      date: targetDate,
      icon: String(row?.icon || "📌").trim().slice(0, 8) || "📌",
      memo: row?.memo ? String(row.memo) : "",
      created_at: row?.created_at || null,
      updated_at: row?.updated_at || null
    };
  }

  function loadLocalDdays() {
    try {
      const raw = localStorage.getItem(DDAYS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.map(normalizeDdayRecord).filter((d) => d.title && /^\d{4}-\d{2}-\d{2}$/.test(d.date));
        }
      }
    } catch {
      // ignore
    }
    return [];
  }

  function saveLocalDdays(list) {
    safeSetItem(DDAYS_STORAGE_KEY, JSON.stringify((list || []).map(normalizeDdayRecord)));
  }

  function getCachedDdays() {
    try {
      const raw = localStorage.getItem(DDAYS_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(normalizeDdayRecord) : null;
    } catch {
      return null;
    }
  }

  function setCachedDdays(list) {
    safeSetItem(DDAYS_CACHE_KEY, JSON.stringify((list || []).map(normalizeDdayRecord)));
  }

  function clearCachedDdays() {
    try {
      localStorage.removeItem(DDAYS_CACHE_KEY);
    } catch {
      // ignore
    }
  }

  let ddayMigrationPromise = null;

  async function fetchDdays() {
    const settings = getSettings();
    if (settings.mode === "supabase") {
      await requireSupabaseSession();
      const sb = await getSupabaseClient();
      const { data, error } = await sb
        .from("planner_ddays")
        .select(DDAY_COLUMNS)
        .order("target_date", { ascending: true })
        .order("created_at", { ascending: true });
      if (error) throw new Error(error.message);
      let list = (Array.isArray(data) ? data : []).map(normalizeDdayRecord);

      // 기존 prefs.ddays에 남아 있던 항목이 있고 DB가 비어 있으면 1회 자동 이관
      if (list.length === 0) {
        const curPrefs = getPrefs();
        if (Array.isArray(curPrefs.ddays) && curPrefs.ddays.length > 0) {
          const rows = curPrefs.ddays
            .filter((d) => d && d.title && /^\d{4}-\d{2}-\d{2}$/.test(String(d.date || "")))
            .map((d) => ({
              title: String(d.title).trim(),
              target_date: String(d.date),
              icon: String(d.icon || "📌").trim().slice(0, 8) || "📌"
            }));
          if (rows.length > 0) {
            if (!ddayMigrationPromise) {
              ddayMigrationPromise = (async () => {
                const { data: inserted, error: insertError } = await sb
                  .from("planner_ddays")
                  .insert(rows)
                  .select(DDAY_COLUMNS);
                if (!insertError && Array.isArray(inserted) && inserted.length === rows.length) {
                  curPrefs.ddays = [];
                  savePrefs(curPrefs);
                  return inserted.map(normalizeDdayRecord);
                }
                return [];
              })().finally(() => {
                ddayMigrationPromise = null;
              });
            }
            const migrated = await ddayMigrationPromise;
            if (migrated.length > 0) {
              list = migrated;
            }
          } else {
            curPrefs.ddays = [];
            savePrefs(curPrefs);
          }
        }
      }

      setCachedDdays(list);
      return list;
    }
    return loadLocalDdays();
  }

  async function createDday(payload) {
    const clean = {
      title: String(payload?.title || "").trim(),
      target_date: String(payload?.target_date || payload?.date || "").trim(),
      icon: String(payload?.icon || "📌").trim().slice(0, 8) || "📌",
      memo: payload?.memo ? String(payload.memo).trim() : null
    };
    if (!clean.title) throw new Error("D-Day 제목을 입력해 주세요.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(clean.target_date)) throw new Error("유효한 날짜(YYYY-MM-DD)가 아닙니다.");

    const settings = getSettings();
    if (settings.mode === "supabase") {
      await requireSupabaseSession();
      const sb = await getSupabaseClient();
      const { data, error } = await sb
        .from("planner_ddays")
        .insert(clean)
        .select(DDAY_COLUMNS)
        .single();
      if (error) throw new Error(error.message);
      const created = normalizeDdayRecord(data);
      const cached = getCachedDdays();
      if (cached !== null) {
        setCachedDdays([...cached.filter((d) => d.id !== created.id), created]);
      }
      return created;
    }

    const list = loadLocalDdays();
    const created = normalizeDdayRecord({
      id: uid("dday"),
      ...clean,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    list.push(created);
    saveLocalDdays(list);
    return created;
  }

  async function patchDday(id, patch) {
    const updateBody = {};
    if ("title" in (patch || {})) updateBody.title = String(patch.title || "").trim();
    if ("target_date" in (patch || {}) || "date" in (patch || {})) {
      updateBody.target_date = String(patch.target_date || patch.date || "").trim();
    }
    if ("icon" in (patch || {})) updateBody.icon = String(patch.icon || "📌").trim().slice(0, 8) || "📌";
    if ("memo" in (patch || {})) updateBody.memo = patch.memo ? String(patch.memo).trim() : null;

    const settings = getSettings();
    if (settings.mode === "supabase") {
      await requireSupabaseSession();
      const sb = await getSupabaseClient();
      const { data, error } = await sb
        .from("planner_ddays")
        .update(updateBody)
        .eq("id", id)
        .select(DDAY_COLUMNS)
        .single();
      if (error) throw new Error(error.message);
      const updated = normalizeDdayRecord(data);
      const cached = getCachedDdays();
      if (cached !== null) {
        setCachedDdays(cached.map((d) => (d.id === id ? updated : d)));
      }
      return updated;
    }

    const list = loadLocalDdays();
    const idx = list.findIndex((d) => d.id === id);
    if (idx === -1) throw new Error("D-Day를 찾을 수 없습니다.");
    const updated = normalizeDdayRecord({
      ...list[idx],
      ...updateBody,
      updated_at: new Date().toISOString()
    });
    list[idx] = updated;
    saveLocalDdays(list);
    return updated;
  }

  async function deleteDday(id) {
    const settings = getSettings();
    if (settings.mode === "supabase") {
      await requireSupabaseSession();
      const sb = await getSupabaseClient();
      const { error } = await sb.from("planner_ddays").delete().eq("id", id);
      if (error) throw new Error(error.message);
      const cached = getCachedDdays();
      if (cached) setCachedDdays(cached.filter((d) => d.id !== id));
      return;
    }
    saveLocalDdays(loadLocalDdays().filter((d) => d.id !== id));
  }

  /* -------------------- Web Push 백그라운드 알림 어댑터 -------------------- */

  const PUSH_SETTINGS_COLUMNS =
    "user_id, enabled, target_scope, offsets_min, reminder_offsets_min, quiet_enabled, quiet_start, quiet_end, quiet_bypass_important, morning_briefing_enabled, morning_briefing_time, morning_briefing_skip_offdays, evening_summary_enabled, evening_summary_time, pomodoro_push_enabled, created_at, updated_at";
  const PUSH_SUBSCRIPTION_COLUMNS =
    "id, user_id, endpoint, device_label, enabled, last_success_at, last_error, created_at, updated_at";
  const PUSH_HHMM_RE = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
  const DEFAULT_PUSH_SETTINGS = {
    enabled: true,
    target_scope: "all",
    offsets_min: [0, 10],
    reminder_offsets_min: [0],
    quiet_enabled: false,
    quiet_start: "23:00",
    quiet_end: "07:00",
    quiet_bypass_important: true,
    morning_briefing_enabled: false,
    morning_briefing_time: "08:30",
    morning_briefing_skip_offdays: false,
    evening_summary_enabled: false,
    evening_summary_time: "21:00",
    pomodoro_push_enabled: true
  };
  let cachedPushConfig = null;

  function normalizePushOffsets(raw, fallback) {
    if (!Array.isArray(raw)) return [...fallback];
    const clean = [
      ...new Set(
        raw
          .map((n) => Number(n))
          .filter((n) => Number.isInteger(n) && PUSH_ALLOWED_OFFSETS.includes(n))
      )
    ];
    return clean.sort((a, b) => a - b);
  }

  function normalizePushSettings(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const scope =
      src.target_scope === "reminder_only" ||
      src.target_scope === "important_and_reminder" ||
      src.target_scope === "all"
        ? src.target_scope
        : DEFAULT_PUSH_SETTINGS.target_scope;

    return {
      enabled: typeof src.enabled === "boolean" ? src.enabled : DEFAULT_PUSH_SETTINGS.enabled,
      target_scope: scope,
      offsets_min: normalizePushOffsets(src.offsets_min, DEFAULT_PUSH_SETTINGS.offsets_min),
      reminder_offsets_min: normalizePushOffsets(
        src.reminder_offsets_min,
        DEFAULT_PUSH_SETTINGS.reminder_offsets_min
      ),
      quiet_enabled:
        typeof src.quiet_enabled === "boolean"
          ? src.quiet_enabled
          : DEFAULT_PUSH_SETTINGS.quiet_enabled,
      quiet_start:
        typeof src.quiet_start === "string" && PUSH_HHMM_RE.test(src.quiet_start)
          ? src.quiet_start
          : DEFAULT_PUSH_SETTINGS.quiet_start,
      quiet_end:
        typeof src.quiet_end === "string" && PUSH_HHMM_RE.test(src.quiet_end)
          ? src.quiet_end
          : DEFAULT_PUSH_SETTINGS.quiet_end,
      quiet_bypass_important:
        typeof src.quiet_bypass_important === "boolean"
          ? src.quiet_bypass_important
          : DEFAULT_PUSH_SETTINGS.quiet_bypass_important,
      morning_briefing_enabled:
        typeof src.morning_briefing_enabled === "boolean"
          ? src.morning_briefing_enabled
          : DEFAULT_PUSH_SETTINGS.morning_briefing_enabled,
      morning_briefing_time:
        typeof src.morning_briefing_time === "string" && PUSH_HHMM_RE.test(src.morning_briefing_time)
          ? src.morning_briefing_time
          : DEFAULT_PUSH_SETTINGS.morning_briefing_time,
      morning_briefing_skip_offdays:
        typeof src.morning_briefing_skip_offdays === "boolean"
          ? src.morning_briefing_skip_offdays
          : DEFAULT_PUSH_SETTINGS.morning_briefing_skip_offdays,
      evening_summary_enabled:
        typeof src.evening_summary_enabled === "boolean"
          ? src.evening_summary_enabled
          : DEFAULT_PUSH_SETTINGS.evening_summary_enabled,
      evening_summary_time:
        typeof src.evening_summary_time === "string" && PUSH_HHMM_RE.test(src.evening_summary_time)
          ? src.evening_summary_time
          : DEFAULT_PUSH_SETTINGS.evening_summary_time,
      pomodoro_push_enabled:
        typeof src.pomodoro_push_enabled === "boolean"
          ? src.pomodoro_push_enabled
          : DEFAULT_PUSH_SETTINGS.pomodoro_push_enabled
    };
  }

  function getDefaultPushSettings() {
    return structuredCloneSafe(DEFAULT_PUSH_SETTINGS);
  }

  async function getPushConfig(forceRefresh = false) {
    if (cachedPushConfig && cachedPushConfig.configured && !forceRefresh) {
      return cachedPushConfig;
    }
    const res = await fetch(`${SUPABASE_DEFAULT_URL}/functions/v1/push-dispatcher`, {
      method: "GET",
      headers: {
        apikey: SUPABASE_DEFAULT_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_DEFAULT_ANON_KEY}`
      }
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error?.message || "푸시 서버 설정을 불러오지 못했습니다.");
    }
    const cfg = {
      configured: Boolean(data?.configured && data?.vapidPublicKey),
      vapidPublicKey: String(data?.vapidPublicKey || "")
    };
    if (cfg.configured) {
      cachedPushConfig = cfg;
    }
    return cfg;
  }

  async function fetchPushSettings() {
    if (getSettings().mode !== "supabase") {
      return getDefaultPushSettings();
    }
    const session = await requireSupabaseSession();
    const sb = await getSupabaseClient();
    const { data, error } = await sb
      .from("planner_push_settings")
      .select(PUSH_SETTINGS_COLUMNS)
      .eq("user_id", session.user.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return normalizePushSettings(data);
  }

  let pushSettingsWriteChain = Promise.resolve();

  function hasAllPushSettingsKeys(obj) {
    if (!obj || typeof obj !== "object") return false;
    return Object.keys(DEFAULT_PUSH_SETTINGS).every((k) => k in obj);
  }

  async function savePushSettings(patch) {
    if (getSettings().mode !== "supabase") {
      throw new Error("계정 로그인 후 푸시 규칙을 저장할 수 있습니다.");
    }
    const prevChain = pushSettingsWriteChain;
    const nextChain = prevChain.catch(() => {}).then(async () => {
      const session = await requireSupabaseSession();
      const sb = await getSupabaseClient();
      const srcPatch = patch && typeof patch === "object" ? patch : {};
      const current = hasAllPushSettingsKeys(srcPatch)
        ? srcPatch
        : await fetchPushSettings();
      const merged = normalizePushSettings({ ...current, ...srcPatch });
      const { data, error } = await sb
        .from("planner_push_settings")
        .upsert(
          {
            user_id: session.user.id,
            ...merged
          },
          { onConflict: "user_id" }
        )
        .select(PUSH_SETTINGS_COLUMNS)
        .single();
      if (error) throw new Error(error.message);
      return normalizePushSettings(data);
    });
    const cleanup = () => {
      if (pushSettingsWriteChain === nextChain) {
        pushSettingsWriteChain = Promise.resolve();
      }
    };
    pushSettingsWriteChain = nextChain;
    nextChain.then(cleanup, cleanup);
    return nextChain;
  }

  async function fetchPushSubscriptions() {
    if (getSettings().mode !== "supabase") return [];
    const session = await requireSupabaseSession();
    const sb = await getSupabaseClient();
    const { data, error } = await sb
      .from("planner_push_subscriptions")
      .select(PUSH_SUBSCRIPTION_COLUMNS)
      .eq("user_id", session.user.id)
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return Array.isArray(data) ? data : [];
  }

  async function upsertPushSubscription(sub) {
    if (getSettings().mode !== "supabase") {
      throw new Error("계정 로그인 후 푸시 알림을 등록할 수 있습니다.");
    }
    const session = await requireSupabaseSession();
    const sb = await getSupabaseClient();
    const payload = {
      user_id: session.user.id,
      endpoint: String(sub?.endpoint || "").trim(),
      p256dh: String(sub?.p256dh || "").trim(),
      auth: String(sub?.auth || "").trim(),
      device_label: String(sub?.device_label || "웹 브라우저").trim().slice(0, 80) || "웹 브라우저",
      user_agent: sub?.user_agent ? String(sub.user_agent).slice(0, 300) : null,
      enabled: sub?.enabled !== false,
      last_error: null
    };
    const { data, error } = await sb
      .from("planner_push_subscriptions")
      .upsert(payload, { onConflict: "endpoint" })
      .select(PUSH_SUBSCRIPTION_COLUMNS)
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async function deletePushSubscription(target) {
    if (getSettings().mode !== "supabase") return;
    const session = await requireSupabaseSession();
    const sb = await getSupabaseClient();
    let query = sb
      .from("planner_push_subscriptions")
      .delete()
      .eq("user_id", session.user.id);
    if (target && typeof target === "object" && target.endpoint) {
      query = query.eq("endpoint", String(target.endpoint));
    } else {
      const id = target && typeof target === "object" ? target.id : target;
      if (!id) return;
      query = query.eq("id", String(id));
    }
    const { error } = await query;
    if (error) throw new Error(error.message);
  }

  async function sendTestPush(subscriptionId = "") {
    if (getSettings().mode !== "supabase") {
      throw new Error("계정 로그인 후 테스트 푸시를 보낼 수 있습니다.");
    }
    const session = await requireSupabaseSession();
    const res = await fetch(`${SUPABASE_DEFAULT_URL}/functions/v1/push-dispatcher`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_DEFAULT_ANON_KEY,
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify({
        action: "test",
        ...(subscriptionId ? { subscriptionId: String(subscriptionId) } : {})
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error?.message || "테스트 푸시 발송에 실패했습니다.");
    }
    return data;
  }

  async function sendTestDigestPush(digestType = "morning") {
    if (getSettings().mode !== "supabase") {
      throw new Error("계정 로그인 후 브리핑 테스트 푸시를 보낼 수 있습니다.");
    }
    const session = await requireSupabaseSession();
    const res = await fetch(`${SUPABASE_DEFAULT_URL}/functions/v1/push-dispatcher`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_DEFAULT_ANON_KEY,
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify({
        action: "test-digest",
        digestType: digestType === "evening" ? "evening" : "morning"
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error?.message || "브리핑 테스트 푸시 발송에 실패했습니다.");
    }
    return data;
  }

  let pomoPushChain = Promise.resolve();
  let pomoPushSeq = 0;

  async function schedulePomodoroPush({
    mode = "focus",
    duration_min = 25,
    target_schedule_id = "",
    target_title = "",
    ends_at
  } = {}) {
    if (getSettings().mode !== "supabase") return null;
    if (!ends_at) return null;
    const endDate = new Date(ends_at);
    if (Number.isNaN(endDate.getTime())) return null;
    const endsIso = endDate.toISOString();
    const seq = ++pomoPushSeq;
    const prevChain = pomoPushChain;
    const nextChain = prevChain.catch(() => {}).then(async () => {
      if (seq < pomoPushSeq) return null;
      const session = await getSupabaseSession().catch(() => null);
      if (!session?.user?.id || seq < pomoPushSeq) return null;
      const sb = await getSupabaseClient();
      const { error } = await sb.from("planner_push_pomodoro").upsert(
        {
          user_id: session.user.id,
          mode: mode === "break" ? "break" : "focus",
          duration_min: clampInt(duration_min, 1, 180, 25),
          target_schedule_id: target_schedule_id ? String(target_schedule_id).slice(0, 120) : null,
          target_title: target_title ? String(target_title).trim().slice(0, 120) : null,
          ends_at: endsIso,
          sent_at: null
        },
        { onConflict: "user_id" }
      );
      if (error) return null;
      return true;
    });
    const cleanup = () => {
      if (pomoPushChain === nextChain) {
        pomoPushChain = Promise.resolve();
      }
    };
    pomoPushChain = nextChain;
    nextChain.then(cleanup, cleanup);
    return nextChain;
  }

  async function cancelPomodoroPush() {
    if (getSettings().mode !== "supabase") return;
    const seq = ++pomoPushSeq;
    const prevChain = pomoPushChain;
    const nextChain = prevChain.catch(() => {}).then(async () => {
      if (seq < pomoPushSeq) return;
      const session = await getSupabaseSession().catch(() => null);
      if (!session?.user?.id || seq < pomoPushSeq) return;
      const sb = await getSupabaseClient();
      await sb.from("planner_push_pomodoro").delete().eq("user_id", session.user.id);
    });
    const cleanup = () => {
      if (pomoPushChain === nextChain) {
        pomoPushChain = Promise.resolve();
      }
    };
    pomoPushChain = nextChain;
    nextChain.then(cleanup, cleanup);
    return nextChain;
  }

  global.PlannerAPI = {
    KST_TIMEZONE,
    SCHEDULE_COLUMNS,
    DAILY_STATE_COLUMNS,
    uid,
    todayKst,
    getKstDateFromMs,
    nowKstMinutes,
    shiftDateStr,
    kstMinutesToIso,
    hhmmToMinutes,
    minutesToHhmm,
    getKstWeekday,
    getKoreanHolidaysForYear,
    getKoreanHolidayName,
    getSettings,
    saveSettings,
    getSupabaseClient,
    getSupabaseSession,
    signInSupabase,
    signOutSupabase,
    getPrefs,
    savePrefs,
    syncPrefsFromCloud,
    getDefaultPresets,
    resetPrefsToDefault,
    createEmptyWidgetsState,
    normalizeWidgetsState,
    hasNonEmptyWidgetsState,
    loadWidgetsState,
    saveWidgetsState,
    getCachedDailyWidgetState,
    setCachedDailyWidgetState,
    clearCachedDailyWidgetState,
    isDailyStateMigrated,
    loadDailyWidgetState,
    saveDailyWidgetState,
    loadPomodoroRuntime,
    savePomodoroRuntime,
    clearPomodoroRuntime,
    normalizeScheduleRecord,
    isScheduleSkipped,
    clearSkipMemo,
    skipMemo,
    extractFirstUrl,
    isCompletionEligible,
    computeCompletionStats,
    sortSchedules,
    getCachedSchedules,
    setCachedSchedules,
    clearCachedSchedules,
    getCachedBacklog,
    setCachedBacklog,
    invalidateScheduleCache,
    syncCacheForRecord,
    removeFromCacheAfterDelete,
    fetchSchedules,
    fetchSchedulesRange,
    fetchBacklog,
    createSchedule,
    patchSchedule,
    deleteSchedule,
    fetchCarryOverCandidates,
    carryOverUntimedFromDate,
    fetchRecentCarryOverCandidates,
    carryOverSelectedItems,
    fetchRoutineTemplates,
    createRoutineTemplate,
    patchRoutineTemplate,
    deleteRoutineTemplate,
    applyRoutinesForDate,
    getCachedDdays,
    clearCachedDdays,
    fetchDdays,
    createDday,
    patchDday,
    deleteDday,
    getDefaultPushSettings,
    normalizePushSettings,
    getPushConfig,
    fetchPushSettings,
    savePushSettings,
    fetchPushSubscriptions,
    upsertPushSubscription,
    deletePushSubscription,
    sendTestPush,
    normalizeNotifyOffsets,
    sendTestDigestPush,
    schedulePomodoroPush,
    cancelPomodoroPush
  };
})(typeof window !== "undefined" ? window : globalThis);
