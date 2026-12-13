/* ===== apps/photos.js — 照片 ===== */
window.Apps = window.Apps || {};

(() => {
  const state = { winId: null, tab: '图库', zoom: 110, favorites: new Set(), viewer: null };

  // 真实照片：由 assets/示例图片 生成，见 js/photos-data.js
  const photos = (window.PHOTOS_DATA || []).map((p) => ({ ...p, src: p.src || p.file }));

  const SIDEBAR = [
    ['图库', 'library'], ['为你推荐', 'sparkles'], ['收藏', 'heart'], ['最近项目', 'clock'], ['人物与宠物', 'person'], ['地点', 'pin'],
  ];

  /* AppKit 风格内联 SVG 图标（侧栏为实心彩色双色调符号） */
  const ICONS = {
    library: '<svg viewBox="0 0 16 16"><rect x="1.6" y="2.6" width="12.8" height="10.8" rx="2.2" fill="#4a90e2"/><circle cx="5.5" cy="5.9" r="1.4" fill="#ffd60a"/><path d="M2.7 12.3l3.3-3.6 2.2 2.1 2.2-2.2 2.8 3.7z" fill="#34c759"/></svg>',
    sparkles: '<svg viewBox="0 0 16 16"><path d="M6.3 2.1l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" fill="#af52de"/><path d="M11.5 8.1l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7z" fill="#ffd60a"/></svg>',
    heart: '<svg viewBox="0 0 16 16"><path d="M8 13.4S2.3 10.1 2.3 6.5a2.9 2.9 0 0 1 5.7-1.2A2.9 2.9 0 0 1 13.7 6.5c0 3.6-5.7 6.9-5.7 6.9z" fill="#ff2d55"/></svg>',
    clock: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.1" fill="#8e8e93"/><circle cx="8" cy="8" r="4.6" fill="#f2f2f4"/><path d="M8 4.9V8l2.3 1.4" fill="none" stroke="#636366" stroke-width="1.35" stroke-linecap="round"/></svg>',
    person: '<svg viewBox="0 0 16 16"><circle cx="8" cy="5.3" r="2.7" fill="#8e8e93"/><path d="M2.9 13.4c.4-2.7 2.5-4.2 5.1-4.2s4.7 1.5 5.1 4.2z" fill="#8e8e93"/></svg>',
    pin: '<svg viewBox="0 0 16 16"><path d="M8 14.6s4.8-4.4 4.8-7.6A4.8 4.8 0 0 0 3.2 7c0 3.2 4.8 7.6 4.8 7.6z" fill="#ff3b30"/><circle cx="8" cy="6.9" r="1.7" fill="#fff"/></svg>',
    folder: '<svg viewBox="0 0 16 16"><path d="M1.7 4.4c0-.7.6-1.2 1.2-1.2h3.2l1.4 1.5h4.6c.7 0 1.2.6 1.2 1.2v6c0 .7-.6 1.2-1.2 1.2H2.9c-.7 0-1.2-.6-1.2-1.2z" fill="#0a84ff"/><path d="M1.7 6.6h12.6v5.3c0 .7-.6 1.2-1.2 1.2H2.9c-.7 0-1.2-.6-1.2-1.2z" fill="#4aa3ff"/></svg>',
    people: '<svg viewBox="0 0 16 16"><circle cx="6" cy="5.6" r="2.3" fill="#8e8e93"/><path d="M1.8 12.9c.3-2.3 2-3.5 4.2-3.5s3.9 1.2 4.2 3.5z" fill="#8e8e93"/><circle cx="11.4" cy="6.1" r="1.8" fill="#aeaeb2"/><path d="M10.1 9.6c1.9.1 3.2 1.2 3.5 3.3h-3.2" fill="#aeaeb2"/></svg>',
    heartFill: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 13.3S2.5 10.1 2.5 6.6a2.9 2.9 0 0 1 5.5-1.2A2.9 2.9 0 0 1 13.5 6.6c0 3.5-5.5 6.7-5.5 6.7z"/></svg>',
    heartLine: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M8 13S2.8 9.9 2.8 6.6a2.7 2.7 0 0 1 5.2-1A2.7 2.7 0 0 1 13.2 6.6C13.2 9.9 8 13 8 13z"/></svg>',
    plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>',
    share: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 1.9v7.6M5.3 4.2 8 1.5l2.7 2.7"/><path d="M3.4 7.2H2.8v6.4h10.4V7.2h-.6"/></svg>',
  };

  function photoSrc(idx) {
    return photos[idx] ? photos[idx].src : '';
  }

  function photoName(idx) {
    return photos[idx] ? photos[idx].name : `示例照片 ${String(idx + 1).padStart(2, '0')}`;
  }

  function photoDate(idx) {
    return photos[idx] ? photos[idx].date : '2026年11月8日';
  }

  function favCountEl() {
    return document.querySelector('.ph-fav-count');
  }

  function syncFavCount() {
    const el = favCountEl();
    if (!el) return;
    el.textContent = String(state.favorites.size);
    el.style.display = state.favorites.size ? '' : 'none';
  }

  function toggleFavorite(idx, btn) {
    if (state.favorites.has(idx)) state.favorites.delete(idx);
    else state.favorites.add(idx);
    syncFavCount();
    if (btn) {
      const on = state.favorites.has(idx);
      btn.classList.toggle('on', on);
      btn.innerHTML = on ? ICONS.heartFill : ICONS.heartLine;
    }
    // 收藏页里取消收藏后，网格在下次渲染时更新即可
  }

  function openViewer(idx) {
    state.viewer = idx;
    render();
  }

  function closeViewer() {
    const lb = document.querySelector('.ph-lb');
    if (lb) lb.classList.add('closing');
    setTimeout(() => {
      state.viewer = null;
      render();
    }, 150);
  }

  function navViewer(delta) {
    if (state.viewer === null) return;
    const n = photos.length;
    state.viewer = (state.viewer + delta + n) % n;
    render();
  }

  function viewerEl() {
    const idx = state.viewer;
    const fav = state.favorites.has(idx);
    const stage = U.el('div', { class: 'ph-lb-stage' },
      U.el('img', { class: 'ph-gen ph-lb-img', src: photoSrc(idx), alt: '' }),
      U.el('div', { class: 'ph-lb-badge', text: `${idx + 1} / ${photos.length}` }),
      U.el('div', {
        class: 'ph-lb-close', text: '✕', title: '关闭（Esc）',
        onClick: closeViewer,
      }),
      U.el('div', {
        class: 'ph-lb-prev', text: '‹', title: '上一张（←）',
        onClick: () => navViewer(-1),
      }),
      U.el('div', {
        class: 'ph-lb-next', text: '›', title: '下一张（→）',
        onClick: () => navViewer(1),
      }),
      U.el('div', { class: 'ph-lb-caption' },
        U.el('div', {},
          U.el('div', { class: 'ph-lb-title', text: photoName(idx) }),
          U.el('div', { class: 'ph-lb-sub', text: `${photoDate(idx)}${fav ? ' · 已收藏' : ''}` }),
        ),
        U.el('div', {
          class: 'ph-lb-fav', html: fav ? ICONS.heartFill : ICONS.heartLine,
          title: fav ? '取消收藏' : '收藏',
          onClick: (e) => {
            const btn = e.currentTarget;
            toggleFavorite(idx, btn);
            const on = state.favorites.has(idx);
            const sub = document.querySelector('.ph-lb-sub');
            if (sub) sub.textContent = `${photoDate(idx)}${on ? ' · 已收藏' : ''}`;
          },
        }),
      ),
    );

    const lb = U.el('div', {
      class: 'ph-lb',
      onClick: (e) => {
        if (e.target === lb) closeViewer();
      },
    }, stage);
    return lb;
  }

  function render() {
    const body = window.WM.getBody(state.winId);
    if (!body) return;
    body.innerHTML = '';

    /* ---------- 侧栏 ---------- */
    const side = U.el('div', { class: 'app-sidebar ph-side' },
      U.el('div', { class: 'sb-title', text: '资料库' }),
      ...SIDEBAR.map(([t, icon]) => {
        const it = U.el('div', { class: `sb-item ${state.tab === t ? 'active' : ''}` },
          U.el('div', { class: 'sb-emoji', html: ICONS[icon] || ICONS.library }),
          U.el('div', { text: t }),
          t === '收藏'
            ? U.el('div', {
                class: 'ph-fav-count',
                style: { display: state.favorites.size ? '' : 'none' },
                text: String(state.favorites.size),
              })
            : null,
        );
        it.addEventListener('click', () => {
          if (state.tab === t) return;
          state.tab = t;
          state.viewer = null;
          render();
        });
        return it;
      }),
      U.el('div', { class: 'sb-title', style: { marginTop: '15px' }, text: '相簿' }),
      ...['最近项目', '截屏', '自拍', '视频', '全景照片'].map(t =>
        U.el('div', { class: 'sb-item' },
          U.el('div', { class: 'sb-emoji', html: ICONS.folder }),
          U.el('div', { text: t }),
        ),
      ),
      U.el('div', { class: 'sb-title', style: { marginTop: '15px' }, text: '共享' }),
      U.el('div', { class: 'sb-item' },
        U.el('div', { class: 'sb-emoji', html: ICONS.people }),
        U.el('div', { text: '共享图库' }),
      ),
    );

    /* ---------- 主区 ---------- */
    const main = U.el('div', { class: 'app-main ph-main' });
    const shown = state.tab === '收藏'
      ? photos.map((_, i) => i).filter(i => state.favorites.has(i))
      : photos.map((_, i) => i);

    const zoomSlider = U.el('input', {
      type: 'range', class: 'mac-range', min: 80, max: 240,
      value: state.zoom, title: '缩略图大小',
      onInput: (e) => {
        state.zoom = +e.target.value;
        const grid = body.querySelector('.ph-grid');
        if (grid) grid.style.gridTemplateColumns = `repeat(auto-fill, minmax(${state.zoom}px, 1fr))`;
      },
    });

    main.appendChild(U.el('div', { class: 'ph-head' },
      U.el('div', { class: 'ph-title-wrap' },
        U.el('div', { class: 'ph-title', text: state.tab }),
        U.el('div', {
          class: 'ph-sub',
          text: `${shown.length} 张照片 · 2026年11月`,
        }),
      ),
      U.el('div', { class: 'ph-tools' },
        U.el('div', { class: 'ph-zoom' },
          U.el('span', { text: '缩放' }),
          zoomSlider,
        ),
        U.el('button', {
          class: 'mac-btn secondary', html: `${ICONS.plus}<span>导入</span>`, title: '导入照片',
          onClick: () => window.Notifications.toast('照片', '已从"下载"导入 0 张照片。', 'photos'),
        }),
        U.el('button', {
          class: 'mac-btn secondary', html: `${ICONS.share}<span>共享</span>`, title: '共享照片',
          onClick: () => window.Notifications.toast('隔空投送', '没有找到附近的设备。', 'photos'),
        }),
      ),
    ));

    if (!shown.length) {
      main.appendChild(U.el('div', { class: 'ph-empty' },
        U.el('div', { class: 'big', html: ICONS.heartLine }),
        U.el('div', { text: '还没有收藏的照片' }),
        U.el('div', { style: { fontSize: '11.5px', opacity: '.75' }, text: '将鼠标悬停在照片上并点击爱心即可收藏' }),
      ));
    } else {
      const grid = U.el('div', {
        class: 'ph-grid',
        style: { gridTemplateColumns: `repeat(auto-fill, minmax(${state.zoom}px, 1fr))` },
      });
      shown.forEach((realIdx, i) => {
        const fav = state.favorites.has(realIdx);
        const item = U.el('div', {
          class: 'ph-item',
          title: `${photoName(realIdx)} · ${photoDate(realIdx)}`,
          style: { animationDelay: `${Math.min(i, 10) * 24}ms` },
          onClick: () => openViewer(realIdx),
        },
          U.el('img', { class: 'ph-gen', src: photoSrc(realIdx), alt: '', loading: 'lazy' }),
          U.el('div', {
            class: `ph-fav ${fav ? 'on' : ''}`,
            html: fav ? ICONS.heartFill : ICONS.heartLine,
            title: fav ? '取消收藏' : '收藏',
            onClick: (e) => {
              e.stopPropagation();
              toggleFavorite(realIdx, e.currentTarget);
            },
          }),
        );
        grid.appendChild(item);
      });
      main.appendChild(grid);
    }

    body.appendChild(U.el('div', { class: 'app-split' }, side, main));
    if (state.viewer !== null) body.appendChild(viewerEl());
  }

  let kbBound = false;
  function bindKeyboard() {
    if (kbBound) return;
    kbBound = true;
    document.addEventListener('keydown', (e) => {
      const focused = window.WM.focused();
      if (!focused || focused.state.appId !== 'photos') return;
      if (state.viewer === null) return;
      if (e.key === 'Escape') { e.preventDefault(); closeViewer(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); navViewer(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); navViewer(1); }
    });
  }

  function open() {
    if (state.winId && window.WM.exists(state.winId)) {
      window.WM.focus(state.winId);
      render();
      return;
    }
    state.winId = window.WM.create({
      title: '照片',
      app: 'photos',
      width: 920, height: 580,
      minWidth: 620, minHeight: 400,
      icon: 'photos',
      onClose: () => { state.winId = null; state.viewer = null; },
    });
    render();
    bindKeyboard();
  }

  window.Apps.photos = { open };
})();
