/* ===== dock.js — Dock 管理 ===== */
window.Dock = (() => {
  const pinned = [
    { id: 'finder', name: '访达', icon: 'finder' },
    { id: 'launchpad', name: '启动台', icon: 'launchpad' },
    { id: 'safari', name: 'Safari 浏览器', icon: 'safari' },
    { id: 'messages', name: '信息', icon: 'messages' },
    { id: 'mail', name: '邮件', icon: 'mail' },
    { id: 'maps', name: '地图', icon: 'maps' },
    { id: 'weather', name: '天气', icon: 'weather' },
    { id: 'photos', name: '照片', icon: 'photos' },
    { id: 'facetime', name: 'FaceTime 通话', icon: 'facetime' },
    { id: 'calendar', name: '日历', icon: 'calendar' },
    { id: 'notes', name: '备忘录', icon: 'notes' },
    { id: 'reminders', name: '提醒事项', icon: 'reminders' },
    { id: 'music', name: '音乐', icon: 'music' },
    { id: 'appstore', name: 'App Store', icon: 'appstore' },
    { id: 'calculator', name: '计算器', icon: 'calculator' },
    { id: 'settings', name: '系统设置', icon: 'settings' },
    { id: 'terminal', name: '终端', icon: 'terminal' },
    { sep: true },
    { id: 'siri', name: 'Siri', icon: 'siri' },
  ];

  function refresh() {
    const dock = document.getElementById('dock');
    if (!dock) return;
    const running = new Set(window.WM.list().map(w => w.app));
    dock.innerHTML = '';

    const bindBounce = (el) => {
      el.classList.remove('dock-bounce');
      void el.offsetWidth;
      el.classList.add('dock-bounce');
      setTimeout(() => el.classList.remove('dock-bounce'), 620);
    };

    pinned.forEach(p => {
      if (p.sep) {
        dock.appendChild(U.el('div', { class: 'dock-sep' }));
        return;
      }
      const isRunning = running.has(p.id);
      const item = U.el('div', {
        class: `dock-item ${isRunning ? 'running' : ''}`,
        'data-app': p.id,
      },
        U.el('div', { class: 'dock-tip', text: p.name }),
        U.el('div', { class: 'di-svg', html: window.Icons.get(p.icon) }),
      );
      item.addEventListener('click', () => {
        bindBounce(item);
        launch(p.id);
      });
      // Dock 右键菜单
      item.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showDockMenu(e.clientX, e.clientY, p);
      });
      dock.appendChild(item);
    });

    // 废纸篓
    dock.appendChild(U.el('div', { class: 'dock-sep' }));
    const trash = U.el('div', { class: 'dock-item', 'data-app': 'finder' },
      U.el('div', { class: 'dock-tip', text: '废纸篓' }),
      U.el('div', { class: 'di-svg', html: window.Icons.get('trash') }),
    );
    trash.addEventListener('click', () => {
      bindBounce(trash);
      window.Apps.finder.open('废纸篓');
    });
    dock.appendChild(trash);
  }

  function launch(id) {
    U.beep(560, .05, 'triangle', .025);
    switch (id) {
      case 'launchpad': window.Launchpad.toggle(); break;
      case 'siri': window.Siri.open(); break;
      case 'finder': window.Apps.finder.open(); break;
      case 'safari': window.Apps.safari.open(); break;
      case 'notes': window.Apps.notes.open(); break;
      case 'reminders': window.Apps.reminders.open(); break;
      case 'calendar': window.Apps.calendar.open(); break;
      case 'photos': window.Apps.photos.open(); break;
      case 'music': window.Apps.music.open(); break;
      case 'calculator': window.Apps.calculator.open(); break;
      case 'terminal': window.Apps.terminal.open(); break;
      case 'settings': window.Apps.settings.open(); break;
      case 'messages': window.Apps.misc.messages(); break;
      case 'mail': window.Apps.misc.mail(); break;
      case 'maps': window.Apps.misc.maps(); break;
      case 'facetime': window.Apps.misc.facetime(); break;
      default:
        window.Apps.openById(id);
    }
  }

  /* 距离衰减式放大 —— 还原 macOS Dock 手感（rAF 节流 + tooltip 反向缩放） */
  function initMagnify() {
    const dock = document.getElementById('dock');
    if (!dock) return;

    const MAX = 0.5;      // 最大放大倍率 1.5
    const SIGMA = 78;     // 邻域影响半径
    const PUSH = 7;       // 邻居水平排挤
    let items = [];
    let centers = [];
    let rafId = 0;
    let pointerX = 0;
    let hovering = false;

    const measure = () => {
      items = Array.from(dock.querySelectorAll('.dock-item'));
      centers = items.map(it => it.offsetLeft + it.offsetWidth / 2);
    };

    const clearItem = (it) => {
      it.style.transform = '';
      it.style.transition = 'transform 220ms var(--ease-spring, cubic-bezier(.32,.72,0,1))';
      it.style.willChange = '';
      const tip = it.querySelector('.dock-tip');
      if (tip) { tip.style.transform = ''; tip.style.bottom = ''; }
    };

    const reset = () => {
      items.forEach(clearItem);
    };

    const apply = () => {
      rafId = 0;
      if (!hovering) return;
      const vertical = window.Store.get('dockPosition') !== 'bottom';
      if (vertical || !window.Store.get('dockMagnify')) { reset(); return; }
      const dockLeft = dock.getBoundingClientRect().left;
      if (!centers.length) measure();
      items.forEach((item, idx) => {
        const d = pointerX - (dockLeft + (centers[idx] || 0));
        const scale = 1 + MAX * Math.exp(-(d * d) / (2 * SIGMA * SIGMA));
        const push = (scale - 1) * (d < 0 ? 1 : -1) * PUSH;
        item.style.transition = 'transform 80ms cubic-bezier(.22,1,.36,1)';
        item.style.willChange = 'transform';
        item.style.transform = `translateX(${push.toFixed(2)}px) scale(${scale.toFixed(3)})`;
        // tooltip 反向缩放：保持视觉尺寸固定，并始终落在放大后图标顶点上方 8px
        const tip = item.querySelector('.dock-tip');
        if (tip) {
          const size = Number(window.Store.get('dockSize')) || 52;
          const visualGap = 8; // 视觉间隙（不受放大影响）
          tip.style.transform = `translateX(-50%) scale(${(1 / scale).toFixed(3)})`;
          tip.style.bottom = (size + visualGap / scale).toFixed(1) + 'px';
        }
      });
    };

    dock.addEventListener('mouseenter', () => {
      hovering = true;
      measure();
    });
    dock.addEventListener('mousemove', (e) => {
      pointerX = e.clientX;
      if (!rafId) rafId = requestAnimationFrame(apply);
    });
    dock.addEventListener('mouseleave', () => {
      hovering = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      reset();
    });
    window.Store.on('dockMagnify', reset);
    window.Store.on('dockPosition', () => { reset(); setTimeout(measure, 50); });
    window.Store.on('dockSize', () => { measure(); reset(); });
  }

  /* Dock 右键菜单 */
  function showDockMenu(x, y, p) {
    const ctx = document.getElementById('ctx-menu');
    ctx.innerHTML = '';
    const running = window.WM.anyWindowOf(p.id);
    const items = [
      { label: '打开', action: () => launch(p.id) },
      ...(running ? [
        { label: '显示所有窗口', action: () => window.Desktop.missionControl() },
        { label: '最小化', action: () => { if (running) window.WM.minimize(running[0]); } },
      ] : []),
      { sep: true },
      { label: '在程序坞中保留', check: true, action: () => window.Notifications.toast('Dock', `${p.name} 已固定在程序坞。`, 'finder') },
      { label: '打开时隐藏', check: false, action: () => window.Notifications.toast('Dock', `${p.name}：打开时隐藏已切换。`, 'finder') },
      { sep: true },
      { label: '显示在访达中', action: () => window.Apps.finder.open('应用程序') },
      ...(running ? [{ label: '退出', action: () => window.WM.close(running[0]) }] : []),
    ];
    items.forEach(it => {
      if (it.sep) { ctx.appendChild(U.el('div', { class: 'menu-sep' })); return; }
      const row = U.el('div', { class: 'menu-row' },
        U.el('span', { class: 'menu-lab' },
          U.el('span', { class: 'check', text: it.check ? '✓' : '' }),
          U.el('span', { class: 'menu-text', text: it.label }),
        ),
      );
      row.addEventListener('click', () => {
        ctx.classList.add('hidden');
        it.action();
      });
      ctx.appendChild(row);
    });
    // 先显示再测量，按屏幕边界收敛（Dock 在底部时菜单出现在光标上方）
    ctx.classList.remove('hidden');
    const pad = 10;
    const w = ctx.offsetWidth;
    const h = ctx.offsetHeight;
    const left = U.clamp(x, pad, window.innerWidth - w - pad);
    const top = U.clamp(y - h - 8, 34, window.innerHeight - h - pad);
    ctx.style.left = left + 'px';
    ctx.style.top = top + 'px';
    ctx.classList.remove('ctx-open');
    void ctx.offsetWidth;
    ctx.classList.add('ctx-open');
  }

  function applySize() {
    let s = Number(window.Store.get('dockSize')) || 52;
    const pos = window.Store.get('dockPosition') || 'bottom';
    const dock = document.getElementById('dock');
    // 左右停靠时按屏幕高度自动缩小图标，避免 Dock 超出屏幕
    if (pos !== 'bottom') {
      const n = Math.max(1, document.querySelectorAll('.dock-item').length);
      const avail = Math.max(240, window.innerHeight - 96);
      // 预留：项目间隙 6px*(n+1)、分隔线、内边距
      s = Math.min(s, Math.max(24, Math.floor((avail - 150) / n)));
    }
    if (dock) dock.style.setProperty('--dock-item-size', s + 'px');
    document.querySelectorAll('.dock-item').forEach(d => {
      d.style.width = s + 'px';
      d.style.height = s + 'px';
      const svg = d.querySelector('.di-svg');
      if (svg) {
        svg.style.width = (s - 2) + 'px';
        svg.style.height = (s - 2) + 'px';
      }
    });
  }

  function init() {
    refresh();
    applySize();
    initMagnify();
    window.Store.on('dockSize', applySize);
    window.WM.onFocusChange(() => {
      // 仅刷新运行指示器，不重建（避免闪烁）
      const running = new Set(window.WM.list().map(w => w.app));
      document.querySelectorAll('.dock-item[data-app]').forEach(d => {
        d.classList.toggle('running', running.has(d.dataset.app));
      });
    });
  }

  return { init, refresh, launch, pinned, applySize };
})();
