(function () {
  const api = window.PlannerAPI;
  const $ = (id) => document.getElementById(id);
  const getToday = () => api.todayKst();
  let prefs = api.getPrefs();
  const validMonth = (value) => /^\d{4}-(0[1-9]|1[0-2])$/.test(value || '') && value >= '1900-01' && value <= '9999-12';
  const requestedMonth = new URLSearchParams(location.search).get('month');
  const initialToday = getToday();
  let month = validMonth(requestedMonth) ? requestedMonth : initialToday.slice(0, 7);
  let selected = month === initialToday.slice(0, 7) ? initialToday : null;
  let items = [];
  let routineTemplates = [];
  let requestId = 0;
  let saving = false;
  let editingItem = null;
  let editingAction = null;
  const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];
  const DETAIL_DATE_FORMATTER = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  });
  const skipped = api.isScheduleSkipped;
  const eligible = (item) => api.isCompletionEligible(item, prefs);
  const statistics = (rows) => api.computeCompletionStats(rows, prefs);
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
  const weekdayOf = (dateStr) =>
    typeof api.getKstWeekday === 'function'
      ? api.getKstWeekday(dateStr)
      : new Date(`${dateStr}T12:00:00Z`).getUTCDay();
  const holidayNameOf = (dateStr) =>
    typeof api.getKoreanHolidayName === 'function' ? api.getKoreanHolidayName(dateStr) : '';
  function formatWeekdaysLabel(days = []) {
    const sorted = [...new Set((Array.isArray(days) ? days : []).map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b);
    if (!sorted.length || sorted.length === 7) return '매일';
    const key = sorted.join(',');
    if (key === '1,2,3,4,5') return '평일';
    if (key === '0,6') return '주말';
    return sorted.map((d) => WEEKDAY_LABELS[d]).join('·');
  }
  function rateTone(rate) {
    if (rate === null) return 'is-none';
    if (rate >= 80) return 'is-high';
    if (rate >= 50) return 'is-mid';
    return 'is-low';
  }
  function rateColor(rate) {
    if (rate === null) return 'var(--track)';
    if (rate >= 80) return 'var(--green)';
    if (rate >= 50) return 'var(--amber)';
    return 'var(--coral)';
  }
  function getCreatedKstDate(tpl) {
    if (!tpl || !tpl.created_at) return null;
    const ms = Date.parse(tpl.created_at);
    if (!Number.isFinite(ms)) return null;
    const ymd = api.getKstDateFromMs(ms);
    return /^\d{4}-\d{2}-\d{2}$/.test(ymd) ? ymd : null;
  }

  function computeRoutineAnalytics(today, days) {
    const recordsByTemplate = new Map();
    for (const item of items) {
      if (!item.template_id || !item.date || item.date > today || !eligible(item)) continue;
      let dateMap = recordsByTemplate.get(item.template_id);
      if (!dateMap) {
        dateMap = new Map();
        recordsByTemplate.set(item.template_id, dateMap);
      }
      const list = dateMap.get(item.date);
      if (list) list.push(item);
      else dateMap.set(item.date, [item]);
    }
    const templateById = new Map();
    const descriptors = [];
    for (const tpl of routineTemplates) {
      if (!tpl || !tpl.id) continue;
      templateById.set(tpl.id, tpl);
      if (tpl.type === 'reminder') continue;
      if (tpl.type === 'schedule' && prefs.trackScheduleDone === false) continue;
      const hasRecords = recordsByTemplate.has(tpl.id);
      if (tpl.enabled === false && !hasRecords) continue;
      descriptors.push({
        id: tpl.id,
        title: tpl.title || '(루틴)',
        weekdays: Array.isArray(tpl.weekdays) && tpl.weekdays.length ? tpl.weekdays : [0, 1, 2, 3, 4, 5, 6],
        start_time: tpl.start_time || null,
        skip_holidays: Boolean(tpl.skip_holidays),
        enabled: tpl.enabled !== false,
        createdDate: getCreatedKstDate(tpl),
        recordedOnly: false
      });
    }
    for (const [tid, dateMap] of recordsByTemplate) {
      if (templateById.has(tid)) continue;
      const dates = [...dateMap.keys()].sort();
      const latestRows = dateMap.get(dates[dates.length - 1]) || [];
      const rep = latestRows[0] || {};
      descriptors.push({
        id: tid,
        title: rep.title || '(기록된 루틴)',
        weekdays: null,
        start_time: rep.hasStartAt ? api.minutesToHhmm(rep.startMin) : null,
        skip_holidays: false,
        enabled: false,
        createdDate: null,
        recordedOnly: true
      });
    }
    const routines = descriptors.map((desc) => {
      const dateMap = recordsByTemplate.get(desc.id) || new Map();
      const scheduledSet = new Set();
      let holidayExcludedCount = 0;
      if (desc.enabled && !desc.recordedOnly) {
        for (let day = 1; day <= days; day += 1) {
          const date = `${month}-${String(day).padStart(2, '0')}`;
          if (date > today) break;
          if (!desc.weekdays.includes(weekdayOf(date))) continue;
          if (desc.createdDate && date < desc.createdDate) continue;
          if (desc.skip_holidays && Boolean(holidayNameOf(date))) {
            holidayExcludedCount += 1;
            continue;
          }
          scheduledSet.add(date);
        }
      }
      for (const d of dateMap.keys()) {
        if (d <= today) scheduledSet.add(d);
      }
      const scheduledDates = [...scheduledSet].sort();
      const statusByDate = new Map();
      let doneCount = 0;
      let skippedCount = 0;
      for (const date of scheduledDates) {
        const dayRows = dateMap.get(date) || [];
        let st = 'missed';
        if (dayRows.some((r) => Boolean(r.done))) {
          st = 'done';
          doneCount += 1;
        } else if (dayRows.length > 0 && dayRows.every((r) => skipped(r))) {
          st = 'skipped';
          skippedCount += 1;
        }
        statusByDate.set(date, st);
      }
      const scheduledCount = scheduledDates.length;
      const targetCount = scheduledCount - skippedCount;
      const rate = targetCount > 0 ? Math.round((doneCount / targetCount) * 100) : null;
      let bestStreak = 0;
      let run = 0;
      for (const d of scheduledDates) {
        const st = statusByDate.get(d);
        if (st === 'done') {
          run += 1;
          if (run > bestStreak) bestStreak = run;
        } else if (st !== 'skipped') {
          run = 0;
        }
      }
      let currentStreak = 0;
      for (let i = scheduledDates.length - 1; i >= 0; i -= 1) {
        const d = scheduledDates[i];
        const st = statusByDate.get(d);
        if (st === 'done') {
          currentStreak += 1;
        } else if (st === 'skipped') {
          continue;
        } else if (d === today && i === scheduledDates.length - 1) {
          continue; // 오늘 진행 중 미완료는 자정 전까지 현재 스트릭 유지
        } else {
          break;
        }
      }
      return {
        ...desc,
        scheduledCount,
        targetCount,
        doneCount,
        skippedCount,
        holidayExcludedCount,
        rate,
        bestStreak,
        currentStreak
      };
    });
    const groupRank = (r) => (r.recordedOnly ? 2 : r.enabled ? 0 : 1);
    routines.sort((a, b) => {
      const g = groupRank(a) - groupRank(b);
      if (g !== 0) return g;
      const ra = a.rate === null ? -1 : a.rate;
      const rb = b.rate === null ? -1 : b.rate;
      if (rb !== ra) return rb - ra;
      if (b.currentStreak !== a.currentStreak) return b.currentStreak - a.currentStreak;
      if (b.bestStreak !== a.bestStreak) return b.bestStreak - a.bestStreak;
      return String(a.title || '').localeCompare(String(b.title || ''), 'ko');
    });
    return routines;
  }
  function renderRoutines(today, days) {
    const routines = computeRoutineAnalytics(today, days);
    const badgeEl = $('routineSummaryBadge');
    const summaryEl = $('routineSummary');
    const listEl = $('routineList');
    if (!routines.length) {
      badgeEl.textContent = '루틴 없음';
      summaryEl.textContent = '등록되거나 기록된 반복 루틴이 없습니다. 플래너의 루틴 관리에서 추가하면 달성률과 연속 스트릭을 추적할 수 있어요.';
      listEl.replaceChildren();
      return;
    }
    const tracked = routines.filter((r) => r.rate !== null);
    const avgRate = tracked.length ? Math.round(tracked.reduce((sum, r) => sum + r.rate, 0) / tracked.length) : null;
    badgeEl.textContent = avgRate === null ? `루틴 ${routines.length}개` : `평균 ${avgRate}%`;
    const topStreak = [...routines].sort((a, b) => (b.bestStreak - a.bestStreak) || (b.currentStreak - a.currentStreak))[0];
    if (month > today.slice(0, 7)) {
      summaryEl.textContent = `활성 루틴 ${routines.length}개 · 미래 월은 예정일 집계 전입니다.`;
    } else if (topStreak && topStreak.bestStreak > 0) {
      summaryEl.textContent = `루틴 ${routines.length}개 · 최장 스트릭 🔥 ${topStreak.bestStreak}연속 (${topStreak.title})`;
    } else {
      summaryEl.textContent = `루틴 ${routines.length}개 · 아직 연속 달성 기록이 없습니다.`;
    }
    const nodes = routines.map((r) => {
      const li = document.createElement('li');
      li.className = `routine-item${!r.enabled || r.recordedOnly ? ' is-muted' : ''}`;
      li.dataset.routineId = r.id;
      li.dataset.rate = r.rate === null ? '' : String(r.rate);
      li.dataset.scheduled = String(r.scheduledCount);
      li.dataset.target = String(r.targetCount);
      li.dataset.done = String(r.doneCount);
      li.dataset.skipped = String(r.skippedCount);
      li.dataset.currentStreak = String(r.currentStreak);
      li.dataset.bestStreak = String(r.bestStreak);
      const top = text('div', '', 'routine-top');
      const heading = text('div', '', 'routine-heading');
      heading.append(text('span', r.title, 'routine-title'));
      if (r.recordedOnly) {
        heading.append(text('span', '기록됨', 'routine-state'));
      } else if (!r.enabled) {
        heading.append(text('span', '비활성', 'routine-state'));
      }
      top.append(heading, text('strong', r.rate === null ? '—' : `${r.rate}%`, `routine-rate ${rateTone(r.rate)}`));
      const meta = text('div', '', 'routine-meta');
      const cadenceText = r.recordedOnly ? '기록 기준' : formatWeekdaysLabel(r.weekdays);
      meta.append(text('span', cadenceText, 'routine-chip'));
      if (r.start_time) meta.append(text('span', r.start_time, 'routine-chip'));
      if (r.skip_holidays) {
        const holChip = text('span', '공휴일 제외', 'routine-chip is-holiday-skip');
        if (r.holidayExcludedCount > 0) {
          holChip.title = `이 달 공휴일 ${r.holidayExcludedCount}일 제외`;
        }
        meta.append(holChip);
      }
      const bar = text('div', '', 'progress routine-progress');
      bar.setAttribute('aria-hidden', 'true');
      const fill = progress(r.rate || 0);
      fill.style.background = rateColor(r.rate);
      bar.append(fill);
      const footer = text('div', '', 'routine-footer');
      const counts = text('span', '', 'routine-counts');
      if (r.scheduledCount === 0) {
        counts.textContent = '예정일 없음';
      } else if (r.skippedCount > 0) {
        counts.textContent = `완료 ${r.doneCount} / ${r.targetCount}일`;
        const skipBadge = text('span', `건너뜀 ${r.skippedCount}`, 'routine-skip-badge');
        skipBadge.title = `예정 ${r.scheduledCount}일 중 건너뜀 ${r.skippedCount}일 제외`;
        counts.append(skipBadge);
      } else {
        counts.textContent = `완료 ${r.doneCount} / ${r.scheduledCount}일`;
      }
      const streaks = text('div', '', 'routine-streaks');
      streaks.append(
        text('span', `🔥 현재 ${r.currentStreak}연속`, `streak-badge is-current${r.currentStreak > 0 ? ' is-hot' : ''}`),
        text('span', `최장 ${r.bestStreak}연속`, 'streak-badge is-best')
      );
      footer.append(counts, streaks);
      const holAria = r.skip_holidays
        ? r.holidayExcludedCount > 0
          ? `, 공휴일 ${r.holidayExcludedCount}일 제외`
          : ', 공휴일 제외'
        : '';
      const rateAria = r.rate === null ? '달성률 집계 전' : `달성률 ${r.rate}%`;
      const countAria =
        r.scheduledCount === 0
          ? '예정일 없음'
          : r.skippedCount > 0
            ? `예정 ${r.scheduledCount}일 중 건너뜀 ${r.skippedCount}일 제외, ${r.targetCount}일 중 ${r.doneCount}일 완료`
            : `${r.scheduledCount}일 중 ${r.doneCount}일 완료`;
      li.setAttribute('aria-label', `${r.title}, ${cadenceText}${holAria}, ${rateAria}, ${countAria}, 현재 연속 ${r.currentStreak}회, 최장 연속 ${r.bestStreak}회`);
      li.append(top, meta, bar, footer);
      return li;
    });
    listEl.replaceChildren(...nodes);
  }
  function createInsightPill(toneClass, kicker, value, meta) {
    const pill = text('div', '', `insight-pill ${toneClass}`);
    pill.append(text('span', kicker, 'insight-kicker'), text('strong', value, 'insight-value'), text('span', meta, 'insight-meta'));
    return pill;
  }
  function renderWeekdayPattern(past) {
    const buckets = Array.from({ length: 7 }, () => []);
    for (const item of past) {
      const dow = weekdayOf(item.date);
      if (dow >= 0 && dow <= 6) buckets[dow].push(item);
    }
    const weekdayData = buckets.map((rows, dow) => ({
      dow,
      label: WEEKDAY_LABELS[dow],
      registered: rows.length,
      stats: statistics(rows)
    }));
    const scored = weekdayData.filter((d) => d.stats.total > 0);
    const insightEl = $('weekdayInsight');
    const chartEl = $('weekdayChart');
    if (!scored.length) {
      insightEl.replaceChildren();
      chartEl.replaceChildren(text('p', '집계할 요일별 완료 기록이 없습니다.', 'empty'));
      return;
    }
    const bestDay = [...scored].sort(
      (a, b) => (b.stats.rate - a.stats.rate) || (b.stats.done - a.stats.done) || (b.stats.total - a.stats.total) || (a.dow - b.dow)
    )[0];
    const weakDayCandidate = [...scored].sort(
      (a, b) => (a.stats.rate - b.stats.rate) || (b.stats.remaining - a.stats.remaining) || (b.stats.total - a.stats.total) || (a.dow - b.dow)
    )[0];
    const hasContrast = scored.length >= 2 && bestDay.stats.rate > weakDayCandidate.stats.rate;
    const weakDay = hasContrast ? weakDayCandidate : null;
    const pills = text('div', '', `insight-pills${hasContrast ? '' : ' is-single'}`);
    if (hasContrast) {
      pills.append(
        createInsightPill('is-best', '강점 요일', `${bestDay.label}요일 ${bestDay.stats.rate}%`, `완료 ${bestDay.stats.done}/${bestDay.stats.total}건 · 등록 ${bestDay.registered}건`),
        createInsightPill('is-weak', '취약 요일', `${weakDay.label}요일 ${weakDay.stats.rate}%`, `완료 ${weakDay.stats.done}/${weakDay.stats.total}건 · 등록 ${weakDay.registered}건`)
      );
    } else if (scored.length === 1) {
      pills.append(
        createInsightPill('is-best', '기록된 요일', `${bestDay.label}요일 ${bestDay.stats.rate}%`, `완료 ${bestDay.stats.done}/${bestDay.stats.total}건 · 등록 ${bestDay.registered}건`)
      );
    } else {
      pills.append(
        createInsightPill('is-neutral', '균형 패턴', `모든 기록 요일 ${bestDay.stats.rate}%`, `최다 완료 ${bestDay.label}요일 (${bestDay.stats.done}/${bestDay.stats.total}건)`)
      );
    }
    const weekdayStats = statistics(past.filter((item) => {
      const d = weekdayOf(item.date);
      return d >= 1 && d <= 5;
    }));
    const weekendStats = statistics(past.filter((item) => {
      const d = weekdayOf(item.date);
      return d === 0 || d === 6;
    }));
    const busiest = [...weekdayData].sort((a, b) => (b.registered - a.registered) || (a.dow - b.dow))[0];
    const noteParts = [];
    if (weekdayStats.total) noteParts.push(`평일 ${weekdayStats.rate}% (${weekdayStats.done}/${weekdayStats.total})`);
    noteParts.push(weekendStats.total ? `주말 ${weekendStats.rate}% (${weekendStats.done}/${weekendStats.total})` : '주말 완료 대상 없음');
    if (busiest && busiest.registered > 0) noteParts.push(`최다 등록 ${busiest.label}요일(${busiest.registered}건)`);
    insightEl.replaceChildren(pills, text('p', noteParts.join(' · '), 'insight-note'));
    const cols = weekdayData.map((d) => {
      const isBest = Boolean(hasContrast && bestDay && d.dow === bestDay.dow);
      const isWeak = Boolean(hasContrast && weakDay && d.dow === weakDay.dow);
      const classes = ['weekday-col'];
      if (d.dow === 0) classes.push('is-sun');
      if (d.dow === 6) classes.push('is-sat');
      if (isBest) classes.push('is-best');
      if (isWeak) classes.push('is-weak');
      if (d.stats.total === 0) classes.push('is-empty');
      const col = text('div', '', classes.join(' '));
      col.dataset.dow = String(d.dow);
      col.dataset.rate = d.stats.rate === null ? '' : String(d.stats.rate);
      col.dataset.done = String(d.stats.done);
      col.dataset.total = String(d.stats.total);
      col.dataset.registered = String(d.registered);
      col.dataset.skipped = String(d.stats.skipped);
      col.append(text('span', d.stats.rate === null ? '—' : `${d.stats.rate}%`, 'weekday-rate'));
      const track = text('div', '', 'weekday-bar-track');
      track.setAttribute('aria-hidden', 'true');
      const fill = text('span', '', `weekday-bar-fill ${rateTone(d.stats.rate)}`);
      fill.style.height = d.stats.rate ? `${d.stats.rate}%` : '0%';
      if (d.stats.rate > 0) fill.style.minHeight = '4px';
      track.append(fill);
      col.append(
        track,
        text('span', d.label, 'weekday-name'),
        text('span', d.stats.total ? `${d.stats.done}/${d.stats.total}` : `${d.registered}건`, 'weekday-count')
      );
      const aria = `${d.label}요일: ${d.stats.rate === null ? '완료 대상 없음' : `완료율 ${d.stats.rate}% (${d.stats.done}/${d.stats.total}건)`}, 등록 ${d.registered}건${d.stats.skipped ? `, 건너뜀 ${d.stats.skipped}건` : ''}${isBest ? ', 강점 요일' : isWeak ? ', 취약 요일' : ''}`;
      col.title = aria;
      col.setAttribute('aria-label', aria);
      return col;
    });
    chartEl.replaceChildren(...cols);
  }
  function renderDetail(rowsOverride) {
    const today = getToday();
    if (!selected) {
      const [yy, mm] = month.split('-');
      $('detailTitle').textContent = '날짜를 선택해 주세요';
      $('detailSummary').textContent = `${Number(yy)}년 ${Number(mm)}월`;
      $('detailProgress').hidden = true;
      $('detailProgress').replaceChildren();
      $('detailList').replaceChildren(
        text('li', '달력에서 날짜를 클릭하면 해당 날짜의 일정과 완료 내역을 확인할 수 있어요.', 'empty')
      );
      $('openDay').hidden = true;
      $('openDay').removeAttribute('href');
      return;
    }
    $('detailProgress').hidden = false;
    $('openDay').hidden = false;
    const rawRows = rowsOverride || rowsOn(selected);
    const rows = typeof api.sortSchedules === 'function' ? api.sortSchedules([...rawRows]) : rawRows;
    const stats = statistics(rows);
    $('detailTitle').textContent = DETAIL_DATE_FORMATTER.format(new Date(`${selected}T12:00:00+09:00`)) + (selected === today ? ' · 오늘' : '');
    $('detailSummary').textContent = selected > today ? `예정된 항목 ${rows.length}개 · 완료율 집계 전` : summary(stats);
    $('detailProgress').replaceChildren(progress(selected > today ? 0 : stats.rate));
    const detailNodes = [];
    rows.forEach((item) => {
      const li = document.createElement('li');
      if (item.important) li.classList.add('is-important');
      li.append(text('span', skipped(item) ? '↷' : eligible(item) ? item.done ? '✓' : '○' : item.type === 'reminder' ? '♧' : '—', eligible(item) && item.done ? 'done-mark' : 'type-mark'));
      if (item.important) {
        const star = text('span', '★', 'imp-mark');
        star.title = '중요 일정';
        li.append(star);
      }
      li.append(text('span', item.title, 'item-title'));
      const time = item.hasStartAt ? api.minutesToHhmm(item.startMin) + (item.hasEndAt ? `–${api.minutesToHhmm(item.endMin)}` : '') : '시간 미정';
      li.append(text('span', time, 'item-time'));
      li.setAttribute('aria-label', `${item.important ? '중요, ' : ''}${item.title}, ${time}, ${skipped(item) ? '건너뜀' : eligible(item) ? item.done ? '완료' : '미완료' : '완료 추적 제외'}`);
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
    selected = date || null;
    $('calendar').querySelectorAll('button').forEach((button) => {
      const active = Boolean(selected) && button.dataset.date === selected;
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
      const hasImportant = rows.some((r) => r.important && !skipped(r));
      const dow = (offset + day - 1) % 7;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `${dow === 0 ? 'sun' : dow === 6 ? 'sat' : ''} ${date > today ? 'future' : ''} ${date === today ? 'today' : ''} ${rows.length ? 'has-items' : 'is-empty'} ${hasImportant ? 'has-important' : ''}`.trim();
      button.dataset.date = date;
      const dayNumWrap = text('span', '', 'day-top-row');
      dayNumWrap.append(text('span', day, 'day-number'));
      if (hasImportant) {
        const star = text('span', '★', 'day-imp');
        star.title = '중요 일정 포함';
        star.setAttribute('aria-hidden', 'true');
        dayNumWrap.append(star);
      }
      button.append(dayNumWrap);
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
      button.setAttribute('aria-label', `${date}, ${hasImportant ? '중요 일정 포함, ' : ''}${date > today ? `예정 ${rows.length}개` : stat.total ? `${stat.total}개 중 ${stat.done}개 완료` : '완료 대상 없음'}`);
      if (date === today) button.setAttribute('aria-current', 'date');
      button.addEventListener('click', () => selectDay(date, rows));
      calendarNodes.push(button);
    }
    const trailing = (7 - (offset + days) % 7) % 7;
    for (let i = 0; i < trailing; i++) calendarNodes.push(text('div', '', 'blank'));
    $('calendar').replaceChildren(...calendarNodes);
    if (selected && !selected.startsWith(`${month}-`)) {
      selected = month === currentMonth ? today : null;
    }
    selectDay(selected, selected ? byDate.get(selected) || [] : []);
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
      const li = document.createElement('li');
      if (item.important) li.classList.add('is-important');
      const link = document.createElement('a');
      link.href = `./index.html?date=${item.date}`;
      link.append(text('span', item.date.slice(5).replace('-', '.'), 'date-chip'));
      if (item.important) {
        const star = text('span', '★', 'imp-mark');
        star.title = '중요 일정';
        link.append(star);
      }
      link.append(text('span', item.title, 'item-title'), text('span', '→', 'arrow'));
      const actions = text('div', '', 'report-actions');
      actions.append(actionButton('다른 날로 미루기', () => openAction(item, 'move')), actionButton('건너뛰기', () => openAction(item, 'skip')));
      link.setAttribute('aria-label', `${item.date} ${item.important ? '중요 ' : ''}${item.title}, 플래너 열기`);
      li.append(link, actions);
      overdueNodes.push(li);
    });
    $('overdueList').replaceChildren(...overdueNodes);
    renderRoutines(today, days);
    renderWeekdayPattern(past);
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
      if (mode === 'supabase' && typeof api.syncPrefsFromCloud === 'function') {
        await api.syncPrefsFromCloud().catch(() => null);
        if (id !== requestId) return;
        prefs = api.getPrefs();
      }
      // A single month never exceeds the local adapter's 31-day range limit.
      const last = lastDay(month);
      const [scheduleResult, routineResult] = await Promise.all([
        api.fetchSchedulesRange(`${month}-01`, last),
        typeof api.fetchRoutineTemplates === 'function'
          ? api.fetchRoutineTemplates().catch(() => [])
          : Promise.resolve([])
      ]);
      if (id !== requestId) return;
      items = scheduleResult;
      routineTemplates = Array.isArray(routineResult) ? routineResult : [];
      render();
      $('reportContent').hidden = false;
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
    month = value;selected = month === today.slice(0, 7) ? today : null;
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
