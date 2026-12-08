// Muse Elastic Planner Web Push Dispatcher Edge Function
// Handles:
//   GET  /                               -> public VAPID config check
//   POST { action: "config" }            -> public VAPID config check
//   POST { action: "test" }              -> user-authenticated test push to registered device(s)
//   POST { action: "test-digest" }       -> user-authenticated morning/evening digest preview push
//   POST { action: "notification-action"}-> HMAC-signed notification action button handler
//   POST { action: "dispatch" }          -> pg_cron triggered schedule/digest/pomodoro push dispatch
//   POST { action: "apply-routines" }    -> pg_cron daily routine materialization (00:05 KST)

import { createClient } from 'npm:@supabase/supabase-js@2'
import {
  importVapidPrivateKey,
  sendWebPush,
  signActionToken,
  verifyActionToken,
  type VapidConfig,
} from './webpush.ts'

const CORS_HEADERS: Record<string, string> = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'authorization, content-type, apikey, x-client-info',
  'access-control-max-age': '86400',
}

const SKIP_LINE_RE = /^\[건너뜀\](?: [^\r\n]*)?(?:\r?\n|$)/
const ALLOWED_OFFSETS = new Set([0, 5, 10, 15, 30, 60])
const HHMM_RE = /^([01][0-9]|2[0-3]):[0-5][0-9]$/
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const REALTIME_CHANNEL = 'muse-schedules'
const REALTIME_EVENT = 'schedules_changed'

interface PushSubscriptionRow {
  id: string
  user_id: string
  endpoint: string
  p256dh: string
  auth: string
  device_label: string
  enabled: boolean
}

interface PushSettingsRow {
  user_id: string
  enabled: boolean
  target_scope: 'reminder_only' | 'important_and_reminder' | 'all'
  offsets_min: number[]
  reminder_offsets_min: number[]
  quiet_enabled: boolean
  quiet_start: string
  quiet_end: string
  quiet_bypass_important: boolean
  morning_briefing_enabled: boolean
  morning_briefing_time: string
  morning_briefing_skip_offdays: boolean
  evening_summary_enabled: boolean
  evening_summary_time: string
  pomodoro_push_enabled: boolean
}

interface ScheduleRow {
  id: string
  date: string
  start_at: string | null
  end_at: string | null
  title: string
  type: 'schedule' | 'task' | 'reminder'
  done: boolean
  memo: string | null
  important?: boolean | null
  notify_offsets?: number[] | null
  source?: string | null
}

interface PomodoroPushRow {
  user_id: string
  mode: 'focus' | 'break'
  duration_min: number
  target_schedule_id: string | null
  target_title: string | null
  ends_at: string
  sent_at: string | null
}

interface NotificationActionToken {
  act: 'complete' | 'snooze10'
  id: string
  uid: string
  exp: number
  st?: string | null
}

const DEFAULT_PUSH_SETTINGS: Omit<PushSettingsRow, 'user_id'> = {
  enabled: true,
  target_scope: 'all',
  offsets_min: [0, 10],
  reminder_offsets_min: [0],
  quiet_enabled: false,
  quiet_start: '23:00',
  quiet_end: '07:00',
  quiet_bypass_important: true,
  morning_briefing_enabled: false,
  morning_briefing_time: '08:30',
  morning_briefing_skip_offdays: false,
  evening_summary_enabled: false,
  evening_summary_time: '21:00',
  pomodoro_push_enabled: true,
}

class ApiError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

// deno-lint-ignore no-explicit-any
let cachedDbClient: any = null
let cachedVapidConfig: VapidConfig | null = null
let cachedVapidKeySig = ''

function dbKey(): string {
  const raw = Deno.env.get('SUPABASE_SECRET_KEYS')
  if (raw) {
    try {
      const keys = JSON.parse(raw) as Record<string, unknown>
      if (typeof keys.default === 'string' && keys.default) {
        return keys.default
      }
    } catch {
      // fall through
    }
  }
  return (
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ??
    Deno.env.get('SERVICE_ROLE_KEY') ??
    ''
  )
}

function publicClientKey(): string {
  const raw = Deno.env.get('SUPABASE_PUBLISHABLE_KEYS')
  if (raw) {
    try {
      const keys = JSON.parse(raw) as Record<string, unknown>
      if (typeof keys.default === 'string' && keys.default) {
        return keys.default
      }
    } catch {
      // fall through
    }
  }
  return (
    Deno.env.get('SUPABASE_ANON_KEY') ??
    Deno.env.get('ANON_KEY') ??
    ''
  )
}

// deno-lint-ignore no-explicit-any
function db(): any {
  const url = (Deno.env.get('SUPABASE_URL') ?? '').replace(/\/+$/, '')
  const key = dbKey()
  if (!url || !key) {
    throw new ApiError(500, 'CONFIG_ERROR', 'Supabase 서버 환경변수가 설정되지 않았습니다.')
  }
  if (!cachedDbClient) {
    // deno-lint-ignore no-explicit-any
    const options: any = {
      auth: { persistSession: false, autoRefreshToken: false },
    }
    if (key.startsWith('sb_publishable_') || key.startsWith('sb_secret_')) {
      options.global = {
        fetch: (input: RequestInfo | URL, init?: RequestInit) => {
          const headers = new Headers(init?.headers)
          if (headers.get('authorization') === `Bearer ${key}`) {
            headers.delete('authorization')
          }
          return fetch(input, { ...init, headers })
        },
      }
    }
    cachedDbClient = createClient(url, key, options)
  }
  return cachedDbClient
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'content-type': 'application/json; charset=utf-8',
    },
  })
}

