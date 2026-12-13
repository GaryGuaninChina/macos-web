/* ===== auto-contrast.js — 「全透」模式下按背景亮度自动选黑/白文字 =====
   ------------------------------------------------------------
   不再用「黑色字 + 白色描边」这种双色勾边（看起来发花）。
   做法：
   1. 把当前壁纸画进 96×54 的小 canvas，得到一张亮度图；
   2. 每个玻璃面板取它的屏幕矩形，按 background-size: cover 的映射采样亮度平均值；
   3. 面板背后如果压着应用窗口，就用窗口材质（浅色≈白、深色≈深灰）的亮度；
   4. 用对比度公式在 #1c1c1e 与 #fff 之间选对比度更高的一个，写到 --auto-fg。
   只在 data-glass="full" 时生效，其余档位完全不插手。 */
(() => {
  const TARGETS = [
    '#menubar',
    '#menu-dropdown',
    '#ctx-menu',
    '#control-center',
    '#spotlight .spot-box',
    '#toast-area .toast',
    '#notif-banners .toast',
  ];

  const DARK = '#1c1c1e';
  const LIGHT = '#ffffff';

  let lumMap = null;
  let mapW = 0, mapH = 0, mapNw = 0, mapNh = 0;
  let mapSrc = '';
  let flatLum = 0.55;   // 没有预计算图（CSS 渐变壁纸）时的平均亮度

  const isFull = () => document.documentElement.dataset.glass === 'full';
  const isDark = () => document.documentElement.classList.contains('dark-mode');

  function cssColorLum(part) {
    const m = String(part).match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(',').map(Number);
    const a = p.length > 3 ? p[3] : 1;
    if (a < 0.2) return null;
    return (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255;
  }

  /* 壁纸亮度图：优先用构建时预计算的 window.WALL_LUMS（避免 file:// 下 canvas 被污染），
     CSS 渐变壁纸则用渐变色平均亮度兜底。 */
  function loadWallpaper() {
    const desk = document.getElementById('desktop');
    if (!desk) return;
    const bg = getComputedStyle(desk).backgroundImage || '';
    if (bg === mapSrc) return;
    mapSrc = bg;

    const m = bg.match(/url\(["']?([^"')]+)["']?\)/);
    const key = m ? decodeURIComponent(m[1].split('/').pop().split('?')[0]).replace(/\.(jpg|jpeg|png|webp)$/i, '') : '';
    const tables = window.WALL_LUMS || {};
    const t = key && tables[key];
    if (t && t.v) {
      lumMap = new Float32Array(t.v);
      mapW = t.w; mapH = t.h; mapNw = t.nw; mapNh = t.nh;
      apply();
      return;
    }

    // CSS 渐变：取所有色标的平均亮度
    lumMap = null;
    const colors = bg.match(/rgba?\([^)]+\)/g) || [];
    const vals = colors.map(cssColorLum).filter(v => v != null);
    flatLum = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0.55;
    apply();
  }

  function wallpaperLumAt(x, y) {
    if (!lumMap) return flatLum;
    const vw = window.innerWidth, vh = window.innerHeight;
    const scale = Math.max(vw / mapNw, vh / mapNh);
    const dw = mapNw * scale, dh = mapNh * scale;
    const ox = (vw - dw) / 2, oy = (vh - dh) / 2;
    let nx = (x - ox) / dw, ny = (y - oy) / dh;
    nx = Math.min(0.999, Math.max(0, nx));
    ny = Math.min(0.999, Math.max(0, ny));
    return lumMap[Math.min(mapH - 1, Math.floor(ny * mapH)) * mapW + Math.min(mapW - 1, Math.floor(nx * mapW))];
  }

  /* 元素实际背景色 → 亮度；透明/无背景返回 null */
  function colorLum(css) {
    if (!css) return null;
    const m = String(css).match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const parts = m[1].split(',').map(Number);
    const r = parts[0], g = parts[1], b = parts[2];
    const a = parts.length > 3 ? parts[3] : 1;
    if (!Number.isFinite(r) || a < 0.55) return null;
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  }

  /* 面板中心下方真正被画出来的东西的亮度：
     只认应用窗口里的实色内容（#windows-layer 内），找不到就回退壁纸采样。
     不能认 body/html 的底色，否则菜单压在桌面上时会被误判成"白底"。 */
  const CHROME = '#menubar, #dock, #menu-dropdown, #ctx-menu, #control-center, #spotlight, #notif-banners, #toast-area, #nc-scrim';
  function underlyingLum(cx, cy) {
    let els = [];
    try { els = document.elementsFromPoint(cx, cy) || []; } catch (e) { return null; }
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      if (!(el instanceof Element)) continue;
      if (!el.closest('#windows-layer')) continue;   // 只认应用窗口内容
      const l = colorLum(getComputedStyle(el).backgroundColor);
      if (l != null) return l;
    }
    return null;
  }

  /* 面板实际看到的背景亮度：优先取它下面真实内容（窗口/卡片）的底色，
     否则用壁纸亮度 × 该面板 backdrop-filter 的 brightness。 */
  function backdropLum(rect, brightness) {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const under = underlyingLum(cx, cy);
    if (under != null) return under;

    // 采样矩形内 5×3 个点，取中位数：
    // 面板常常一半压在亮天空、一半压在暗山体上，平均值会被极端值带偏，
    // 中位数更接近文字实际所处的那片背景。
    const lums = [];
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 3; j++) {
        const x = rect.left + (rect.width * (i + 0.5)) / 5;
        const y = rect.top + (rect.height * (j + 0.5)) / 3;
        lums.push(wallpaperLumAt(x, y));
      }
    }
    lums.sort((a, b) => a - b);
    const median = lums[Math.floor(lums.length / 2)];
    // 面板自身 backdrop-filter 里的 brightness 会把背景压亮/压暗
    return median * brightness;
  }

  /* 黑 / 白选择：按感知阈值。深蓝海面这种「数学亮度不高但看着偏暗」的背景用白字，
     天空、白窗口这种亮背景用黑字。阈值 0.42 是逐张截图目测调出来的。 */
  function pickFg(bgLum) {
    const b = Math.min(0.98, Math.max(0.02, bgLum));
    return b >= 0.42 ? DARK : LIGHT;
  }

  function setAuto(el, fg) {
    if (el.dataset.autoFg === fg) return;
    el.dataset.autoFg = fg;
    const fg2 = fg === DARK ? '#1c1c1e' : '#ffffff';
    el.dataset.autoTone = fg === DARK ? 'dark' : 'light';
    el.style.setProperty('--auto-fg', fg2);
    el.style.setProperty('--auto-hover', fg === DARK ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.12)');
    el.style.setProperty('--auto-line', fg === DARK ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.22)');
  }

  /* 不同面板的 backdrop brightness（跟随 app-solid.css v12/v13 的取值）
     水晶档不压亮度：背景就是原样（只有折射），所以系数为 1。 */
  function brightnessFor(el) {
    if (document.documentElement.hasAttribute('data-crystal')) return 1;
    const dark = isDark();
    if (el.id === 'menubar') return dark ? 0.45 : 0.93;
    if (el.id === 'control-center') return dark ? 0.50 : 0.95;
    if (el.classList && el.classList.contains('spot-box')) return dark ? 0.52 : 0.96;
    if (el.id === 'menu-dropdown' || el.id === 'ctx-menu') return dark ? 0.52 : 0.95;
    return dark ? 0.54 : 0.95;
  }

  function clearAuto(el) {
    delete el.dataset.autoFg;
    delete el.dataset.autoTone;
    el.style.removeProperty('--auto-fg');
    el.style.removeProperty('--auto-hover');
    el.style.removeProperty('--auto-line');
  }

  function apply() {
    if (!lumMap) { loadWallpaper(); return; }

    // 菜单栏在「所有」透明度档位下都要跟随壁纸（深色壁纸 → 白字），
    // 否则浅色主题 + 深色壁纸会变成黑字看不见。
    const mb = document.getElementById('menubar');
    if (mb) {
      const r = mb.getBoundingClientRect();
      if (r.width && r.height) setAuto(mb, pickFg(backdropLum(r, brightnessFor(mb))));
    }

    if (!isFull()) {
      document.querySelectorAll('[data-auto-fg]').forEach((el) => {
        if (el.id !== 'menubar') clearAuto(el);
      });
      return;
    }

    TARGETS.forEach((sel) => {
      if (sel === '#menubar') return;
      document.querySelectorAll(sel).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        // 控制中心：优先用「显示器 / 声音」这些分区标签实际占据的矩形判断，
        // 而不是整个面板（面板上半部分常压着亮天空，会把黑色的选区整体拉亮）。
        let sr = r;
        if (el.id === 'control-center') {
          const labels = [...el.querySelectorAll('.cc-label')];
          if (labels.length) {
            let l = Infinity, t = Infinity, rr = -Infinity, b = -Infinity;
            labels.forEach((n) => {
              const q = n.getBoundingClientRect();
              l = Math.min(l, q.left); t = Math.min(t, q.top);
              rr = Math.max(rr, q.right); b = Math.max(b, q.bottom);
            });
            sr = { left: l, top: t, width: Math.max(1, rr - l), height: Math.max(1, b - t) };
          } else {
            sr = { left: r.left, top: r.top, width: r.width * 0.58, height: r.height };
          }
        }
        let lum = backdropLum(sr, brightnessFor(el));
        // 聚焦搜索底下还有一层 .3 黑色遮罩
        if (el.classList && el.classList.contains('spot-box')) lum *= 0.72;
        setAuto(el, pickFg(lum));
      });
    });
  }

  let raf = 0;
  const schedule = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; apply(); });
  };

  function boot() {
    loadWallpaper();
    window.addEventListener('resize', () => { loadWallpaper(); schedule(); });
    window.addEventListener('scroll', schedule, true);
    document.addEventListener('transitionend', schedule, true);
    if (window.Store) {
      window.Store.on('wallpaper', () => { mapSrc = ''; lumMap = null; loadWallpaper(); schedule(); });
      window.Store.on('glassClarity', schedule);
    }
    // 菜单/控制中心是动态插入的，用 MutationObserver 触发重算
    try {
      const mo = new MutationObserver(schedule);
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    } catch (e) { /* ignore */ }
    setInterval(() => apply(), 400);
    schedule();
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(boot, 300);
  } else {
    document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 300));
  }

  window.AutoContrast = {
    apply, refresh: schedule, loadWallpaper,
    _debug: () => ({ loaded: !!lumMap, src: mapSrc.slice(0, 80), nw: mapNw, nh: mapNh, flatLum }),
    _sample: (x, y) => ({ wall: +wallpaperLumAt(x, y).toFixed(3), under: underlyingLum(x, y) }),
    _pick: (b) => pickFg(b),
  };
})();
