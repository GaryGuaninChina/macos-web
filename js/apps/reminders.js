/* ===== apps/reminders.js — 提醒事项 ===== */
window.Apps = window.Apps || {};

(() => {
  const defaultReminders = [
    { id: 'r1', text: '提交项目提案', done: false, list: '工作', date: '今天' },
    { id: 'r2', text: '回复客户邮件', done: true, list: '工作', date: '昨天' },
    { id: 'r3', text: '买牛奶和面包', done: false, list: '个人', date: '今天' },
    { id: 'r4', text: '预约牙医', done: false, list: '个人', date: '明天' },
    { id: 'r5', text: '健身房 6 点', done: false, list: '健身', date: '今天' },
    { id: 'r6', text: '阅读《设计中的设计》30 分钟', done: false, list: '阅读', date: '每天' },
    { id: 'r7', text: '整理桌面', done: true, list: '个人', date: '上周' },
  ];

  let items = JSON.parse(localStorage.getItem('macos-reminders') || 'null') || defaultReminders;
  const state = { winId: null, list: '今天', flashId: null };

  function save() {
    try { localStorage.setItem('macos-reminders', JSON.stringify(items)); } catch (e) {}
  }

  const lists = [
    { name: '今天', icon: 'today', color: '#0a84ff' },
    { name: '计划', icon: 'plan', color: '#ff9500' },
    { name: '所有', icon: 'all', color: '#8e8e93' },
    { name: '已完成', icon: 'done', color: '#34c759' },
    { name: '工作', icon: 'work', color: '#5e5ce6' },
    { name: '个人', icon: 'personal', color: '#ff2d55' },
    { name: '健身', icon: 'fitness', color: '#30d158' },
    { name: '阅读', icon: 'reading', color: '#af52de' },
  ];
  const listColors = ['#ff3b30', '#ff9500', '#ffd60a', '#34c759', '#0a84ff', '#5e5ce6', '#af52de', '#ff2d55'];

  /* AppKit 风格内联 SVG 列表图标（白色线稿，放在彩色圆角块内） */
  const LIST_ICONS = {
    today: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3.2" width="11" height="10.3" rx="2.2"/><path d="M2.5 6.3h11M5.4 1.9v2.6M10.6 1.9v2.6M5.4 9.2h1.6M9 9.2h1.6M5.4 11.5h1.6"/></svg>',
    plan: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3.2" width="11" height="10.3" rx="2.2"/><path d="M2.5 6.3h11M5.4 1.9v2.6M10.6 1.9v2.6"/><circle cx="8" cy="10" r="1.3" fill="currentColor" stroke="none"/></svg>',
    all: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4.4 4.2h8.4M4.4 8h8.4M4.4 11.8h8.4"/><circle cx="2.6" cy="4.2" r=".9" fill="currentColor" stroke="none"/><circle cx="2.6" cy="8" r=".9" fill="currentColor" stroke="none"/><circle cx="2.6" cy="11.8" r=".9" fill="currentColor" stroke="none"/></svg>',
    done: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.8 8.4l3.2 3.2 7.2-7.2"/></svg>',
    work: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="12" height="8" rx="1.8"/><path d="M5.6 5V3.9c0-.5.4-.9.9-.9h3c.5 0 .9.4.9.9V5M2 8.2h12M6.8 8.2v1.6h2.4V8.2"/></svg>',
    personal: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="5.4" r="2.6"/><path d="M2.9 13.2c.4-2.6 2.6-4.1 5.1-4.1s4.7 1.5 5.1 4.1"/></svg>',
    fitness: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13.1S2.6 9.9 2.6 6.4a2.8 2.8 0 0 1 5.4-1.1A2.8 2.8 0 0 1 13.4 6.4c0 3.5-5.4 6.7-5.4 6.7z"/></svg>',
    reading: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3.3C6.6 2.2 4.6 2 2.6 2.3v9.9c2-.3 4 .1 5.4 1.2 1.4-1.1 3.4-1.5 5.4-1.2V2.3C11.4 2 9.4 2.2 8 3.3zM8 3.3v10.1"/></svg>',
    list: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M5.6 4.2h7.2M5.6 8h7.2M5.6 11.8h7.2"/><circle cx="3" cy="4.2" r=".9" fill="currentColor" stroke="none"/><circle cx="3" cy="8" r=".9" fill="currentColor" stroke="none"/><circle cx="3" cy="11.8" r=".9" fill="currentColor" stroke="none"/></svg>',
  };
  const INFO_ICON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="8" cy="8" r="5.9"/><path d="M8 7.2v4M8 4.9v.2"/></svg>';

  function getItems() {
    if (state.list === '所有') return items;
    if (state.list === '已完成') return items.filter(i => i.done);
    if (state.list === '今天') return items.filter(i => i.date === '今天');
    return items.filter(i => i.list === state.list);
  }

  const CHECK_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true">' +
    '<circle class="ring" cx="10" cy="10" r="8.6"/>' +
    '<path class="tick" d="M5.7 10.4l2.9 2.9 5.8-6.1"/></svg>';

  function render() {
    const body = window.WM.getBody(state.winId);
    if (!body) return;
    const prevScroll = body.querySelector('.rem-list')?.scrollTop || 0;
    body.innerHTML = '';

    /* ---------- 侧栏 ---------- */
    const side = U.el('div', { class: 'app-sidebar rem-side' });
    side.appendChild(U.el('div', {
      class: 'sb-title',
      style: { display: 'flex', alignItems: 'center' },
    },
      U.el('span', { text: '我的列表' }),
      U.el('div', {
        class: 'rem-new-list',
        style: { marginLeft: 'auto' },
        html: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>',
        title: '新建列表',
        onClick: () => {
          const name = prompt('新建列表名称：', '');
          if (!name) return;
          const color = listColors[lists.length % listColors.length];
          lists.push({ name, icon: 'list', color });
          state.list = name;
          render();
          window.Notifications.toast('提醒事项', `已创建列表"${name}"`, 'reminders');
        },
      }),
    ));
    lists.forEach(l => {
      const count = state.list === l.name ? getItems().length :
        (l.name === '所有' ? items.length :
          l.name === '已完成' ? items.filter(i => i.done).length :
          items.filter(i => l.name === '今天' ? i.date === '今天' : i.list === l.name).length);
      const item = U.el('div', { class: `sb-item ${state.list === l.name ? 'active' : ''}` },
        U.el('div', {
          class: 'rem-list-ico',
          style: { background: l.color },
          html: LIST_ICONS[l.icon] || LIST_ICONS.list,
        }),
        U.el('div', { text: l.name }),
        U.el('div', { class: 'rem-count', text: String(count) }),
      );
      item.addEventListener('click', () => {
        if (state.list === l.name) return;
        state.list = l.name;
        render();
      });
      side.appendChild(item);
    });

    /* ---------- 主列表 ---------- */
    const main = U.el('div', { class: 'rem-list' });
    const currentList = lists.find(l => l.name === state.list);
    const list = getItems();
    const undone = list.filter(i => !i.done).length;

    main.appendChild(U.el('div', { class: 'rem-head' },
      U.el('div', {
        class: 'rem-head-icon',
        style: { background: currentList?.color || 'var(--accent)' },
        html: LIST_ICONS[currentList?.icon] || LIST_ICONS.list,
      }),
      U.el('div', { class: 'rem-head-main' },
        U.el('div', { class: 'rem-head-title', text: state.list }),
        U.el('div', {
          class: 'rem-head-sub',
          text: `${U.fmtDate(new Date())} · 共 ${list.length} 项 · 未完成 ${undone} 项`,
        }),
      ),
      U.el('div', {
        class: 'rem-head-more', text: '⋯', title: '更多选项',
        onClick: () => window.Notifications.toast('提醒事项', '更多选项：排序方式、显示已完成项目…', 'reminders'),
      }),
    ));

    /* 新增行 */
    const addInput = U.el('input', {
      class: 'rem-add-input',
      type: 'text',
      placeholder: '新提醒事项',
      onKeydown: (e) => {
        if (e.key === 'Enter' && e.target.value.trim()) {
          addNew(e.target.value.trim());
        }
      },
    });
    main.appendChild(U.el('div', { class: 'rem-add' },
      U.el('div', { class: 'rem-add-plus', text: '+', title: '新建提醒事项', onClick: () => addNew() }),
      addInput,
    ));

    if (!list.length) {
      main.appendChild(U.el('div', { class: 'rem-empty' },
        U.el('div', { class: 'big', html: LIST_ICONS.done }),
        U.el('div', { text: '没有提醒事项' }),
      ));
    }

    list.forEach(item => {
      const pri = item.pri || 0;
      const check = U.el('div', {
        class: `rem-check ${item.done ? 'done' : ''}`,
        title: item.done ? '标记为未完成' : '标记为完成',
        html: CHECK_SVG,
        onClick: (e) => {
          e.stopPropagation();
          item.done = !item.done;
          save();
          render();
          if (item.done) U.beep(720, .08);
        },
      });

      const row = U.el('div', {
        class: `rem-item ${item.done ? 'done' : ''} ${state.flashId === item.id ? 'is-new' : ''}`,
      },
        check,
        pri ? U.el('div', {
          class: 'rem-pri',
          style: { color: ['#8e8e93', '#ff9500', '#ff3b30'][pri - 1] },
          text: '!'.repeat(pri),
        }) : null,
        U.el('div', { class: 'rem-text', text: item.text, title: item.text }),
        U.el('div', {
          class: `rem-date ${item.date === '今天' ? 'today' : ''}`,
          text: item.date,
        }),
        U.el('div', {
          class: 'rem-info', html: INFO_ICON, title: '点击切换优先级',
          onClick: () => {
            item.pri = ((item.pri || 0) + 1) % 4;
            save();
            render();
            const labels = ['无', '低', '中', '高'];
            window.Notifications.toast('提醒事项', `优先级：${labels[item.pri]}`, 'reminders');
          },
        }),
      );
      main.appendChild(row);
    });

    /* 底部统计 */
    main.appendChild(U.el('div', { class: 'rem-foot' },
      U.el('span', { text: `共 ${list.length} 项` }),
      U.el('span', { text: `未完成 ${undone} 项` }),
      U.el('span', { text: `已完成 ${list.length - undone} 项` }),
    ));

    body.appendChild(U.el('div', { class: 'app-split' }, side, main));

    // 还原滚动位置（新增项时回到顶部）
    const scrollEl = body.querySelector('.rem-list');
    if (scrollEl) scrollEl.scrollTop = state.flashId ? 0 : prevScroll;

    // 输入框保持可用
    if (!state.flashId) {
      const active = document.activeElement;
      if (active && active.classList && active.classList.contains('rem-add-input')) {
        const again = body.querySelector('.rem-add-input');
        if (again) again.focus();
      }
    }
  }

  function addNew(text) {
    const t = text || '新提醒事项';
    const id = 'r' + Date.now();
    items.unshift({
      id,
      text: t,
      done: false,
      list: state.list === '今天' || state.list === '所有' || state.list === '已完成' ? '个人' : state.list,
      date: state.list === '今天' ? '今天' : '今天',
    });
    state.flashId = id;
    save();
    render();
    window.Notifications.toast('提醒事项', `已添加"${t}"`, 'reminders');
    const body = window.WM.getBody(state.winId);
    if (body) {
      const input = body.querySelector('.rem-add-input');
      if (input) input.focus();
    }
    setTimeout(() => {
      if (state.flashId === id) state.flashId = null;
    }, 700);
  }

  function open() {
    if (state.winId && window.WM.exists(state.winId)) {
      window.WM.focus(state.winId);
      render();
      return;
    }
    state.winId = window.WM.create({
      title: '提醒事项',
      app: 'reminders',
      width: 860, height: 540,
      minWidth: 600, minHeight: 360,
      icon: 'reminders',
      onClose: () => { state.winId = null; },
    });
    render();
  }

  window.Apps.reminders = {
    open,
    add(text, date = '今天', list = '个人') {
      items.unshift({ id: 'r' + Date.now(), text, done: false, list, date });
      save();
      if (state.winId && window.WM.exists(state.winId)) render();
      return true;
    },
    search(q) {
      const k = q.toLowerCase();
      return items
        .filter(i => i.text.toLowerCase().includes(k))
        .slice(0, 4)
        .map(i => ({ text: i.text, list: i.list, date: i.date, done: i.done }));
    },
  };
})();
