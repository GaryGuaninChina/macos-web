/* ===== desktop.js — 桌面 / 主题 / 启动 / 锁屏 / 睡眠 / 调度中心 ===== */
window.Desktop = (() => {
  function applyWallpaper(id) {
    // 兼容两种调用：无参（读取 Store）或传入壁纸 id（Store 变更回调会传新值）
    const wallId = (typeof id === 'string' && id) ? id : window.Store.get('wallpaper');
    const bg = window.Wallpapers.css(wallId);
    document.getElementById('desktop').style.backgroundImage = bg;
    // 锁屏背景跟随壁纸（虚化）
    const ls = document.getElementById('lock-screen');
    if (ls) ls.style.backgroundImage = bg;
    // 调度中心背景 / 空间缩略图跟随当前壁纸
    const mc = document.getElementById('mission-control');
    if (mc) mc.style.setProperty('--mc-wallpaper', bg);
  }

  function applyTheme() {
    const theme = window.Store.get('theme');
    let isDark = theme === 'dark';
    if (theme === 'auto') {
      const h = new Date().getHours();
      isDark = h < 6 || h > 19;
    }
    document.documentElement.style.setProperty('--win-bg', isDark ? '#1e1e20' : '#f5f5f7');
    document.documentElement.style.setProperty('--text-main', isDark ? 'rgba(255,255,255,.88)' : 'rgba(0,0,0,.85)');
    document.documentElement.style.setProperty('--text-sec', isDark ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.5)');
    document.documentElement.style.setProperty('--sidebar-bg', isDark ? 'rgba(42,42,46,.88)' : 'rgba(238,238,242,.82)');
    document.documentElement.style.setProperty('--glass-bg', isDark ? 'rgba(48,48,52,.72)' : 'rgba(255,255,255,.62)');
    document.documentElement.style.setProperty('--glass-border', isDark ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.5)');
    document.documentElement.classList.toggle('dark-mode', isDark);

    // 标题栏
    const style = document.getElementById('dynamic-theme-style') || document.createElement('style');
    style.id = 'dynamic-theme-style';
    style.textContent = `
      .win-titlebar { background: ${isDark ? 'linear-gradient(180deg,#2b2b2e,#232326)' : 'linear-gradient(180deg,rgba(246,246,248,1),rgba(233,233,237,1))'}; border-bottom-color: ${isDark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.1)'}; }
      .win-title { color: ${isDark ? 'rgba(255,255,255,.85)' : 'var(--text-main)'}; }
      .app-sidebar, .st-side, .nt-list { background: ${isDark ? 'rgba(38,38,42,.92)' : 'rgba(236,236,241,.86)'}; color: var(--text-main); }
      .st-search { background: ${isDark ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.7)'}; border-color: ${isDark ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.13)'}; color: var(--text-main); }
      .st-item { color: var(--text-main); }
      .st-item.active { color: #fff; }
      .st-card { background: ${isDark ? '#2c2c30' : '#fff'}; border-color: ${isDark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.1)'}; }
      .st-row { border-bottom-color: ${isDark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.09)'}; }
      .st-h1, .st-h2, .st-row-label { color: var(--text-main); }
      .calc-wrap { background: ${isDark ? '#1c1c1e' : '#2b2b2e'}; }
      .term-wrap { background: ${isDark ? 'rgba(18,18,20,.98)' : 'rgba(24,24,27,.96)'}; }
      .mu-player { background: ${isDark ? 'rgba(38,38,42,.98)' : 'rgba(250,250,252,.96)'}; border-top-color: ${isDark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.1)'}; }
      .sf-toolbar { background: ${isDark ? 'rgba(38,38,42,.92)' : 'rgba(246,246,248,.92)'}; }
      .cal-cell { border-color: ${isDark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.08)'}; color: var(--text-main); }
      .cal-cell.dim { color: ${isDark ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.28)'}; }
      .rem-item { border-bottom-color: ${isDark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.08)'}; }
      .nt-item { border-bottom-color: ${isDark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.08)'}; color: var(--text-main); }
      .fx-statusbar { background: ${isDark ? 'rgba(38,38,42,.92)' : 'rgba(246,246,248,.92)'}; border-top-color: ${isDark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.1)'}; }
      .fx-toolbar { background: ${isDark ? 'rgba(38,38,42,.9)' : 'rgba(246,246,248,.9)'}; }
      .mac-btn.secondary { background: ${isDark ? 'rgba(255,255,255,.12)' : 'linear-gradient(180deg,#ffffff,#f2f2f5)'}; color: var(--text-main); border-color: ${isDark ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.17)'}; }
      .mac-btn.secondary:hover { background: ${isDark ? 'rgba(255,255,255,.18)' : 'linear-gradient(180deg,#fff,#ebebf0)'}; }
      .mac-select { background: ${isDark ? 'rgba(255,255,255,.1)' : 'linear-gradient(180deg,#fff,#f4f4f7)'}; border-color: ${isDark ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.18)'}; color: var(--text-main); }
      .mac-seg { background: ${isDark ? 'rgba(255,255,255,.1)' : 'rgba(120,120,128,.14)'}; }
      .mac-seg button.on { background: ${isDark ? 'rgba(255,255,255,.22)' : '#fff'}; color: var(--text-main); }
      .rem-check { border-color: ${isDark ? 'rgba(255,255,255,.32)' : 'rgba(0,0,0,.28)'}; }
      .sf-start-tile { background: ${isDark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.05)'}; color: var(--text-main); }
      .sf-start-tile:hover { background: ${isDark ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.09)'}; }
      .dev-row { border-bottom-color: ${isDark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.09)'}; }
      .dev-row .dev-ico { background: ${isDark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.07)'}; }
      .fx-item:hover, .fx-item.selected { background: ${isDark ? 'rgba(10,132,255,.28)' : 'rgba(10,132,255,.16)'}; }
      .sb-item:hover { background: ${isDark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)'}; }
      .sb-item.active { background: ${isDark ? 'rgba(255,255,255,.15)' : 'rgba(0,0,0,.11)'}; }
      .win-tool-btn { background: ${isDark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.05)'}; }
      .win-tool-btn:hover { background: ${isDark ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.1)'}; }
      .mu-song-row:hover { background: ${isDark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.055)'}; }
      .mu-bar { background: ${isDark ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.13)'}; }
      .nt-item.active { background: ${isDark ? 'rgba(255,214,10,.18)' : '#ffd60a55'}; }
      .toast-close { background: ${isDark ? 'rgba(120,120,128,.95)' : 'rgba(90,90,98,.92)'}; }
    `;
    document.head.appendChild(style);

    // 菜单栏（通过 CSS 变量驱动，避免内联样式压过样式表 / 暗色规则）
    document.documentElement.style.setProperty('--menubar-bg', isDark ? 'rgba(24,24,26,.42)' : 'rgba(28,28,30,.32)');
    document.documentElement.style.setProperty('--menubar-fg', 'rgba(255,255,255,.94)');
  }

  function applyAccent() {
    document.documentElement.style.setProperty('--accent', window.Store.get('accent'));
  }

  function applyBrightness() {
    const b = window.Store.get('brightness');
    // 亮度映射到亮度滤镜
    const filter = 0.55 + (b / 100) * 0.45;
    document.getElementById('desktop').style.filter = `brightness(${filter})`;
  }

  function applyNightShift() {
    const on = window.Store.get('nightShift');
    const intensity = window.Store.get('nightShiftIntensity');
    const desktop = document.getElementById('desktop');
    const nightOverlay = document.getElementById('night-overlay') || U.el('div', {
      id: 'night-overlay',
      style: {
        position: 'fixed', inset: '0', zIndex: '4500', pointerEvents: 'none',
        mixBlendMode: 'multiply', transition: 'opacity .4s',
      },
    });
    if (!document.getElementById('night-overlay')) document.body.appendChild(nightOverlay);
    nightOverlay.style.background = `rgba(255,160,50,${on ? (intensity / 100) * 0.4 : 0})`;
    nightOverlay.style.opacity = on ? '1' : '0';
  }

  function showDesktopIcons() {
    const c = document.getElementById('desktop-icons');
    c.innerHTML = '';
    const icons = [
      { name: 'Macintosh HD', icon: 'drive', onOpen: () => window.Apps.finder.open('文稿') },
      { name: '截屏 2024-12-18.png', icon: 'preview', onOpen: () => window.Apps.preview ? window.Apps.preview.open({ name: '截屏 2024-12-18.png' }) : window.Notifications.toast('预览', '打开图片预览', 'preview') },
      { name: '项目提案.key', icon: 'pages', onOpen: () => window.Apps.textedit ? window.Apps.textedit.open({ name: '项目提案.key', content: '项目提案（演示文稿）\n\n1. 目标与背景\n2. 方案与排期\n3. 风险与资源' }) : window.Notifications.toast('Keynote', '打开演示文稿', 'pages') },
    ];
    icons.forEach(ic => {
      const el = U.el('div', { class: 'desk-icon' },
        U.el('div', { class: 'di-img', html: window.Icons.get(ic.icon) }),
        U.el('div', { class: 'di-name', text: ic.name }),
      );
      el.addEventListener('dblclick', ic.onOpen);
      el.addEventListener('click', () => {
        document.querySelectorAll('.desk-icon').forEach(x => x.classList.remove('selected'));
        el.classList.add('selected');
      });
      c.appendChild(el);
    });
  }

  function showContextMenu(x, y) {
    const ctx = document.getElementById('ctx-menu');
    ctx.innerHTML = '';
    const items = [
      { label: '新建文件夹', action: () => window.Notifications.toast('访达', '已新建文件夹（模拟）。', 'finder') },
      { label: '获取信息', action: () => window.Notifications.toast('访达', '显示桌面信息', 'finder') },
      { sep: true },
      { label: '更改桌面背景…', action: () => window.Apps.settings.open('wallpaper') },
      { label: '使用叠放', action: () => window.Notifications.toast('访达', '已启用叠放。', 'finder') },
      { sep: true },
      { label: '显示桌面', action: () => showDesktop() },
      { label: '打开调度中心', action: () => missionControl() },
      { sep: true },
      { label: '整理', action: () => window.Notifications.toast('访达', '已整理桌面。', 'finder') },
    ];
    items.forEach(it => {
      if (it.sep) {
        ctx.appendChild(U.el('div', { class: 'menu-sep' }));
        return;
      }
      const row = U.el('div', { class: 'menu-row' },
        U.el('span', { class: 'menu-lab' },
          U.el('span', { class: 'check', text: it.check ? '✓' : '' }),
          U.el('span', { class: 'menu-text', text: it.label }),
        ),
      );
      row.addEventListener('click', () => {
        closeContextMenu();
        it.action();
      });
      ctx.appendChild(row);
    });
    // 先渲染再按屏幕边界收敛，避免靠近右下角时溢出
    ctx.classList.remove('hidden');
    const pad = 10;
    const w = ctx.offsetWidth;
    const h = ctx.offsetHeight;
    ctx.style.left = U.clamp(x, pad, window.innerWidth - w - pad) + 'px';
    ctx.style.top = U.clamp(y, 34, window.innerHeight - h - pad) + 'px';
    ctx.classList.remove('ctx-open');
    void ctx.offsetWidth;
    ctx.classList.add('ctx-open');
  }

  function closeContextMenu() {
    document.getElementById('ctx-menu').classList.add('hidden');
  }

  /* ---- 多桌面空间 ---- */
  let spaceCount = 2;
  let currentSpace = 0;

  function currentSpaceId() { return currentSpace; }

  function applySpaces() {
    window.WM.windows.forEach((w) => {
      const inSpace = (w.state.space || 0) === currentSpace;
      if (!inSpace) {
        if (!w.state.minimized) w.state.hiddenBySpace = true;
        w.el.style.display = 'none';
      } else {
        w.state.hiddenBySpace = false;
        if (!w.state.minimized) w.el.style.display = '';
      }
    });
    if (window.Dock) window.Dock.refresh();
  }

  function switchSpace(n) {
    if (n === currentSpace || n < 0 || n >= spaceCount) return;
    currentSpace = n;
    applySpaces();
    U.beep(560, .05, 'triangle', .025);
  }

  function addSpace() {
    if (spaceCount >= 4) {
      window.Notifications.toast('调度中心', '最多支持 4 个桌面空间。', 'finder');
      return;
    }
    spaceCount += 1;
  }

  function spaceStats() { return { spaceCount, currentSpace }; }

  function missionControl() {
    const mc = document.getElementById('mission-control');
    const isOpen = !mc.classList.contains('hidden');
    if (isOpen) {
      mc.classList.add('hidden');
      return;
    }

    // 背景用真实壁纸（CSS ::before 虚化）+ 空间缩略图同壁纸
    const wall = window.Wallpapers.css(window.Store.get('wallpaper'));
    mc.style.setProperty('--mc-wallpaper', wall);

    // 空间栏（动态构建）
    const bar = mc.querySelector('.mc-spaces');
    if (bar) {
      bar.innerHTML = '';
      for (let i = 0; i < spaceCount; i++) {
        const spaceEl = U.el('div', {
          class: `mc-space ${i === currentSpace ? 'active' : ''}`,
          onClick: () => {
            switchSpace(i);
            mc.classList.add('hidden');
          },
        },
          U.el('div', { class: 'mc-space-thumb', style: { backgroundImage: wall } }),
          U.el('span', { class: 'mc-space-label', text: `桌面 ${i + 1}` }),
        );
        spaceEl.style.animationDelay = (i * 32) + 'ms';
        bar.appendChild(spaceEl);
      }
      if (spaceCount < 4) {
        const addEl = U.el('div', {
          class: 'mc-space',
          onClick: () => { addSpace(); missionControl(); missionControl(); },
        },
          U.el('div', { class: 'mc-space-thumb add' }, '+'),
          U.el('span', { class: 'mc-space-label', text: '添加桌面' }),
        );
        addEl.style.animationDelay = (spaceCount * 32) + 'ms';
        bar.appendChild(addEl);
      }
    }

    // 当前空间的窗口缩略图
    const wins = window.WM.list().filter(w => {
      const win = window.WM.windows.get(w.id);
      return (win.state.space || 0) === currentSpace;
    });
    const container = document.getElementById('mc-windows');
    container.innerHTML = '';
    wins.forEach((w, idx) => {
      const win = window.WM.windows.get(w.id);
      const head = U.el('div', { class: 'mc-win-head' },
        U.el('div', { class: 'mc-lights' },
          U.el('div', { class: 'mc-light', style: { background: '#ff5f57' } }),
          U.el('div', { class: 'mc-light', style: { background: '#febc2e' } }),
          U.el('div', { class: 'mc-light', style: { background: '#28c840' } }),
        ),
      );
      const thumb = U.el('div', { class: 'mc-thumb' }, head);
      const clone = U.el('div', { class: 'mc-win' },
        thumb,
        U.el('div', { class: 'mc-win-label', text: w.title }),
      );
      clone.style.animationDelay = Math.min(90 + idx * 34, 300) + 'ms';
      const srcBody = win.el.querySelector('.win-body');
      if (srcBody) {
        const width = win.el.offsetWidth || 900;
        const height = win.el.offsetHeight || 600;
        const scale = 340 / width;
        const bodyClone = srcBody.cloneNode(true);
        bodyClone.style.transform = `scale(${scale})`;
        bodyClone.style.transformOrigin = 'top left';
        bodyClone.style.width = width + 'px';
        bodyClone.style.height = height + 'px';
        bodyClone.style.position = 'absolute';
        bodyClone.style.top = '0';
        bodyClone.style.left = '0';
        thumb.appendChild(U.el('div', { class: 'mc-win-body' }, bodyClone));
      }
      clone.addEventListener('click', () => {
        mc.classList.add('hidden');
        window.WM.focus(w.id);
      });
      container.appendChild(clone);
    });
    if (!wins.length) {
      container.appendChild(U.el('div', {
        class: 'mc-empty',
        text: `桌面 ${currentSpace + 1} 没有打开的窗口`,
      }));
    }
    mc.classList.remove('hidden');
  }

  function showDesktop() {
    window.WM.list().forEach(w => window.WM.minimize(w.id));
  }

  /* ---- OSD：音量 / 亮度 屏幕反馈 ---- */
  let osdTimer = null;
  function showOSD(kind, value) {
    let osd = document.getElementById('osd');
    if (!osd) {
      osd = U.el('div', {
        id: 'osd',
        style: {
          position: 'fixed', left: '50%', bottom: '26%', transform: 'translateX(-50%) scale(.92)',
          zIndex: '8600', pointerEvents: 'none', opacity: '0',
          width: '128px', padding: '18px 16px 15px', borderRadius: '20px',
          background: 'rgba(60,60,66,.82)', backdropFilter: 'blur(24px) saturate(180%)',
          border: '1px solid rgba(255,255,255,.16)',
          boxShadow: '0 22px 60px rgba(0,0,0,.38)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '13px',
          transition: 'opacity .18s ease, transform .18s ease',
          color: '#fff',
        },
      });
      document.body.appendChild(osd);
    }
    const icon = kind === 'volume'
      ? (value === 0
        ? '🔇'
        : `<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#fff" stroke-width="1.8"><path d="M11 5 6 9H2v6h4l5 4z" fill="#fff" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.3 5.8a9 9 0 0 1 0 12.4" stroke-linecap="round"/></svg>`)
      : `<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#fff" stroke-width="1.8"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.2 5.2l1.9 1.9M16.9 16.9l1.9 1.9M18.8 5.2l-1.9 1.9M7.1 16.9l-1.9 1.9" stroke-linecap="round"/></svg>`;
    osd.innerHTML = `
      <div style="height:46px;display:flex;align-items:center;justify-content:center">${icon}</div>
      <div style="width:96px;height:7px;border-radius:4px;background:rgba(255,255,255,.22);overflow:hidden">
        <div style="width:${U.clamp(value, 0, 100)}%;height:100%;background:#fff;border-radius:4px;transition:width .12s"></div>
      </div>`;
    osd.style.opacity = '1';
    osd.style.transform = 'translateX(-50%) scale(1)';
    clearTimeout(osdTimer);
    osdTimer = setTimeout(() => {
      osd.style.opacity = '0';
      osd.style.transform = 'translateX(-50%) scale(.92)';
    }, 1400);
  }

  /* ---- 截屏闪光 + 缩略图 ---- */
  function screenshot() {
    const flash = U.el('div', {
      style: {
        position: 'fixed', inset: '0', zIndex: '8700', background: '#fff',
        pointerEvents: 'none', opacity: '0', transition: 'opacity .32s ease',
      },
    });
    document.body.appendChild(flash);
    requestAnimationFrame(() => { flash.style.opacity = '.82'; });
    setTimeout(() => { flash.style.opacity = '0'; }, 110);
    setTimeout(() => flash.remove(), 480);

    // 缩略图飞入右下角
    const thumb = U.el('div', {
      style: {
        position: 'fixed', right: '22px', bottom: '22px', zIndex: '8701',
        width: '170px', height: '110px', borderRadius: '11px', overflow: 'hidden',
        border: '1.5px solid rgba(255,255,255,.85)', boxShadow: '0 16px 40px rgba(0,0,0,.32)',
        background: document.getElementById('desktop').style.backgroundImage || '#345',
        transform: 'scale(.6)', opacity: '0', transition: 'all .32s cubic-bezier(.2,.9,.3,1.2)',
      },
    });
    document.body.appendChild(thumb);
    requestAnimationFrame(() => {
      thumb.style.transform = 'scale(1)';
      thumb.style.opacity = '1';
    });
    setTimeout(() => {
      thumb.style.opacity = '0';
      thumb.style.transform = 'scale(.85) translateY(14px)';
      setTimeout(() => thumb.remove(), 320);
    }, 1700);

    U.beep(880, .07, 'square', .035);
    window.Notifications.add('截屏', '屏幕快照已保存到桌面：截屏 ' + U.fmtDate(new Date()) + ' ' + U.fmtTime(new Date()) + '.png', 'finder', { silent: true });
  }

  function applyDockPosition(pos) {
    const dw = document.getElementById('dock-wrap');
    const dock = document.getElementById('dock');
    if (!dw || !dock) return;
    dw.dataset.pos = pos || 'bottom';
    dw.style.left = ''; dw.style.right = ''; dw.style.top = ''; dw.style.bottom = '';
    dw.style.transform = '';
    dock.style.flexDirection = 'row';
    if (pos === 'left') {
      dw.style.left = '6px'; dw.style.right = '';
      dw.style.top = '38px'; dw.style.bottom = '38px';
      dw.style.transform = 'none';
      dock.style.flexDirection = 'column';
    } else if (pos === 'right') {
      dw.style.right = '6px'; dw.style.left = '';
      dw.style.top = '38px'; dw.style.bottom = '38px';
      dw.style.transform = 'none';
      dock.style.flexDirection = 'column';
    } else {
      dw.style.bottom = '6px';
      dw.style.left = '50%';
      dw.style.transform = 'translateX(-50%)';
    }
    // 左右停靠时重算图标尺寸（自动缩小以适配屏幕高度）
    if (window.Dock && window.Dock.applySize) window.Dock.applySize();
  }

  /* ---- 电池模拟 ---- */
  let batteryPct = 86;
  function initBattery() {
    const el = document.getElementById('batt-pct');
    const apply = () => {
      if (!el) return;
      el.textContent = batteryPct + '%';
      el.style.display = window.Store.get('showBatteryPct') ? '' : 'none';
    };
    apply();
    window.Store.on('showBatteryPct', apply);
    // 每 90 秒左右掉 1%（演示用），低于 20% 时提醒一次
    setInterval(() => {
      if (batteryPct > 5 && Math.random() < 0.55) {
        batteryPct -= 1;
        apply();
        if (batteryPct === 20) {
          window.Notifications.add('电池', '电池电量剩余 20%，请连接电源。', 'settings');
        }
      }
    }, 90000);
  }
  function batteryInfo() { return batteryPct; }

  /* ---- 热角 ---- */
  const hotActions = {
    none: () => {},
    mission: () => missionControl(),
    launchpad: () => window.Launchpad.toggle(),
    notification: () => window.CC.show('nc'),
    desktop: () => showDesktop(),
    lock: () => lock(),
    screensaver: () => screensaver(),
    siri: () => window.Siri.open(),
  };
  let hotCooldown = 0;
  function initHotCorners() {
    const check = U.debounce((e) => {
      if (Date.now() < hotCooldown) return;
      const TH = 10;
      const w = window.innerWidth, h = window.innerHeight;
      let zone = null;
      if (e.clientX <= TH && e.clientY <= TH + 28) zone = 'hotTL';
      else if (e.clientX >= w - TH && e.clientY <= TH + 28) zone = 'hotTR';
      else if (e.clientX <= TH && e.clientY >= h - TH) zone = 'hotBL';
      else if (e.clientX >= w - TH && e.clientY >= h - TH) zone = 'hotBR';
      if (!zone) return;
      const action = window.Store.get(zone);
      if (action && action !== 'none') {
        hotCooldown = Date.now() + 1600;
        (hotActions[action] || (() => {}))();
      }
    }, 60);
    document.addEventListener('mousemove', check);
  }

  // 启动 / 锁屏
  function lock() {
    const ls = document.getElementById('lock-screen');
    ls.classList.remove('hidden', 'unlock');
    const now = new Date();
    document.getElementById('lock-date').textContent = U.fmtDateLong(now);
    document.getElementById('lock-time').textContent = U.fmtTime(now);
    const iv = setInterval(() => {
      if (ls.classList.contains('unlock')) {
        clearInterval(iv);
        return;
      }
      document.getElementById('lock-time').textContent = U.fmtTime(new Date());
    }, 10000);
  }

  function unlock() {
    const ls = document.getElementById('lock-screen');
    ls.classList.add('unlock');
    setTimeout(() => ls.classList.add('hidden'), 700);
  }

  function logout() {
    lock();
  }

  function sleep() {
    const overlay = document.getElementById('sleep-overlay');
    overlay.classList.remove('hidden');
    const wake = () => {
      overlay.classList.add('hidden');
      overlay.removeEventListener('click', wake);
      document.removeEventListener('keydown', wake);
    };
    setTimeout(() => {
      overlay.addEventListener('click', wake);
      document.addEventListener('keydown', wake);
    }, 300);
  }

  function shutdown() {
    const boot = document.getElementById('boot-screen');
    boot.classList.remove('fade');
    const fill = boot.querySelector('.boot-fill');
    fill.style.width = '0%';
    setTimeout(() => {
      boot.classList.add('fade');
    }, 1200);
    setTimeout(() => {
      boot.classList.add('fade');
      document.getElementById('lock-screen').classList.remove('hidden', 'unlock');
    }, 1800);
  }

  function restart() {
    shutdown();
    setTimeout(() => {
      window.location.reload();
    }, 2100);
  }

  function screensaver() {
    const overlay = U.el('div', {
      id: 'screensaver-overlay',
      style: {
        position: 'fixed', inset: '0', zIndex: '8500',
        background: '#000', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: '16px',
      },
    },
      U.el('div', {
        style: {
          width: '280px', height: '180px', borderRadius: '22px',
          background: 'conic-gradient(from 0deg, #26d7ff, #6b5bff, #c44bff, #ff4f9e, #26d7ff)',
          animation: 'orbSpin 8s linear infinite',
          filter: 'blur(.4px)',
        },
      }),
      U.el('div', {
        style: {
          fontSize: '34px', fontWeight: '300', color: 'rgba(255,255,255,.8)',
          letterSpacing: '3px',
        }, text: U.fmtTime(new Date(), true),
      }),
      U.el('div', { style: { fontSize: '13px', color: 'rgba(255,255,255,.5)' }, text: '点击任意位置或按任意键退出屏幕保护程序' }),
    );
    const exit = () => {
      overlay.remove();
      overlay.removeEventListener('click', exit);
      document.removeEventListener('keydown', exit);
    };
    overlay.addEventListener('click', exit);
    document.addEventListener('keydown', exit);
    document.body.appendChild(overlay);
  }

  function boot() {
    const bootEl = document.getElementById('boot-screen');
    const fill = bootEl.querySelector('.boot-fill');
    const lockEl = document.getElementById('lock-screen');
    let p = 0;
    const iv = setInterval(() => {
      p += 8 + Math.random() * 12;
      if (p > 100) p = 100;
      fill.style.width = p + '%';
      if (p >= 100) {
        clearInterval(iv);
        setTimeout(() => {
          bootEl.classList.add('fade');
          // 开机音
          U.startupChime();
          // 显示锁屏
          const now = new Date();
          document.getElementById('lock-date').textContent = U.fmtDateLong(now);
          document.getElementById('lock-time').textContent = U.fmtTime(now);
          lockEl.classList.remove('hidden');
          setTimeout(() => document.getElementById('lock-input')?.focus(), 100);
          // 时钟
          setInterval(() => {
            document.getElementById('lock-time').textContent = U.fmtTime(new Date());
          }, 10000);
        }, 350);
      }
    }, 180);
  }

  function init() {
    // 主题 / 壁纸 / 强调色
    applyTheme();
    applyWallpaper();
    applyAccent();
    applyBrightness();
    applyNightShift();
    showDesktopIcons();

    // Store 变更联动
    window.Store.on('theme', applyTheme);
    window.Store.on('wallpaper', applyWallpaper);
    window.Store.on('accent', applyAccent);
    window.Store.on('brightness', applyBrightness);
    window.Store.on('nightShift', applyNightShift);
    window.Store.on('nightShiftIntensity', applyNightShift);

    // 锁屏交互
    document.getElementById('lock-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') unlock();
    });
    document.getElementById('lock-go')?.addEventListener('click', unlock);
    document.getElementById('lock-restart')?.addEventListener('click', restart);
    document.getElementById('lock-sleep')?.addEventListener('click', sleep);
    document.getElementById('lock-shutdown')?.addEventListener('click', shutdown);

    // 桌面右键
    document.getElementById('desktop').addEventListener('contextmenu', (e) => {
      if (e.target.closest('.win') || e.target.closest('#menubar') || e.target.closest('#dock') || e.target.closest('#menu-dropdown')) return;
      e.preventDefault();
      showContextMenu(e.clientX, e.clientY);
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#ctx-menu')) closeContextMenu();
    });

    // 调度中心
    document.getElementById('mission-control').addEventListener('click', (e) => {
      if (e.target.id === 'mission-control') {
        e.target.classList.add('hidden');
      }
    });

    // 阻止默认右键（桌面区域）
    document.getElementById('desktop').addEventListener('mousedown', () => {
      document.querySelectorAll('.desk-icon.selected').forEach(x => x.classList.remove('selected'));
    });

    // Dock 自动隐藏
    const applyDock = () => {
      const dw = document.getElementById('dock-wrap');
      dw.style.opacity = window.Store.get('dockAutohide') ? '0.15' : '1';
      dw.style.transition = 'opacity .3s';
      dw.addEventListener('mouseenter', () => dw.style.opacity = '1');
      dw.addEventListener('mouseleave', () => dw.style.opacity = window.Store.get('dockAutohide') ? '0.15' : '1');
    };
    applyDock();
    window.Store.on('dockAutohide', applyDock);

    // Dock 位置
    applyDockPosition(window.Store.get('dockPosition'));
    window.Store.on('dockPosition', applyDockPosition);

    // 自动夜间切换
    setInterval(() => {
      if (window.Store.get('theme') === 'auto') applyTheme();
    }, 60000);

    // 音量 / 亮度 OSD
    window.Store.on('volume', (v) => showOSD('volume', v));
    window.Store.on('brightness', (v) => showOSD('brightness', v));

    // 电池模拟 + 热角
    initBattery();
    initHotCorners();

    // 启动
    boot();
  }

  return {
    init, applyTheme, applyWallpaper, applyAccent, applyBrightness, applyNightShift,
    applyDockPosition, showOSD, screenshot, batteryInfo,
    currentSpaceId, switchSpace, addSpace, spaceStats,
    lock, unlock, logout, sleep, shutdown, restart,
    missionControl, showDesktop, screensaver, boot,
  };
})();