function errorResponse(error: ApiError) {
  return jsonResponse(
    {
      error: {
        code: error.code,
        message: error.message,
      },
    },
    error.status,
  )
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

function extractBearerToken(req: Request): string {
  const header = req.headers.get('authorization') ?? ''
  const match = header.match(/^Bearer\s+(.+)$/i)
  return match ? match[1].trim() : ''
}

function requireCronSecret(req: Request) {
  const configured = (Deno.env.get('PUSH_CRON_SECRET') ?? '').trim()
  if (!configured) {
    throw new ApiError(500, 'CONFIG_ERROR', 'PUSH_CRON_SECRET가 설정되지 않았습니다.')
  }
  const token = extractBearerToken(req)
  if (!token || !safeEqual(token, configured)) {
    throw new ApiError(401, 'UNAUTHORIZED', '유효하지 않은 크론 인증 토큰입니다.')
  }
}

async function requireAuthenticatedUser(req: Request): Promise<{ id: string; email?: string }> {
  const token = extractBearerToken(req)
  if (!token) {
    throw new ApiError(401, 'UNAUTHORIZED', '로그인이 필요합니다.')
  }

  const url = (Deno.env.get('SUPABASE_URL') ?? '').replace(/\/+$/, '')
  const apiKey = publicClientKey() || dbKey()
  if (!url || !apiKey) {
    throw new ApiError(500, 'CONFIG_ERROR', 'Supabase Auth 환경변수가 설정되지 않았습니다.')
  }

  const res = await fetch(`${url}/auth/v1/user`, {
    headers: {
      apikey: apiKey,
      authorization: `Bearer ${token}`,
    },
    signal: AbortSignal.timeout(5000),
  })

  if (!res.ok) {
    await res.body?.cancel().catch(() => {})
    throw new ApiError(401, 'UNAUTHORIZED', '인증 세션이 만료되었거나 유효하지 않습니다.')
  }

  const user = (await res.json().catch(() => null)) as { id?: string; email?: string } | null
  if (!user?.id) {
    throw new ApiError(401, 'UNAUTHORIZED', '사용자 정보를 확인할 수 없습니다.')
  }
  return { id: user.id, email: user.email }
}

function readPublicVapidKey(): string {
  return (Deno.env.get('VAPID_PUBLIC_KEY') ?? '').trim()
}

function getActionSigningSecret(): string {
  const explicit = (Deno.env.get('PUSH_ACTION_SECRET') ?? '').trim()
  if (explicit) return explicit
  const cronSecret = (Deno.env.get('PUSH_CRON_SECRET') ?? '').trim()
  return cronSecret ? `action-v1:${cronSecret}` : ''
}

async function getVapidConfig(): Promise<VapidConfig> {
  const publicKey = readPublicVapidKey()
  const privateKeyRaw = (Deno.env.get('VAPID_PRIVATE_KEY') ?? '').trim()
  const subject = (Deno.env.get('VAPID_SUBJECT') ?? '').trim() || 'mailto:planner@muse-planner.app'

  if (!publicKey || !privateKeyRaw) {
    throw new ApiError(
      500,
      'VAPID_NOT_CONFIGURED',
      'VAPID_PUBLIC_KEY 또는 VAPID_PRIVATE_KEY Secret이 설정되지 않았습니다.',
    )
  }

  const sig = `${subject}|${publicKey}|${privateKeyRaw.length}`
  if (!cachedVapidConfig || cachedVapidKeySig !== sig) {
    const privateKey = await importVapidPrivateKey(publicKey, privateKeyRaw)
    cachedVapidConfig = { subject, publicKey, privateKey }
    cachedVapidKeySig = sig
  }
  return cachedVapidConfig
}

function getKstDateString(ms = Date.now()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(ms))
}

function getKstHHMM(ms = Date.now()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Seoul',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(ms))
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00'
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00'
  return `${hour === '24' ? '00' : hour}:${minute}`
}

function getKstWeekday(dateStr: string): number {
  return new Date(`${dateStr}T12:00:00+09:00`).getUTCDay()
}

function kstTimeToMs(dateStr: string, hhmm: string): number {
  return Date.parse(`${dateStr}T${hhmm}:00+09:00`)
}

function getPushDispatcherEndpoint(): string {
  const url = (Deno.env.get('SUPABASE_URL') ?? '').replace(/\/+$/, '')
  return url ? `${url}/functions/v1/push-dispatcher` : ''
}

async function broadcastScheduleChange(
  action: 'update',
  details: { id: string; date: string | null; prevDate?: string | null; source?: string | null },
) {
  const url = (Deno.env.get('SUPABASE_URL') ?? '').replace(/\/+$/, '')
  const key = dbKey()
  if (!url || !key) return

  const endpoint = `${url}/realtime/v1/api/broadcast/${REALTIME_CHANNEL}/events/${REALTIME_EVENT}`
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    apikey: key,
  }
  if (!key.startsWith('sb_')) {
    headers.authorization = `Bearer ${key}`
  }

  try {
    await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        action,
        id: details.id,
        date: details.date ?? null,
        prevDate: details.prevDate ?? null,
        source: details.source ?? 'app',
        at: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(1500),
    })
  } catch {
    // ignore realtime broadcast failure
  }
}

function normalizeSettings(userId: string, raw?: Partial<PushSettingsRow> | null): PushSettingsRow {
  const cleanOffsets = (arr: unknown, fallback: number[]) => {
    if (!Array.isArray(arr)) return fallback
    const unique = [...new Set(arr.map((n) => Number(n)).filter((n) => ALLOWED_OFFSETS.has(n)))]
    return unique.sort((a, b) => a - b)
  }
  const scope = raw?.target_scope
  const validScope: PushSettingsRow['target_scope'] =
    scope === 'reminder_only' || scope === 'important_and_reminder' || scope === 'all'
      ? scope
      : DEFAULT_PUSH_SETTINGS.target_scope

  return {
    user_id: userId,
    enabled: typeof raw?.enabled === 'boolean' ? raw.enabled : DEFAULT_PUSH_SETTINGS.enabled,
    target_scope: validScope,
    offsets_min: cleanOffsets(raw?.offsets_min, DEFAULT_PUSH_SETTINGS.offsets_min),
    reminder_offsets_min: cleanOffsets(
      raw?.reminder_offsets_min,
      DEFAULT_PUSH_SETTINGS.reminder_offsets_min,
    ),
    quiet_enabled:
      typeof raw?.quiet_enabled === 'boolean'
        ? raw.quiet_enabled
        : DEFAULT_PUSH_SETTINGS.quiet_enabled,
    quiet_start:
      typeof raw?.quiet_start === 'string' && HHMM_RE.test(raw.quiet_start)
        ? raw.quiet_start
        : DEFAULT_PUSH_SETTINGS.quiet_start,
    quiet_end:
      typeof raw?.quiet_end === 'string' && HHMM_RE.test(raw.quiet_end)
        ? raw.quiet_end
        : DEFAULT_PUSH_SETTINGS.quiet_end,
    quiet_bypass_important:
      typeof raw?.quiet_bypass_important === 'boolean'
        ? raw.quiet_bypass_important
        : DEFAULT_PUSH_SETTINGS.quiet_bypass_important,
    morning_briefing_enabled:
      typeof raw?.morning_briefing_enabled === 'boolean'
        ? raw.morning_briefing_enabled
        : DEFAULT_PUSH_SETTINGS.morning_briefing_enabled,
    morning_briefing_time:
      typeof raw?.morning_briefing_time === 'string' && HHMM_RE.test(raw.morning_briefing_time)
        ? raw.morning_briefing_time
        : DEFAULT_PUSH_SETTINGS.morning_briefing_time,
    morning_briefing_skip_offdays:
      typeof raw?.morning_briefing_skip_offdays === 'boolean'
        ? raw.morning_briefing_skip_offdays
        : DEFAULT_PUSH_SETTINGS.morning_briefing_skip_offdays,
    evening_summary_enabled:
      typeof raw?.evening_summary_enabled === 'boolean'
        ? raw.evening_summary_enabled
        : DEFAULT_PUSH_SETTINGS.evening_summary_enabled,
    evening_summary_time:
      typeof raw?.evening_summary_time === 'string' && HHMM_RE.test(raw.evening_summary_time)
        ? raw.evening_summary_time
        : DEFAULT_PUSH_SETTINGS.evening_summary_time,
    pomodoro_push_enabled:
      typeof raw?.pomodoro_push_enabled === 'boolean'
        ? raw.pomodoro_push_enabled
        : DEFAULT_PUSH_SETTINGS.pomodoro_push_enabled,
  }
}

