/* ===== apps/settings.js — 系统设置 ===== */
window.Apps = window.Apps || {};

(() => {
  const sidebarItems = [
    { group: '', items: [
      { id: 'appearance', name: '外观', icon: '🎨', color: '#0a84ff' },
    ]},
    { group: '连接', items: [
      { id: 'wifi', name: 'Wi-Fi', icon: '📶', color: '#0a84ff' },
      { id: 'bluetooth', name: '蓝牙', icon: '🅱️', color: '#0a84ff' },
      { id: 'network', name: '网络', icon: '🌐', color: '#0a84ff' },
    ]},
    { group: '通知与声音', items: [
      { id: 'notifications', name: '通知', icon: '🔔', color: '#ff3b30' },
      { id: 'sound', name: '声音', icon: '🔊', color: '#ff2d55' },
      { id: 'focus', name: '专注模式', icon: '🌙', color: '#5e5ce6' },
    ]},
    { group: '系统', items: [
      { id: 'general', name: '通用', icon: '⚙️', color: '#8e8e93' },
      { id: 'controlcenter', name: '控制中心', icon: '🎛', color: '#8e8e93' },
      { id: 'displays', name: '显示器', icon: '🖥', color: '#5ac8fa' },
      { id: 'wallpaper', name: '墙纸', icon: '🖼', color: '#34c759' },
      { id: 'siri', name: 'Siri 与聚焦', icon: '🌀', color: '#af52de' },
      { id: 'spotlight', name: '聚焦', icon: '🔍', color: '#0a84ff' },
      { id: 'dock', name: '桌面与程序坞', icon: '◫', color: '#5ac8fa' },
      { id: 'accessibility', name: '辅助功能', icon: '♿️', color: '#0a84ff' },
      { id: 'keyboard', name: '键盘', icon: '⌨️', color: '#8e8e93' },
    ]},
    { group: '隐私与安全', items: [
      { id: 'privacy', name: '隐私与安全性', icon: '🔒', color: '#0a84ff' },
      { id: 'about', name: '关于本机', icon: 'ℹ️', color: '#8e8e93' },
    ]},
  ];

  const state = { pane: 'appearance', winId: null };

  /* 侧边栏字形（白色 SF 风格线条，配彩色圆角底） */
  function paneGlyph(id) {
    const s = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
    switch (id) {
      case 'appearance': return s(`<circle cx="8" cy="8" r="5.4"/><path d="M8 2.6a5.4 5.4 0 0 1 0 10.8z" fill="#fff" stroke="none"/>`);
      case 'wifi': return s(`<path d="M2.6 6.2a8 8 0 0 1 10.8 0M4.7 8.5a5 5 0 0 1 6.6 0"/><circle cx="8" cy="11.4" r="1.1" fill="#fff" stroke="none"/>`);
      case 'bluetooth': return s(`<path d="M8 1.8v12.4l3.4-3.4-6.8-4.6 6.8-4.6L8 5"/>`);
      case 'network': return s(`<circle cx="8" cy="8" r="5.6"/><path d="M2.4 8h11.2M8 2.4c-3.6 3.4-3.6 7.8 0 11.2M8 2.4c3.6 3.4 3.6 7.8 0 11.2"/>`);
      case 'notifications': return s(`<path d="M4 10.6V7a4 4 0 0 1 8 0v3.6l1.2 1.6H2.8zM6.4 13.4a1.7 1.7 0 0 0 3.2 0"/>`);
      case 'sound': return s(`<path d="M7 3 4 5.6H2v4.8h2L7 13z"/><path d="M9.6 5.8a3 3 0 0 1 0 4.4M11.6 4a5.6 5.6 0 0 1 0 8"/>`);
      case 'focus': return s(`<path d="M13 9.6A5.6 5.6 0 1 1 6.4 3a4.4 4.4 0 0 0 6.6 6.6z"/>`);
      case 'general': return s(`<circle cx="8" cy="8" r="2.1"/><path d="M8 1.8v1.8M8 12.4v1.8M1.8 8h1.8M12.4 8h1.8M3.6 3.6l1.3 1.3M11.1 11.1l1.3 1.3M12.4 3.6l-1.3 1.3M4.9 11.1l-1.3 1.3"/>`);
      case 'controlcenter': return s(`<rect x="1.8" y="2.6" width="12.4" height="4.4" rx="2.2"/><circle cx="5" cy="4.8" r="1" fill="#fff" stroke="none"/><rect x="1.8" y="9" width="12.4" height="4.4" rx="2.2"/><circle cx="11" cy="11.2" r="1" fill="#fff" stroke="none"/>`);
      case 'displays': return s(`<rect x="1.8" y="2.8" width="12.4" height="8.4" rx="1.6"/><path d="M5.6 13.6h4.8M8 11.2v2.4"/>`);
      case 'wallpaper': return s(`<rect x="1.8" y="2.8" width="12.4" height="10.4" rx="1.8"/><circle cx="5.4" cy="6.2" r="1.2"/><path d="M2.6 12l3.6-3.8 2.4 2.4 2-2 3 3.4"/>`);
      case 'siri': return s(`<path d="M3 9.4a5.2 5.2 0 0 1 8.8-3.8M13 6.6a5.2 5.2 0 0 1-8.8 3.8"/><circle cx="12.2" cy="5.4" r="1.1" fill="#fff" stroke="none"/>`);
      case 'spotlight': return s(`<circle cx="6.8" cy="6.8" r="4.4"/><path d="M10.2 10.2l3.4 3.4"/>`);
      case 'dock': return s(`<rect x="1.8" y="3.4" width="12.4" height="9.2" rx="2"/><path d="M4 11.2h8"/>`);
      case 'accessibility': return s(`<circle cx="8" cy="8" r="5.8"/><circle cx="8" cy="5.4" r="1.1" fill="#fff" stroke="none"/><path d="M4.6 7.2h6.8M8 7.6v2.8M8 10.4l-1.8 2.4M8 10.4l1.8 2.4"/>`);
      case 'keyboard': return s(`<rect x="1.6" y="4.2" width="12.8" height="7.6" rx="1.8"/><path d="M4 6.6h.01M6.4 6.6h.01M8.8 6.6h.01M11.2 6.6h.01M4 9.4h8"/>`);
      case 'privacy': return s(`<rect x="3.2" y="7" width="9.6" height="6.2" rx="1.8"/><path d="M5.4 7V5a2.6 2.6 0 0 1 5.2 0v2"/><circle cx="8" cy="10.2" r="1" fill="#fff" stroke="none"/>`);
      case 'about': return s(`<circle cx="8" cy="8" r="5.8"/><path d="M8 7.2v3.6"/><circle cx="8" cy="5" r=".9" fill="#fff" stroke="none"/>`);
      default: return s(`<circle cx="8" cy="8" r="5.4"/>`);
    }
  }

  function switchEl(key, onChange) {
    const on = !!window.Store.get(key);
    return U.el('div', {
      class: `mac-switch ${on ? 'on' : ''}`,
      onClick: (e) => {
        const now = !window.Store.get(key);
        window.Store.set(key, now);
        e.currentTarget.classList.toggle('on', now);
        if (onChange) onChange(now);
      },
    });
  }

  function selectEl(key, options, onChange) {
    const sel = U.el('select', {
      class: 'mac-select',
      onChange: (e) => {
        window.Store.set(key, e.target.value);
        if (onChange) onChange(e.target.value);
      },
    }, options.map(o => {
      const val = typeof o === 'string' ? o : o.value;
      const label = typeof o === 'string' ? o : o.label;
      return U.el('option', { value: val, text: label, selected: window.Store.get(key) === val ? '' : null });
    }));
    sel.value = window.Store.get(key);
    return sel;
  }

  function rowEl(label, sub, right, opts = {}) {
    return U.el('div', { class: 'st-row' },
      opts.icon ? U.el('div', { style: { fontSize: '17px', width: '22px', textAlign: 'center' }, text: opts.icon }) : null,
      U.el('div', {},
        U.el('div', { class: 'st-row-label', text: label }),
        sub ? U.el('div', { class: 'st-row-sub', text: sub }) : null,
      ),
      U.el('div', { class: 'st-row-right' }, right || []),
    );
  }

  function card(...rows) {
    return U.el('div', { class: 'st-card' }, rows.filter(Boolean));
  }

  function heading(text) {
    return U.el('div', { class: 'st-h2', text });
  }

  /* ===== 各面板内容 ===== */
  const panes = {
    appearance(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '外观' }));

      const seg = U.el('div', { class: 'mac-seg' });
      ['light', 'dark', 'auto'].forEach(mode => {
        const label = { light: '浅色', dark: '深色', auto: '自动' }[mode];
        const btn = U.el('button', {
          class: window.Store.get('theme') === mode ? 'on' : '',
          text: label,
          onClick: (e) => {
            window.Store.set('theme', mode);
            window.Desktop.applyTheme();
            seg.querySelectorAll('button').forEach(b => b.classList.remove('on'));
            e.currentTarget.classList.add('on');
          },
        });
        seg.appendChild(btn);
      });
      container.appendChild(card(
        rowEl('外观', '选择浅色、深色或自动切换', [seg]),
      ));

      // iOS 27 风格的液态玻璃透明度档位
      container.appendChild(heading('液态玻璃'));
      const claritySeg = U.el('div', { class: 'mac-seg' });
      const clarityLabels = { crystal: '水晶', full: '全透', xclear: '极透', ultra: '超透', standard: '标准', tinted: '着色' };
      const curClarity = window.Store.get('glassClarity') || 'ultra';
      Object.keys(clarityLabels).forEach(mode => {
        const btn = U.el('button', {
          class: curClarity === mode ? 'on' : '',
          text: clarityLabels[mode],
          onClick: (e) => {
            window.Store.set('glassClarity', mode);
            if (window.LiquidGlass) window.LiquidGlass.setClarity(mode);
            claritySeg.querySelectorAll('button').forEach(b => b.classList.remove('on'));
            e.currentTarget.classList.add('on');
          },
        });
        claritySeg.appendChild(btn);
      });
      container.appendChild(card(
        rowEl('透明度', '水晶为纯透明玻璃（仅折射与高光），着色最实；越靠左越透', [claritySeg]),
      ));

      container.appendChild(heading('强调色'));
      const accentRow = U.el('div', { class: 'st-accent-row' });
      const accentNames = {
        '#0a84ff': '蓝色', '#5e5ce6': '紫罗兰', '#af52de': '紫色',
        '#ff2d55': '粉红色', '#ff9500': '橙色', '#34c759': '绿色',
        '#8e8e93': '石墨色', '#e91e63': '洋红色',
      };
      Object.keys(accentNames).forEach(c => {
        const dot = U.el('div', {
          class: `accent-dot ${window.Store.get('accent') === c ? 'active' : ''}`,
          title: accentNames[c],
          style: { background: c },
          onClick: (e) => {
            window.Store.set('accent', c);
            window.Desktop.applyAccent();
            accentRow.querySelectorAll('.accent-dot').forEach(d => d.classList.remove('active'));
            e.currentTarget.classList.add('active');
          },
        });
        accentRow.appendChild(dot);
      });
      container.appendChild(card(accentRow));

      container.appendChild(heading('高亮显示颜色'));
      container.appendChild(card(
        rowEl('高亮显示颜色', null, [
          selectEl('accent', [
            { value: '#0a84ff', label: '蓝色' },
            { value: '#af52de', label: '紫色' },
            { value: '#ff2d55', label: '粉红色' },
            { value: '#ff9500', label: '橙色' },
            { value: '#34c759', label: '绿色' },
            { value: '#8e8e93', label: '石墨色' },
          ], (v) => { window.Desktop.applyAccent(); }),
        ]),
      ));

      container.appendChild(heading('其他'));
      container.appendChild(card(
        rowEl('允许墙纸在浅色和深色模式之间变化', null, [switchEl('autoNight')]),
        rowEl('在滚动时显示滚动条', '自动', [
          selectEl('appearanceSize', [
            { value: 'small', label: '小型' }, { value: 'medium', label: '中' }, { value: 'large', label: '大型' },
          ]),
        ]),
        rowEl('显示动画效果（窗口打开/关闭）', null, [switchEl('animateWindows')]),
      ));

      container.appendChild(U.el('div', { class: 'st-note', text: '更改外观后，系统各 App（包括菜单栏、窗口、Dock）会同步切换为深色或浅色模式。' }));
    },

    wallpaper(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '桌面与屏幕保护程序' }));
      container.appendChild(heading('桌面图片'));
      const grid = U.el('div', { class: 'wall-grid' });
      window.Wallpapers.list().forEach(w => {
        const t = U.el('div', {
          class: `wall-thumb ${window.Store.get('wallpaper') === w.id ? 'active' : ''}`,
          style: { backgroundImage: window.Wallpapers.thumb ? window.Wallpapers.thumb(w.id) : window.Wallpapers.css(w.id), backgroundSize: 'cover' },
          onClick: (e) => {
            window.Store.set('wallpaper', w.id);
            window.Desktop.applyWallpaper();
            grid.querySelectorAll('.wall-thumb').forEach(x => x.classList.remove('active'));
            e.currentTarget.classList.add('active');
          },
        }, U.el('div', { class: 'wall-name', text: w.name }));
        grid.appendChild(t);
      });
      container.appendChild(grid);

      container.appendChild(heading('屏幕保护程序'));
      container.appendChild(card(
        rowEl('屏幕保护程序', '漂浮（默认）', [
          U.el('button', {
            class: 'mac-btn secondary', text: '立即预览',
            onClick: () => window.Desktop.screensaver(),
          }),
        ]),
        rowEl('在不活跃后开始', '20 分钟', [selectEl('appearanceSize', [{ value: 'medium', label: '20 分钟' }, { value: 'small', label: '10 分钟' }, { value: 'large', label: '1 小时' }])]),
      ));
    },

    dock(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '桌面与程序坞' }));
      container.appendChild(heading('程序坞'));
      container.appendChild(card(
        rowEl('大小', null, [
          U.el('input', {
            type: 'range', class: 'mac-range', min: 36, max: 80,
            value: window.Store.get('dockSize'), style: { width: '130px' },
            onInput: (e) => {
              window.Store.set('dockSize', +e.target.value);
              window.Dock.applySize();
            },
          }),
        ]),
        rowEl('放大', '鼠标悬停时放大图标', [switchEl('dockMagnify')]),
        rowEl('位置于屏幕', '底部', [
          selectEl('dockPosition', [
            { value: 'bottom', label: '底部' },
            { value: 'left', label: '左侧' },
            { value: 'right', label: '右侧' },
          ], (v) => window.Desktop.applyDockPosition(v)),
        ]),
        rowEl('自动隐藏和显示程序坞', null, [switchEl('dockAutohide', (v) => {
          document.getElementById('dock-wrap').style.opacity = v ? '0.15' : '1';
        })]),
        rowEl('打开应用程序时显示指示灯', null, [switchEl('dockMagnify')]),
      ));

      container.appendChild(heading('桌面与窗口'));
      container.appendChild(card(
        rowEl('在桌面上显示项目', null, [switchEl('spotlightApps')]),
        rowEl('点击墙纸以显示桌面', null, [switchEl('trueTone')]),
        rowEl('拖动窗口至屏幕边缘时平铺', null, [switchEl('animateWindows')]),
      ));

      container.appendChild(heading('调度中心'));
      container.appendChild(card(
        rowEl('单独的空间', null, [switchEl('spotlightWeb')]),
        rowEl('打开调度中心', '⌃↑ 或 F3', [
          U.el('button', {
            class: 'mac-btn secondary', text: '立即打开',
            onClick: () => window.Desktop.missionControl(),
          }),
        ]),
      ));

      container.appendChild(heading('热角'));
      const hotOpts = [
        { value: 'none', label: '—' },
        { value: 'mission', label: '调度中心' },
        { value: 'launchpad', label: '启动台' },
        { value: 'notification', label: '通知中心' },
        { value: 'desktop', label: '桌面' },
        { value: 'siri', label: 'Siri' },
        { value: 'screensaver', label: '屏幕保护程序' },
        { value: 'lock', label: '锁定屏幕' },
      ];
      container.appendChild(card(
        rowEl('左上角', null, [selectEl('hotTL', hotOpts)]),
        rowEl('右上角', null, [selectEl('hotTR', hotOpts)]),
        rowEl('左下角', null, [selectEl('hotBL', hotOpts)]),
        rowEl('右下角', null, [selectEl('hotBR', hotOpts)]),
      ));
      container.appendChild(U.el('div', {
        class: 'st-note',
        text: '将鼠标指针移动到屏幕四个角即可触发对应功能。建议右下角设为"桌面"、左上角设为"调度中心"来试试。',
      }));
    },

    controlcenter(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '控制中心' }));
      container.appendChild(heading('控制中心模块'));
      container.appendChild(card(
        rowEl('Wi-Fi', '在菜单栏中显示', [switchEl('wifi')]),
        rowEl('蓝牙', '在菜单栏中显示', [switchEl('bluetooth')]),
        rowEl('隔空投送', '所有人', [switchEl('airdrop')]),
        rowEl('专注模式', '在菜单栏中显示', [switchEl('focus')]),
        rowEl('屏幕镜像', '在控制中心中显示', [switchEl('trueTone')]),
        rowEl('显示器', '在控制中心中显示', [switchEl('nightShift')]),
        rowEl('声音', '在控制中心中显示', [switchEl('soundEffects')]),
        rowEl('电池', '在菜单栏中显示百分比', [switchEl('showBatteryPct', (v) => {
          const el = document.querySelector('.batt-pct');
          if (el) el.style.display = v ? '' : 'none';
        })]),
      ));
      container.appendChild(U.el('div', { class: 'st-note', text: '你可以通过点击菜单栏右侧的控制中心图标来查看和快速更改这些设置。' }));
    },

    sound(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '声音' }));
      container.appendChild(heading('输出'));
      container.appendChild(card(
        rowEl('输出设备', 'MacBook Pro 扬声器', [
          U.el('span', { style: { fontSize: '12px', color: 'var(--accent)' }, text: '内置扬声器' }),
        ]),
        rowEl('输出音量', null, [
          U.el('span', { text: '🔈' }),
          U.el('input', {
            type: 'range', class: 'mac-range', min: 0, max: 100,
            value: window.Store.get('volume'), style: { width: '150px' },
            onInput: (e) => window.Store.set('volume', +e.target.value),
            onChange: () => U.beep(700, .1),
          }),
          U.el('span', { text: '🔊' }),
        ]),
        rowEl('平衡', null, [
          U.el('input', { type: 'range', class: 'mac-range', value: 50, style: { width: '150px' } }),
        ]),
      ));

      container.appendChild(heading('声音效果'));
      container.appendChild(card(
        rowEl('提示声音', null, [
          selectEl('voice', [
            { value: '婷婷', label: '婷婷' },
            { value: 'Boop', label: 'Boop' },
            { value: 'Funk', label: 'Funk' },
            { value: 'Submarine', label: 'Submarine' },
          ], () => U.beep(660, .12)),
        ]),
        rowEl('播放声音效果', null, [switchEl('soundEffects')]),
        rowEl('在启动时播放声音', null, [switchEl('keyboardClicks')]),
        rowEl('播放用户界面声音效果', null, [switchEl('soundEffects')]),
        rowEl('更改音量时播放反馈', null, [switchEl('keyboardClicks')]),
      ));

      container.appendChild(heading('输入'));
      container.appendChild(card(
        rowEl('输入音量', '内置麦克风', [
          U.el('input', { type: 'range', class: 'mac-range', value: 70, style: { width: '150px' } }),
        ]),
        rowEl('提示音量', null, [switchEl('keyboardClicks')]),
      ));
    },

    displays(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '显示器' }));

      container.appendChild(heading('内建视网膜显示器'));
      container.appendChild(card(
        rowEl('分辨率', '默认', [
          U.el('div', { class: 'mac-seg' },
            U.el('button', { class: 'on', text: '默认' }),
            U.el('button', { text: '更大文字' }),
          ),
        ]),
        rowEl('亮度', null, [
          U.el('span', { text: '☀️' }),
          U.el('input', {
            type: 'range', class: 'mac-range', min: 15, max: 100,
            value: window.Store.get('brightness'), style: { width: '170px' },
            onInput: (e) => {
              window.Store.set('brightness', +e.target.value);
              window.Desktop.applyBrightness();
            },
          }),
        ]),
        rowEl('自动调节亮度', null, [switchEl('trueTone')]),
        rowEl('原彩显示', '自动适应环境光线', [switchEl('trueTone', () => window.Desktop.applyNightShift())]),
      ));

      container.appendChild(heading('夜览'));
      container.appendChild(card(
        rowEl('夜览', '在指定时间内将屏幕调至偏暖色调', [switchEl('nightShift', () => window.Desktop.applyNightShift())]),
        rowEl('色温', null, [
          U.el('span', { text: '较冷' }),
          U.el('input', {
            type: 'range', class: 'mac-range', min: 0, max: 100,
            value: window.Store.get('nightShiftIntensity'), style: { width: '140px' },
            onInput: (e) => {
              window.Store.set('nightShiftIntensity', +e.target.value);
              window.Desktop.applyNightShift();
            },
          }),
          U.el('span', { text: '较暖' }),
        ]),
        rowEl('计划', '关闭', [
          selectEl('autoNight', [{ value: 'false', label: '关闭' }, { value: 'true', label: '日落到日出' }]),
        ]),
      ));

      container.appendChild(heading('高级'));
      container.appendChild(card(
        rowEl('在睡眠时防止自动进入睡眠', null, [switchEl('autoNight')]),
        rowEl('在菜单栏中显示镜像选项', null, [switchEl('trueTone')]),
      ));
    },

    bluetooth(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '蓝牙' }));
      container.appendChild(card(
        rowEl('蓝牙', window.Store.get('bluetooth') ? '已开启 · 可被附近设备发现' : '已关闭', [
          switchEl('bluetooth', (v) => {
            window.Notifications.toast('蓝牙', v ? '蓝牙已开启' : '蓝牙已关闭', 'settings');
            render();
          }),
        ]),
      ));

      if (!window.Store.get('bluetooth')) {
        container.appendChild(U.el('div', { class: 'st-note', text: '打开蓝牙以连接附近的设备。' }));
        return;
      }

      container.appendChild(heading('我的设备'));
      const devs = [
        { name: 'AirPods Pro', icon: '🎧', status: '已连接 · 电量 78%', connected: true },
        { name: 'Magic Keyboard', icon: '⌨️', status: '已连接 · 电量 92%', connected: true },
        { name: 'Magic Trackpad', icon: '🖱', status: '已连接 · 电量 65%', connected: true },
      ];
      const devCard = U.el('div', { class: 'st-card' });
      devs.forEach(d => {
        devCard.appendChild(U.el('div', { class: 'dev-row' },
          U.el('div', { class: 'dev-ico', text: d.icon }),
          U.el('div', {},
            U.el('div', { class: 'st-row-label', text: d.name }),
            U.el('div', { class: 'st-row-sub', text: d.status }),
          ),
          U.el('div', { class: 'dev-status' },
            U.el('button', {
              class: 'mac-btn secondary', text: '断开',
              onClick: () => window.Notifications.toast('蓝牙', `${d.name} 已断开连接。`, 'settings'),
            }),
            U.el('span', { style: { color: 'var(--accent)' }, text: 'ℹ️' }),
          ),
        ));
      });
      container.appendChild(devCard);

      container.appendChild(heading('其他设备'));
      const other = U.el('div', { class: 'st-card' });
      [{ name: 'AirPods Max', icon: '🎧' }, { name: 'Bose QC45', icon: '🔊' }, { name: 'Sony WH-1000XM5', icon: '🎵' }].forEach(d => {
        other.appendChild(U.el('div', { class: 'dev-row' },
          U.el('div', { class: 'dev-ico', text: d.icon }),
          U.el('div', { class: 'st-row-label', text: d.name }),
          U.el('div', { class: 'dev-status' },
            U.el('button', {
              class: 'mac-btn', text: '连接',
              onClick: () => window.Notifications.toast('蓝牙', `正在连接 ${d.name}…`, 'settings'),
            }),
          ),
        ));
      });
      container.appendChild(other);
    },

    wifi(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: 'Wi-Fi' }));
      container.appendChild(card(
        rowEl('Wi-Fi', window.Store.get('wifi') ? '已开启' : '已关闭', [
          switchEl('wifi', (v) => {
            window.Notifications.toast('Wi-Fi', v ? `已连接到 ${window.Store.get('wifiName')}` : 'Wi-Fi 已关闭', 'settings');
            render();
          }),
        ]),
      ));

      if (!window.Store.get('wifi')) return;

      container.appendChild(heading('已知网络'));
      const known = U.el('div', { class: 'st-card' });
      known.appendChild(U.el('div', { class: 'dev-row' },
        U.el('div', { class: 'dev-ico', text: '📶' }),
        U.el('div', {},
          U.el('div', { class: 'st-row-label', text: window.Store.get('wifiName') }),
          U.el('div', { class: 'st-row-sub', text: '已连接 · 信号极佳 · 安全' }),
        ),
        U.el('div', { class: 'dev-status' },
          U.el('span', { style: { fontSize: '17px' }, text: '🔒' }),
          U.el('span', { style: { fontSize: '17px' }, text: '📶' }),
          U.el('span', { text: '已连接' }),
          U.el('span', { style: { color: 'var(--accent)' }, text: 'ℹ️' }),
        ),
      ));
      container.appendChild(known);

      container.appendChild(heading('其他网络'));
      const others = U.el('div', { class: 'st-card' });
      ['CMCC-Home', 'ChinaNet-5G', 'iPhone 的热点', 'TP-LINK_Guest', 'Neighbor-WiFi'].forEach(n => {
        others.appendChild(U.el('div', { class: 'dev-row' },
          U.el('div', { class: 'dev-ico', text: '📶' }),
          U.el('div', { class: 'st-row-label', text: n }),
          U.el('div', { class: 'dev-status' },
            U.el('span', { style: { fontSize: '16px' }, text: '🔒' }),
            U.el('button', {
              class: 'mac-btn', text: '连接',
              onClick: () => {
                window.Store.set('wifiName', n);
                window.Notifications.toast('Wi-Fi', `已连接到 ${n}`, 'settings');
                render();
              },
            }),
          ),
        ));
      });
      container.appendChild(others);

      container.appendChild(U.el('div', { class: 'st-note', text: '点击"连接"可切换网络，菜单栏 Wi-Fi 图标会同步显示连接状态。' }));
    },

    network(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '网络' }));
      container.appendChild(card(
        rowEl('Wi-Fi', window.Store.get('wifi') ? '已连接' : '未连接', [
          U.el('span', { style: { color: window.Store.get('wifi') ? '#34c759' : '#8e8e93' }, text: '●' }),
        ]),
        rowEl('蓝牙 PAN', '未连接', [U.el('span', { style: { color: '#8e8e93' }, text: '●' })]),
        rowEl('Thunderbolt Bridge', '未连接', [U.el('span', { style: { color: '#8e8e93' }, text: '●' })]),
      ));
      container.appendChild(heading('详细信息'));
      container.appendChild(card(
        rowEl('IP 地址', '192.168.1.105'),
        rowEl('子网掩码', '255.255.255.0'),
        rowEl('路由器', '192.168.1.1'),
        rowEl('DNS 服务器', '8.8.8.8, 8.8.4.4'),
        rowEl('MAC 地址', 'F0:18:98:A3:4B:2C'),
      ));
    },

    notifications(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '通知' }));
      container.appendChild(heading('通知中心'));
      container.appendChild(card(
        rowEl('允许通知', '在屏幕上显示横幅和通知中心提醒', [switchEl('soundEffects')]),
        rowEl('显示预览', '始终', [selectEl('appearanceSize', [{ value: 'medium', label: '始终' }, { value: 'small', label: '解锁时' }, { value: 'large', label: '从不' }])]),
        rowEl('允许通知重复提醒', null, [switchEl('animateWindows')]),
      ));
      container.appendChild(heading('应用程序通知'));
      const apps = [
        { name: '信息', icon: 'messages' }, { name: '邮件', icon: 'mail' },
        { name: '日历', icon: 'calendar' }, { name: '提醒事项', icon: 'reminders' },
        { name: '备忘录', icon: 'notes' }, { name: '音乐', icon: 'music' },
      ];
      const card2 = U.el('div', { class: 'st-card' });
      apps.forEach(a => {
        card2.appendChild(rowEl(a.name, '横幅、声音、标记', [
          switchEl('spotlightApps'),
          U.el('span', { style: { fontSize: '17px' }, text: '›' }),
        ], { icon: null }));
      });
      container.appendChild(card2);
    },

    focus(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '专注模式' }));
      const modes = [
        { name: '勿扰模式', icon: '🌙', desc: '静音所有通知' },
        { name: '工作', icon: '💼', desc: '仅允许工作相关通知' },
        { name: '个人', icon: '👤', desc: '仅允许来自个人联系人的通知' },
        { name: '睡眠', icon: '😴', desc: '就寝时静音通知' },
        { name: '驾驶', icon: '🚗', desc: '驾驶时减少干扰' },
        { name: '游戏', icon: '🎮', desc: '游戏时减少干扰' },
        { name: '健身', icon: '💪', desc: '健身时减少干扰' },
        { name: '正念', icon: '🧘', desc: '正念时保持专注' },
      ];
      modes.forEach(m => {
        container.appendChild(card(
          rowEl(m.name, m.desc, [
            switchEl('focus', (v) => {
              if (v) window.Notifications.toast('专注模式', `${m.name} 已开启，通知将暂时静音。`, 'settings');
            }),
          ]),
        ));
      });
      container.appendChild(U.el('div', { class: 'st-note', text: '开启专注模式后，所有应用通知横幅将不再显示，但会保留在通知中心中。' }));
    },

    general(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '通用' }));
      container.appendChild(heading('关于本机'));
      container.appendChild(card(
        rowEl('名称', window.Store.get('deviceName')),
        rowEl('芯片', 'Apple M3 Pro'),
        rowEl('内存', '18 GB'),
        rowEl('序列号', 'C02XW1YAJG5H'),
      ));
      container.appendChild(heading('软件更新'));
      container.appendChild(card(
        rowEl('自动保持最新', '自动安装 macOS 更新', [switchEl('autoNight')]),
        rowEl('检查更新', '上次检查：今天 09:24', [
          U.el('button', {
            class: 'mac-btn secondary', text: '立即检查',
            onClick: () => window.Notifications.toast('软件更新', '您的 Mac 已是最新版本（macOS 15.2）。', 'settings'),
          }),
        ]),
      ));
      container.appendChild(heading('存储空间'));
      const storageCard = U.el('div', { class: 'st-card' },
        U.el('div', { class: 'st-storage' },
          U.el('div', { class: 'st-storage-head' },
            U.el('div', { class: 'st-row-label', text: 'Macintosh HD · 512 GB' }),
            U.el('div', { class: 'st-row-sub', text: '可用 327.4 GB' }),
          ),
          U.el('div', { class: 'st-storage-track' },
            U.el('div', { class: 'st-storage-seg', style: { width: '22%', background: '#0a84ff' }, title: '应用' }),
            U.el('div', { class: 'st-storage-seg', style: { width: '8%', background: '#af52de' }, title: '照片' }),
            U.el('div', { class: 'st-storage-seg', style: { width: '6%', background: '#ff9500' }, title: '系统数据' }),
            U.el('div', { class: 'st-storage-seg', style: { width: '5%', background: '#8e8e93' }, title: '文稿' }),
          ),
          U.el('div', { class: 'st-storage-legend' },
            U.el('span', { html: '<i class="dot" style="background:#0a84ff"></i>应用 112 GB' }),
            U.el('span', { html: '<i class="dot" style="background:#af52de"></i>照片 41 GB' }),
            U.el('span', { html: '<i class="dot" style="background:#ff9500"></i>系统数据 30 GB' }),
            U.el('span', { html: '<i class="dot" style="background:#8e8e93"></i>文稿 26 GB' }),
          ),
        ),
      );
      container.appendChild(storageCard);

      container.appendChild(heading('启动磁盘'));
      container.appendChild(card(
        rowEl('启动磁盘', 'Macintosh HD', [
          U.el('button', {
            class: 'mac-btn secondary', text: '重新启动…',
            onClick: () => window.Desktop.restart(),
          }),
        ]),
      ));

      container.appendChild(heading('共享'));
      container.appendChild(card(
        rowEl('设备名称', null, [
          U.el('input', {
            class: 'mac-select', value: window.Store.get('deviceName'), style: { width: '160px' },
            onChange: (e) => window.Store.set('deviceName', e.target.value),
          }),
        ]),
        rowEl('文件共享', null, [switchEl('airdrop')]),
        rowEl('屏幕共享', null, [switchEl('wifi')]),
        rowEl('远程登录', null, [switchEl('bluetooth')]),
      ));

      container.appendChild(heading('重置'));
      container.appendChild(card(
        rowEl('重置应用数据', '清除邮件、日历、文稿、访达、提醒等应用数据（系统设置保留）', [
          U.el('button', {
            class: 'mac-btn secondary', text: '重置…',
            onClick: () => {
              if (!window.confirm('确定要清除所有应用数据吗？此操作不可撤销。')) return;
              if (window.AppData) window.AppData.clearAll();
              try {
                localStorage.removeItem('macos-notes');
                localStorage.removeItem('macos-reminders');
              } catch (e) { /* ignore */ }
              window.Notifications.toast('系统设置', '应用数据已清除，正在重新载入…', 'settings');
              setTimeout(() => location.reload(), 700);
            },
          }),
        ]),
      ));
    },

    siri(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: 'Siri 与聚焦' }));
      container.appendChild(heading('Siri'));
      container.appendChild(card(
        rowEl('启用询问 Siri', '用"嘿 Siri"或键盘快捷键激活', [switchEl('siriEnabled', (v) => {
          window.Notifications.toast('Siri', v ? 'Siri 已启用。' : 'Siri 已关闭。', 'siri');
        })]),
        rowEl('Siri 语音', null, [
          selectEl('siriVoice', [
            { value: 'voice1', label: '声音 1（男声 · 美国）' },
            { value: 'voice2', label: '声音 2（女声 · 美国）' },
            { value: 'voice3', label: '声音 3（男声 · 英国）' },
            { value: 'voice4', label: '声音 4（女声 · 澳大利亚）' },
          ]),
        ]),
        rowEl('语言', '中文（普通话 · 中国大陆）', [
          U.el('span', { style: { fontSize: '12px' }, text: '简体中文' }),
        ]),
        rowEl('Siri 回答时朗读回复', null, [switchEl('siriEnabled')]),
        rowEl('键盘快捷键', '按住 ⌘ 空格 或双击 ⌘', [
          U.el('button', {
            class: 'mac-btn secondary', text: '立即打开 Siri',
            onClick: () => window.Siri.open(),
          }),
        ]),
      ));

      container.appendChild(heading('监听'));
      container.appendChild(card(
        rowEl('监听"嘿 Siri"', null, [switchEl('siriListen', () => {})]),
        rowEl('在锁定屏幕上允许 Siri', null, [switchEl('siriEnabled')]),
      ));

      container.appendChild(heading('Siri 历史记录'));
      container.appendChild(card(
        rowEl('Siri 与听写历史记录', '与 Apple 共享以改进 Siri', [
          U.el('button', {
            class: 'mac-btn secondary', text: '删除 Siri 与听写历史记录',
            onClick: () => {
              window.Siri.clearHistory();
              window.Notifications.toast('Siri', 'Siri 与听写历史记录已删除。', 'siri');
            },
          }),
        ]),
      ));

      container.appendChild(heading('聚焦'));
      container.appendChild(card(
        rowEl('应用程序', '在聚焦搜索结果中包含应用', [switchEl('spotlightApps')]),
        rowEl('计算器', '在聚焦中支持数学计算', [switchEl('spotlightCalc')]),
        rowEl('网站搜索建议', '在聚焦中显示搜索建议', [switchEl('spotlightWeb')]),
      ));

      container.appendChild(U.el('div', {
        class: 'st-card', style: { padding: '16px', textAlign: 'center' },
      },
        U.el('div', { style: { fontSize: '13px', fontWeight: '700', color: 'var(--text-main)', marginBottom: '6px' }, text: '试试 Siri 的能力' }),
        U.el('div', { style: { fontSize: '12px', color: 'var(--text-sec)', lineHeight: '1.8' }, html: '打开暗色模式 · 调高音量 · 设置定时器 · 今天天气怎么样 · 打开系统设置 · 讲个笑话 · 23 乘以 47 等于多少' }),
        U.el('button', {
          class: 'mac-btn', style: { marginTop: '12px' }, text: '打开 Siri',
          onClick: () => window.Siri.open(),
        }),
      ));
    },

    spotlight(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '聚焦' }));
      container.appendChild(heading('搜索结果'));
      container.appendChild(card(
        rowEl('应用程序', null, [switchEl('spotlightApps')]),
        rowEl('计算器', '在搜索结果中显示计算结果', [switchEl('spotlightCalc')]),
        rowEl('网站搜索建议', null, [switchEl('spotlightWeb')]),
        rowEl('Siri 建议', null, [switchEl('siriEnabled')]),
      ));
      container.appendChild(heading('隐私'));
      container.appendChild(card(
        rowEl('隐私…', '阻止某些文件夹和磁盘出现在搜索结果中', [
          U.el('button', {
            class: 'mac-btn secondary', text: '隐私…',
            onClick: () => window.Notifications.toast('聚焦隐私', '隐私列表为空，所有位置均可被搜索。', 'settings'),
          }),
        ]),
      ));
      container.appendChild(U.el('div', { class: 'st-note', text: '按 ⌘ + 空格 打开聚焦搜索。现在就试试输入"计算器"或"亮度"！' }));
    },

    accessibility(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '辅助功能' }));
      container.appendChild(heading('视觉'));
      container.appendChild(card(
        rowEl('旁白', '朗读屏幕上的内容', [switchEl('siriEnabled', (v) => {
          if (v) window.Notifications.toast('旁白', '旁白已开启。', 'settings');
        })]),
        rowEl('缩放', '使用键盘快捷键放大屏幕', [switchEl('trueTone')]),
        rowEl('显示', '减少动态效果 / 增加对比度', [switchEl('reduceTransparency', (v) => {
          document.documentElement.style.setProperty('--glass-blur', v ? 'none' : 'saturate(180%) blur(28px)');
          document.documentElement.style.setProperty('--glass-bg', v ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.62)');
        })]),
        rowEl('减少动态效果', null, [switchEl('reduceTransparency')]),
      ));
      container.appendChild(heading('听觉'));
      container.appendChild(card(
        rowEl('字幕', '为音频提供字幕', [switchEl('keyboardClicks')]),
        rowEl('音频', '单声道音频 / 平衡', [switchEl('soundEffects')]),
      ));
      container.appendChild(heading('交互'));
      container.appendChild(card(
        rowEl('语音控制', '使用语音控制 Mac', [switchEl('siriListen')]),
        rowEl('键盘', '慢速键 / 粘滞键 / 鼠标键', [switchEl('keyboardClicks')]),
      ));
    },

    keyboard(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '键盘' }));
      container.appendChild(heading('键盘'));
      container.appendChild(card(
        rowEl('按键重复速率', null, [
          U.el('input', { type: 'range', class: 'mac-range', value: 65, style: { width: '140px' } }),
        ]),
        rowEl('重复前延迟', null, [
          U.el('input', { type: 'range', class: 'mac-range', value: 45, style: { width: '140px' } }),
        ]),
        rowEl('按键音效', null, [switchEl('keyboardClicks')]),
        rowEl('在光线较暗时调整键盘亮度', null, [switchEl('trueTone')]),
      ));
      container.appendChild(heading('键盘快捷键'));
      const shortcuts = [
        ['锁定屏幕', '⌃⌘Q'], ['显示桌面', 'F11'], ['调度中心', '⌃↑'],
        ['聚焦搜索', '⌘ 空格'], ['Siri', '按住 ⌘ 空格'], ['截屏', '⇧⌘5'],
      ];
      const sc = U.el('div', { class: 'st-card' });
      shortcuts.forEach(([a, b]) => sc.appendChild(rowEl(a, null, [U.el('span', { style: { fontSize: '12px', color: 'var(--text-sec)' }, text: b })])));
      container.appendChild(sc);

      container.appendChild(heading('输入法'));
      container.appendChild(card(
        rowEl('输入法', '简体拼音 · 简体双拼', [U.el('span', { style: { fontSize: '12px' }, text: '简体拼音' })]),
      ));
    },

    privacy(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '隐私与安全性' }));
      container.appendChild(heading('数据与隐私'));
      container.appendChild(card(
        rowEl('定位服务', '允许应用和服务确定你的位置', [switchEl('airdrop')]),
        rowEl('通讯录', '允许 2 个应用访问通讯录', [U.el('span', { text: '›' })]),
        rowEl('日历', '允许 3 个应用访问日历', [U.el('span', { text: '›' })]),
        rowEl('照片', '允许 4 个应用访问照片', [U.el('span', { text: '›' })]),
        rowEl('摄像头', '允许 2 个应用使用摄像头', [U.el('span', { text: '›' })]),
        rowEl('麦克风', '允许 3 个应用使用麦克风', [U.el('span', { text: '›' })]),
      ));
      container.appendChild(heading('安全性'));
      container.appendChild(card(
        rowEl('允许从以下位置下载的应用程序', 'App Store 与已知开发者', [
          selectEl('appearanceSize', [
            { value: 'medium', label: 'App Store 与已知开发者' },
            { value: 'small', label: 'App Store' },
            { value: 'large', label: '任何来源' },
          ]),
        ]),
        rowEl('FileVault', '已关闭', [switchEl('wifi')]),
        rowEl('防火墙', '已关闭', [switchEl('bluetooth')]),
      ));
    },

    about(container) {
      container.appendChild(U.el('div', { class: 'st-h1', text: '关于本机' }));
      container.appendChild(U.el('div', { class: 'about-hero' },
        U.el('div', { class: 'about-mac-img' }, U.el('div', { class: 'screen' })),
        U.el('div', { class: 'about-name', text: 'MacBook Pro' }),
        U.el('div', { class: 'about-sub', text: '14 英寸，2023 年 11 月' }),
      ));
      container.appendChild(card(
        rowEl('芯片', 'Apple M3 Pro'),
        rowEl('内存', '18 GB'),
        rowEl('启动磁盘', 'Macintosh HD'),
        rowEl('序列号', 'C02XW1YAJG5H'),
        rowEl('macOS', 'Sequoia 15.2（模拟）'),
        rowEl('显示器', '14.2 英寸 Liquid Retina XDR · 3024×1964'),
      ));

      container.appendChild(heading('系统报告'));
      container.appendChild(card(
        rowEl('更多信息…', '查看完整的硬件与软件信息', [
          U.el('button', {
            class: 'mac-btn secondary', text: '系统报告…',
            onClick: () => window.Apps.misc.sysInfo(),
          }),
        ]),
      ));

      container.appendChild(heading('存储'));
      container.appendChild(card(
        rowEl('Macintosh HD', '512 GB · 可用 327.4 GB', [
          U.el('div', {
            style: {
              width: '110px', height: '11px', borderRadius: '6px',
              background: 'linear-gradient(90deg,#0a84ff 22%,#af52de 22%,#af52de 30%,#ff9500 30%,#ff9500 36%,#e8e8ed 36%)',
            },
          }),
        ]),
      ));

      container.appendChild(U.el('div', {
        style: { textAlign: 'center', marginTop: '20px' },
      },
        U.el('button', {
          class: 'mac-btn secondary', text: '恢复默认设置',
          onClick: () => {
            window.Store.reset();
            window.Desktop.applyTheme();
            window.Desktop.applyWallpaper();
            window.Desktop.applyAccent();
            render();
            window.Notifications.toast('系统设置', '所有设置已恢复默认值。', 'settings');
          },
        }),
      ));
    },
  };

  function render() {
    const body = window.WM.getBody(state.winId);
    if (!body) return;
    body.innerHTML = '';
    const wrap = U.el('div', { class: 'st-wrap' });

    // 侧边栏
    const side = U.el('div', { class: 'st-side' });
    side.appendChild(U.el('input', {
      class: 'st-search', placeholder: '搜索',
      onInput: (e) => {
        const q = e.target.value.toLowerCase();
        side.querySelectorAll('.st-item').forEach(it => {
          it.style.display = it.textContent.toLowerCase().includes(q) ? '' : 'none';
        });
      },
    }));
    side.appendChild(U.el('div', { class: 'st-profile' },
      U.el('div', { class: 'st-avatar', text: (window.Store.get('userName') || 'U')[0] }),
      U.el('div', {},
        U.el('div', { class: 'st-name', text: window.Store.get('userName') }),
        U.el('div', { class: 'st-sub', text: 'Apple 账户 · iCloud' }),
      ),
    ));
    sidebarItems.forEach(g => {
      if (g.group) side.appendChild(U.el('div', { class: 'st-group-title', text: g.group }));
      g.items.forEach(it => {
        const el = U.el('div', {
          class: `st-item ${state.pane === it.id ? 'active' : ''}`,
        },
          U.el('div', { class: 'st-ico', style: { background: it.color }, html: paneGlyph(it.id) }),
          U.el('div', { text: it.name }),
        );
        el.addEventListener('click', () => {
          state.pane = it.id;
          render();
        });
        side.appendChild(el);
      });
    });

    // 主区域
    const main = U.el('div', { class: 'st-main' });
    const paneFn = panes[state.pane] || panes.appearance;
    paneFn(main);

    wrap.appendChild(side);
    wrap.appendChild(main);
    body.appendChild(wrap);
  }

  function open(pane) {
    if (pane) state.pane = pane;
    if (state.winId && window.WM.exists(state.winId)) {
      window.WM.focus(state.winId);
      render();
      return;
    }
    state.winId = window.WM.create({
      title: '系统设置',
      app: 'settings',
      width: 900,
      height: 620,
      minWidth: 740,
      minHeight: 480,
      icon: 'settings',
    });
    render();
  }

  window.Apps.settings = { open, render };
})();
