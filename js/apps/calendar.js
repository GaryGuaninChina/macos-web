/* ===== apps/calendar.js — 日历（事件 CRUD + 持久化 + 日/周/月/年视图） ===== */
window.Apps = window.Apps || {};

(() => {
  const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
  const WEEK_LONG = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

  function key(y, m, d) { return `${y}-${m}-${d}`; }
  function uid() { return 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---------- 持久化（AppData） ---------- */
  function seedEvents() {
    const events = {};
    const now = new Date();
    const add = (dayOffset, time, title) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset);
      const k = key(d.getFullYear(), d.getMonth(), d.getDate());
      (events[k] = events[k] || []).push({ id: uid() + dayOffset, title, time });
    };
    add(0, '14:00', '产品评审');
    add(0, '19:30', '晚餐');
    add(1, '10:00', '设计走查');
    add(2, '15:00', '周会');
    add(3, '09:30', '牙医预约');
    add(5, '11:00', '发布上线');
    add(7, '20:00', '团队聚餐');
    return { events };
  }

  const STORE = window.AppData
    ? window.AppData.makeStore('calendar', seedEvents())
    : { get: () => seedEvents(), set() {}, update(fn) { fn(this.get()); } };

  function data() {
    const d = STORE.get();
    return d && typeof d === 'object' ? d : { events: {} };
  }

  function eventsMap() {
    const m = data().events;
    return m && typeof m === 'object' ? m : {};
  }

  function mutateEvents(fn) {
    const d = data();
    if (!d.events || typeof d.events !== 'object') d.events = {};
    fn(d.events);
    STORE.set(d);
  }

  function normalizeTime(t) {
    if (!t) return '';
    const m = String(t).trim().match(/^(\d{1,2}):(\d{2})/);
    if (!m) return '';
    const h = U.clamp(+m[1], 0, 23);
    return `${String(h).padStart(2, '0')}:${m[2]}`;
  }

  function timeValue(ev) { return normalizeTime(ev.time); }

  function cmpEvents(a, b) {
    const ta = timeValue(a), tb = timeValue(b);
    if (ta && tb) return ta.localeCompare(tb);
    if (ta) return -1;
    if (tb) return 1;
    return 0;
  }

  function eventsOf(y, m, d) {
    return (eventsMap()[key(y, m, d)] || []).slice().sort(cmpEvents);
  }

  function addEventTo(y, m, d, title, time) {
    const ev = { id: uid(), title: String(title || '').trim() || '新日程', time: normalizeTime(time) };
    mutateEvents((map) => {
      const k = key(y, m, d);
      (map[k] = map[k] || []).push(ev);
      map[k].sort(cmpEvents);
    });
    return ev;
  }

  function updateEvent(y, m, d, id, patch) {
    mutateEvents((map) => {
      const k = key(y, m, d);
      const list = map[k] || [];
      const i = list.findIndex(e => e.id === id);
      if (i >= 0) list[i] = { ...list[i], ...patch, time: normalizeTime(patch.time ?? list[i].time) };
      map[k] = list.sort(cmpEvents);
    });
  }

  function deleteEvent(y, m, d, id) {
    mutateEvents((map) => {
      const k = key(y, m, d);
      map[k] = (map[k] || []).filter(e => e.id !== id);
      if (!map[k].length) delete map[k];
    });
  }

  /* ---------- 视图状态 ---------- */
  const state = {
    winId: null,
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
    view: '月',
    selectedDay: new Date().getDate(),
    dir: null,
  };

  function eventHour(ev) {
    const t = timeValue(ev);
    if (!t) return 12;
    const [h, mi] = t.split(':').map(Number);
    return h + (mi || 0) / 60;
  }

  function weekDays(y, m, d) {
    const base = new Date(y, m, d);
    const start = new Date(base);
    start.setDate(base.getDate() - base.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      return day;
    });
  }

  function shiftMonth(delta) {
    state.month += delta;
    if (state.month < 0) { state.month = 11; state.year -= 1; }
    else if (state.month > 11) { state.month = 0; state.year += 1; }
    state.dir = delta > 0 ? 'next' : 'prev';
    render();
  }

  function goToday() {
    const now = new Date();
    state.year = now.getFullYear();
    state.month = now.getMonth();
    state.selectedDay = now.getDate();
    state.dir = null;
    render();
  }

  /* ============================================================
     事件弹层（轻量玻璃 popover：编辑 / 详情）
     ============================================================ */
  let activePop = null;
  let popKeyHandler = null;
  let popScrollHandler = null;

  function closePopover(immediate) {
    if (!activePop) return;
    const { back, pop } = activePop;
    activePop = null;
    if (popKeyHandler) { document.removeEventListener('keydown', popKeyHandler, true); popKeyHandler = null; }
    if (popScrollHandler) { popScrollHandler.el.removeEventListener('scroll', popScrollHandler.fn); popScrollHandler = null; }
    if (immediate) { back.remove(); pop.remove(); return; }
    back.style.opacity = '0';
    pop.classList.add('closing');
    setTimeout(() => { back.remove(); pop.remove(); }, 140);
  }

  function mountPopover(anchorEl, pop, opts = {}) {
    closePopover(true);
    const wrap = document.querySelector('.cal-wrap');
    if (!wrap) return;
    const back = U.el('div', { class: 'cal-pop-back', onClick: () => closePopover() });
    pop.style.visibility = 'hidden';
    wrap.appendChild(back);
    wrap.appendChild(pop);

    const wr = wrap.getBoundingClientRect();
    const ar = anchorEl && anchorEl.getBoundingClientRect ? anchorEl.getBoundingClientRect() : wr;
    const pr = pop.getBoundingClientRect();
    let left = ar.left - wr.left;
    let top = ar.bottom - wr.top + 6;
    if (top + pr.height > wr.height - 10) top = Math.max(10, ar.top - wr.top - pr.height - 6);
    left = U.clamp(left, 10, Math.max(10, wr.width - pr.width - 10));
    top = U.clamp(top, 10, Math.max(10, wr.height - pr.height - 10));
    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(top) + 'px';
    pop.style.visibility = '';
    activePop = { back, pop };

    popKeyHandler = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); closePopover(); }
    };
    document.addEventListener('keydown', popKeyHandler, true);
    const scroller = wrap.querySelector('.cal-scroll');
    if (scroller) {
      popScrollHandler = { el: scroller, fn: () => closePopover() };
      scroller.addEventListener('scroll', popScrollHandler.fn, { passive: true });
    }
    if (opts.focus) setTimeout(() => { try { opts.focus(); } catch (e) {} }, 30);
  }

  function popHead(dateEl, onClose) {
    return U.el('div', { class: 'cal-pop-head' },
      U.el('div', { class: 'cal-pop-date', text: dateEl }),
      U.el('button', { class: 'cal-pop-x', text: '✕', title: '关闭（Esc）', onClick: onClose }),
    );
  }

  function openEventEditor(anchorEl, y, m, d, ev) {
    const isEdit = !!ev;
    const titleInput = U.el('input', {
      class: 'cal-pop-input', type: 'text', placeholder: '添加标题',
      value: isEdit ? ev.title : '',
    });
    const timeInput = U.el('input', {
      class: 'cal-pop-input cal-pop-time', type: 'time',
      value: isEdit ? timeValue(ev) : '',
    });

    const submit = () => {
      const title = titleInput.value.trim();
      const time = timeInput.value;
      if (!title) { titleInput.focus(); return; }
      if (isEdit) {
        updateEvent(y, m, d, ev.id, { title, time });
        window.Notifications.toast('日历', `已更新日程“${title}”`, 'calendar');
      } else {
        addEventTo(y, m, d, title, time);
        window.Notifications.toast('日历', `已创建日程“${title}”`, 'calendar');
      }
      if (state.view === '月') state.selectedDay = d;
      closePopover(true);
      render();
    };

    const pop = U.el('div', { class: 'cal-pop cal-pop-editor' },
      popHead(`${m + 1}月${d}日 ${WEEK_LONG[new Date(y, m, d).getDay()]}`, () => closePopover()),
      U.el('div', { class: 'cal-pop-body' },
        U.el('label', { class: 'cal-pop-label', text: '标题' }),
        titleInput,
        U.el('label', { class: 'cal-pop-label', text: '时间' }),
        U.el('div', { class: 'cal-pop-row' }, timeInput,
          U.el('span', { class: 'cal-pop-hint', text: '可留空（全天）' })),
      ),
      U.el('div', { class: 'cal-pop-actions' },
        isEdit ? U.el('button', {
          class: 'cal-pop-btn danger', text: '移除',
          onClick: () => {
            deleteEvent(y, m, d, ev.id);
            closePopover(true);
            render();
            window.Notifications.toast('日历', `已移除日程“${ev.title}”`, 'calendar');
          },
        }) : U.el('span'),
        U.el('div', { class: 'cal-pop-spacer' }),
        U.el('button', { class: 'cal-pop-btn', text: '取消', onClick: () => closePopover() }),
        U.el('button', { class: 'cal-pop-btn primary', text: '保存', onClick: submit }),
      ),
    );

    titleInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
    });
    timeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
    });

    mountPopover(anchorEl, pop, {
      focus: () => { titleInput.focus(); titleInput.select(); },
    });
  }

  function openEventDetail(anchorEl, y, m, d, ev) {
    const pop = U.el('div', { class: 'cal-pop cal-pop-detail' },
      popHead(`${m + 1}月${d}日 ${WEEK_LONG[new Date(y, m, d).getDay()]}`, () => closePopover()),
      U.el('div', { class: 'cal-pop-body' },
        U.el('div', { class: 'cal-pop-ev-title', text: ev.title }),
        U.el('div', { class: 'cal-pop-ev-meta', text: `${y}年${m + 1}月${d}日 · ${timeValue(ev) || '全天'}` }),
      ),
      U.el('div', { class: 'cal-pop-actions' },
        U.el('button', {
          class: 'cal-pop-btn danger', text: '删除',
          onClick: () => {
            deleteEvent(y, m, d, ev.id);
            closePopover(true);
            render();
            window.Notifications.toast('日历', `已删除日程“${ev.title}”`, 'calendar');
          },
        }),
        U.el('div', { class: 'cal-pop-spacer' }),
        U.el('button', { class: 'cal-pop-btn', text: '关闭', onClick: () => closePopover() }),
        U.el('button', {
          class: 'cal-pop-btn primary', text: '编辑',
          onClick: () => openEventEditor(anchorEl, y, m, d, ev),
        }),
      ),
    );
    mountPopover(anchorEl, pop);
  }

  function newEventAt(anchorEl, y, m, d) {
    openEventEditor(anchorEl, y, m, d, null);
  }

  /* ---------- 月视图 ---------- */
  function renderMonth(container) {
    const month = U.el('div', { class: 'cal-month' });
    const headRow = U.el('div', { class: 'cal-month-head' });
    const grid = U.el('div', { class: 'cal-month-body' });
    const today = new Date();
    const first = new Date(state.year, state.month, 1).getDay();
    const days = new Date(state.year, state.month + 1, 0).getDate();
    const prevDays = new Date(state.year, state.month, 0).getDate();

    WEEK.forEach(d => headRow.appendChild(U.el('div', { class: 'cal-dow', text: d })));

    const selectDay = (cell, d) => {
      state.selectedDay = d;
      grid.querySelectorAll('.cal-cell.sel').forEach(c => c.classList.remove('sel'));
      cell.classList.add('sel');
    };

    // 上月补位（点击可跳转）
    for (let i = 0; i < first; i++) {
      const d = prevDays - first + 1 + i;
      const cell = U.el('div', { class: 'cal-cell dim', text: String(d) });
      cell.addEventListener('click', () => shiftMonth(-1));
      cell.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        const dt = new Date(state.year, state.month - 1, d);
        newEventAt(cell, dt.getFullYear(), dt.getMonth(), dt.getDate());
      });
      grid.appendChild(cell);
    }

    // 本月
    for (let d = 1; d <= days; d++) {
      const isToday = today.getFullYear() === state.year && today.getMonth() === state.month && today.getDate() === d;
      const evs = eventsOf(state.year, state.month, d);
      const cell = U.el('div', {
        class: `cal-cell ${isToday ? 'today' : ''} ${state.selectedDay === d ? 'sel' : ''}`,
      },
        U.el('div', { class: 'cal-num', text: String(d) }),
      );

      evs.slice(0, 2).forEach(ev => {
        const chip = U.el('div', {
          class: 'cal-event',
          text: ev.time ? `${ev.time} ${ev.title}` : ev.title,
          title: `${state.month + 1}月${d}日 ${ev.time || '全天'} · ${ev.title}`,
        });
        chip.addEventListener('click', (e2) => {
          e2.stopPropagation();
          selectDay(cell, d);
          openEventDetail(chip, state.year, state.month, d, ev);
        });
        cell.appendChild(chip);
      });
      if (evs.length > 2) {
        cell.appendChild(U.el('div', { class: 'cal-more', text: `+${evs.length - 2} 项` }));
      }

      cell.addEventListener('click', () => selectDay(cell, d));
      cell.addEventListener('dblclick', () => newEventAt(cell, state.year, state.month, d));
      grid.appendChild(cell);
    }

    // 下月补位
    const total = first + days;
    const remaining = (7 - total % 7) % 7;
    for (let i = 1; i <= remaining; i++) {
      const cell = U.el('div', { class: 'cal-cell dim', text: String(i) });
      cell.addEventListener('click', () => shiftMonth(1));
      cell.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        const dt = new Date(state.year, state.month + 1, i);
        newEventAt(cell, dt.getFullYear(), dt.getMonth(), dt.getDate());
      });
      grid.appendChild(cell);
    }
    month.appendChild(headRow);
    month.appendChild(grid);
    container.appendChild(month);
  }

  /* ---------- 周 / 日视图 ---------- */
  function renderWeek(container, singleDay = false) {
    const today = new Date();
    const days = singleDay
      ? [new Date(state.year, state.month, state.selectedDay)]
      : weekDays(state.year, state.month, state.selectedDay);
    const hours = Array.from({ length: 15 }, (_, i) => i + 8); // 8:00–22:00

    const grid = U.el('div', {
      class: 'cal-week',
      style: { gridTemplateColumns: `52px repeat(${days.length}, 1fr)` },
    });

    // 表头
    grid.appendChild(U.el('div', { class: 'cal-week-corner' }));
    days.forEach(d => {
      const isToday = d.toDateString() === today.toDateString();
      const dayHead = U.el('div', { class: `cal-week-day ${isToday ? 'today' : ''}` },
        U.el('div', { class: 'cal-week-dow', text: `周${WEEK[d.getDay()]}` }),
        U.el('div', { class: 'cal-week-num', text: String(d.getDate()) }),
      );
      dayHead.addEventListener('dblclick', () => newEventAt(dayHead, d.getFullYear(), d.getMonth(), d.getDate()));
      grid.appendChild(dayHead);
    });

    // 时间格
    hours.forEach(h => {
      grid.appendChild(U.el('div', { class: 'cal-time', text: `${String(h).padStart(2, '0')}:00` }));
      days.forEach(d => {
        const isToday = d.toDateString() === today.toDateString();
        const evs = eventsOf(d.getFullYear(), d.getMonth(), d.getDate());
        const cellEvents = evs.filter(ev => Math.floor(eventHour(ev)) === h);
        const cell = U.el('div', { class: `cal-slot ${isToday ? 'today-col' : ''}` });
        cell.addEventListener('dblclick', () => newEventAt(cell, d.getFullYear(), d.getMonth(), d.getDate()));
        cellEvents.forEach(ev => {
          const chip = U.el('div', { class: 'cal-event', text: ev.title, title: `${ev.time} ${ev.title}` });
          chip.addEventListener('click', (e2) => {
            e2.stopPropagation();
            openEventDetail(chip, d.getFullYear(), d.getMonth(), d.getDate(), ev);
          });
          cell.appendChild(chip);
        });
        grid.appendChild(cell);
      });
    });
    container.appendChild(grid);
  }

  /* ---------- 年视图 ---------- */
  function renderYear(container) {
    const wrap = U.el('div', { class: 'cal-year' });
    const today = new Date();

    for (let m = 0; m < 12; m++) {
      const isThisMonth = m === today.getMonth() && state.year === today.getFullYear();
      const mini = U.el('div', {
        class: `cal-mini ${isThisMonth ? 'this-month' : ''}`,
        title: `查看 ${state.year}年${m + 1}月`,
        onClick: () => { state.month = m; state.view = '月'; state.dir = null; render(); },
      },
        U.el('div', { class: 'cal-mini-title', text: `${m + 1}月` }),
      );
      const g = U.el('div', { class: 'cal-mini-grid' });
      WEEK.forEach(d => g.appendChild(U.el('div', { class: 'cal-mini-dow', text: d })));

      const first = new Date(state.year, m, 1).getDay();
      const days = new Date(state.year, m + 1, 0).getDate();
      for (let i = 0; i < first; i++) g.appendChild(U.el('div', {}));
      for (let d = 1; d <= days; d++) {
        const isToday = state.year === today.getFullYear() && m === today.getMonth() && d === today.getDate();
        const count = eventsOf(state.year, m, d).length;
        g.appendChild(U.el('div', {
          class: `cal-mini-day ${isToday ? 'today' : ''} ${count ? 'has-ev' : ''}`,
          text: String(d),
          title: count ? `${m + 1}月${d}日 · ${count} 个日程` : '',
        }));
      }
      mini.appendChild(g);
      wrap.appendChild(mini);
    }
    container.appendChild(wrap);
  }

  /* ---------- 主渲染 ---------- */
  function render() {
    const body = window.WM.getBody(state.winId);
    if (!body) return;
    const dir = state.dir;
    state.dir = null;
    closePopover(true);
    body.innerHTML = '';

    const titleText = state.view === '年'
      ? `${state.year}年`
      : state.view === '周'
        ? `${state.year}年${state.month + 1}月 · 本周`
        : state.view === '日'
          ? `${state.year}年${state.month + 1}月${state.selectedDay}日`
          : `${state.year}年${state.month + 1}月`;

    const head = U.el('div', { class: 'cal-head' },
      U.el('div', { class: 'cal-title', text: titleText }),
      U.el('div', { class: 'cal-nav' },
        U.el('button', {
          text: '‹', title: '上一页',
          onClick: () => {
            if (state.view === '年') { state.year -= 1; state.dir = 'prev'; render(); }
            else if (state.view === '周') { state.selectedDay -= 7; state.dir = 'prev'; render(); }
            else if (state.view === '日') { state.selectedDay -= 1; state.dir = 'prev'; render(); }
            else shiftMonth(-1);
          },
        }),
        U.el('button', { class: 'cal-today-btn', text: '今天', onClick: goToday }),
        U.el('button', {
          text: '›', title: '下一页',
          onClick: () => {
            if (state.view === '年') { state.year += 1; state.dir = 'next'; render(); }
            else if (state.view === '周') { state.selectedDay += 7; state.dir = 'next'; render(); }
            else if (state.view === '日') { state.selectedDay += 1; state.dir = 'next'; render(); }
            else shiftMonth(1);
          },
        }),
      ),
      U.el('div', { class: 'cal-head-tools' },
        U.el('button', {
          class: 'mac-btn', text: '＋', title: '新建日程',
          onClick: (e) => newEventAt(e.currentTarget, state.year, state.month, state.selectedDay),
        }),
        U.el('div', { class: 'mac-seg' },
          ...['日', '周', '月', '年'].map(v => U.el('button', {
            text: v,
            class: state.view === v ? 'on' : '',
            onClick: () => {
              if (state.view === v) return;
              state.view = v;
              state.dir = null;
              render();
            },
          })),
        ),
      ),
    );

    const scroll = U.el('div', { class: 'cal-scroll' });
    const view = U.el('div', { class: `cal-view ${dir ? 'dir-' + dir : ''}` });
    if (state.view === '月') renderMonth(view);
    else if (state.view === '周') renderWeek(view, false);
    else if (state.view === '日') renderWeek(view, true);
    else renderYear(view);
    scroll.appendChild(view);

    const foot = U.el('div', { class: 'cal-foot' },
      U.el('span', {
        text: state.view === '月'
          ? '双击日期格新建日程 · 点击事件查看详情'
          : state.view === '年'
            ? '点击月份进入月视图 · 有日程的日期带圆点'
            : '双击空白格新建日程 · 点击事件查看详情',
      }),
    );

    body.appendChild(U.el('div', { class: 'cal-wrap' }, head, scroll, foot));
  }

  function open() {
    if (state.winId && window.WM.exists(state.winId)) {
      window.WM.focus(state.winId);
      render();
      return;
    }
    state.winId = window.WM.create({
      title: '日历',
      app: 'calendar',
      width: 900, height: 600,
      minWidth: 620, minHeight: 420,
      icon: 'calendar',
      onClose: () => { state.winId = null; closePopover(true); },
    });
    render();
    const w = window.WM.windows.get(state.winId);
    if (w) w.el.addEventListener('win-resize', () => closePopover(true));
  }

  window.Apps.calendar = {
    open,
    addEvent(title, when = new Date()) {
      const m = String(title || '').match(/^(\d{1,2}:\d{2})\s*(.*)$/);
      const time = m ? m[1] : `${String(when.getHours()).padStart(2, '0')}:${String(when.getMinutes()).padStart(2, '0')}`;
      const titleText = m ? (m[2] || '新日程') : String(title || '新日程');
      addEventTo(when.getFullYear(), when.getMonth(), when.getDate(), titleText, time);
      if (state.winId && window.WM.exists(state.winId)) render();
      return when;
    },
  };
})();