function isQuietHours(nowHHMM: string, settings: PushSettingsRow): boolean {
  if (!settings.quiet_enabled) return false
  const start = settings.quiet_start
  const end = settings.quiet_end
  if (start === end) return false
  if (start < end) {
    return nowHHMM >= start && nowHHMM < end
  }
  return nowHHMM >= start || nowHHMM < end
}

function matchesScope(ev: ScheduleRow, scope: PushSettingsRow['target_scope']): boolean {
  if (scope === 'reminder_only') return ev.type === 'reminder'
  if (scope === 'important_and_reminder') {
    return ev.type === 'reminder' || Boolean(ev.important)
  }
  return true
}

function truncateCodePoints(value: string, maxChars: number): string {
  const chars = Array.from(String(value || ''))
  if (chars.length <= maxChars) return chars.join('')
  return `${chars.slice(0, Math.max(1, maxChars - 1)).join('')}…`
}

function firstCleanMemoLine(memo: string | null | undefined): string {
  const cleaned = String(memo || '').replace(SKIP_LINE_RE, '')
  const line = cleaned
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => Boolean(l))
  if (!line) return ''
  return truncateCodePoints(line, 72)
}

async function buildScheduleNotificationPayload(
  ev: ScheduleRow,
  offsetMin: number,
  userId: string,
  actionSecret: string,
  actionEndpoint: string,
) {
  const startMs = Date.parse(String(ev.start_at))
  const startLabel = getKstHHMM(startMs)
  const endLabel =
    ev.type !== 'reminder' && ev.end_at ? getKstHHMM(Date.parse(ev.end_at)) : ''
  const timeLabel = endLabel ? `${startLabel} ~ ${endLabel}` : startLabel
  const starPrefix = ev.important ? '★ ' : ''

  let title: string
  if (offsetMin > 0) {
    title =
      ev.type === 'reminder'
        ? `🔔 ${offsetMin}분 후 알림: ${starPrefix}${ev.title}`
        : `⏰ ${offsetMin}분 후 시작: ${starPrefix}${ev.title}`
  } else {
    title =
      ev.type === 'reminder'
        ? `🔔 알림: ${starPrefix}${ev.title}`
        : `📅 시작: ${starPrefix}${ev.title}`
  }
  title = truncateCodePoints(title, 100)

  const memoPreview = firstCleanMemoLine(ev.memo)
  const body = truncateCodePoints(memoPreview ? `${timeLabel} · ${memoPreview}` : timeLabel, 200)
  const tag = `muse-sched-${ev.id}-${startMs}-${offsetMin}`
  const url = `./?date=${encodeURIComponent(ev.date)}&focus=${encodeURIComponent(ev.id)}`

  const actions: Array<{ action: string; title: string }> = []
  const actionTokens: Record<string, string> = {}

  if (actionSecret && actionEndpoint) {
    const exp = Math.floor(Date.now() / 1000) + 7200
    if (ev.type !== 'reminder') {
      actions.push({ action: 'complete', title: '✅ 완료' })
      actionTokens.complete = await signActionToken(
        { act: 'complete', id: ev.id, uid: userId, exp, st: ev.start_at },
        actionSecret,
      )
    }
    actions.push({ action: 'snooze10', title: '⏰ +10분' })
    actionTokens.snooze10 = await signActionToken(
      { act: 'snooze10', id: ev.id, uid: userId, exp, st: ev.start_at },
      actionSecret,
    )
  }

  return {
    title,
    body,
    tag,
    url,
    date: ev.date,
    scheduleId: ev.id,
    kind: 'schedule',
    ...(actions.length ? { actions, actionEndpoint, actionTokens } : {}),
  }
}

