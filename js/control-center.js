/* ===== control-center.js — 控制中心 + 通知中心 ===== */
window.CC = (() => {
  let open = null; // 'cc' | 'nc' | null

  /* 当前歌曲封面：有真实封面就铺图，没有就退回 CSS 渐变 */
  function albumEl() {
    const M = window.Apps.music;
    const cover = M && M.currentCover ? M.currentCover() : null;
    return U.el('div', {
      class: 'cc-album',
      style: cover ? {
        backgroundImage: `url('${cover}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      } : {},
    });
  }

  function iconSvg(name) {
    const icons = {
      wifi: `<svg viewBox="0 0 20 16" width="15" height="13" fill="currentColor"><path d="M10 13.2a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM6.6 9.8a5.4 5.4 0 0 1 6.8 0l1.3-1.5a7.4 7.4 0 0 0-9.4 0zM3.4 6.2a10 10 0 0 1 13.2 0l1.3-1.5a12 12 0 0 0-15.8 0z"/></svg>`,
      bluetooth: `<svg viewBox="0 0 24 24" width="15" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5v19l5.5-5.5L7 6l10.5-5.5L12 2.5"/></svg>`,
      airdrop: `<svg viewBox="0 0 24 24" width="15" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8"/></svg>`,
      focus: `<svg viewBox="0 0 24 24" width="15" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`,
      sunset: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3.5 18.5h17M7 18.5a5 5 0 0 1 10 0"/><path d="M12 4.5v2.2M5.4 8.2l1.6 1.6M18.6 8.2 17 9.8M2.6 14.2h2.2M19.2 14.2h2.2"/></svg>`,
      sun: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 3.2v2.1M12 18.7v2.1M3.2 12h2.1M18.7 12h2.1M5.8 5.8l1.5 1.5M16.7 16.7l1.5 1.5M18.2 5.8l-1.5 1.5M7.3 16.7l-1.5 1.5"/></svg>`,
      screen: `<svg viewBox="0 0 24 24" width="15" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`,
      sound: `<svg viewBox="0 0 24 24" width="15" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>`,
      keyboard: `<svg viewBox="0 0 24 24" width="15" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/></svg>`,
      battery: `<svg viewBox="0 0 28 14" width="18" height="10" fill="currentColor"><rect x="1" y="1.5" width="21" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".55"/><rect x="2.8" y="3.3" width="15" height="7.4" rx="1.6"/><path d="M23.6 5v4c1.2-.3 1.7-1 1.7-2s-.5-1.7-1.7-2z" opacity=".55"/></svg>`,
    };
    return icons[name] || '';
  }

  function toggleRow(icon, label, sub, isOn, onClick) {
    return U.el('div', { class: 'cc-row', onClick },
      U.el('div', { class: `cc-ico ${isOn ? 'on' : ''}`, html: iconSvg(icon) }),
      U.el('div', { style: { minWidth: '0' } },
        U.el('div', { class: 'cc-label', text: label }),
        U.el('div', { class: 'cc-sub', text: sub }),
      ),
    );
  }

  /* 胶囊滑块：用 --v 变量绘制已填充部分 */
  function setSliderFill(el) {
    const min = Number(el.min) || 0;
    const max = Number(el.max) || 100;
    const v = Number(el.value);
    const pct = max > min ? ((v - min) / (max - min)) * 100 : 0;
    el.style.setProperty('--v', pct.toFixed(2) + '%');
  }

  function pillSlider({ min, max, value, icon, onInput, onChange }) {
    const input = U.el('input', {
      type: 'range', class: 'cc-slider', min, max, value,
      onInput: (e) => { setSliderFill(e.target); onInput && onInput(+e.target.value); },
      onChange: (e) => { setSliderFill(e.target); onChange && onChange(+e.target.value); },
    });
    setSliderFill(input);
    return U.el('div', { class: 'cc-slider-wrap' },
      icon ? U.el('div', { class: 'cc-slider-ico', html: icon }) : null,
      input,
    );
  }

  function renderCC() {
    const cc = document.getElementById('control-center');
    cc.innerHTML = '';
    const S = window.Store;

    // 连接模块
    const conn = U.el('div', { class: 'cc-card full cc-conn' });
    [
      ['wifi', 'Wi-Fi', S.get('wifi') ? S.get('wifiName') : '已关闭', S.get('wifi'),
        () => { S.set('wifi', !S.get('wifi')); renderCC(); }],
      ['bluetooth', '蓝牙', S.get('bluetooth') ? '已开启' : '已关闭', S.get('bluetooth'),
        () => { S.set('bluetooth', !S.get('bluetooth')); renderCC(); }],
      ['airdrop', '隔空投送', S.get('airdrop') ? '所有人' : '已关闭', S.get('airdrop'),
        () => { S.set('airdrop', !S.get('airdrop')); renderCC(); }],
    ].forEach(([ic, label, sub, on, click]) => {
      conn.appendChild(toggleRow(ic, label, sub, on, click));
    });
    cc.appendChild(conn);

    // 专注模式（只有行本身可点，避免事件冒泡导致双重切换）
    cc.appendChild(U.el('div', { class: 'cc-card full' },
      toggleRow('focus', '专注模式', S.get('focus') ? '勿扰模式' : '已关闭', S.get('focus'), () => {
        S.set('focus', !S.get('focus')); renderCC();
      })));

    // 显示器
    const disp = U.el('div', { class: 'cc-card full' },
      U.el('div', { class: 'cc-toggle-label', text: '显示器' }),
      U.el('div', { class: 'cc-row cc-togrow' },
        U.el('div', { class: 'cc-tog' },
          U.el('div', { class: `cc-ico ${S.get('nightShift') ? 'on' : ''}`, style: { width: '26px', height: '26px' }, html: iconSvg('sunset'), onClick: (e) => { e.stopPropagation(); S.set('nightShift', !S.get('nightShift')); renderCC(); window.Desktop.applyNightShift(); } }),
          U.el('div', { class: 'cc-sub', text: '夜览' }),
        ),
        U.el('div', { class: 'cc-tog' },
          U.el('div', { class: `cc-ico ${S.get('trueTone') ? 'on' : ''}`, style: { width: '26px', height: '26px' }, html: iconSvg('sun'), onClick: (e) => { e.stopPropagation(); S.set('trueTone', !S.get('trueTone')); renderCC(); } }),
          U.el('div', { class: 'cc-sub', text: '原彩' }),
        ),
      ),
      pillSlider({
        min: 15, max: 100, value: S.get('brightness'),
        icon: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.2 5.2l1.9 1.9M16.9 16.9l1.9 1.9M18.8 5.2l-1.9 1.9M7.1 16.9l-1.9 1.9" stroke-linecap="round"/></svg>`,
        onInput: (v) => { S.set('brightness', v); window.Desktop.applyBrightness(); },
      }),
    );
    cc.appendChild(disp);

    // 声音
    cc.appendChild(U.el('div', { class: 'cc-card full' },
      U.el('div', { class: 'cc-toggle-label', text: '声音' }),
      pillSlider({
        min: 0, max: 100, value: S.get('volume'),
        icon: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5 6 9H2v6h4l5 4z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.3 5.8a9 9 0 0 1 0 12.4" stroke-linecap="round"/></svg>`,
        onInput: (v) => { S.set('volume', v); },
        onChange: () => U.beep(700, .08),
      }),
    ));

    // 音乐
    cc.appendChild(U.el('div', { class: 'cc-card full' },
      U.el('div', { class: 'cc-music' },
        albumEl(),
        U.el('div', { style: { minWidth: '0' } },
          U.el('div', { class: 'cc-label', text: '正在播放' }),
          U.el('div', {
            class: 'cc-sub',
            style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
            text: (window.Apps.music && window.Apps.music.nowPlayingText()) || '未播放',
          }),
        ),
      ),
      U.el('div', { class: 'cc-music-ctrl' },
        U.el('span', { text: '⏮', title: '上一首', onClick: () => window.Apps.music && window.Apps.music.prev() }),
        U.el('span', { text: window.Apps.music && window.Apps.music.isPlaying() ? '⏸' : '▶️', title: '播放 / 暂停', onClick: () => { window.Apps.music && window.Apps.music.toggle(); renderCC(); } }),
        U.el('span', { text: '⏭', title: '下一首', onClick: () => { window.Apps.music && window.Apps.music.next(); renderCC(); } }),
      ),
    ));

    // 快捷操作
    cc.appendChild(U.el('div', { class: 'cc-card full cc-actions' },
      U.el('button', {
        class: 'mac-btn secondary', text: '屏幕镜像',
        onClick: () => window.Notifications.toast('屏幕镜像', '没有发现可镜像的设备。', 'settings'),
      }),
      U.el('button', {
        class: 'mac-btn secondary', text: '专注模式设置',
        onClick: () => { close(); window.Apps.settings.open('focus'); },
      }),
    ));
  }

  function renderNC() {
    const nc = document.getElementById('notif-center');
    nc.innerHTML = '';

    const notifs = window.Notifications.list();

    // 顶部标题 + 清除按钮（固定在最上方，不再被横幅遮挡）
    nc.appendChild(U.el('div', { class: 'nc-head' },
      U.el('span', { class: 'nc-head-title', text: '通知中心' }),
      notifs.length
        ? U.el('button', { class: 'nc-clear', text: '清除所有通知', onClick: () => { window.Notifications.clear(); renderNC(); } })
        : null,
    ));

    // 通知列表（macOS：通知在小组件之上）
    notifs.forEach((n, i) => {
      const card = U.el('div', { class: 'nc-card' },
        U.el('div', {
          class: 'toast-icon',
          html: `<div style="width:30px;height:30px">${window.Icons.get(n.icon) || ''}</div>`,
        }),
        U.el('div', { style: { minWidth: '0', flex: '1' } },
          U.el('div', { class: 'toast-title', text: n.title }),
          U.el('div', { class: 'toast-body', text: n.body }),
          U.el('div', { class: 'cc-sub', style: { marginTop: '5px' }, text: n.time }),
        ),
      );
      card.style.animationDelay = Math.min(i * 26, 160) + 'ms';
      nc.appendChild(card);
    });

    if (!notifs.length) {
      nc.appendChild(U.el('div', { class: 'nc-empty', text: '没有新通知' }));
    }

    let wi = 0;
    const widget = (...children) => {
      const el = U.el('div', { class: 'nc-widget' }, ...children);
      el.style.animationDelay = Math.min(notifs.length * 26 + (wi++) * 30, 320) + 'ms';
      return el;
    };

    // 时钟 + 电池小组件
    const now = new Date();
    const pct = window.Desktop.batteryInfo ? window.Desktop.batteryInfo() : 86;
    nc.appendChild(widget(
      U.el('div', { style: { display: 'flex', gap: '13px', alignItems: 'center' } },
        U.el('div', { style: { flex: '1' } },
          U.el('div', { class: 'nc-title', text: '时钟' }),
          U.el('div', { style: { fontSize: '27px', fontWeight: '300', color: 'var(--text-main)', fontVariantNumeric: 'tabular-nums' }, text: U.fmtTime(now) }),
          U.el('div', { class: 'cc-sub', text: U.fmtDateLong(now) }),
        ),
        U.el('div', { class: 'nc-vsep' }),
        U.el('div', { style: { flex: '1' } },
          U.el('div', { class: 'nc-title', text: '电池' }),
          U.el('div', {
            style: {
              display: 'flex', alignItems: 'center', gap: '8px',
              fontSize: '27px', fontWeight: '300', color: 'var(--text-main)',
              fontVariantNumeric: 'tabular-nums',
            },
          },
            U.el('span', { text: `${pct}%` }),
            U.el('div', { class: 'nc-batt-track' },
              U.el('div', {
                class: 'nc-batt-fill',
                style: { width: pct + '%', background: pct > 25 ? '#34c759' : '#ff3b30' },
              }),
            ),
          ),
          U.el('div', { class: 'cc-sub', text: `预计可用 ${Math.floor(pct / 16)} 小时 ${((pct % 16) * 4)} 分钟` }),
        ),
      ),
    ));

    // 正在播放小组件
    const M = window.Apps.music;
    nc.appendChild(widget(
      U.el('div', { class: 'nc-title', text: '正在播放' }),
      U.el('div', { class: 'cc-music' },
        albumEl(),
        U.el('div', { style: { flex: '1', minWidth: '0' } },
          U.el('div', { class: 'cc-label', style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }, text: (M && M.nowPlayingText()) || '未播放' }),
          U.el('div', { class: 'cc-sub', text: '音乐 · 我的资料库' }),
        ),
        U.el('div', { class: 'cc-music-ctrl', style: { marginTop: '0', gap: '10px' } },
          U.el('span', { text: '⏮', title: '上一首', onClick: () => M && M.prev() }),
          U.el('span', { text: M && M.isPlaying() ? '⏸' : '▶️', title: '播放 / 暂停', onClick: () => { M && M.toggle(); renderNC(); } }),
          U.el('span', { text: '⏭', title: '下一首', onClick: () => M && M.next() }),
        ),
      ),
    ));

    // 天气小组件
    nc.appendChild(widget(
      U.el('div', { class: 'nc-title', text: '天气' }),
      U.el('div', { style: { display: 'flex', alignItems: 'center', gap: '13px' } },
        U.el('div', { style: { fontSize: '32px' }, text: '☀️' }),
        U.el('div', {},
          U.el('div', { style: { fontSize: '27px', fontWeight: '300', color: 'var(--text-main)' }, text: '23°' }),
          U.el('div', { class: 'cc-sub', text: '晴 · 上海市' }),
        ),
      ),
      U.el('div', { class: 'cc-sub', style: { marginTop: '10px' }, text: '最高 25°  最低 17°  降水概率 0%' }),
    ));

    // 日历小组件
    nc.appendChild(widget(
      U.el('div', { class: 'nc-title', text: '日历' }),
      U.el('div', { style: { display: 'flex', gap: '12px', alignItems: 'center' } },
        U.el('div', { style: { textAlign: 'center' } },
          U.el('div', { style: { fontSize: '11px', color: '#ff3b30', fontWeight: '700' }, text: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][now.getDay()] }),
          U.el('div', { style: { fontSize: '32px', fontWeight: '300', color: 'var(--text-main)', lineHeight: '1.1' }, text: String(now.getDate()) }),
        ),
        U.el('div', {},
          U.el('div', { style: { fontSize: '13px', fontWeight: '600', color: 'var(--text-main)' }, text: '今天没有安排' }),
          U.el('div', { class: 'cc-sub', text: '在日历中创建日程' }),
        ),
      ),
    ));

    // 提醒事项
    nc.appendChild(widget(
      U.el('div', { class: 'nc-title', text: '提醒事项' }),
      U.el('div', { class: 'cc-sub', text: '今天没有到期的提醒事项' }),
    ));
  }

  /* 通知中心打开时的桌面压暗遮罩（懒创建） */
  function getScrim() {
    let s = document.getElementById('nc-scrim');
    if (!s) {
      s = U.el('div', { id: 'nc-scrim' });
      document.getElementById('desktop').appendChild(s);
    }
    return s;
  }

  function show(which) {
    close();
    // 先暂停新横幅，再立即清掉当前横幅（不播退场动画，避免与面板入场叠加闪烁）
    window.Notifications.setBannersSuppressed(true);
    window.Notifications.clearToasts(true);
    open = which;
    if (which === 'cc') {
      renderCC();
      document.getElementById('control-center').classList.remove('hidden');
    } else {
      renderNC();
      document.getElementById('notif-center').classList.remove('hidden');
      getScrim().classList.add('on');
    }
  }

  function close() {
    const wasOpen = !!open;
    open = null;
    document.getElementById('control-center').classList.add('hidden');
    document.getElementById('notif-center').classList.add('hidden');
    const scrim = document.getElementById('nc-scrim');
    if (scrim) scrim.classList.remove('on');
    if (wasOpen) {
      // 直接丢弃面板打开期间暂存的横幅（不留残影）
      window.Notifications.setBannersSuppressed(false);
    }
  }

  function toggle(which) {
    if (open === which) close();
    else show(which);
  }

  function init() {
    document.getElementById('mb-cc').addEventListener('click', (e) => { e.stopPropagation(); toggle('cc'); });
    document.getElementById('mb-clock').addEventListener('click', (e) => { e.stopPropagation(); toggle('nc'); });
    document.getElementById('mb-wifi').addEventListener('click', (e) => {
      e.stopPropagation();
      const S = window.Store;
      S.set('wifi', !S.get('wifi'));
      window.Notifications.toast('Wi-Fi', S.get('wifi') ? `已连接到 ${S.get('wifiName')}` : 'Wi-Fi 已关闭', 'settings');
    });
    document.getElementById('mb-battery').addEventListener('click', (e) => {
      e.stopPropagation();
      const pct = window.Desktop.batteryInfo ? window.Desktop.batteryInfo() : 86;
      window.Menubar.showCustom([
        { label: `电池剩余 ${pct}%`, disabled: true },
        { label: `预计可使用 ${Math.floor(pct / 16)} 小时 ${((pct % 16) * 4)} 分钟`, disabled: true },
        { sep: true },
        { label: '使用电池供电', check: true },
        { label: '低电量模式', check: false, action: () => window.Notifications.toast('电池', '低电量模式已开启。', 'settings') },
        { sep: true },
        { label: '能耗较高的应用', disabled: true },
        { label: '    Safari 浏览器 — 12.4%', disabled: true },
        { label: '    活动监视器 — 6.2%', disabled: true },
        { label: '    Siri — 4.8%', disabled: true },
        { sep: true },
        { label: '电池设置…', action: () => window.Apps.settings.open('general') },
      ], e.currentTarget.getBoundingClientRect().left);
    });
    document.addEventListener('click', (e) => {
      // 面板内容会在点击时立即重渲染（如开关、清除通知），此时事件 target 已脱离文档，
      // 不能据此判断"点到面板外面"，否则会误关面板。
      if (!(e.target instanceof Element) || !e.target.isConnected) return;
      if (!e.target.closest('#control-center') && !e.target.closest('#notif-center') &&
          !e.target.closest('#mb-cc') && !e.target.closest('#mb-clock')) close();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  return { init, show, close, toggle, renderCC, renderNC };
})();
