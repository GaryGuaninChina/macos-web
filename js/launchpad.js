/* ===== launchpad.js — 启动台 ===== */
window.Launchpad = (() => {
  let open = false;
  let page = 0;
  const PAGE_SIZE = 28; // 7 列 × 4 行

  function allApps() {
    return window.Apps.all();
  }

  function filtered(filter) {
    const q = (filter || '').trim().toLowerCase();
    return allApps().filter(a => !q || a.name.toLowerCase().includes(q) || a.id.includes(q));
  }

  function render(filter = '', animate = true) {
    const grid = document.getElementById('launchpad-grid');
    const pagesEl = document.querySelector('#launchpad .lp-pages');
    if (!grid) return;
    grid.innerHTML = '';

    const list = filtered(filter);
    const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (page >= pageCount) page = 0;
    const slice = list.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

    slice.forEach((a, i) => {
      const item = U.el('div', { class: 'lp-app' },
        U.el('div', { class: 'lp-ico', html: window.Icons.get(a.icon) }),
        U.el('div', { class: 'lp-name', text: a.name }),
      );
      if (animate) {
        // 错峰入场：每项 +12ms，最多 180ms，避免拖沓
        item.style.animationDelay = Math.min(i * 12, 180) + 'ms';
      } else {
        item.style.animation = 'none';
      }
      item.addEventListener('click', () => {
        hide();
        a.open();
      });
      grid.appendChild(item);
    });

    if (!slice.length) {
      grid.appendChild(U.el('div', { class: 'lp-empty', text: '没有找到应用' }));
    }

    // 分页点（单页时显示一个点，与 macOS 一致）
    if (pagesEl) {
      pagesEl.innerHTML = '';
      pagesEl.classList.toggle('empty', !list.length);
      for (let p = 0; p < pageCount; p++) {
        pagesEl.appendChild(U.el('span', {
          class: `lp-dot${p === page ? ' active' : ''}`,
          title: `第 ${p + 1} 页`,
          onClick: () => { page = p; render(filter, false); },
        }));
      }
    }
  }

  function show() {
    if (open) return;
    open = true;
    page = 0;
    document.getElementById('launchpad').classList.remove('hidden');
    const s = document.getElementById('launchpad-search');
    s.value = '';
    render('', true);
    setTimeout(() => s.focus({ preventScroll: true }), 30);
  }

  function hide() {
    if (!open) return;
    open = false;
    document.getElementById('launchpad').classList.add('hidden');
    // 清掉启动台的图标 DOM：它和 dock 用的是同一批 SVG（含同名 defs/gradient），
    // 隐藏后继续留在文档里会占用资源、并可能让 dock 的渐变解析失效。
    const grid = document.getElementById('launchpad-grid');
    if (grid) grid.innerHTML = '';
    const s = document.getElementById('launchpad-search');
    if (document.activeElement === s) s.blur();
  }

  function toggle() { open ? hide() : show(); }

  function init() {
    const s = document.getElementById('launchpad-search');
    s.addEventListener('input', () => { page = 0; render(s.value, false); });
    s.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); hide(); }
      if (e.key === 'Enter') {
        const first = document.querySelector('#launchpad-grid .lp-app');
        if (first) first.click();
      }
    });
    document.getElementById('launchpad').addEventListener('click', (e) => {
      if (e.target.id === 'launchpad') hide();
    });
  }

  return { init, show, hide, toggle, isOpen: () => open };
})();