async function buildMorningBriefingPayload(todayKst: string) {
  const [
    { data: schedRows, error: schedErr },
    { data: dailyState, error: dailyErr },
    { data: ddayRows, error: ddayErr },
  ] = await Promise.all([
    db()
      .from('schedules')
      .select('id, date, start_at, end_at, title, type, done, memo, important')
      .eq('date', todayKst),
    db()
      .from('planner_daily_state')
      .select('mit')
      .eq('date', todayKst)
      .maybeSingle(),
    db()
      .from('planner_ddays')
      .select('title, target_date, icon')
      .gte('target_date', todayKst)
      .order('target_date', { ascending: true })
      .limit(3),
  ])

  if (schedErr || dailyErr || ddayErr) {
    throw new ApiError(500, 'DB_ERROR', '아침 브리핑 데이터를 조회하지 못했습니다.')
  }

  const active = ((Array.isArray(schedRows) ? schedRows : []) as ScheduleRow[]).filter(
    (s) => !SKIP_LINE_RE.test(String(s.memo ?? '')),
  )
  const importantCount = active.filter((s) => Boolean(s.important)).length
  const timedSorted = active
    .filter((s) => Boolean(s.start_at))
    .sort((a, b) => Date.parse(String(a.start_at)) - Date.parse(String(b.start_at)))
  const firstTimed = timedSorted[0] ?? null

  const mitItems = Array.isArray((dailyState as { mit?: unknown[] } | null)?.mit)
    ? ((dailyState as { mit: Array<{ text?: string; done?: boolean }> }).mit).filter(
        (m) => m && String(m.text ?? '').trim(),
      )
    : []

  const todayMs = Date.parse(`${todayKst}T00:00:00Z`)
  let nearestDdayLabel = ''
  for (const d of (Array.isArray(ddayRows) ? ddayRows : []) as Array<{
    title: string
    target_date: string
  }>) {
    const diffDays = Math.round((Date.parse(`${d.target_date}T00:00:00Z`) - todayMs) / 86_400_000)
    if (diffDays >= 0 && diffDays <= 7) {
      nearestDdayLabel = `${diffDays === 0 ? 'D-Day' : `D-${diffDays}`} ${d.title}`
      break
    }
  }

  const title = truncateCodePoints(
    active.length > 0
      ? `☀️ 오늘 일정 ${active.length}건${importantCount > 0 ? ` (★${importantCount})` : ''}`
      : '☀️ 오늘 등록된 일정이 없습니다',
    100,
  )

  const parts: string[] = []
  if (firstTimed?.start_at) {
    parts.push(`첫 일정 ${getKstHHMM(Date.parse(firstTimed.start_at))} ${firstTimed.title}`)
  } else if (active.length > 0) {
    parts.push(`시간 미정 ${active.length}건`)
  }
  if (mitItems.length > 0) {
    parts.push(`🎯 핵심 ${mitItems.length}건`)
  }
  if (nearestDdayLabel) {
    parts.push(nearestDdayLabel)
  }

  return {
    title,
    body: truncateCodePoints(
      parts.length ? parts.join(' · ') : '오늘 하루 일정을 가볍게 정리해 보세요!',
      200,
    ),
    tag: `muse-digest-morning-${todayKst}`,
    url: `./?date=${encodeURIComponent(todayKst)}`,
    date: todayKst,
    kind: 'digest',
  }
}

async function buildEveningSummaryPayload(todayKst: string, includeWhenAllDone = false) {
  const { data: schedRows, error: schedErr } = await db()
    .from('schedules')
    .select('id, date, start_at, title, type, done, memo, important')
    .eq('date', todayKst)

  if (schedErr) {
    throw new ApiError(500, 'DB_ERROR', '저녁 리마인더 데이터를 조회하지 못했습니다.')
  }

  const eligible = ((Array.isArray(schedRows) ? schedRows : []) as ScheduleRow[]).filter(
    (s) => s.type !== 'reminder' && !SKIP_LINE_RE.test(String(s.memo ?? '')),
  )

  const total = eligible.length
  const doneCount = eligible.filter((s) => Boolean(s.done)).length
  const remainingList = eligible
    .filter((s) => !s.done)
    .sort((a, b) => {
      const impDiff = Number(Boolean(b.important)) - Number(Boolean(a.important))
      if (impDiff !== 0) return impDiff
      if (a.start_at && b.start_at) {
        return Date.parse(a.start_at) - Date.parse(b.start_at)
      }
      return a.start_at ? -1 : b.start_at ? 1 : 0
    })

  const remaining = remainingList.length
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0

  if (remaining === 0) {
    if (!includeWhenAllDone) return null
    return {
      title: truncateCodePoints(
        total > 0
          ? `🌙 오늘 일정을 모두 완료했습니다! (${doneCount}/${total})`
          : '🌙 오늘 미완료 일정이 없습니다',
        100,
      ),
      body: '하루 마무리를 점검하거나 내일 일정을 미리 확인해 보세요.',
      tag: `muse-digest-evening-${todayKst}`,
      url: `./?date=${encodeURIComponent(todayKst)}`,
      date: todayKst,
      kind: 'digest',
    }
  }

  const previewNames = remainingList
    .slice(0, 2)
    .map((s) => `${s.important ? '★' : ''}${s.title}`)
    .join(', ')
  const suffix = remaining > 2 ? ` 외 ${remaining - 2}건` : ''

  return {
    title: truncateCodePoints(`🌙 미완료 일정 ${remaining}건 남음 (${doneCount}/${total} · ${pct}%)`, 100),
    body: truncateCodePoints(`${previewNames}${suffix}`, 200),
    tag: `muse-digest-evening-${todayKst}`,
    url: `./?date=${encodeURIComponent(todayKst)}`,
    date: todayKst,
    kind: 'digest',
  }
}

async function deliverToSubscriptions(
  subs: PushSubscriptionRow[],
  payload: Record<string, unknown>,
  vapid: VapidConfig,
) {
  let delivered = 0
  let failed = 0
  let expiredRemoved = 0
  const errors: string[] = []
  const succeededIds: string[] = []
  const expiredIds: string[] = []
  const errorUpdates: Array<{ id: string; errorText: string }> = []

  await Promise.all(
    subs.map(async (sub) => {
      try {
        const result = await sendWebPush(
          {
            endpoint: sub.endpoint,
            p256dh: sub.p256dh,
            auth: sub.auth,
          },
          payload,
          vapid,
          { ttl: 300, urgency: 'high' },
        )

        if (result.ok) {
          delivered += 1
          succeededIds.push(sub.id)
          return
        }

        failed += 1
        if (result.expired) {
          expiredRemoved += 1
          expiredIds.push(sub.id)
        } else {
          errorUpdates.push({ id: sub.id, errorText: result.errorText })
        }
        const safeStatus = result.status > 0 ? `HTTP ${result.status}` : '전송 오류'
        errors.push(`${sub.device_label}: ${safeStatus}`)
      } catch (err) {
        failed += 1
        const msg = err instanceof Error ? err.message : 'Send failed'
        errorUpdates.push({ id: sub.id, errorText: msg.slice(0, 300) })
        errors.push(`${sub.device_label}: 전송 실패`)
      }
    }),
  )

  try {
    if (succeededIds.length > 0) {
      await db()
        .from('planner_push_subscriptions')
        .update({
          last_success_at: new Date().toISOString(),
          last_error: null,
        })
        .in('id', succeededIds)
    }
    if (expiredIds.length > 0) {
      await db()
        .from('planner_push_subscriptions')
        .delete()
        .in('id', expiredIds)
    }
    if (errorUpdates.length > 0) {
      await Promise.all(
        errorUpdates.map((item) =>
          db()
            .from('planner_push_subscriptions')
            .update({ last_error: item.errorText })
            .eq('id', item.id),
        ),
      )
    }
  } catch (dbErr) {
    console.error('deliverToSubscriptions DB status update failed', dbErr)
  }

  return { delivered, failed, expiredRemoved, expiredIds, errors }
}

