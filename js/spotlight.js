/* ===== spotlight.js — 聚焦搜索（接入应用真实数据） ===== */
window.Spotlight = (() => {
  let open = false;
  let results = [];
  let selected = 0;

  function apps() { return window.Apps.all(); }

  /* 应用不支持某个 API 时静默容错 */
  function run(fn) { try { fn(); } catch (e) { /* noop */ } }
  function safeList(fn) {
    try { const v = fn(); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }

  function lower(v) { return String(v == null ? '' : v).toLowerCase(); }
  function hit(text, q) { return lower(text).includes(lower(q)); }

  function dispatchAppMenu(id, action, detail) {
    run(() => window.dispatchEvent(new CustomEvent('app-menu', { detail: Object.assign({ id, action }, detail || {}) })));
  }

  /* ---------- 数据源：localStorage / AppData（全部容错） ---------- */
  function readLocalArray(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch (e) { return null; }
  }

  function readAppData(key) {
    try { return window.AppData ? window.AppData.load(key, null) : null; } catch (e) { return null; }
  }

  function relativeTime(ts) {
    const n = Number(ts);
    if (!isFinite(n) || !n) return '文稿';
    const diff = Date.now() - n;
    if (diff < 0) return '刚刚修改';
    const min = Math.floor(diff / 60000);
    if (min < 1) return '刚刚修改';
    if (min < 60) return `${min} 分钟前`;
    const h = Math.floor(min / 60);
    if (h < 24) return `${h} 小时前`;
    const d = Math.floor(h / 24);
    return d === 1 ? '昨天' : `${d} 天前`;
  }

  /* 备忘录：优先 localStorage `macos-notes`，首次运行未落盘时退回应用内存索引 */
  function noteItems(q) {
    const notes = readLocalArray('macos-notes');
    let rows = null;
    if (notes && notes.length) {
      rows = notes
        .filter(n => hit(n.title, q) || hit(n.body, q))
        .slice(0, 4)
        .map(n => ({
          id: n.id,
          title: n.title || '新建备忘录',
          preview: String(n.body || '').split('\n')[0] || '',
          date: n.date || '',
        }));
    } else if (window.Apps.notes && typeof window.Apps.notes.search === 'function') {
      rows = safeList(() => window.Apps.notes.search(q)).slice(0, 4);
    }
    return (rows || []).map(n => ({
      group: '备忘录',
      label: n.title || '新建备忘录',
      icon: 'notes',
      sub: `备忘录 · ${n.preview || n.date || ''}`,
      action: () => run(() => {
        const A = window.Apps.notes;
        if (!A) return;
        if (n.id && typeof A.openNote === 'function') A.openNote(n.id);
        else if (typeof A.open === 'function') A.open();
        else dispatchAppMenu('notes', 'open-note', { id: n.id || '' });
      }),
    }));
  }

  /* 提醒事项：localStorage `macos-reminders`，未落盘时退回应用内存索引 */
  function reminderItems(q) {
    const items = readLocalArray('macos-reminders');
    let rows = null;
    if (items && items.length) {
      rows = items
        .filter(r => hit(r.text, q))
        .slice(0, 4)
        .map(r => ({ text: r.text, list: r.list || '提醒事项', date: r.date || '', done: !!r.done }));
    } else if (window.Apps.reminders && typeof window.Apps.reminders.search === 'function') {
      rows = safeList(() => window.Apps.reminders.search(q)).slice(0, 4);
    }
    return (rows || []).map(r => ({
      group: '提醒事项',
      label: r.text,
      icon: 'reminders',
      sub: `提醒事项 · ${r.list}${r.date ? ' · ' + r.date : ''}${r.done ? ' · 已完成' : ''}`,
      action: () => run(() => {
        const A = window.Apps.reminders;
        if (!A) return;
        if (typeof A.openItem === 'function') A.openItem(r.text);
        else if (typeof A.open === 'function') A.open();
        else dispatchAppMenu('reminders', 'open-item', { text: r.text });
      }),
    }));
  }

  /* ---------- 日历事件：容错读取 AppData('calendar') / 应用事件字段 ---------- */
  function dateLabelOf(v) {
    if (v == null || v === '') return '';
    if (typeof v === 'string') {
      const m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (m) return `${+m[2]}月${+m[3]}日`;
      return v;
    }
    if (typeof v === 'number') {
      const d = new Date(v);
      return isNaN(d.getTime()) ? '' : `${d.getMonth() + 1}月${d.getDate()}日`;
    }
    if (typeof v === 'object') {
      if (v.year != null && v.month != null && v.day != null) return `${Number(v.month) + 1}月${v.day}日`;
      if (v.date) return dateLabelOf(v.date);
      if (v.when) return dateLabelOf(v.when);
    }
    return '';
  }

  /* 支持几种常见持久化结构：
     { events: { '2026-9-21': ['14:00 产品评审'] } }
     { events: [{ title, date }] }
     ['14:00 产品评审']（无日期）                                   */
  function calendarEvents() {
    const app = window.Apps && window.Apps.calendar;
    let source = null;
    if (app) {
      try {
        const g = app.getEvents || app.events || app.data;
        const v = typeof g === 'function' ? g() : g;
        if (v) source = v;
      } catch (e) { /* noop */ }
    }
    if (!source) source = readAppData('calendar');

    const out = [];
    const seen = new Set();
    const add = (title, date) => {
      const raw = String(title == null ? '' : title).trim();
      if (!raw) return;
      const m = raw.match(/^(\d{1,2}):(\d{2})\s*(.+)$/);
      const time = m ? `${m[1]}:${m[2]}` : '';
      const label = m ? (m[3] || raw) : raw;
      const k = `${date}|${raw}`;
      if (seen.has(k)) return;
      seen.add(k);
      out.push({ title: label, raw, time, date: date || '' });
    };

    const walk = (v, inheritedDate, depth) => {
      if (v == null || depth > 5) return;
      if (Array.isArray(v)) {
        v.forEach(item => {
          if (typeof item === 'string') {
            add(item, inheritedDate);
          } else if (item && typeof item === 'object') {
            const title = item.title || item.text || item.name || item.summary || item.label;
            const date = dateLabelOf(item.date || item.day || item.when || item.start || item.startDate) || inheritedDate;
            if (title) add(title, date);
            if (item.events && item.events !== v) walk(item.events, date, depth + 1);
          }
        });
        return;
      }
      if (typeof v === 'object') {
        if (v.events && typeof v.events === 'object') { walk(v.events, inheritedDate, depth + 1); return; }
        if (v.title || v.text || v.summary) {
          add(v.title || v.text || v.summary, dateLabelOf(v.date || v.when || v.start) || inheritedDate);
          return;
        }
        Object.keys(v).forEach(k => {
          const child = v[k];
          if (child == null) return;
          const m = String(k).match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
          if (m) walk(child, `${+m[2]}月${+m[3]}日`, depth + 1);
          else if (typeof child === 'object') walk(child, inheritedDate, depth + 1);
        });
      }
    };
    walk(source, '', 0);
    return out;
  }

  function calendarItems(q) {
    let hits = calendarEvents().filter(ev => hit(ev.title, q) || hit(ev.raw, q)).slice(0, 4);
    // 应用若暴露 search(q)，作为补充数据源
    if (!hits.length) {
      const app = window.Apps && window.Apps.calendar;
      if (app && typeof app.search === 'function') {
        const rs = safeList(() => app.search(q)).slice(0, 4);
        hits = rs.map(r => ({
          title: r.title || r.label || r.text || r.summary || '',
          raw: r.title || r.text || '',
          date: dateLabelOf(r.date || r.when || r.start) || (typeof r.date === 'string' ? r.date : ''),
          time: r.time || '',
        })).filter(h => h.title);
      }
    }
    return hits.map(ev => ({
      group: '日历',
      label: ev.title,
      icon: 'calendar',
      sub: `日历${ev.date ? ' · ' + ev.date : ''}${ev.time ? ' ' + ev.time : ''}`,
      action: () => run(() => {
        const A = window.Apps.calendar;
        if (!A) return;
        if (typeof A.openEvent === 'function') { A.openEvent(ev.raw); return; }
        if (typeof A.open === 'function') A.open();
        dispatchAppMenu('calendar', 'open-event', { title: ev.raw, date: ev.date });
      }),
    }));
  }

  /* ---------- 文本编辑文稿：AppData('textedit') ---------- */
  function textDocItems(q) {
    let docs = [];
    const data = readAppData('textedit');
    if (data && data.docs && typeof data.docs === 'object') {
      const order = Array.isArray(data.order) && data.order.length ? data.order : Object.keys(data.docs);
      docs = order.filter(n => data.docs[n]).map(n => {
        const d = data.docs[n] || {};
        return { name: n, content: String(d.content || ''), modified: d.modified || 0 };
      });
    }
    if (!docs.length && window.Apps.textedit && typeof window.Apps.textedit.recents === 'function') {
      docs = safeList(() => window.Apps.textedit.recents()).map(d => ({
        name: d.name, content: String(d.content || ''), modified: d.modified || 0,
      }));
    }
    return docs
      .filter(d => hit(d.name, q) || hit(d.content, q))
      .slice(0, 4)
      .map(d => ({
        group: '文本编辑',
        label: d.name,
        icon: 'textedit',
        sub: `文本编辑 · ${relativeTime(d.modified)}`,
        action: () => run(() => {
          const A = window.Apps.textedit;
          if (A && typeof A.open === 'function') {
            A.open({ name: d.name, content: d.content });
          } else {
            dispatchAppMenu('textedit', 'open-doc', { name: d.name });
          }
        }),
      }));
  }

  /* ---------- 搜索主流程 ---------- */
  function search(q) {
    q = q.trim();
    if (!q) return [];
    const out = [];
    const S = window.Store;

    // 计算器（结果置顶）
    if (S.get('spotlightCalc')) {
      const val = U.safeCalc(q);
      if (val !== null && /[\d)]/.test(q) && /[+\-*/^%]/.test(q)) {
        out.push({
          group: '计算器',
          label: `${q} = ${val.toLocaleString()}`,
          icon: 'calculator',
          sub: '计算',
          action: () => window.Notifications.showToast('计算结果', `${q} = ${val.toLocaleString()}`, 'calculator'),
        });
      }
    }

    // 应用程序
    if (S.get('spotlightApps')) {
      apps()
        .filter(a => hit(a.name, q) || hit(a.id, q))
        .slice(0, 5)
        .forEach(a => out.push({
          group: '应用程序',
          label: a.name,
          icon: a.icon,
          action: () => run(() => a.open()),
          sub: '应用',
        }));
    }

    // 系统设置项
    const settingHits = [
      { kw: ['亮度', 'brightness'], label: '亮度', open: () => window.Apps.settings.open('displays') },
      { kw: ['声音', 'volume', '音量'], label: '声音', open: () => window.Apps.settings.open('sound') },
      { kw: ['壁纸', 'wallpaper', '桌面'], label: '桌面与屏幕保护程序', open: () => window.Apps.settings.open('wallpaper') },
      { kw: ['蓝牙', 'bluetooth'], label: '蓝牙', open: () => window.Apps.settings.open('bluetooth') },
      { kw: ['wifi', 'Wi-Fi', '网络'], label: 'Wi-Fi', open: () => window.Apps.settings.open('wifi') },
      { kw: ['外观', '深色', 'dark', '浅色'], label: '外观', open: () => window.Apps.settings.open('appearance') },
      { kw: ['siri'], label: 'Siri 与聚焦', open: () => window.Apps.settings.open('siri') },
      { kw: ['聚焦', 'spotlight'], label: '聚焦', open: () => window.Apps.settings.open('spotlight') },
      { kw: ['关于', '本机', '系统信息'], label: '关于本机', open: () => window.Apps.about.open() },
    ];
    settingHits.filter(s => s.kw.some(k => hit(k, q) || hit(q, k)))
      .slice(0, 3)
      .forEach(s => out.push({
        group: '系统设置',
        label: s.label,
        icon: 'settings',
        action: s.open,
        sub: '设置',
      }));

    // 应用真实数据：备忘录 / 提醒事项 / 日历 / 文本编辑
    out.push(...safeList(() => noteItems(q)));
    out.push(...safeList(() => reminderItems(q)));
    out.push(...safeList(() => calendarItems(q)));
    out.push(...safeList(() => textDocItems(q)));

    // 文件（访达按名称索引）
    if (window.Apps.finder && typeof window.Apps.finder.search === 'function') {
      safeList(() => window.Apps.finder.search(q)).forEach(f => out.push({
        group: '文稿',
        label: f.name,
        sub: f.dir,
        icon: f.kind === '文件夹' ? 'folder' : f.kind === '图像' ? 'image' : f.kind === '音频' ? 'audio' : 'file',
        action: () => run(() => window.Apps.finder.open(f.dir)),
      }));
    }

    // 结果上限 11 条 + 网络搜索固定收尾（空结果时仍可"在 Safari 中搜索"）
    const list = out.slice(0, 11);
    if (S.get('spotlightWeb')) {
      list.push({
        group: '网站',
        label: `在 Safari 中搜索"${q}"`,
        icon: 'safari',
        sub: '网络',
        action: () => run(() => window.Apps.safari.open(q)),
      });
    }
    return list;
  }

  /* 统一维护选中态（键盘上下键 / 鼠标悬停共用，跨分组正确） */
  function select(idx) {
    if (!results.length) { selected = 0; return; }
    selected = U.clamp(idx, 0, results.length - 1);
    const box = document.getElementById('spotlight-results');
    const items = box.querySelectorAll('.spot-item');
    items.forEach((el, j) => {
      const on = j === selected;
      el.classList.toggle('active', on);
      if (on) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function render() {
    const box = document.getElementById('spotlight-results');
    box.innerHTML = '';
    const input = document.getElementById('spotlight-input');
    const query = input.value;
    results = search(query);
    selected = 0;
    box.scrollTop = 0;

    if (!query.trim()) {
      box.appendChild(U.el('div', { class: 'spot-empty' },
        U.el('div', { class: 'se-title', text: '聚焦搜索' }),
        U.el('div', { text: '搜索应用、备忘录、提醒事项、日历与文稿' }),
      ));
      return;
    }

    if (!results.length) {
      box.appendChild(U.el('div', { class: 'spot-empty' },
        U.el('div', { class: 'se-title', text: '没有找到结果' }),
        U.el('div', { text: '试试搜索应用名称、备忘录内容或提醒事项' }),
      ));
      return;
    }

    let lastGroup = '';
    results.forEach((r, i) => {
      if (r.group !== lastGroup) {
        lastGroup = r.group;
        box.appendChild(U.el('div', { class: 'spot-group-title', text: r.group }));
      }
      const item = U.el('div', {
        class: `spot-item${i === selected ? ' active' : ''}`,
      },
        U.el('div', { class: 'si-ico', html: window.Icons.get(r.icon) || '' }),
        U.el('span', { class: 'si-label', text: r.label }),
        U.el('span', { class: 'si-sub', text: r.sub || '' }),
      );
      item.addEventListener('click', () => { hide(); r.action(); });
      item.addEventListener('mouseenter', () => select(i));
      box.appendChild(item);
    });
  }

  function show() {
    if (open) return;
    open = true;
    document.getElementById('spotlight').classList.remove('hidden');
    const input = document.getElementById('spotlight-input');
    input.value = '';
    render();
    setTimeout(() => input.focus(), 20);
  }

  function hide() {
    if (!open) return;
    open = false;
    document.getElementById('spotlight').classList.add('hidden');
    const input = document.getElementById('spotlight-input');
    if (document.activeElement === input) input.blur();
  }

  function toggle() { open ? hide() : show(); }

  function init() {
    // 底部快捷键提示条
    const box = document.querySelector('#spotlight .spot-box');
    if (box && !box.querySelector('.spot-hint')) {
      box.appendChild(U.el('div', {
        class: 'spot-hint',
        html: '<span><kbd>↑</kbd> <kbd>↓</kbd> 选择</span><span><kbd>↩</kbd> 打开</span><span><kbd>esc</kbd> 关闭</span><span class="sh-label">聚焦搜索</span>',
      }));
    }

    const input = document.getElementById('spotlight-input');
    input.addEventListener('input', render);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); hide(); }
      else if (e.key === 'ArrowDown') {
        e.preventDefault();
        select(selected + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        select(selected - 1);
      } else if (e.key === 'Enter') {
        if (results[selected]) {
          const r = results[selected];
          hide();
          r.action();
        }
      }
    });
    document.getElementById('spotlight').addEventListener('click', (e) => {
      if (e.target.id === 'spotlight') hide();
    });
    document.getElementById('mb-search').addEventListener('click', (e) => {
      e.stopPropagation();
      toggle();
    });
  }

  return { init, show, hide, toggle, search };
})();
