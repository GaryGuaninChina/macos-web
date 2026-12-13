/* ===== hud.js — 亮度 / 音量 HUD（macOS 风格的居中浮层） =====
   按 F1/F2 / F10/F11/F12 时出现：毛玻璃方块 + 图标 + 分段条，
   160ms 淡入、220ms 弹出，1.1s 后自动淡出。 */
(() => {
  const ICONS = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.4M12 19v2.4M2.6 12H5M19 12h2.4M5.2 5.2l1.7 1.7M17.1 17.1l1.7 1.7M18.8 5.2l-1.7 1.7M6.9 17.1l-1.7 1.7"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.2h3.2L12 5.4v13.2L7.2 14.8H4z" fill="currentColor" stroke="none"/><path d="M15.4 9a4.2 4.2 0 0 1 0 6M17.8 6.6a7.6 7.6 0 0 1 0 10.8"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.2h3.2L12 5.4v13.2L7.2 14.8H4z" fill="currentColor" stroke="none"/><path d="m15.6 9.8 4.6 4.4M20.2 9.8l-4.6 4.4"/></svg>',
  };

  let el, fill, iconEl, labelEl, timer = 0, hideTimer = 0;

  function ensure() {
    if (el) return;
    el = document.createElement('div');
    el.id = 'hud';
    el.setAttribute('role', 'status');
    el.innerHTML =
      '<div class="hud-icon"></div>' +
      '<div class="hud-bar"><div class="hud-fill"></div></div>' +
      '<div class="hud-label"></div>';
    document.body.appendChild(el);
    iconEl = el.querySelector('.hud-icon');
    fill = el.querySelector('.hud-fill');
    labelEl = el.querySelector('.hud-label');
  }

  function show(kind, value) {
    ensure();
    const v = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
    if (kind === 'volume') {
      iconEl.innerHTML = v === 0 ? ICONS.mute : ICONS.speaker;
      labelEl.textContent = v === 0 ? '静音' : '音量 ' + v + '%';
    } else {
      iconEl.innerHTML = ICONS.sun;
      labelEl.textContent = '亮度 ' + v + '%';
    }
    fill.style.width = v + '%';
    el.classList.add('show');
    clearTimeout(timer);
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => el.classList.remove('show'), 1100);
  }

  function hide() {
    clearTimeout(timer);
    clearTimeout(hideTimer);
    if (el) el.classList.remove('show');
  }

  window.HUD = { show, hide };
})();