function pruneExpiredSubs(userSubs: PushSubscriptionRow[], expiredIds: string[]) {
  if (!expiredIds.length) return
  const expiredSet = new Set(expiredIds)
  for (let i = userSubs.length - 1; i >= 0; i -= 1) {
    if (expiredSet.has(userSubs[i].id)) {
      userSubs.splice(i, 1)
    }
  }
}

async function handleTestPush(req: Request, body: Record<string, unknown>) {
  const user = await requireAuthenticatedUser(req)
  const vapid = await getVapidConfig()

  const subscriptionId =
    typeof body.subscriptionId === 'string' && body.subscriptionId.trim()
      ? body.subscriptionId.trim()
      : null

  if (subscriptionId && !UUID_RE.test(subscriptionId)) {
    throw new ApiError(400, 'VALIDATION_ERROR', '유효한 구독 ID가 아닙니다.')
  }

  let query = db()
    .from('planner_push_subscriptions')
    .select('id, user_id, endpoint, p256dh, auth, device_label, enabled')
    .eq('user_id', user.id)
    .eq('enabled', true)

  if (subscriptionId) {
    query = query.eq('id', subscriptionId)
  }

  const { data: subs, error } = await query
  if (error) {
    throw new ApiError(500, 'DB_ERROR', '구독 기기 목록을 조회하지 못했습니다.')
  }

  const list = (Array.isArray(subs) ? subs : []) as PushSubscriptionRow[]
  if (!list.length) {
    throw new ApiError(404, 'NO_SUBSCRIPTIONS', '활성화된 푸시 구독 기기가 없습니다.')
  }

  const nowHHMM = getKstHHMM()
  const res = await deliverToSubscriptions(
    list,
    {
      title: '🔔 Muse Planner 푸시 연결 완료',
      body: `백그라운드 푸시 테스트가 도착했습니다 (${nowHHMM} KST)`,
      tag: `muse-push-test-${Date.now()}`,
      url: `./?date=${encodeURIComponent(getKstDateString())}`,
      date: getKstDateString(),
      kind: 'test',
    },
    vapid,
  )

  return jsonResponse({
    ok: res.delivered > 0,
    delivered: res.delivered,
    failed: res.failed,
    expiredRemoved: res.expiredRemoved,
    errors: res.errors,
  })
}

async function handleTestDigest(req: Request, body: Record<string, unknown>) {
  const user = await requireAuthenticatedUser(req)
  const vapid = await getVapidConfig()
  const digestType = body.digestType === 'evening' ? 'evening' : 'morning'

  const { data: subs, error } = await db()
    .from('planner_push_subscriptions')
    .select('id, user_id, endpoint, p256dh, auth, device_label, enabled')
    .eq('user_id', user.id)
    .eq('enabled', true)

  if (error) {
    throw new ApiError(500, 'DB_ERROR', '구독 기기 목록을 조회하지 못했습니다.')
  }

  const list = (Array.isArray(subs) ? subs : []) as PushSubscriptionRow[]
  if (!list.length) {
    throw new ApiError(404, 'NO_SUBSCRIPTIONS', '활성화된 푸시 구독 기기가 없습니다.')
  }

  const todayKst = getKstDateString()
  const payload =
    digestType === 'morning'
      ? await buildMorningBriefingPayload(todayKst)
      : await buildEveningSummaryPayload(todayKst, true)

  const finalPayload = {
    ...(payload as Record<string, unknown>),
    tag: `muse-digest-preview-${digestType}-${Date.now()}`,
  }
  const res = await deliverToSubscriptions(list, finalPayload, vapid)
  return jsonResponse({
    ok: res.delivered > 0,
    digestType,
    delivered: res.delivered,
    failed: res.failed,
    expiredRemoved: res.expiredRemoved,
    errors: res.errors,
  })
}

