/* ===== menubar.js — 菜单栏下拉菜单（文件菜单跟随前台应用） ===== */
window.Menubar = (() => {
  let openMenu = null;

  /* ---------- 应用上下文工具（全部静默容错） ---------- */
  function focusedAppId() {
    try {
      const w = window.WM.focused();
      if (w) {
        if (w.state && w.state.appId) return w.state.appId;
        if (w.app) return w.app;
      }
    } catch (e) { /* noop */ }
    return 'finder';
  }

  function dispatchAppMenu(id, action, detail) {
    try {
      window.dispatchEvent(new CustomEvent('app-menu', { detail: Object.assign({ id, action }, detail || {}) }));
    } catch (e) { /* noop */ }
  }

  function closeFocusedWindow() {
    try {
      const w = window.WM.focused();
      if (w) window.WM.close(w.id);
    } catch (e) { /* noop */ }
  }

  function openApp(key) {
    try {
      const app = window.Apps.all().find(a => a.id === key);
      if (app && typeof app.open === 'function') { app.open(); return true; }
    } catch (e) { /* noop */ }
    try {
      const A = window.Apps[key];
      if (A && typeof A.open === 'function') { A.open(); return true; }
    } catch (e) { /* noop */ }
    return false;
  }

  function toast(title, body, icon) {
    try { window.Notifications.toast(title, body, icon || 'finder'); } catch (e) { /* noop */ }
  }

  /* 保存：先派发 app-menu，再兜底点击窗口内"保存"按钮 */
  function saveFocused() {
    const id = focusedAppId();
    dispatchAppMenu(id, 'save');
    try {
      const w = window.WM.focused();
      const body = w && w.el && w.el.querySelector('.win-body');
      if (!body) return;
      const btn = Array.from(body.querySelectorAll('button'))
        .find(b => /保存|save/i.test(b.textContent || ''));
      if (btn) btn.click();
    } catch (e) { /* noop */ }
  }

  function texteditRecents() {
    let docs = null;
    let order = [];
    try {
      const data = window.AppData ? window.AppData.load('textedit', null) : null;
      if (data && data.docs && typeof data.docs === 'object') {
        docs = data.docs;
        order = Array.isArray(data.order) && data.order.length ? data.order : Object.keys(docs);
      }
    } catch (e) { docs = null; }
    if (!docs) return [{ label: '（无最近文稿）', disabled: true }];
    const items = order.filter(n => docs[n]).slice(0, 6).map(n => ({
      label: n,
      action: () => {
        try { window.Apps.textedit.open({ name: n, content: (docs[n] || {}).content || '' }); }
        catch (e) { /* noop */ }
      },
    }));
    return items.length ? items : [{ label: '（无最近文稿）', disabled: true }];
  }

  /* ---------- 文件菜单：按当前聚焦应用动态生成 ---------- */
  function fileMenu() {
    const id = focusedAppId();
    const closeItem = { label: '关闭窗口', shortcut: '⌘W', action: closeFocusedWindow };
    const printItem = { label: '打印…', shortcut: '⌘P', disabled: true };

    switch (id) {
      case 'finder':
        return [
          { label: '新建窗口', shortcut: '⌘N', action: () => { openApp('finder'); dispatchAppMenu('finder', 'new-window'); } },
          { label: '新建文件夹', shortcut: '⇧⌘N', action: () => { openApp('finder'); dispatchAppMenu('finder', 'new-folder'); toast('访达', '已新建文件夹（模拟）。', 'finder'); } },
          { sep: true },
          closeItem,
          printItem,
        ];

      case 'notes':
        return [
          {
            label: '新建备忘录', shortcut: '⌘N',
            action: () => {
              let opened = false;
              try {
                openApp('notes');
                const A = window.Apps.notes;
                const newId = A.addNote('新建备忘录', '');
                if (newId && typeof A.openNote === 'function') A.openNote(newId);
                opened = true;
              } catch (e) { opened = false; }
              if (!opened) openApp('notes');
              dispatchAppMenu('notes', 'new');
            },
          },
          { label: '删除备忘录', action: () => dispatchAppMenu('notes', 'delete') },
          { sep: true },
          closeItem,
          printItem,
        ];

      case 'textedit':
        return [
          { label: '新建文稿', shortcut: '⌘N', action: () => { openApp('textedit'); dispatchAppMenu('textedit', 'new'); } },
          { label: '保存', shortcut: '⌘S', action: saveFocused },
          { label: '最近文稿', submenu: texteditRecents() },
          { sep: true },
          closeItem,
          printItem,
        ];

      case 'music':
        return [
          {
            label: '新建播放列表', shortcut: '⌘N',
            action: () => { openApp('music'); dispatchAppMenu('music', 'new-playlist'); toast('音乐', '新建播放列表（占位）。', 'music'); },
          },
          { label: '导入…', shortcut: '⇧⌘O', disabled: true },
          { sep: true },
          closeItem,
        ];

      case 'reminders':
        return [
          {
            label: '新建提醒事项', shortcut: '⌘N',
            action: () => {
              try {
                window.Apps.reminders.add('新建提醒事项');
                window.Apps.reminders.open();
              } catch (e) { openApp('reminders'); }
              dispatchAppMenu('reminders', 'new');
            },
          },
          { label: '新建列表', disabled: true },
          { sep: true },
          closeItem,
        ];

      case 'calendar':
        return [
          {
            label: '新建事件', shortcut: '⌘N',
            action: () => {
              try {
                window.Apps.calendar.addEvent('新建事件', new Date());
                window.Apps.calendar.open();
              } catch (e) { openApp('calendar'); }
              dispatchAppMenu('calendar', 'new-event');
            },
          },
          { label: '新建日历', disabled: true },
          { sep: true },
          closeItem,
        ];

      case 'safari':
        return [
          { label: '新建标签页', shortcut: '⌘T', action: () => { openApp('safari'); dispatchAppMenu('safari', 'new-tab'); } },
          { label: '新建窗口', shortcut: '⌘N', action: () => { openApp('safari'); dispatchAppMenu('safari', 'new-window'); } },
          { sep: true },
          closeItem,
          printItem,
        ];

      case 'terminal':
        return [
          { label: '新建窗口', shortcut: '⌘N', action: () => { openApp('terminal'); dispatchAppMenu('terminal', 'new-window'); } },
          { label: '新建标签页', shortcut: '⌘T', action: () => dispatchAppMenu('terminal', 'new-tab') },
          { sep: true },
          closeItem,
        ];

      case 'mail':
        return [
          { label: '新建邮件', shortcut: '⌘N', action: () => { openApp('mail'); dispatchAppMenu('mail', 'new-mail'); } },
          { sep: true },
          closeItem,
          printItem,
        ];

      case 'messages':
        return [
          { label: '新建信息', shortcut: '⌘N', action: () => { openApp('messages'); dispatchAppMenu('messages', 'new-message'); } },
          { sep: true },
          closeItem,
        ];

      case 'photos':
        return [
          { label: '导入照片…', shortcut: '⇧⌘I', disabled: true },
          { sep: true },
          closeItem,
        ];

      default:
        // 不支持的应用：只保留通用的窗口操作，不报错
        return [
          { label: '新建窗口', shortcut: '⌘N', disabled: true },
          { label: '打开…', shortcut: '⌘O', disabled: true },
          { sep: true },
          closeItem,
          printItem,
        ];
    }
  }

  const menus = {
    apple: () => [
      { label: '关于本机', action: () => window.Apps.about.open() },
      { sep: true },
      { label: '系统设置…', action: () => window.Apps.settings.open() },
      { label: 'App Store…', action: () => window.Notifications.toast('App Store', '本模拟器中没有可用更新，已经是最新版本。', 'appstore') },
      { sep: true },
      { label: '最近使用的项目', submenu: [
        { label: '（无最近项目）', disabled: true },
      ]},
      { sep: true },
      { label: '强制退出…', shortcut: '⌥⌘⎋', action: () => window.Notifications.forceQuit() },
      { sep: true },
      { label: '睡眠', action: () => window.Desktop.sleep() },
      { label: '重新启动…', action: () => window.Desktop.restart() },
      { label: '关机…', action: () => window.Desktop.shutdown() },
      { sep: true },
      { label: '锁定屏幕', shortcut: '⌃⌘Q', action: () => window.Desktop.lock() },
      { label: `注销 ${window.Store.get('userName')}…`, shortcut: '⇧⌘Q', action: () => window.Desktop.logout() },
    ],
    app: () => {
      const app = window.WM.focused();
      const name = app ? window.Apps.displayName(app.state.appId) : '访达';
      return [
        { label: `关于 ${name}`, action: () => window.Apps.about.open() },
        { sep: true },
        { label: '设置…', shortcut: '⌘,', action: () => window.Apps.settings.open() },
        { sep: true },
        { label: `隐藏 ${name}`, shortcut: '⌘H', action: () => { const w = window.WM.focused(); if (w) window.WM.minimize(Object.keys(window.WM.windows).find(k => window.WM.windows.get(k) === w)); } },
        { label: '隐藏其他', shortcut: '⌥⌘H', action: () => window.WM.list().forEach(w => { if (!w.focused) window.WM.minimize(w.id); }) },
        { sep: true },
        { label: `退出 ${name}`, shortcut: '⌘Q', action: () => { const w = window.WM.focused(); if (w) window.WM.close(w.id); } },
      ];
    },
    file: fileMenu,
    edit: () => [
      { label: '撤销', shortcut: '⌘Z', disabled: true },
      { label: '重做', shortcut: '⇧⌘Z', disabled: true },
      { sep: true },
      { label: '剪切', shortcut: '⌘X', action: () => document.execCommand && document.execCommand('cut') },
      { label: '拷贝', shortcut: '⌘C', action: () => document.execCommand && document.execCommand('copy') },
      { label: '粘贴', shortcut: '⌘V', action: () => document.execCommand && document.execCommand('paste') },
      { label: '全选', shortcut: '⌘A', action: () => document.execCommand && document.execCommand('selectAll') },
    ],
    view: () => [
      { label: '作为图标', shortcut: '⌘1', check: true },
      { label: '作为列表', shortcut: '⌘2' },
      { label: '作为分栏', shortcut: '⌘3' },
      { sep: true },
      { label: '显示工具栏', check: true },
      { label: '显示标签页栏' },
      { sep: true },
      { label: '进入全屏幕', shortcut: '⌃⌘F', action: () => { const w = window.WM.focused(); if (w) window.WM.toggleFullScreen(Object.keys(window.WM.windows).find(k => window.WM.windows.get(k) === w)); } },
    ],
    go: () => [
      { label: '后退', shortcut: '⌘[', disabled: true },
      { label: '前进', shortcut: '⌘]', disabled: true },
      { sep: true },
      { label: '隔空投送', action: () => window.Notifications.toast('隔空投送', '附近没有可发现的设备。', 'finder') },
      { label: '个人收藏', submenu: [
        { label: '桌面', action: () => window.Apps.finder.open() },
        { label: '文稿', action: () => window.Apps.finder.open() },
        { label: '下载', action: () => window.Apps.finder.open() },
        { label: '影片', action: () => window.Apps.finder.open() },
      ]},
      { label: '应用程序', shortcut: '⇧⌘A', action: () => window.Apps.finder.open('应用程序') },
      { label: '实用工具', shortcut: '⇧⌘U', action: () => window.Apps.finder.open('实用工具') },
      { sep: true },
      { label: '连接服务器…', shortcut: '⌘K', disabled: true },
    ],
    window: () => {
      const cur = window.WM.focused();
      const curId = cur ? Object.keys(window.WM.windows).find(k => window.WM.windows.get(k) === cur) : null;
      return [
        { label: '最小化', shortcut: '⌘M', action: () => { if (curId) window.WM.minimize(curId); } },
        { label: '缩放', action: () => { if (curId) { cur.state.maximized ? window.WM.unmaximize(curId) : window.WM.maximize(curId); } } },
        { label: '将窗口移到屏幕左侧', action: () => { if (curId) window.WM.snapHalf(curId, 'left'); } },
        { label: '将窗口移到屏幕右侧', action: () => { if (curId) window.WM.snapHalf(curId, 'right'); } },
        { sep: true },
        { label: '进入全屏幕', shortcut: '⌃⌘F', action: () => { if (curId) window.WM.toggleFullScreen(curId); } },
        { sep: true },
        { label: '调度中心', shortcut: '⌃⬆', action: () => window.Desktop.missionControl() },
        ...window.WM.list().map(w => ({
          label: w.title,
          check: w.focused,
          action: () => window.WM.focus(w.id),
        })),
      ];
    },
    help: () => [
      { label: 'macOS Web 帮助', action: () => window.Notifications.toast('帮助', '这是一个纯前端实现的 macOS 界面模拟器。', 'finder') },
      { sep: true },
      { label: '键盘快捷键一览', action: () => window.Apps.misc.shortcuts() },
    ],
  };

  function build(menuDef, x) {
    const dd = document.getElementById('menu-dropdown');
    dd.classList.remove('menu-closing');
    dd.style.pointerEvents = '';
    dd.innerHTML = '';
    dd.classList.remove('hidden');
    const items = typeof menuDef === 'function' ? menuDef() : menuDef;
    items.forEach(item => {
      if (item.sep) {
        dd.appendChild(U.el('div', { class: 'menu-sep' }));
        return;
      }
      const lab = U.el('span', { class: 'menu-lab' },
        U.el('span', { class: 'check', text: item.check ? '✓' : '' }),
        U.el('span', { class: 'menu-text', text: item.label }),
      );
      const right = U.el('span', { class: 'menu-right' },
        U.el('span', { class: 'shortcut', text: item.shortcut || '' }),
        item.submenu ? U.el('span', { class: 'menu-arrow', text: '›' }) : null,
      );
      const row = U.el('div', {
        class: `menu-row ${item.disabled ? 'disabled' : ''}`,
      }, lab, right);
      row.addEventListener('click', (e) => {
        e.stopPropagation();
        if (item.submenu) {
          // 子菜单紧贴父菜单右侧展开（build 内部会做屏幕防溢出）
          build(item.submenu, Math.round(dd.getBoundingClientRect().right - 4));
          return;
        }
        close();
        if (item.action) {
          try { item.action(); } catch (err) { /* 应用不支持时静默 */ }
        }
      });
      dd.appendChild(row);
    });

    // 先测量实际尺寸，再做屏幕边缘防溢出定位
    const pad = 8;
    const w = dd.offsetWidth;
    const maxLeft = Math.max(pad, window.innerWidth - w - pad);
    const left = Math.min(Math.max(Number(x) || 0, pad), maxLeft);
    dd.style.left = left + 'px';
    dd.style.maxHeight = Math.max(120, window.innerHeight - 28 - 14) + 'px';

    // 重新触发开合动画（切换菜单时也能看到入场）
    dd.classList.remove('menu-open');
    void dd.offsetWidth;
    dd.classList.add('menu-open');
  }

  /* instant=true：切换菜单时立即换内容；否则播放 100ms 退场再隐藏 */
  function close(instant) {
    const dd = document.getElementById('menu-dropdown');
    document.querySelectorAll('.mb-item.open').forEach(e => e.classList.remove('open'));
    openMenu = null;
    if (!dd || dd.classList.contains('hidden')) return;
    if (instant) {
      dd.classList.add('hidden');
      dd.classList.remove('menu-open', 'menu-closing');
      dd.style.pointerEvents = '';
      dd.innerHTML = '';
      return;
    }
    dd.classList.remove('menu-open');
    dd.classList.add('menu-closing');
    dd.style.pointerEvents = 'none';
    setTimeout(() => {
      // 期间若重新打开了菜单（build 会加回 menu-open），不要再隐藏
      if (dd.classList.contains('menu-open')) return;
      dd.classList.add('hidden');
      dd.classList.remove('menu-closing');
      dd.style.pointerEvents = '';
      dd.innerHTML = '';
    }, 100);
  }

  function init() {
    document.querySelectorAll('.mb-item[data-menu]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = item.dataset.menu;
        if (openMenu === key) { close(); return; }
        close(true);
        openMenu = key;
        item.classList.add('open');
        const rect = item.getBoundingClientRect();
        build(menus[key], rect.left);
      });
      item.addEventListener('mouseenter', () => {
        if (!openMenu || openMenu === item.dataset.menu) return;
        close(true);
        openMenu = item.dataset.menu;
        item.classList.add('open');
        build(menus[item.dataset.menu], item.getBoundingClientRect().left);
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#menu-dropdown') && !e.target.closest('.mb-item')) close();
    });
    document.addEventListener('contextmenu', (e) => {
      // 桌面右键菜单在 desktop.js 中处理；这里只负责关闭下拉
      if (!e.target.closest('#menu-dropdown')) close();
    });

    // 菜单栏时钟
    function tickClock() {
      const now = new Date();
      const el = document.getElementById('mb-clock-text');
      if (el) el.textContent = `${U.fmtDate(now)} ${U.fmtTime(now)}`;
    }
    tickClock();
    setInterval(tickClock, 5000);

    // 菜单栏应用名随焦点窗口切换（文件菜单在展开时实时读取焦点）
    function refreshAppName() {
      const el = document.getElementById('mb-appname');
      if (!el) return;
      const w = window.WM.focused();
      el.textContent = w ? window.Apps.displayName(w.state.appId) : '访达';
    }
    refreshAppName();
    window.WM.onFocusChange(refreshAppName);
  }

  return { init, close, menus, showCustom: build, focusedAppId, fileMenu };
})();
