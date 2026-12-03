(function () {
  const api = window.PlannerAPI;
  const $ = (id) => document.getElementById(id);
  const getToday = () => api.todayKst();
  let prefs = api.getPrefs();
  const validMonth = (value) => /^\d{4}-(0[1-9]|1[0-2])$/.test(value || '') && value >= '1900-01' && value <= '9999-12';
  const requestedMonth = new URLSearchParams(location.search).get('month');
  const initialToday = getToday();
  let month = validMonth(requestedMonth) ? requestedMonth : initialToday.slice(0, 7);
  let selected = month === initialToday.slice(0, 7) ? initialToday : `${month}-01`;
  let items = [];
  let requestId = 0;
  let saving = false;
  let editingItem = null;
  let editingAction = null;
  const DETAIL_DATE_FORMATTER = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  });
  const skipped = api.isScheduleSkipped;
  const eligible = (item) => item.type === 'task' || (item.type === 'schedule' && prefs.trackScheduleDone !== false);
  const statistics = (rows) => {
    const activeRows = rows.filter((item) => !skipped(item));
    const skippedCount = rows.filter((item) => eligible(item) && skipped(item)).length;
    const targets = activeRows.filter((item) => eligible(item));
    const done = targets.filter((item) => item.done);
    const duration = (item) => item.start_at && item.end_at ? Math.max(0, (Date.parse(item.end_at) - Date.parse(item.start_at)) / 60000) || 0 : 0;
    return {
      total: targets.length,
      done: done.length,
      skipped: skippedCount,
      rate: targets.length ? Math.round(done.length / targets.length * 100) : null,
      planned: activeRows.reduce((sum, item) => sum + duration(item), 0),
      completed: done.reduce((sum, item) => sum + duration(item), 0)
    };
  };
  const hours = (minutes) => `${(minutes / 60).toLocaleString('ko-KR', { maximumFractionDigits: 1 })}시간`;
  const lastDay = (value) => `${value}-${new Date(Date.UTC(Number(value.slice(0, 4)), Number(value.slice(5)), 0)).getUTCDate()}`;
  const rowsOn = (date) => items.filter((item) => item.date === date);
  const summary = (stats) => `${stats.done} / ${stats.total}개 완료 · 미완료 ${stats.total - stats.done}개 · 건너뜀 ${stats.skipped}개`;
  function actionButton(label, handler) {
    const button = text('button', label, 'report-action');
    button.type = 'button';
    button.disabled = saving;
    button.addEventListener('click', handler);
    return button;
  }
  function openAction(item, action) {
    const today = getToday();
    editingItem = item;editingAction = action;
    $('actionTitle').textContent = `${item.title} · ${action === 'skip' ? '건너뛰기' : action === 'restore' ? '미완료로 되돌리기' : '다른 날로 미루기'}`;
    $('moveFields').hidden = action !== 'move';
    $('skipFields').hidden = action !== 'skip';
    $('moveDate').value = today;$('moveDate').min = today;
    $('skipReason').value = '';$('actionError').textContent = '';
    $('reportActionDialog').showModal();
  }
  async function saveItem(item, patch) {
    if (saving) return null;
    saving = true;
    $('saveAction').disabled = true;
    $('cancelAction').disabled = true;
    try {
      const updated = await api.patchSchedule(item.id, patch, item.date);
      return (
        updated ||
        api.normalizeScheduleRecord(
          { ...item, ...patch },
          patch.date !== undefined ? patch.date : item.date
        )
      );
    } catch (error) {
      $('actionError').textContent = `저장하지 못했습니다. ${error.message || '다시 시도해 주세요.'}`;
      return null;
    } finally {
      saving = false;
      $('saveAction').disabled = false;
      $('cancelAction').disabled = false;
    }
  }
  function text(tag, value, className) {
    const node = document.createElement(tag);
    node.textContent = value;
    if (className) node.className = className;
    return node;
  }
  function progress(rate) {
    const node = document.createElement('span');
    node.style.width = `${rate || 0}%`;
    return node;
  }
  function renderDetail(rowsOverride) {
    const today = getToday();
    const rows = rowsOverride || rowsOn(selected);
    const stats = statistics(rows);
    $('detailTitle').textContent = DETAIL_DATE_FORMATTER.format(new Date(`${selected}T12:00:00+09:00`)) + (selected === today ? ' · 오늘' : '');
    $('detailSummary').textContent = selected > today ? `예정된 항목 ${rows.length}개 · 완료율 집계 전` : summary(stats);
    $('detailProgress').replaceChildren(progress(selected > today ? 0 : stats.rate));
    const detailNodes = [];
    rows.forEach((item) => {
      const li = document.createElement('li');
      li.append(text('span', skipped(item) ? '↷' : eligible(item) ? item.done ? '✓' : '○' : item.type === 'reminder' ? '♧' : '—', eligible(item) && item.done ? 'done-mark' : 'type-mark'));
      li.append(text('span', item.title, 'item-title'));
      const time = item.hasStartAt ? api.minutesToHhmm(item.startMin) + (item.hasEndAt ? `–${api.minutesToHhmm(item.endMin)}` : '') : '시간 미정';
      li.append(text('span', time, 'item-time'));
      li.setAttribute('aria-label', `${item.title}, ${time}, ${skipped(item) ? '건너뜀' : eligible(item) ? item.done ? '완료' : '미완료' : '완료 추적 제외'}`);
      if (skipped(item)) {
        const note = text('div', String(item.memo).split('\n')[0], 'skip-note');
        li.append(note, actionButton('미완료로 되돌리기', () => openAction(item, 'restore')));
      }
      detailNodes.push(li);
    });
    if (!rows.length) detailNodes.push(text('li', '이 날짜에 등록된 항목이 없습니다.', 'empty'));
    $('detailList').replaceChildren(...detailNodes);
    $('openDay').href = `./index.html?date=${selected}`;
  }
  function selectDay(date, rowsOverride) {
    selected = date;
    $('calendar').querySelectorAll('button').forEach((button) => {
      const active = button.dataset.date === date;
      button.classList.toggle('selected', active);
      button.setAttribute('aria-pressed', String(active));
    });
    renderDetail(rowsOverride);
  }
  function render() {
    const today = getToday();
    const first = `${month}-01`;
    const firstDate = new Date(`${first}T12:00:00Z`);
    const offset = firstDate.getUTCDay();
    const last = lastDay(month);
    const days = Number(last.slice(-2));
    const byDate = new Map();
    for (const item of items) {
      const bucket = byDate.get(item.date);
      if (bucket) bucket.push(item);
      else byDate.set(item.date, [item]);
    }
    const past = items.filter((item) => item.date <= today && item.type !== 'reminder');
    const stats = statistics(past);
    const currentMonth = today.slice(0, 7);
    $('itemCount').textContent = `${past.length}개`;
    const future = items.filter((item) => item.date > today && item.type !== 'reminder').length;
    $('itemNote').textContent = month > currentMonth
      ? '미래 일정 미리보기 · 완료 집계 전'
      : `${month === currentMonth ? '오늘까지 배치된 일정·할 일' : '월 전체 일정·할 일'}${future ? ` · 미래 ${future}개 별도` : ''}`;
    $('completionRate').textContent = stats.rate === null ? '—' : `${stats.rate}%`;
    $('completionNote').textContent = month > currentMonth ? '아직 집계 전' : summary(stats);
    $('plannedTime').textContent = hours(stats.planned);
    $('completedTime').textContent = hours(stats.completed);
    const calendarNodes = [];
    for (let i = 0; i < offset; i++) calendarNodes.push(text('div', '', 'blank'));
    for (let day = 1; day <= days; day++) {
      const date = `${month}-${String(day).padStart(2, '0')}`;
      const rows = byDate.get(date) || [];
      const stat = statistics(rows);
      const dow = (offset + day - 1) % 7;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `${dow === 0 ? 'sun' : dow === 6 ? 'sat' : ''} ${date > today ? 'future' : ''} ${date === today ? 'today' : ''} ${rows.length ? 'has-items' : 'is-empty'}`;
      button.dataset.date = date;
      button.append(text('span', day, 'day-number'));
      const ratio = date > today ? rows.length ? `예정 ${rows.length}` : '—' : stat.total ? `${stat.done}/${stat.total}` : rows.length ? '대상 없음' : '—';
      const ratioEl = text('span', ratio, 'day-ratio');
      if (stat.skipped) {
        const badge = text('span', `↷${stat.skipped}`, 'day-skip');
        badge.title = `건너뜀 ${stat.skipped}개`;
        badge.setAttribute('aria-label', `건너뜀 ${stat.skipped}개`);
        ratioEl.append(badge);
      }
      button.append(ratioEl);
      if (date <= today && stat.total) {
        const bar = text('div', '', 'progress');
        const fill = progress(stat.rate);
        fill.style.background = stat.rate === 100 ? 'var(--green)' : stat.rate >= 60 ? '#14b8a6' : 'var(--amber)';
        bar.append(fill);button.append(bar);
      }
      button.setAttribute('aria-label', `${date}, ${date > today ? `예정 ${rows.length}개` : stat.total ? `${stat.total}개 중 ${stat.done}개 완료` : '완료 대상 없음'}`);
      if (date === today) button.setAttribute('aria-current', 'date');
      button.addEventListener('click', () => selectDay(date, rows));
      calendarNodes.push(button);
    }
    const trailing = (7 - (offset + days) % 7) % 7;
    for (let i = 0; i < trailing; i++) calendarNodes.push(text('div', '', 'blank'));
    $('calendar').replaceChildren(...calendarNodes);
    selectDay(selected, byDate.get(selected) || []);
    const weeks = [];
    for (let start = 1; start <= days; ) {
      const finish = Math.min(days, start + (start === 1 ? 6 - offset : 6));
      const from = `${month}-${String(start).padStart(2, '0')}`;
      const to = `${month}-${String(finish).padStart(2, '0')}`;
      if (from <= today) {
        const weekRows = [];
        for (let d = start; d <= finish; d++) {
          const ds = `${month}-${String(d).padStart(2, '0')}`;
          if (ds > today) break;
          for (const row of byDate.get(ds) || []) {
            if (row.type !== 'reminder') weekRows.push(row);
          }
        }
        weeks.push({ from, to, stats: statistics(weekRows) });
      }
      start = finish + 1;
    }
    const max = Math.max(1, ...weeks.map((week) => week.stats.total));
    const chartNodes = [];
    weeks.forEach((week, index) => {
      const col = text('div', '', 'week-column');
      col.append(text('span', `${week.stats.total}개${week.stats.skipped ? ` · 건너뜀 ${week.stats.skipped}` : ''}`));
      const stack = text('div', '', 'week-stack');
      const pending = text('div', week.stats.total - week.stats.done || '', 'week-pending');
      pending.style.height = `${(week.stats.total - week.stats.done) / max * 170}px`;
      const done = text('div', week.stats.done || '', 'week-done');
      done.style.height = `${week.stats.done / max * 170}px`;
      stack.append(pending, done);col.append(stack);
      const label = text('div', `${index + 1}주${week.from <= today && week.to >= today ? ' · 진행 중' : ''}`, 'week-label');
      const startDay = Number(week.from.slice(-2));
      const endDay = Number(week.to.slice(-2));
      label.append(text('small', startDay === endDay ? `${startDay}일` : `${startDay}–${endDay}일`));col.append(label);
      col.setAttribute('aria-label', `${index + 1}주: 완료 ${week.stats.done}개, 미완료 ${week.stats.total - week.stats.done}개`);
      chartNodes.push(col);
    });
    if (!weeks.length || (!stats.total && !stats.skipped)) {
      $('weeklyChart').replaceChildren(text('p', '집계할 완료 대상이 없습니다.', 'empty'));
    } else {
      $('weeklyChart').replaceChildren(...chartNodes);
    }
    const overdue = past.filter((item) => item.date < today && eligible(item) && !item.done && !skipped(item)).sort((a, b) => a.date.localeCompare(b.date));
    $('overdueSummary').textContent = overdue.length ? `총 ${overdue.length}개 · 미루거나 건너뛰어 정리할 수 있습니다.` : '지난 날짜에 남아 있는 완료 대상이 없습니다.';
    const overdueNodes = [];
    overdue.forEach((item) => {
      const li = document.createElement('li');const link = document.createElement('a');
      link.href = `./index.html?date=${item.date}`;
      link.append(text('span', item.date.slice(5).replace('-', '.'), 'date-chip'), text('span', item.title, 'item-title'), text('span', '→', 'arrow'));
      const actions = text('div', '', 'report-actions');
      actions.append(actionButton('다른 날로 미루기', () => openAction(item, 'move')), actionButton('건너뛰기', () => openAction(item, 'skip')));
      link.setAttribute('aria-label', `${item.date} ${item.title}, 플래너 열기`);
      li.append(link, actions);
      overdueNodes.push(li);
    });
    $('overdueList').replaceChildren(...overdueNodes);
    $('reportStatus').textContent = `${month.replace('-', '년 ')}월 · ${month === today.slice(0, 7) ? `${Number(today.slice(-2))}일까지의 기록` : month > today.slice(0, 7) ? '미래 일정 미리보기' : '월 전체 기록'} · KST`;
  }
  async function load() {
    const id = ++requestId;
    prefs = api.getPrefs();
    $('reportMonth').value = month;
    $('prevMonth').disabled = month === '1900-01';$('nextMonth').disabled = month === '9999-12';
    $('reportContent').hidden = true;$('reportError').hidden = true;
    $('reportStatus').textContent = '월간 기록을 불러오는 중…';
    try {
      const url = new URL(location.href);
      url.searchParams.set('month', month);
      history.replaceState(null, '', url);
    } catch {
      // ignore restricted history environments
    }
    try {
      const mode = api.getSettings().mode;
      $('dataMode').textContent = mode === 'local' ? '로컬 기록' : '계정 기록';
      // A single month never exceeds the local adapter's 31-day range limit.
      const last = lastDay(month);
      const result = await api.fetchSchedulesRange(`${month}-01`, last);
      if (id !== requestId) return;
      items = result;render();$('reportContent').hidden = false;
    } catch (error) {
      if (id !== requestId) return;
      $('reportStatus').textContent = '';
      $('errorText').textContent = `기록을 불러오지 못했습니다. ${error.message || '연결 상태를 확인해 주세요.'}`;
      $('reportError').hidden = false;
    }
  }
  function change(value) {
    if (!validMonth(value)) { $('reportMonth').value = month;return; }
    const today = getToday();
    month = value;selected = month === today.slice(0, 7) ? today : `${month}-01`;
    void load();
  }
  $('reportMonth').addEventListener('change', (event) => change(event.target.value));
  $('prevMonth').addEventListener('click', () => change(api.shiftDateStr(`${month}-01`, -1).slice(0, 7)));
  $('nextMonth').addEventListener('click', () => change(api.shiftDateStr(`${month}-28`, 4).slice(0, 7)));
  $('thisMonth').addEventListener('click', () => change(getToday().slice(0, 7)));
  $('retry').addEventListener('click', () => void load());
  $('cancelAction').addEventListener('click', () => $('reportActionDialog').close());
  $('reportActionDialog').addEventListener('cancel', (event) => { if (saving) event.preventDefault(); });
  $('reportActionForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (saving || !editingItem) return;
    const item = editingItem;
    const today = getToday();
    let patch;
    if (editingAction === 'move') {
      const date = $('moveDate').value;
      const validYmd = /^\d{4}-\d{2}-\d{2}$/.test(date) && (() => {
        const [yy, mm, dd] = date.split('-').map(Number);
        const u = new Date(Date.UTC(yy, mm - 1, dd));
        return u.getUTCFullYear() === yy && u.getUTCMonth() === mm - 1 && u.getUTCDate() === dd;
      })();
      if (!validYmd || date < today || date > '9999-12-31') { $('actionError').textContent = '오늘 이후의 올바른 날짜를 선택해 주세요.';return; }
      const parseUtcDayMs = (ymd) => {
        const [yy, mm, dd] = ymd.split('-').map(Number);
        return Date.UTC(yy, mm - 1, dd);
      };
      let nextStartAt = null;
      let nextEndAt = null;
      if (item.hasStartAt && item.start_at) {
        const startMs = Date.parse(item.start_at);
        if (Number.isFinite(startMs) && item.date && /^\d{4}-\d{2}-\d{2}$/.test(item.date)) {
          const deltaMs = parseUtcDayMs(date) - parseUtcDayMs(item.date);
          nextStartAt = new Date(startMs + deltaMs).toISOString();
          if (item.end_at) {
            const endMs = Date.parse(item.end_at);
            nextEndAt = Number.isFinite(endMs) ? new Date(endMs + deltaMs).toISOString() : null;
          }
        } else {
          nextStartAt = api.kstMinutesToIso(date, item.startMin);
          nextEndAt = item.hasEndAt ? api.kstMinutesToIso(date, item.endMin) : null;
        }
      }
      patch = { date, start_at: nextStartAt, end_at: nextEndAt };
    } else {
      patch = { memo: editingAction === 'restore' ? api.clearSkipMemo(item.memo) : api.skipMemo(item.memo, $('skipReason').value), done: false };
    }
    const saved = await saveItem(item, patch);
    if (saved) {
      const idx = items.findIndex((x) => x.id === item.id);
      if (saved.date && saved.date.slice(0, 7) === month) {
        if (idx !== -1) items[idx] = saved;
        else items.push(saved);
      } else if (idx !== -1) {
        items.splice(idx, 1);
      }
      $('reportActionDialog').close();
      render();
    }
  });
  void load();
})();