async function handleNotificationAction(body: Record<string, unknown>) {
  const rawToken = typeof body.token === 'string' ? body.token.trim() : ''
  const primarySecret = getActionSigningSecret()
  const fallbackSecret = (Deno.env.get('PUSH_CRON_SECRET') ?? '').trim()
  if (!primarySecret && !fallbackSecret) {
    throw new ApiError(500, 'CONFIG_ERROR', 'PUSH_CRON_SECRET가 설정되지 않았습니다.')
  }

  let verified = primarySecret
    ? await verifyActionToken<NotificationActionToken & Record<string, unknown>>(
        rawToken,
        primarySecret,
      )
    : null
  if (!verified && fallbackSecret && fallbackSecret !== primarySecret) {
    verified = await verifyActionToken<NotificationActionToken & Record<string, unknown>>(
      rawToken,
      fallbackSecret,
    )
  }

  if (
    !verified ||
    !UUID_RE.test(String(verified.id || '')) ||
    !UUID_RE.test(String(verified.uid || '')) ||
    (verified.act !== 'complete' && verified.act !== 'snooze10')
  ) {
    throw new ApiError(401, 'UNAUTHORIZED', '유효하지 않거나 만료된 알림 액션 토큰입니다.')
  }

  const { data: existing, error: fetchErr } = await db()
    .from('schedules')
    .select('id, date, start_at, end_at, title, type, done, memo, source')
    .eq('id', verified.id)
    .maybeSingle()

  if (fetchErr) {
    throw new ApiError(500, 'DB_ERROR', '일정을 조회하지 못했습니다.')
  }
  if (!existing) {
    throw new ApiError(404, 'NOT_FOUND', '일정을 찾을 수 없습니다.')
  }

  const row = existing as ScheduleRow
  if (verified.act === 'complete') {
    if (row.type === 'reminder') {
      throw new ApiError(400, 'UNSUPPORTED_ACTION', '알림(reminder) 항목은 완료 처리할 수 없습니다.')
    }
    if (row.done) {
      return jsonResponse({ ok: true, action: 'complete', id: row.id, date: row.date, skipped: true })
    }
    const cleanMemo = String(row.memo ?? '').replace(SKIP_LINE_RE, '')
    const updates: Record<string, unknown> = {
      done: true,
      done_at: new Date().toISOString(),
    }
    if (cleanMemo !== (row.memo ?? '')) {
      updates.memo = cleanMemo || null
    }
    const { data: completedRows, error: updErr } = await db()
      .from('schedules')
      .update(updates)
      .eq('id', row.id)
      .eq('done', false)
      .select('id')
    if (updErr) throw new ApiError(500, 'DB_ERROR', '일정 완료 처리에 실패했습니다.')
    if (!Array.isArray(completedRows) || completedRows.length === 0) {
      return jsonResponse({ ok: true, action: 'complete', id: row.id, date: row.date, skipped: true })
    }
    await broadcastScheduleChange('update', {
      id: row.id,
      date: row.date,
      source: row.source ?? 'app',
    })
    return jsonResponse({ ok: true, action: 'complete', id: row.id, date: row.date })
  }

  // snooze10
  if (row.done) {
    return jsonResponse({ ok: true, action: 'snooze10', id: row.id, skipped: true })
  }
  if (!row.start_at) {
    throw new ApiError(400, 'NO_START_AT', '시작 시각이 없는 일정은 미룰 수 없습니다.')
  }
  if (typeof verified.st === 'string' && verified.st && row.start_at !== verified.st) {
    return jsonResponse({ ok: true, action: 'snooze10', id: row.id, skipped: true })
  }

  const startMs = Date.parse(row.start_at)
  if (!Number.isFinite(startMs)) {
    throw new ApiError(400, 'INVALID_START_AT', '유효한 시작 시각이 아닙니다.')
  }
  const nowMs = Date.now()
  const baseMs = Math.max(nowMs, startMs)
  const nextStartMs = baseMs + 10 * 60_000
  const nextStartIso = new Date(nextStartMs).toISOString()
  const nextDate = getKstDateString(nextStartMs)
  const endOfDayMs = Date.parse(`${nextDate}T00:00:00+09:00`) + 86_400_000
  const origEndMs = row.end_at ? Date.parse(row.end_at) : NaN
  const nextEndIso =
    row.end_at && Number.isFinite(origEndMs)
      ? new Date(Math.min(nextStartMs + Math.max(0, origEndMs - startMs), endOfDayMs)).toISOString()
      : null

  const { data: snoozedRows, error: snoozeErr } = await db()
    .from('schedules')
    .update({
      date: nextDate,
      start_at: nextStartIso,
      end_at: nextEndIso,
    })
    .eq('id', row.id)
    .eq('start_at', row.start_at)
    .eq('done', false)
    .select('id')

  if (snoozeErr) {
    throw new ApiError(500, 'DB_ERROR', '일정 미루기에 실패했습니다.')
  }
  if (!Array.isArray(snoozedRows) || snoozedRows.length === 0) {
    return jsonResponse({ ok: true, action: 'snooze10', id: row.id, skipped: true })
  }

  // 스누즈 직후 사전 알림 offset(5, 10, 15, 30, 60분 전)이 즉시 재발송되지 않도록 선기록
  try {
    const supRows = [5, 10, 15, 30, 60]
      .filter((offsetMin) => nextStartMs - offsetMin * 60_000 <= nowMs + 30_000)
      .map((offsetMin) => ({
        user_id: verified.uid,
        schedule_id: row.id,
        scheduled_start_at: nextStartIso,
        offset_min: offsetMin,
        delivered_count: 0,
        failed_count: 0,
      }))
    if (supRows.length > 0) {
      await db()
        .from('planner_push_logs')
        .upsert(supRows, {
          onConflict: 'user_id,schedule_id,scheduled_start_at,offset_min',
          ignoreDuplicates: true,
        })
    }
  } catch {
    // ignore suppression pre-insert error
  }

  await broadcastScheduleChange('update', {
    id: row.id,
    date: nextDate,
    prevDate: nextDate !== row.date ? row.date : null,
    source: row.source ?? 'app',
  })

  return jsonResponse({
    ok: true,
    action: 'snooze10',
    id: row.id,
    date: nextDate,
    start_at: nextStartIso,
  })
}

