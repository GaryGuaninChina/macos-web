/* ===== apps/preview.js — 预览（图片查看器） =====
   API:
     Apps.preview.open()                     打开默认图片
     Apps.preview.open({ name, variant })    打开指定图片（variant: 0..3）
   Finder/桌面可用它打开 .png/.jpg。

   视觉：AppKit 工具栏（38px / 22px 图标按钮）+ 侧栏缩略图 + 灰色画布 + 24px 状态栏。
*/
window.Apps = window.Apps || {};

(() => {
  const INJECTED = { done: false };
  function injectStyle() {
    if (INJECTED.done) return;
    INJECTED.done = true;
    const style = document.createElement('style');
    style.id = 'preview-style';
    style.textContent = `
      .pv-wrap {
        display: flex; flex-direction: column; height: 100%;
        background: var(--app-content-bg); color: var(--label-1); font-size: 13px;
      }
      .pv-toolbar {
        height: 38px; flex: none; display: flex; align-items: center; gap: 3px; padding: 0 10px;
        background: var(--app-toolbar-bg);
        border-bottom: .5px solid var(--app-hairline);
      }
      .pv-tbtn {
        width: 26px; height: 22px; flex: none; padding: 0;
        display: flex; align-items: center; justify-content: center;
        border-radius: 5px; border: .5px solid transparent;
        color: var(--label-1); background: transparent;
        transition: background .12s ease, box-shadow .12s ease, color .12s ease;
      }
      .pv-tbtn:hover { background: var(--app-hover); }
      .pv-tbtn:active { background: rgba(0,0,0,.09); box-shadow: inset 0 .5px 2px rgba(0,0,0,.14); }
      .pv-tbtn:disabled { color: var(--label-3); background: transparent; box-shadow: none; }
      html.dark-mode .pv-tbtn:active { background: rgba(255,255,255,.12); }
      .pv-sep { width: 1px; height: 14px; flex: none; margin: 0 5px; background: var(--app-hairline); }
      .pv-pct {
        min-width: 42px; padding: 0 4px; text-align: center;
        font-size: 11px; color: var(--label-2); font-variant-numeric: tabular-nums;
      }
      .pv-title {
        margin-left: auto; padding-left: 10px; max-width: 46%;
        font-size: 11px; color: var(--label-2);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .pv-body { flex: 1; display: flex; min-height: 0; }
      .pv-side {
        width: 104px; flex: none; padding: 8px 8px 10px; overflow-y: auto;
        background: var(--app-sidebar-bg);
        border-right: .5px solid var(--app-hairline);
      }
      .pv-thumb {
        width: 100%; aspect-ratio: 4 / 3; border-radius: 4px; margin-bottom: 8px;
        border: 2px solid transparent; cursor: pointer; overflow: hidden;
        box-shadow: inset 0 0 0 .5px var(--app-hairline);
        transition: border-color .12s ease;
      }
      .pv-thumb:hover { border-color: rgba(120,120,128,.4); }
      .pv-thumb.on { border-color: var(--accent, #0a84ff); }
      .pv-stage {
        flex: 1; min-width: 0; display: flex; align-items: center; justify-content: center;
        overflow: hidden; background: #e4e4e8;
      }
      html.dark-mode .pv-stage { background: #161618; }
      .pv-canvas {
        width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
        transform-origin: center center; transition: transform .18s cubic-bezier(.2,.8,.2,1);
      }
      .pv-canvas svg {
        display: block; max-width: 100%; max-height: 100%; width: auto; height: auto;
        border-radius: 3px;
        box-shadow: 0 1px 3px rgba(0,0,0,.16), 0 0 0 .5px rgba(0,0,0,.12);
      }
      .pv-status {
        flex: none; height: 24px; display: flex; align-items: center; gap: 16px;
        padding: 0 12px; font-size: 11px; color: var(--label-2);
        border-top: .5px solid var(--app-hairline);
        background: var(--app-sidebar-bg);
        font-variant-numeric: tabular-nums;
      }
      .pv-status .pv-spacer { flex: 1; }
    `;
    document.head.appendChild(style);
  }

  /* 工具栏图标（SF Symbols 风格的内联 SVG） */
  const icon = (inner) => `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  const ICONS = {
    minus: icon('<path d="M3.5 8h9"/>'),
    plus: icon('<path d="M8 3.5v9M3.5 8h9"/>'),
    fit: icon('<path d="M6 3.5H3.5V6M10 3.5h2.5V6M6 12.5H3.5V10M10 12.5h2.5V10"/>'),
    rotate: icon('<path d="M12.8 7.2a4.8 4.8 0 1 1-1.5-3.3"/><path d="M12.9 2.4v3.2h-3.2"/>'),
    prev: icon('<path d="M10 3.8 5.8 8 10 12.2"/>'),
    next: icon('<path d="M6 3.8 10.2 8 6 12.2"/>'),
  };

  /* 用 SVG 生成"截图/照片"占位图（无外部资源） */
  function svgFor(variant, name) {
    const palettes = [
      ['#2b4f8f', '#8a5fb0', '#e08b7d'],
      ['#0f5f6b', '#3f9a8f', '#e8c07d'],
      ['#3b2f6b', '#7a5cc0', '#f0a3c8'],
      ['#5a3b2a', '#b07a4a', '#f2d39b'],
    ];
    const p = palettes[variant % palettes.length];
    const W = 760, H = 480;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <defs>
        <linearGradient id="bg${variant}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${p[0]}"/><stop offset=".55" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/>
        </linearGradient>
        <filter id="sh${variant}" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="14" flood-opacity=".38"/>
        </filter>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#bg${variant})"/>
      <rect width="${W}" height="26" fill="rgba(20,22,30,.42)"/>
      <text x="14" y="18" font-family="-apple-system,PingFang SC,sans-serif" font-size="11" fill="#fff">访达</text>
      <g filter="url(#sh${variant})">
        <rect x="90" y="78" width="580" height="330" rx="12" fill="rgba(250,250,253,.92)"/>
        <rect x="90" y="78" width="580" height="34" rx="12" fill="rgba(240,240,246,.98)"/>
        <circle cx="110" cy="95" r="5" fill="#ff5f57"/><circle cx="128" cy="95" r="5" fill="#febc2e"/><circle cx="146" cy="95" r="5" fill="#28c840"/>
        <rect x="110" y="132" width="130" height="258" rx="8" fill="rgba(238,238,244,.9)"/>
        <rect x="258" y="136" width="120" height="80" rx="7" fill="rgba(120,160,230,.35)"/>
        <rect x="396" y="136" width="120" height="80" rx="7" fill="rgba(230,160,190,.35)"/>
        <rect x="534" y="136" width="120" height="80" rx="7" fill="rgba(150,210,180,.35)"/>
        <rect x="258" y="232" width="120" height="80" rx="7" fill="rgba(240,200,140,.35)"/>
        <rect x="396" y="232" width="120" height="80" rx="7" fill="rgba(170,170,230,.35)"/>
        <rect x="534" y="232" width="120" height="80" rx="7" fill="rgba(150,210,220,.35)"/>
      </g>
      <text x="${W - 16}" y="${H - 14}" text-anchor="end" font-family="-apple-system,PingFang SC,sans-serif" font-size="10" fill="rgba(255,255,255,.75)">${(name || '预览').replace(/[<>&]/g, '')}</text>
    </svg>`;
  }

  const FILES = [
    { name: '截屏 2024-12-18.png', variant: 0 },
    { name: 'photo-001.jpg', variant: 1 },
    { name: 'IMG_0002.jpg', variant: 2 },
    { name: 'IMG_0003.jpg', variant: 3 },
  ];

  function open(opts = {}) {
    injectStyle();
    let idx = opts.name ? FILES.findIndex(f => f.name === opts.name) : 0;
    if (idx < 0) { FILES.push({ name: opts.name || '未命名图片.png', variant: FILES.length }); idx = FILES.length - 1; }
    let zoom = 1, rot = 0;

    const canvas = U.el('div', { class: 'pv-canvas', html: svgFor(FILES[idx].variant, FILES[idx].name) });
    const pct = U.el('div', { class: 'pv-pct', text: '100%' });
    const stage = U.el('div', { class: 'pv-stage' }, canvas);

    const apply = () => {
      canvas.style.transform = `scale(${zoom}) rotate(${rot}deg)`;
      pct.textContent = Math.round(zoom * 100) + '%';
    };
    const titleEl = U.el('div', { class: 'pv-title', text: FILES[idx].name });
    const infoEl = U.el('span', { text: '' });

    const setIdx = (n) => {
      idx = (n + FILES.length) % FILES.length;
      canvas.innerHTML = svgFor(FILES[idx].variant, FILES[idx].name);
      titleEl.textContent = FILES[idx].name;
      const ext = (FILES[idx].name.split('.').pop() || 'png').toUpperCase();
      infoEl.textContent = `760 × 480 · ${ext}`;
      side.querySelectorAll('.pv-thumb').forEach((t, i) => t.classList.toggle('on', i === idx));
    };

    const side = U.el('div', { class: 'pv-side' });
    FILES.forEach((f, i) => {
      const th = U.el('div', {
        class: 'pv-thumb' + (i === idx ? ' on' : ''),
        html: svgFor(f.variant, '').replace(/width="760" height="480"/, 'width="100%" height="100%"'),
        title: f.name,
        onClick: () => setIdx(i),
      });
      side.appendChild(th);
    });

    const tbtn = (key, title, onClick) => U.el('button', {
      class: 'pv-tbtn', title, 'aria-label': title, html: ICONS[key], onClick,
    });
    const sep = () => U.el('div', { class: 'pv-sep' });

    const toolbar = U.el('div', { class: 'pv-toolbar' },
      tbtn('minus', '缩小', () => { zoom = Math.max(.25, zoom / 1.2); apply(); }),
      pct,
      tbtn('plus', '放大', () => { zoom = Math.min(4, zoom * 1.2); apply(); }),
      sep(),
      tbtn('fit', '适合窗口', () => { zoom = 1; rot = 0; apply(); }),
      tbtn('rotate', '旋转', () => { rot = (rot + 90) % 360; apply(); }),
      sep(),
      tbtn('prev', '上一张', () => setIdx(idx - 1)),
      tbtn('next', '下一张', () => setIdx(idx + 1)),
      titleEl,
    );

    const status = U.el('div', { class: 'pv-status' },
      U.el('span', { text: '预览' }),
      infoEl,
      U.el('div', { class: 'pv-spacer' }),
      U.el('span', { text: '滚轮缩放 · ← / → 切换' }),
    );

    const wrap = U.el('div', { class: 'pv-wrap' },
      toolbar,
      U.el('div', { class: 'pv-body' }, side, stage),
      status,
    );

    const winId = window.WM.create({
      title: '预览', app: 'preview', icon: 'preview',
      width: 820, height: 580, minWidth: 520, minHeight: 360,
      content: wrap,
    });
    apply();
    setIdx(idx);

    const onKey = (e) => {
      if (!window.WM.exists(winId)) { document.removeEventListener('keydown', onKey); return; }
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === '+' || e.key === '=') { zoom = Math.min(4, zoom * 1.2); apply(); }
      else if (e.key === '-') { zoom = Math.max(.25, zoom / 1.2); apply(); }
      else if (e.key === '0') { zoom = 1; rot = 0; apply(); }
      else if (e.key === 'ArrowRight') setIdx(idx + 1);
      else if (e.key === 'ArrowLeft') setIdx(idx - 1);
    };
    document.addEventListener('keydown', onKey);
    stage.addEventListener('wheel', (e) => {
      e.preventDefault();
      zoom = Math.min(4, Math.max(.25, zoom * (e.deltaY > 0 ? 0.92 : 1.08)));
      apply();
    }, { passive: false });

    return { winId };
  }

  window.Apps.preview = { open };
})();
