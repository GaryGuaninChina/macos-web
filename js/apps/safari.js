/* ===== apps/safari.js — Safari（标签页 / 工具栏 / 阅读列表） ===== */
window.Apps = window.Apps || {};

(() => {
  const favs = [
    { name: 'Apple', url: 'apple.com', color: '#a2aaad', icon: '' },
    { name: 'GitHub', url: 'github.com', color: '#24292e', icon: '' },
    { name: 'YouTube', url: 'youtube.com', color: '#ff0000', icon: '' },
    { name: '微博', url: 'weibo.com', color: '#ff8200', icon: '' },
    { name: '知乎', url: 'zhihu.com', color: '#0084ff', icon: '' },
    { name: '百度', url: 'baidu.com', color: '#2932e1', icon: '' },
    { name: 'B 站', url: 'bilibili.com', color: '#fb7299', icon: '' },
    { name: '网易云音乐', url: 'music.163.com', color: '#c20c0c', icon: '' },
    { name: 'MDN', url: 'developer.mozilla.org', color: '#83d0f2', icon: '' },
    { name: 'Wikipedia', url: 'wikipedia.org', color: '#636466', icon: '' },
    { name: 'Twitter / X', url: 'x.com', color: '#000', icon: '' },
    { name: 'Amazon', url: 'amazon.com', color: '#ff9900', icon: '' },
  ];

  /* ---- 阅读列表（AppData 持久化） ---- */
  const SAMPLE_READING = [
    { title: '人机界面指南', url: 'https://developer.apple.com/design/', at: 1728000000000 },
    { title: '设计出色的 App', url: 'https://developer.apple.com/videos/', at: 1728000000000 },
    { title: 'SwiftUI 布局基础', url: 'https://developer.apple.com/documentation/swiftui', at: 1728000000000 },
  ];
  const dataStore = window.AppData.makeStore(
    'safari',
    JSON.parse(JSON.stringify({ reading: SAMPLE_READING })),
  );
  function readingList() {
    const d = dataStore.get() || {};
    return Array.isArray(d.reading) ? d.reading : [];
  }
  function saveReading(list) {
    dataStore.set({ reading: list.slice(0, 40) });
  }


  const searchResults = [
    { title: '结果 1：关于你的搜索内容', desc: '这里显示与搜索词相关的网页摘要，帮助你快速找到所需信息。搜索引擎会根据相关性和权威性对结果进行排序。', url: 'https://example.com/result-1' },
    { title: '结果 2：详细指南与教程', desc: '一份详细的教程，包含从入门到进阶的全部知识，附带示例代码和图解。', url: 'https://example.com/result-2' },
    { title: '结果 3：常见问题解答', desc: '汇集了最常见的问题与答案，帮助你解决在使用过程中的疑惑。', url: 'https://example.com/result-3' },
    { title: '结果 4：社区讨论', desc: '开发者社区中的相关讨论帖，包含实际案例与经验分享。', url: 'https://example.com/result-4' },
  ];

  /* ---- 状态：多标签页 ---- */
  let tabSeq = 0;
  const state = {
    winId: null,
    tabs: [],
    active: 0,
    sidebar: false,
  };

  function newTab(url = '', page = 'start') {
    const tab = {
      id: ++tabSeq,
      title: page === 'start' ? '无标题' : url,
      url, page,
      history: [url], histIdx: 0,
    };
    state.tabs.push(tab);
    state.active = state.tabs.length - 1;
    return tab;
  }

  function activeTab() {
    if (!state.tabs.length) newTab();
    return state.tabs[state.active];
  }

  function closeTab(idx) {
    if (state.tabs.length <= 1) {
      state.tabs = [];
      newTab();
      state.active = 0;
    } else {
      state.tabs.splice(idx, 1);
      if (state.active >= state.tabs.length) state.active = state.tabs.length - 1;
      else if (state.active > idx) state.active -= 1;
    }
    render();
  }

  function navigate(input) {
    const tab = activeTab();
    if (!input || !input.trim()) return;
    let url = input.trim();
    tab.forceEmbed = false;
    if (!url.includes('.') || url.includes(' ')) {
      // 没有域名特征 → 真实搜索（360 搜索允许被嵌入，能直接看到结果页）
      tab.url = `https://www.so.com/s?q=${encodeURIComponent(url)}`;
      tab.title = `${url} — 搜索`;
      tab.page = 'web';
    } else {
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      tab.url = url;
      tab.page = 'web';
      tab.title = url.replace(/^https?:\/\//i, '').split('/')[0];
    }
    tab.history = tab.history.slice(0, tab.histIdx + 1);
    tab.history.push(tab.url);
    tab.histIdx = tab.history.length - 1;
    loadInFrame(tab, tab.url);
    render();
    U.beep(480, .045, 'sine', .02);
  }

  /* 这些站点明确设置了 X-Frame-Options / CSP，无法被嵌入，直接给出友好提示 */
  const EMBED_BLOCKED = [
    'apple.com', 'github.com', 'youtube.com', 'x.com', 'twitter.com',
    'wikipedia.org', 'zhihu.com', 'weibo.com', 'bilibili.com',
    'music.163.com', 'developer.mozilla.org', 'amazon.com', 'google.com',
    'facebook.com', 'instagram.com', 'linkedin.com', 'reddit.com',
  ];
  function isEmbedBlocked(url) {
    try {
      const host = new URL(url).hostname.replace(/^www\./, '');
      return EMBED_BLOCKED.some((d) => host === d || host.endsWith('.' + d));
    } catch (e) { return false; }
  }

  /* ---- 图标 ---- */
  const ico = {
    back: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.5 4.5 8l5.5 5.5"/></svg>',
    fwd: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2.5 11.5 8 6 13.5"/></svg>',
    reload: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M13 8a5 5 0 1 1-1.6-3.7"/><path d="M13 2.4V5h-2.6"/></svg>',
    plus: '<svg viewBox="0 0 16 16" width="13" height="13"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    share: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 1.8v8M5.4 4 8 1.8 10.6 4"/><path d="M4 7H3v6.5h10V7h-1"/></svg>',
    sidebar: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1.8" y="2.8" width="12.4" height="10.4" rx="2"/><path d="M6 2.8v10.4"/></svg>',
    lock: '<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3.4" y="7" width="9.2" height="6.4" rx="1.6"/><path d="M5.4 7V5a2.6 2.6 0 0 1 5.2 0v2"/></svg>',
    search: '<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="6.8" cy="6.8" r="4.2"/><path d="M10 10l3.2 3.2" stroke-linecap="round"/></svg>',
    close: '<svg viewBox="0 0 16 16" width="9" height="9"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M8 2l1.8 3.7 4 .6-2.9 2.8.7 4L8 11.2 4.4 13.1l.7-4L2.2 6.3l4-.6z"/></svg>',
    ext: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.5h4v4"/><path d="M13.2 2.8 7.6 8.4"/><path d="M6.5 3.5h-3v9h9v-3"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M12 2.8 20 6v6.2c0 5-3.4 7.7-8 9.3-4.6-1.6-8-4.3-8-9.3V6z"/><path d="m8.6 12.2 2.4 2.4 4.4-4.6"/></svg>',
    doc: '<svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M4 1.8h5l3.2 3.2v9.2H4z"/><path d="M8.8 1.8v3.4h3.4"/></svg>',
  };

  /* 真实网页浏览：每个标签页一个真实 <iframe>，切标签时保留页面状态。
     - 能嵌入的网站直接加载（例如百度）
     - 禁止嵌入的网站浏览器会显示错误页，工具栏右侧的「在浏览器中打开」可跳转系统浏览器 */
  function frameFor(tab) {
    if (tab.frame) return tab.frame;
    const f = document.createElement('iframe');
    f.className = 'sf-frame';
    f.setAttribute('referrerpolicy', 'no-referrer');
    f.setAttribute('allow', 'clipboard-read; clipboard-write; fullscreen');
    f.addEventListener('load', () => {
      if (!tab.frameUrl) return;
      tab.loading = false;
      tab.loaded = true;
      tab.loadError = false;
      clearTimeout(tab.loadTimer);
      applyFrameState(tab);
    });
    tab.frame = f;
    return f;
  }

  function loadInFrame(tab, url, force = false) {
    const f = frameFor(tab);
    if (force && f.src === url) {
      f.src = 'about:blank';
      setTimeout(() => loadInFrame(tab, url), 30);
      return;
    }
    tab.frameUrl = url;
    tab.loading = true;
    tab.loaded = false;
    tab.loadError = false;
    clearTimeout(tab.loadTimer);
    tab.loadTimer = setTimeout(() => {
      if (!tab.loaded && tab.frameUrl === url) {
        tab.loadError = true;
        tab.loading = false;
        applyFrameState(tab);
      }
    }, 7000);
    f.src = url;
  }

  function goHistory(delta) {
    const tab = activeTab();
    const next = tab.histIdx + delta;
    if (next < 0 || next >= tab.history.length) return;
    tab.histIdx = next;
    const u = tab.history[next];
    tab.url = u;
    if (u) {
      tab.page = 'web';
      tab.title = u.replace(/^https?:\/\//i, '').split('/')[0];
      loadInFrame(tab, u);
    } else {
      tab.page = 'start';
      tab.title = '无标题';
      tab.frameUrl = '';
      if (tab.frame) tab.frame.src = 'about:blank';
    }
    render();
  }

  function applyFrameState(tab) {
    if (state.tabs[state.active] !== tab) return;
    const wrap = document.querySelector('.sf-web');
    if (!wrap) return;
    wrap.classList.toggle('loading', !!tab.loading);
    const hint = wrap.querySelector('.sf-hint');
    if (hint) hint.style.display = tab.loadError ? '' : 'none';
  }

  function openExternal(tab) {
    if (!tab || !tab.url) return;
    try {
      window.open(tab.url, '_blank', 'noopener,noreferrer');
    } catch (e) { /* ignore */ }
  }

  /* 文本转义（URL 等要放进 innerHTML 的内容） */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  /* ---- 页面内容 ---- */
  function renderPage(tab) {
    const page = U.el('div', { class: `sf-page${tab.page === 'web' ? ' sf-page-web' : ''}` });

    if (tab.page === 'start') {
      page.appendChild(U.el('div', { class: 'sf-start-head' },
        U.el('div', { class: 'sf-start-title', text: '个人收藏' }),
        U.el('div', { class: 'sf-start-sub', text: '常用网站一览' }),
      ));
      const grid = U.el('div', { class: 'sf-start-grid' });
      favs.forEach(f => {
        const tile = U.el('div', { class: 'sf-start-tile', title: f.url },
          U.el('div', {
            class: 'sf-tile-ico',
            style: { background: f.color },
            text: f.icon || f.name[0],
          }),
          U.el('div', { class: 'sf-tile-name', text: f.name }),
        );
        tile.addEventListener('click', () => navigate(f.url));
        grid.appendChild(tile);
      });
      page.appendChild(grid);

      page.appendChild(U.el('div', { class: 'sf-privacy' },
        U.el('div', { class: 'sf-privacy-ico', html: ico.shield }),
        U.el('div', {},
          U.el('div', { class: 'sf-privacy-title', text: '真实网页浏览已启用' }),
          U.el('div', { class: 'sf-privacy-text', text: '地址栏输入网址或搜索词，会在真实网页中打开。部分网站（如 Apple、GitHub、Wikipedia）禁止被其他页面嵌入，可在工具栏点「在浏览器中打开」。' }),
        ),
      ));
      return page;
    }

    /* 真实网页 */
    const frame = frameFor(tab);
    if (tab.url && isEmbedBlocked(tab.url) && !tab.forceEmbed) {
      page.appendChild(U.el('div', { class: 'sf-blocked' },
        U.el('div', { class: 'sf-blocked-ico', html: ico.shield }),
        U.el('div', { class: 'sf-blocked-title', text: '这个网站不允许被嵌入显示' }),
        U.el('div', {
          class: 'sf-blocked-sub',
          text: `${tab.title} 设置了安全策略（X-Frame-Options / CSP），禁止在其他页面里显示。`,
        }),
        U.el('div', { class: 'sf-blocked-url', text: tab.url }),
        U.el('div', { class: 'sf-blocked-actions' },
          U.el('button', {
            class: 'mac-btn', text: '在浏览器中打开',
            onClick: () => openExternal(tab),
          }),
          U.el('button', {
            class: 'mac-btn secondary', text: '仍然尝试加载',
            onClick: () => { tab.forceEmbed = true; loadInFrame(tab, tab.url); render(); },
          }),
        ),
      ));
      return page;
    }
    if (tab.url && tab.frameUrl !== tab.url) loadInFrame(tab, tab.url);
    page.appendChild(U.el('div', { class: `sf-web${tab.loading ? ' loading' : ''}` },
      U.el('div', { class: 'sf-loading' }, U.el('div', { class: 'sf-spinner' })),
      frame,
      U.el('div', {
        class: 'sf-hint',
        style: { display: tab.loadError ? '' : 'none' },
      },
        U.el('div', { class: 'sf-hint-title', text: '这个网站可能不允许被嵌入显示' }),
        U.el('div', { class: 'sf-hint-sub', text: '可以点下面的按钮，用系统默认浏览器打开它。' }),
        U.el('button', {
          class: 'mac-btn', text: '在浏览器中打开',
          onClick: () => openExternal(tab),
        }),
      ),
    ));
    return page;
  }

  /* ---- 侧边栏：书签 / 阅读列表 ---- */
  function sideRow(opts) {
    const icon = U.el('div', {
      class: `sf-side-ico${opts.muted ? ' muted' : ''}`,
      style: opts.color ? { background: opts.color } : null,
    });
    if (opts.svg) icon.innerHTML = opts.svg; else icon.textContent = opts.label || '';
    return U.el('div', {
      class: 'sf-side-row',
      title: opts.title || opts.name,
      onClick: opts.onClick,
    },
      icon,
      U.el('div', { class: 'sf-side-row-name', text: opts.name }),
      opts.meta ? U.el('div', { class: 'sf-side-row-meta', text: opts.meta }) : null,
    );
  }

  function renderSidebar() {
    const side = U.el('div', { class: 'sf-side' });

    side.appendChild(U.el('div', { class: 'sf-side-title', text: '书签' }));
    const bookmarks = U.el('div', { class: 'sf-side-list' });
    favs.forEach(f => bookmarks.appendChild(sideRow({
      name: f.name,
      color: f.color,
      label: f.name[0],
      title: f.url,
      onClick: () => navigate(f.url),
    })));
    side.appendChild(bookmarks);

    side.appendChild(U.el('div', { class: 'sf-side-title', text: '阅读列表' }));
    const list = U.el('div', { class: 'sf-side-list' });
    const items = readingList();
    if (!items.length) {
      list.appendChild(U.el('div', {
        class: 'sf-side-empty',
        text: '暂无项目。点击地址栏右侧的星标可从当前页面添加。',
      }));
    } else {
      items.forEach(r => list.appendChild(sideRow({
        name: r.title || r.url,
        svg: ico.doc,
        muted: true,
        title: r.url,
        onClick: () => navigate((r.url || '').replace(/^https?:\/\//, '')),
      })));
    }
    side.appendChild(list);
    return side;
  }

  function addToReading(tab) {
    if (!tab || !tab.url) {
      window.Notifications.toast('Safari', '当前页面没有可保存的网址。', 'safari');
      return;
    }
    const list = readingList().filter(r => r.url !== tab.url);
    list.unshift({ title: tab.title || tab.url, url: tab.url, at: Date.now() });
    saveReading(list);
    window.Notifications.toast('Safari', '已添加到阅读列表。', 'safari');
    if (state.sidebar) render();
  }

  /* ---- 渲染 ---- */
  function render() {
    const body = window.WM.getBody(state.winId);
    if (!body) return;
    body.innerHTML = '';

    const tab = activeTab();

    // 地址栏
    const urlInput = U.el('input', {
      class: 'sf-url', value: tab.url,
      placeholder: '搜索或输入网站名称',
      onKeydown: (e) => { if (e.key === 'Enter') navigate(e.target.value); },
    });
    const urlWrap = U.el('div', { class: 'sf-url-wrap' },
      U.el('div', { class: 'sf-url-icon', html: tab.url ? ico.lock : ico.search }),
      urlInput,
      U.el('div', {
        class: 'sf-url-star', title: '添加到阅读列表', html: ico.star,
        onClick: () => addToReading(tab),
      }),
    );

    const mkBtn = (icon, title, onClick, disabled) => U.el('div', {
      class: `sf-nav-btn${disabled ? ' disabled' : ''}`, title, html: icon,
      onClick: disabled ? null : onClick,
    });

    const canBack = tab.histIdx > 0;
    const canFwd = tab.histIdx < tab.history.length - 1;

    // 标签页内联在工具栏中（头部合计 ≤86px）
    const tabs = U.el('div', { class: 'sf-tabs' });
    state.tabs.forEach((t, i) => {
      const isActive = i === state.active;
      const tabEl = U.el('div', {
        class: `sf-tab${isActive ? ' on' : ''}`,
        title: t.title,
        onClick: () => { state.active = i; render(); },
      },
        U.el('div', {
          class: 'sf-tab-favicon',
          style: { background: t.page === 'start' ? '#8e8e93' : '#3b82f6' },
        }),
        U.el('div', { class: 'sf-tab-title', text: t.title }),
        U.el('div', {
          class: 'sf-tab-close', title: '关闭标签页', html: ico.close,
          onClick: (e) => { e.stopPropagation(); closeTab(i); },
        }),
      );
      tabEl.addEventListener('dblclick', () => closeTab(i));
      tabs.appendChild(tabEl);
    });

    const sidebarBtn = mkBtn(ico.sidebar, state.sidebar ? '隐藏侧边栏' : '显示侧边栏', () => {
      state.sidebar = !state.sidebar;
      render();
    });
    if (state.sidebar) sidebarBtn.classList.add('on');

    const toolbar = U.el('div', { class: 'sf-toolbar' },
      sidebarBtn,
      U.el('div', { class: 'sf-nav-group' },
        mkBtn(ico.back, '后退', () => goHistory(-1), !canBack),
        mkBtn(ico.fwd, '前进', () => goHistory(1), !canFwd),
        mkBtn(ico.reload, '重新载入', () => {
          if (tab.page === 'web' && tab.url) loadInFrame(tab, tab.url, true);
          else render();
        }),
      ),
      urlWrap,
      tabs,
      mkBtn(ico.ext, '在浏览器中打开', () => openExternal(tab)),
      mkBtn(ico.share, '共享', () => {
        if (navigator.clipboard && tab.url) {
          navigator.clipboard.writeText(tab.url).then(() => {
            window.Notifications.toast('Safari', '链接已复制。', 'safari');
          }).catch(() => {});
        } else {
          window.Notifications.toast('Safari', '共享菜单（模拟）', 'safari');
        }
      }),
      mkBtn(ico.plus, '新建标签页', () => { newTab(); render(); }),
    );

    const content = U.el('div', { class: 'sf-content' });
    if (state.sidebar) content.appendChild(renderSidebar());
    content.appendChild(renderPage(tab));
    body.appendChild(toolbar);
    body.appendChild(content);
  }

  function open(initial) {
    if (initial) {
      const t = activeTab();
      t.url = '';
      navigate(initial);
    }
    if (state.winId && window.WM.exists(state.winId)) {
      window.WM.focus(state.winId);
      render();
      return;
    }
    if (!state.tabs.length) newTab();
    state.winId = window.WM.create({
      title: 'Safari 浏览器',
      app: 'safari',
      width: 940, height: 600,
      minWidth: 620, minHeight: 400,
      icon: 'safari',
      onClose: () => { state.winId = null; },
    });
    render();
  }

  window.Apps.safari = {
    open,
    newTab: () => { newTab(); if (state.winId) render(); },
  };
})();