async function handleDispatch(req: Request) {
  requireCronSecret(req)
  const vapid = await getVapidConfig()
  const actionSecret = getActionSigningSecret()
  const actionEndpoint = getPushDispatcherEndpoint()

  const { data: allSubs, error: subErr } = await db()
    .from('planner_push_subscriptions')
    .select('id, user_id, endpoint, p256dh, auth, device_label, enabled')
    .eq('enabled', true)

  if (subErr) {
    throw new ApiError(500, 'DB_ERROR', '구독 목록 조회 실패')
  }

  const subs = (Array.isArray(allSubs) ? allSubs : []) as PushSubscriptionRow[]
  if (!subs.length) {
    return jsonResponse({ ok: true, dispatched: 0, delivered: 0, failed: 0 })
  }

  const subsByUser = new Map<string, PushSubscriptionRow[]>()
  for (const sub of subs) {
    const arr = subsByUser.get(sub.user_id) ?? []
    arr.push(sub)
    subsByUser.set(sub.user_id, arr)
  }

  const userIds = [...subsByUser.keys()]
  const { data: allSettings, error: settingsErr } = await db()
    .from('planner_push_settings')
    .select(
      'user_id, enabled, target_scope, offsets_min, reminder_offsets_min, quiet_enabled, quiet_start, quiet_end, quiet_bypass_important, morning_briefing_enabled, morning_briefing_time, morning_briefing_skip_offdays, evening_summary_enabled, evening_summary_time, pomodoro_push_enabled',
    )
    .in('user_id', userIds)

  if (settingsErr) {
    throw new ApiError(500, 'DB_ERROR', '푸시 설정 조회 실패')
  }

  const settingsByUser = new Map<string, PushSettingsRow>()
  for (const row of Array.isArray(allSettings) ? allSettings : []) {
    settingsByUser.set(row.user_id, normalizeSettings(row.user_id, row))
  }

  const nowMs = Date.now()
  const yesterdayKst = getKstDateString(nowMs - 86_400_000)
  const todayKst = getKstDateString(nowMs)
  const tomorrowKst = getKstDateString(nowMs + 86_400_000)
  const nowKstHHMM = getKstHHMM(nowMs)
  const todayDow = getKstWeekday(todayKst)

  const [
    { data: scheduleRows, error: schedErr },
    { data: holidayRow, error: holidayErr },
    { data: pomoRows, error: pomoErr },
  ] = await Promise.all([
    db()
      .from('schedules')
      .select('id, date, start_at, end_at, title, type, done, memo, important, notify_offsets')
      .in('date', [yesterdayKst, todayKst, tomorrowKst])
      .not('start_at', 'is', null)
      .eq('done', false),
    db()
      .from('planner_holidays')
      .select('date')
      .eq('date', todayKst)
      .maybeSingle(),
    db()
      .from('planner_push_pomodoro')
      .select('user_id, mode, duration_min, target_schedule_id, target_title, ends_at, sent_at')
      .in('user_id', userIds)
      .is('sent_at', null)
      .lte('ends_at', new Date(nowMs).toISOString())
      .gte('ends_at', new Date(nowMs - 5 * 60_000).toISOString()),
  ])

  if (schedErr || holidayErr || pomoErr) {
    throw new ApiError(500, 'DB_ERROR', '푸시 대상 데이터 조회 실패')
  }

  const isTodayHoliday = Boolean(holidayRow)
  const isTodayOffday = todayDow === 0 || todayDow === 6 || isTodayHoliday

  const activeSchedules = ((Array.isArray(scheduleRows) ? scheduleRows : []) as ScheduleRow[])
    .filter((ev) => !SKIP_LINE_RE.test(String(ev.memo ?? '')))

  let morningPayloadCache: Record<string, unknown> | null = null
  let eveningPayloadCache: Record<string, unknown> | null | undefined = undefined

  let dispatched = 0
  let delivered = 0
  let failed = 0
  let expiredRemoved = 0

  for (const [userId, userSubs] of subsByUser.entries()) {
    const settings = settingsByUser.get(userId) ?? normalizeSettings(userId, null)
    if (!settings.enabled || userSubs.length === 0) continue

    const quietNow = isQuietHours(nowKstHHMM, settings)

    // 1) 일정/할 일/알림 시작 푸시 (개별 notify_offsets 우선 적용)
    for (const ev of activeSchedules) {
      if (userSubs.length === 0) break
      if (!ev.start_at) continue
      const hasCustomOffsets = Array.isArray(ev.notify_offsets)
      if (!hasCustomOffsets && !matchesScope(ev, settings.target_scope)) continue
      if (quietNow && !(settings.quiet_bypass_important && (Boolean(ev.important) || ev.type === 'reminder'))) {
        continue
      }

      const startMs = Date.parse(ev.start_at)
      if (!Number.isFinite(startMs)) continue

      const offsets = hasCustomOffsets
        ? (ev.notify_offsets as number[])
        : ev.type === 'reminder'
          ? settings.reminder_offsets_min
          : settings.offsets_min

      for (const offsetMin of offsets) {
        if (userSubs.length === 0) break
        const triggerMs = startMs - offsetMin * 60_000
        const lagMs = nowMs - triggerMs
        if (lagMs < -30_000 || lagMs > 120_000) continue

        const { data: claimed, error: claimErr } = await db()
          .from('planner_push_logs')
          .upsert(
            {
              user_id: userId,
              schedule_id: ev.id,
              scheduled_start_at: ev.start_at,
              offset_min: offsetMin,
              delivered_count: 0,
              failed_count: 0,
            },
            {
              onConflict: 'user_id,schedule_id,scheduled_start_at,offset_min',
              ignoreDuplicates: true,
            },
          )
          .select('id')

        if (claimErr || !Array.isArray(claimed) || claimed.length === 0) {
          continue
        }

        const logId = claimed[0].id
        dispatched += 1
        const payload = await buildScheduleNotificationPayload(
          ev,
          offsetMin,
          userId,
          actionSecret,
          actionEndpoint,
        )
        const result = await deliverToSubscriptions(userSubs, payload, vapid)
        pruneExpiredSubs(userSubs, result.expiredIds)
        delivered += result.delivered
        failed += result.failed
        expiredRemoved += result.expiredRemoved

        await db()
          .from('planner_push_logs')
          .update({
            delivered_count: result.delivered,
            failed_count: result.failed,
          })
          .eq('id', logId)
      }
    }

    // 2) 아침 브리핑 푸시
    if (
      userSubs.length > 0 &&
      settings.morning_briefing_enabled &&
      (!settings.morning_briefing_skip_offdays || !isTodayOffday)
    ) {
      const morningTargetMs = kstTimeToMs(todayKst, settings.morning_briefing_time)
      const lagMs = nowMs - morningTargetMs
      if (lagMs >= 0 && lagMs <= 5 * 60_000) {
        if (!morningPayloadCache) {
          morningPayloadCache = await buildMorningBriefingPayload(todayKst)
        }
        const { data: claimed, error: claimErr } = await db()
          .from('planner_push_digest_logs')
          .upsert(
            {
              user_id: userId,
              date: todayKst,
              digest_type: 'morning',
              delivered_count: 0,
              failed_count: 0,
            },
            {
              onConflict: 'user_id,date,digest_type',
              ignoreDuplicates: true,
            },
          )
          .select('id')

        if (!claimErr && Array.isArray(claimed) && claimed.length > 0) {
          dispatched += 1
          const result = await deliverToSubscriptions(userSubs, morningPayloadCache, vapid)
          pruneExpiredSubs(userSubs, result.expiredIds)
          delivered += result.delivered
          failed += result.failed
          expiredRemoved += result.expiredRemoved
          await db()
            .from('planner_push_digest_logs')
            .update({ delivered_count: result.delivered, failed_count: result.failed })
            .eq('id', claimed[0].id)
        }
      }
    }

    // 3) 저녁 미완료 리마인더 (미완료 항목이 있을 때만 발송)
    if (userSubs.length > 0 && settings.evening_summary_enabled) {
      const eveningTargetMs = kstTimeToMs(todayKst, settings.evening_summary_time)
      const lagMs = nowMs - eveningTargetMs
      if (lagMs >= 0 && lagMs <= 5 * 60_000) {
        if (eveningPayloadCache === undefined) {
          eveningPayloadCache = await buildEveningSummaryPayload(todayKst, false)
        }
        if (eveningPayloadCache) {
          const { data: claimed, error: claimErr } = await db()
            .from('planner_push_digest_logs')
            .upsert(
              {
                user_id: userId,
                date: todayKst,
                digest_type: 'evening',
                delivered_count: 0,
                failed_count: 0,
              },
              {
                onConflict: 'user_id,date,digest_type',
                ignoreDuplicates: true,
              },
            )
            .select('id')

          if (!claimErr && Array.isArray(claimed) && claimed.length > 0) {
            dispatched += 1
            const result = await deliverToSubscriptions(userSubs, eveningPayloadCache, vapid)
            pruneExpiredSubs(userSubs, result.expiredIds)
            delivered += result.delivered
            failed += result.failed
            expiredRemoved += result.expiredRemoved
            await db()
              .from('planner_push_digest_logs')
              .update({ delivered_count: result.delivered, failed_count: result.failed })
              .eq('id', claimed[0].id)
          }
        }
      }
    }
  }

  // 4) 뽀모도로 백그라운드 종료 푸시
  for (const pomo of (Array.isArray(pomoRows) ? pomoRows : []) as PomodoroPushRow[]) {
    const userSubs = subsByUser.get(pomo.user_id)
    if (!userSubs?.length) continue
    const settings = settingsByUser.get(pomo.user_id) ?? normalizeSettings(pomo.user_id, null)
    if (!settings.enabled || !settings.pomodoro_push_enabled) continue

    const { data: claimed, error: claimErr } = await db()
      .from('planner_push_pomodoro')
      .update({ sent_at: new Date().toISOString() })
      .eq('user_id', pomo.user_id)
      .eq('ends_at', pomo.ends_at)
      .is('sent_at', null)
      .select('user_id')

    if (claimErr || !Array.isArray(claimed) || claimed.length === 0) continue

    const isBreak = pomo.mode === 'break'
    const endsMs = Date.parse(pomo.ends_at)
    const actions: Array<{ action: string; title: string }> = []
    const actionTokens: Record<string, string> = {}

    if (
      !isBreak &&
      pomo.target_schedule_id &&
      UUID_RE.test(pomo.target_schedule_id) &&
      actionSecret &&
      actionEndpoint
    ) {
      actions.push({ action: 'complete', title: '✅ 완료' })
      actionTokens.complete = await signActionToken(
        {
          act: 'complete',
          id: pomo.target_schedule_id,
          uid: pomo.user_id,
          exp: Math.floor(Date.now() / 1000) + 7200,
        },
        actionSecret,
      )
    }

    const pomoPayload: Record<string, unknown> = {
      title: truncateCodePoints(
        isBreak ? '☕ 휴식 타이머 종료' : `🍅 ${pomo.duration_min}분 집중 완료!`,
        100,
      ),
      body: truncateCodePoints(
        pomo.target_title
          ? `집중 대상: ${pomo.target_title}`
          : isBreak
            ? '다시 집중을 시작할 준비가 되었습니다.'
            : '잠시 휴식을 취하거나 완료를 체크하세요.',
        200,
      ),
      tag: `muse-pomo-${Number.isFinite(endsMs) ? endsMs : Date.now()}`,
      url: pomo.target_schedule_id
        ? `./?date=${encodeURIComponent(todayKst)}&focus=${encodeURIComponent(pomo.target_schedule_id)}`
        : `./?date=${encodeURIComponent(todayKst)}`,
      date: todayKst,
      scheduleId: pomo.target_schedule_id || '',
      kind: 'pomodoro',
      ...(actions.length ? { actions, actionEndpoint, actionTokens } : {}),
    }

    dispatched += 1
    const result = await deliverToSubscriptions(userSubs, pomoPayload, vapid)
    pruneExpiredSubs(userSubs, result.expiredIds)
    delivered += result.delivered
    failed += result.failed
    expiredRemoved += result.expiredRemoved
  }

  return jsonResponse({
    ok: true,
    checkedSchedules: activeSchedules.length,
    dispatched,
    delivered,
    failed,
    expiredRemoved,
  })
}

async function handleApplyRoutines(req: Request) {
  requireCronSecret(req)
  const nowMs = Date.now()
  const todayKst = getKstDateString(nowMs)
  const tomorrowKst = getKstDateString(nowMs + 86_400_000)
  const [todayRes, tomorrowRes] = await Promise.all([
    db().rpc('apply_routines_for_date', {
      target_date: todayKst,
      include_past: true,
    }),
    db().rpc('apply_routines_for_date', {
      target_date: tomorrowKst,
      include_past: false,
    }),
  ])

  if (todayRes.error) {
    throw new ApiError(500, 'DB_ERROR', `루틴 자동 반영 실패: ${todayRes.error.message}`)
  }
  if (tomorrowRes.error) {
    throw new ApiError(500, 'DB_ERROR', `내일 루틴 자동 반영 실패: ${tomorrowRes.error.message}`)
  }

  return jsonResponse({
    ok: true,
    date: todayKst,
    tomorrowDate: tomorrowKst,
    inserted: Number(todayRes.data ?? 0),
    insertedTomorrow: Number(tomorrowRes.data ?? 0),
  })
}

async function handle(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS })
  }

  if (req.method === 'GET') {
    const publicKey = readPublicVapidKey()
    const hasPrivate = Boolean((Deno.env.get('VAPID_PRIVATE_KEY') ?? '').trim())
    return jsonResponse({
      configured: Boolean(publicKey && hasPrivate),
      vapidPublicKey: publicKey,
    })
  }

  if (req.method !== 'POST') {
    throw new ApiError(405, 'METHOD_NOT_ALLOWED', '지원하지 않는 HTTP 메서드입니다.')
  }

  let body: Record<string, unknown> = {}
  const text = await req.text()
  if (text.trim()) {
    try {
      const parsed = JSON.parse(text)
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('not an object')
      }
      body = parsed as Record<string, unknown>
    } catch {
      throw new ApiError(400, 'INVALID_JSON', '올바른 JSON 본문이 필요합니다.')
    }
  }

  const action = typeof body.action === 'string' ? body.action.trim() : ''
  if (action === 'config') {
    const publicKey = readPublicVapidKey()
    const hasPrivate = Boolean((Deno.env.get('VAPID_PRIVATE_KEY') ?? '').trim())
    return jsonResponse({
      configured: Boolean(publicKey && hasPrivate),
      vapidPublicKey: publicKey,
    })
  }
  if (action === 'test') return await handleTestPush(req, body)
  if (action === 'test-digest') return await handleTestDigest(req, body)
  if (action === 'notification-action') return await handleNotificationAction(body)
  if (action === 'dispatch') return await handleDispatch(req)
  if (action === 'apply-routines') return await handleApplyRoutines(req)

  throw new ApiError(400, 'BAD_ACTION', '지원하지 않는 action입니다.')
}

Deno.serve(async (req: Request) => {
  try {
    return await handle(req)
  } catch (error) {
    if (error instanceof ApiError) {
      return errorResponse(error)
    }
    console.error(error)
    return errorResponse(new ApiError(500, 'INTERNAL_ERROR', '서버 오류가 발생했습니다.'))
  }
})
