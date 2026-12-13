/* ===== apps/finder.js — 访达（真实文件操作 + AppData 持久化 + 共享 FS） ===== */
window.Apps = window.Apps || {};

(() => {
  /* ================= 默认数据（首次运行作为初始值） ================= */
  const DEFAULT_FS = {
    '桌面': [
      { name: '截屏 2024-12-18.png', type: 'image', size: '2.1 MB' },
      { name: '项目提案.key', type: 'file', size: '18.4 MB' },
      { name: '会议记录.txt', type: 'text', size: '4 KB' },
    ],
    '文稿': [
      { name: '工作', type: 'folder' },
      { name: '个人', type: 'folder' },
      { name: '年度报告.pdf', type: 'file', size: '6.2 MB' },
      { name: '预算表.numbers', type: 'file', size: '890 KB' },
      { name: '简历.pages', type: 'file', size: '1.3 MB' },
    ],
    '下载': [
      { name: 'macOS Sequoia.dmg', type: 'file', size: '12.8 GB' },
      { name: 'Xcode_16.zip', type: 'file', size: '7.4 GB' },
      { name: 'photo-001.jpg', type: 'image', size: '3.4 MB' },
    ],
    '影片': [
      { name: '家庭视频.mov', type: 'file', size: '2.1 GB' },
      { name: '教程.mp4', type: 'file', size: '840 MB' },
    ],
    '音乐': [
      { name: 'Demo Track.mp3', type: 'audio', size: '8.2 MB' },
      { name: 'Podcast.m4a', type: 'audio', size: '42 MB' },
    ],
    '图片': [
      { name: 'IMG_0001.jpg', type: 'image', size: '4.2 MB' },
      { name: 'IMG_0002.jpg', type: 'image', size: '3.8 MB' },
      { name: 'IMG_0003.jpg', type: 'image', size: '5.1 MB' },
      { name: '截图.png', type: 'image', size: '1.2 MB' },
    ],
    '应用程序': [
      { name: 'App Store.app', type: 'app', icon: 'appstore' },
      { name: 'Safari.app', type: 'app', icon: 'safari' },
      { name: '日历.app', type: 'app', icon: 'calendar' },
      { name: '照片.app', type: 'app', icon: 'photos' },
      { name: '信息.app', type: 'app', icon: 'messages' },
      { name: '邮件.app', type: 'app', icon: 'mail' },
      { name: '地图.app', type: 'app', icon: 'maps' },
      { name: '备忘录.app', type: 'app', icon: 'notes' },
      { name: '音乐.app', type: 'app', icon: 'music' },
      { name: '天气.app', type: 'app', icon: 'weather' },
      { name: '股市.app', type: 'app', icon: 'stocks' },
      { name: 'Siri.app', type: 'app', icon: 'siri' },
      { name: '终端.app', type: 'app', icon: 'terminal' },
      { name: '文本编辑.app', type: 'app', icon: 'textedit' },
      { name: '系统设置.app', type: 'app', icon: 'settings' },
    ],
    '实用工具': [
      { name: '活动监视器.app', type: 'app', icon: 'activity' },
      { name: '磁盘工具.app', type: 'app', icon: 'diskutil' },
      { name: '终端.app', type: 'app', icon: 'terminal' },
      { name: '便签.app', type: 'app', icon: 'stickynotes' },
      { name: '系统信息.app', type: 'app', icon: 'settings' },
    ],
    '最近使用': [],
    'AirDrop': [],
    'iCloud 云盘': [
      { name: '共享文件夹', type: 'folder' },
    ],
    '工作': [
      { name: '周报.docx', type: 'file', size: '240 KB' },
      { name: '会议纪要.txt', type: 'text', size: '8 KB' },
    ],
    '个人': [
      { name: '日记.txt', type: 'text', size: '12 KB' },
    ],
    '共享文件夹': [],
  };

  /* ================= AppData 持久化 ================= */
  const store = window.AppData.makeStore(
    'finder',
    JSON.parse(JSON.stringify({ fs: DEFAULT_FS, trash: [], recents: [], view: 'grid', sort: 'name' })),
  );
  const saved = store.get() || {};
  let fs = saved.fs && typeof saved.fs === 'object' ? saved.fs : JSON.parse(JSON.stringify(DEFAULT_FS));
  let trash = Array.isArray(saved.trash) ? saved.trash : [];
  let recents = Array.isArray(saved.recents) ? saved.recents : [];

  const state = {
    winId: null, path: '桌面',
    view: ['list', 'columns'].includes(saved.view) ? saved.view : 'grid',
    history: [], histIdx: -1, selected: null,
    sort: ['name', 'kind', 'size'].includes(saved.sort) ? saved.sort : 'name',
    keyboardBound: false,
  };

  const changeListeners = [];
  function notify(from) {
    changeListeners.slice().forEach(fn => { try { fn(from); } catch (e) { /* ignore */ } });
  }
  function persist() {
    store.set({ fs, trash, recents, view: state.view, sort: state.sort });
  }

  /* ================= FS 基础工具 ================= */
  const HOME_ORDER = ['桌面', '文稿', '下载', '影片', '音乐', '图片', '应用程序', '实用工具', 'iCloud 云盘', 'AirDrop'];
  const sidebar = [
    { section: '个人收藏', items: ['AirDrop', '最近使用', '应用程序', '桌面', '文稿', '下载', '影片', '音乐', '图片'] },
    { section: 'iCloud', items: ['iCloud 云盘'] },
    { section: '位置', items: ['实用工具', '废纸篓'] },
  ];
  const isTextName = (name) => /\.(txt|md|markdown|json|log|js|css|html)$/i.test(name || '');

  const typeName = (t) => ({
    folder: '文件夹', image: '图像', text: '文本', audio: '音频', app: '应用程序', file: '文稿',
  }[t] || '文稿');

  function typeForName(name) {
    if (/\.(png|jpg|jpeg|gif|webp|heic)$/i.test(name)) return 'image';
    if (/\.(mp3|m4a|wav|aac)$/i.test(name)) return 'audio';
    if (/\.(mov|mp4|m4v)$/i.test(name)) return 'file';
    if (isTextName(name)) return 'text';
    return 'file';
  }

  function parseSize(s) {
    if (!s) return 0;
    const n = parseFloat(s);
    return s.includes('GB') ? n * 1024 : s.includes('MB') ? n : s.includes('KB') ? n / 1024 : 0;
  }

  function fmtSize(chars) {
    const kb = Math.max(1, Math.round((chars || 0) / 1024 * 10) / 10);
    return `${kb} KB`;
  }

  function findItem(dirKey, name) {
    const arr = dirKey ? fs[dirKey] : null;
    return arr ? arr.find(i => i.name === name) : null;
  }

  /* 悬浮在哪个目录下（用于终端层级判断，无需额外持久化字段） */
  function parentOf(name) {
    for (const k of Object.keys(fs)) {
      if (k === name) continue;
      const arr = fs[k];
      if (Array.isArray(arr) && arr.some(i => i.name === name && i.type === 'folder')) return k;
    }
    return null;
  }

  function homeEntries() {
    const known = HOME_ORDER.filter(n => !!fs[n]);
    const extras = Object.keys(fs).filter(n => !HOME_ORDER.includes(n) && parentOf(n) === null);
    return [...known, ...extras].map(name => ({ name, type: 'folder' }));
  }

  /* 分栏视图：从当前目录向上回溯的目录链（顶层 → 当前） */
  function ancestorsOf(name) {
    const chain = [];
    const seen = new Set();
    let cur = name;
    while (cur && fs[cur] && !seen.has(cur)) {
      chain.unshift(cur);
      seen.add(cur);
      cur = parentOf(cur);
    }
    return chain;
  }

  function uniqueDirName(base) {
    const used = new Set(Object.keys(fs));
    (fs[state.path] || []).forEach(i => used.add(i.name));
    if (!used.has(base)) return base;
    let i = 2;
    while (used.has(`${base} ${i}`)) i += 1;
    return `${base} ${i}`;
  }

  function uniqueFileName(dirKey, base) {
    const used = new Set((fs[dirKey] || []).map(i => i.name));
    if (!used.has(base)) return base;
    const dot = base.lastIndexOf('.');
    const stem = dot > 0 ? base.slice(0, dot) : base;
    const ext = dot > 0 ? base.slice(dot) : '';
    let i = 2;
    while (used.has(`${stem} ${i}${ext}`)) i += 1;
    return `${stem} ${i}${ext}`;
  }

  function defaultText(name) {
    if (name.includes('会议记录')) {
      return '会议记录\n\n日期：2024 年 12 月 18 日 14:20\n参会人：全体成员\n\n一、本周进展\n1. 完成桌面端界面走查与配色统一。\n2. 修复窗口最小化/还原动画在低帧率下的抖动。\n3. 统一各应用工具栏按钮尺寸与悬停反馈。\n\n二、下周计划\n1. 打磨访达与终端的真实文件操作。\n2. 补齐暗色模式细节。\n\n三、待办\n- 跟进图标资源缺失问题\n- 更新用户手册\n';
    }
    if (name.includes('周报')) {
      return '本周周报\n\n1. 完成访达文件系统持久化。\n2. 终端命令接入共享文件系统。\n3. 下周：整理交互细节与暗色适配。\n';
    }
    if (name.includes('会议纪要')) {
      return '会议纪要\n\n- 确认数据持久化方案：统一使用 AppData。\n- 访达与终端共享同一套虚拟文件系统。\n- 文本文件统一用文本编辑打开。\n';
    }
    if (name.includes('日记')) {
      return '今天的日记\n\n天气：晴\n\n今天把访达和终端的数据都做了持久化，刷新页面也不会丢，感觉整个模拟器更真实了一点。\n';
    }
    if (name.includes('readme')) {
      return 'macOS Web · readme\n\n这是一个纯前端实现的 macOS 桌面模拟器。\n所有功能均在浏览器本地运行，无需联网。\n';
    }
    return `「${name}」\n\n这是「${name}」的示例内容，可以直接编辑。\n\n按 ⌘S 保存，关闭窗口时也会自动保存；\n保存后会同步写回访达中的文件并持久化到本地。\n`;
  }

  function addRecent(item, dirName) {
    if (!item || !item.name || item.type === 'folder' || item.type === 'app') return;
    const dir = dirName || state.path;
    if (!dir || dir === '最近使用') return;
    const entry = { name: item.name, type: item.type, size: item.size || '', dir, at: Date.now() };
    recents = [entry, ...recents.filter(r => !(r.name === entry.name && r.dir === entry.dir))].slice(0, 12);
    persist();
  }

  /* ================= 侧边栏 / 文件图标 ================= */
  function iconFor(item) {
    const map = {
      folder: 'folder', image: 'image', text: 'file',
      audio: 'audio', app: null, file: 'file',
    };
    if (item.icon) return window.Icons.get(item.icon);
    if (item.type === 'app') return window.Icons.get('file');
    return window.Icons.get(map[item.type] || 'file');
  }

  /* ---- 侧边栏彩色小图标（macOS 访达风格） ---- */
  function sideIcon(name) {
    const g = (inner, vb = '0 0 16 16') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="16" height="16">${inner}</svg>`;
    const blue = '#3b82f6', red = '#ff3b30', gray = '#8e8e93';
    switch (name) {
      case 'AirDrop': return g(`<g fill="none" stroke="${blue}" stroke-width="1.7" stroke-linecap="round"><circle cx="8" cy="8" r="1.7" fill="${blue}" stroke="none"/><path d="M5.2 5.2a4 4 0 0 0 0 5.6M10.8 5.2a4 4 0 0 1 0 5.6"/><path d="M3 3a7 7 0 0 0 0 10M13 3a7 7 0 0 1 0 10" opacity=".6"/></g>`);
      case '最近使用': return g(`<circle cx="8" cy="8" r="6.4" fill="${gray}" opacity=".22"/><circle cx="8" cy="8" r="6.4" fill="none" stroke="${gray}" stroke-width="1.4"/><path d="M8 4.4V8l2.6 1.7" stroke="${gray}" stroke-width="1.5" stroke-linecap="round"/>`);
      case '应用程序': return g(`<rect x="1.6" y="1.6" width="5.5" height="5.5" rx="1.5" fill="${blue}"/><rect x="8.9" y="1.6" width="5.5" height="5.5" rx="1.5" fill="${blue}"/><rect x="1.6" y="8.9" width="5.5" height="5.5" rx="1.5" fill="${blue}"/><rect x="8.9" y="8.9" width="5.5" height="5.5" rx="1.5" fill="${blue}"/>`);
      case '桌面': return g(`<rect x="1.6" y="2.6" width="12.8" height="8.8" rx="1.8" fill="none" stroke="${blue}" stroke-width="1.5"/><path d="M5.8 13.6h4.4M8 11.4v2.2" stroke="${blue}" stroke-width="1.5" stroke-linecap="round"/>`);
      case '文稿': return g(`<path d="M4.3 1.7h4.7l3.4 3.4v9.2h-8.1z" fill="${blue}" opacity=".18"/><path d="M4.3 1.7h4.7l3.4 3.4v9.2h-8.1z" fill="none" stroke="${blue}" stroke-width="1.35" stroke-linejoin="round"/><path d="M9 1.8v3.4h3.4" fill="none" stroke="${blue}" stroke-width="1.25" stroke-linejoin="round"/><path d="M6.2 8.5h4.2M6.2 10.8h4.2" stroke="${blue}" stroke-width="1.15" stroke-linecap="round"/>`);
      case '下载': return g(`<circle cx="8" cy="8" r="6.4" fill="${blue}"/><path d="M8 4.4v5.2M5.4 7.8 8 10.4l2.6-2.6" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`);
      case '影片': return g(`<rect x="1.6" y="2.7" width="12.8" height="10.6" rx="1.9" fill="${blue}"/><g fill="#fff" opacity=".92"><rect x="3.1" y="4.5" width="1.35" height="1.35" rx=".35"/><rect x="3.1" y="7.3" width="1.35" height="1.35" rx=".35"/><rect x="3.1" y="10.1" width="1.35" height="1.35" rx=".35"/><rect x="11.55" y="4.5" width="1.35" height="1.35" rx=".35"/><rect x="11.55" y="7.3" width="1.35" height="1.35" rx=".35"/><rect x="11.55" y="10.1" width="1.35" height="1.35" rx=".35"/></g><rect x="5.4" y="4.6" width="5.2" height="6.8" rx=".7" fill="#fff" opacity=".18"/>`);
      case '音乐': return g(`<path d="M12.2 2.4v7.4a2.3 2.3 0 1 1-1.5-2.1V5L6.6 5.9v5.9a2.3 2.3 0 1 1-1.5-2.1V4.8z" fill="${red}"/>`);
      case '图片': return g(`<g transform="translate(8 8)">${[0, 60, 120, 180, 240, 300].map((a, i) => `<ellipse rx="2.4" ry="4.6" cy="-3.2" fill="${['#ffb703', '#ff3b6b', '#c840e8', '#4d6bff', '#2fd47c', '#ffd028'][i]}" transform="rotate(${a})"/>`).join('')}<circle r="1.9" fill="#fff"/></g>`);
      case 'iCloud 云盘': return g(`<path d="M4.4 12a3.4 3.4 0 0 1 .3-6.8 4.2 4.2 0 0 1 8 1.3A2.9 2.9 0 0 1 12 12z" fill="${blue}"/>`);
      case '实用工具': return g(`<path d="M9.9 2a3.7 3.7 0 0 0-3.6 5.1l-4 4a1.5 1.5 0 0 0 2.1 2.1l4-4A3.7 3.7 0 0 0 13.5 4l-2.2 2.2-2.1-2.1z" fill="${gray}"/><circle cx="11.5" cy="11.7" r="1.5" fill="${gray}"/>`);
      case '废纸篓': return g(`<path d="M3.4 4.4h9.2l-.7 8.4a1.4 1.4 0 0 1-1.4 1.3H5.5a1.4 1.4 0 0 1-1.4-1.3z" fill="${gray}" opacity=".18"/><path d="M3.4 4.4h9.2l-.7 8.4a1.4 1.4 0 0 1-1.4 1.3H5.5a1.4 1.4 0 0 1-1.4-1.3z" fill="none" stroke="${gray}" stroke-width="1.4" stroke-linejoin="round"/><path d="M2.2 4.4h11.6M6 4.4V2.7h4v1.7" fill="none" stroke="${gray}" stroke-width="1.4" stroke-linecap="round"/>`);
      case '工作': return g(`<rect x="1.8" y="4.4" width="12.4" height="8.4" rx="1.8" fill="none" stroke="${blue}" stroke-width="1.5"/><path d="M5.8 4.4V3h4.4v1.4" fill="none" stroke="${blue}" stroke-width="1.4"/>`);
      default: return g(`<circle cx="8" cy="8" r="6.2" fill="none" stroke="${blue}" stroke-width="1.5"/><circle cx="8" cy="8" r="2" fill="${blue}"/>`);
    }
  }

  /* ================= 视图数据 ================= */
  function currentItems() {
    let items;
    if (state.path === '废纸篓') {
      // 保持条目引用，重命名/抹掉等操作直接作用于 trash 数据
      items = trash.slice();
    } else if (state.path === '最近使用' && recents.length) {
      items = recents.map(r => ({ name: r.name, type: r.type || 'file', size: r.size || '', dir: r.dir }));
    } else {
      // 保持条目引用，重命名等操作直接作用于 fs 数据
      items = fs[state.path] ? fs[state.path].slice() : [];
    }
    if (state.sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name, 'zh'));
    else if (state.sort === 'kind') items.sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name, 'zh'));
    else if (state.sort === 'size') items.sort((a, b) => (parseSize(b.size) - parseSize(a.size)));
    return items;
  }

  function openFolder(name) {
    if (name === '废纸篓' || name === '最近使用' || fs[name]) {
      state.history = state.history.slice(0, state.histIdx + 1);
      state.history.push(name);
      state.histIdx = state.history.length - 1;
      state.path = name;
      state.selected = null;
      render();
    } else {
      window.Notifications.toast('访达', `无法打开"${name}"：该项目不存在或已被移动。`, 'finder');
    }
  }

  /* 分栏视图点击祖先列：优先回退历史，否则作为新目录打开 */
  function navigateTo(name) {
    if (!fs[name] && name !== '废纸篓' && name !== '最近使用') {
      window.Notifications.toast('访达', `无法打开"${name}"：该项目不存在或已被移动。`, 'finder');
      return;
    }
    const idx = state.history.lastIndexOf(name, state.histIdx);
    if (idx >= 0) {
      state.histIdx = idx;
      state.path = name;
      state.selected = null;
      render();
    } else {
      openFolder(name);
    }
  }

  /* ================= 文本编辑 ================= */
  function targetItem(dirKey, name) {
    if (dirKey === '废纸篓') return trash.find(t => t.name === name) || null;
    return findItem(dirKey, name);
  }

  function openTextItem(item, dirName) {
    const dir = dirName || state.path;
    const target = targetItem(dir, item.name);
    const content = target && typeof target.content === 'string' ? target.content : defaultText(item.name);
    addRecent(item, dir);
    if (!window.Apps.textedit || typeof window.Apps.textedit.open !== 'function') {
      quickLook(item);
      return;
    }
    window.Apps.textedit.open({
      name: item.name,
      content,
      onSave: (text) => {
        const t = targetItem(dir, item.name);
        if (!t) return;
        t.content = String(text);
        t.size = fmtSize(String(text).length);
        t.modified = Date.now();
        persist();
        notify('finder');
      },
    });
  }

  /* ================= 快速查看（空格） ================= */
  function quickLook(item) {
    if (!item) return;
    const existing = document.getElementById('quick-look');
    if (existing) existing.remove();
    const dir = item.dir || state.path;
    const src = targetItem(dir, item.name);
    const textPreview = src && typeof src.content === 'string' ? src.content : defaultText(item.name);
    const overlay = U.el('div', {
      id: 'quick-look',
      style: {
        position: 'fixed', inset: '0', zIndex: '8300', background: 'rgba(0,0,0,.34)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      },
      onClick: (e) => { if (e.target.id === 'quick-look') overlay.remove(); },
    },
      U.el('div', { class: 'fx-ql' },
        U.el('div', { class: 'fx-ql-head' },
          U.el('div', { class: 'fx-ql-close', title: '关闭', onClick: () => overlay.remove() }),
          U.el('div', { class: 'fx-ql-title', text: item.name }),
          U.el('div', { class: 'fx-ql-meta', text: `${typeName(item.type)} · ${item.size || '--'}` }),
        ),
        U.el('div', { class: 'fx-ql-body' },
          U.el('div', { class: 'fx-ql-icon', html: iconFor(item) }),
          U.el('div', { class: 'fx-ql-name', text: item.name }),
          item.type === 'text'
            ? U.el('div', { class: 'fx-ql-text', text: textPreview })
            : U.el('div', { class: 'fx-ql-info', text: `${typeName(item.type)} · ${item.size || '未知大小'} · 修改于今天 14:20` }),
        ),
      ),
    );
    document.body.appendChild(overlay);
    U.beep(520, .04, 'sine', .02);
  }

  /* ================= 显示简介（检查器窗口） ================= */
  function infoWindow(item) {
    const existing = window.WM.anyWindowOf('finder-info');
    if (existing) window.WM.close(existing[0]);
    const dir = item.dir || state.path;
    const target = targetItem(dir, item.name);
    const rows = [
      ['种类', typeName(item.type)],
      ['大小', item.size || (target && target.content ? fmtSize(target.content.length) : '—')],
      ['创建日期', '2024年12月18日 14:20'],
      ['修改日期', target && target.modified ? new Date(target.modified).toLocaleString('zh-CN') : '今天 14:20'],
      ['所在位置', `Macintosh HD › 用户 › ${dir === '废纸篓' ? '废纸篓' : dir}`],
      ['名称与扩展名', item.name],
    ];
    const content = U.el('div', {
      style: {
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: '15px', padding: '26px 26px 20px', height: '100%', background: 'var(--win-bg)',
      },
    },
      U.el('div', { style: { width: '88px', height: '88px', filter: 'drop-shadow(0 8px 20px rgba(0,0,0,.18))' }, html: iconFor(item) }),
      U.el('div', { style: { fontSize: '15px', fontWeight: '700', color: 'var(--text-main)', textAlign: 'center' }, text: item.name }),
      U.el('div', { class: 'st-card', style: { width: '100%' } },
        ...rows.map(([k, v]) => U.el('div', { class: 'st-row', style: { minHeight: '36px', padding: '8px 13px' } },
          U.el('div', { class: 'st-row-label', style: { fontSize: '11.5px', color: 'var(--text-sec)', width: '92px', flex: 'none' }, text: k }),
          U.el('div', { style: { fontSize: '11.5px', color: 'var(--text-main)', textAlign: 'right', flex: '1', wordBreak: 'break-all' }, text: v }),
        )),
      ),
      U.el('div', {
        style: { fontSize: '10.5px', color: 'var(--text-sec)', textAlign: 'center', lineHeight: '1.7' },
        text: '此检查器窗口由访达"显示简介"打开（⌘I）',
      }),
    );
    window.WM.create({
      title: `${item.name} 信息`,
      app: 'finder-info',
      width: 320, height: 460,
      minWidth: 280, minHeight: 380,
      resizable: true, maximizable: false,
      icon: 'finder',
      content,
    });
  }

  /* ================= 文件操作（全部即时持久化） ================= */
  function newFolder() {
    const name = prompt('新建文件夹名称：', '未命名文件夹');
    if (!name) return;
    if (!fs[state.path] || state.path === '废纸篓' || state.path === '最近使用') {
      window.Notifications.toast('访达', '此处无法新建文件夹。', 'finder');
      return;
    }
    const finalName = uniqueDirName(name.trim() || '未命名文件夹');
    fs[state.path].push({ name: finalName, type: 'folder', modified: Date.now() });
    fs[finalName] = [];
    state.selected = finalName;
    persist();
    render();
    window.Notifications.toast('访达', `已新建文件夹"${finalName}"`, 'finder');
  }

  function renameSelected() {
    if (!fs[state.path] || state.path === '废纸篓' || state.path === '最近使用') {
      window.Notifications.toast('访达', '最近使用/废纸篓中的项目请在其所在文件夹操作。', 'finder');
      return;
    }
    const items = currentItems();
    const item = items.find(i => i.name === state.selected);
    if (!item) { window.Notifications.toast('访达', '请先选择一个项目。', 'finder'); return; }
    const raw = prompt('重命名为：', item.name);
    const name = (raw || '').trim();
    if (!name || name === item.name) return;
    if (name.includes('/')) { window.Notifications.toast('访达', '名称不能包含"/"。', 'finder'); return; }
    const dirItems = fs[state.path];
    if (dirItems.some(i => i.name === name)) { window.Notifications.toast('访达', `已存在名为"${name}"的项目。`, 'finder'); return; }
    const oldName = item.name;
    if (item.type === 'folder') {
      if (fs[name]) { window.Notifications.toast('访达', `已存在名为"${name}"的文件夹。`, 'finder'); return; }
      fs[name] = fs[oldName] || [];
      delete fs[oldName];
    }
    item.name = name;
    // 同步"最近使用"记录中的旧名字
    recents = recents.map(r => (r.dir === state.path && r.name === oldName ? { ...r, name } : r));
    state.selected = name;
    persist();
    render();
    window.Notifications.toast('访达', `已重命名为"${name}"`, 'finder');
  }

  /* 递归摘除子目录的 fs 键（随废纸篓条目保存，还原时恢复） */
  function detachNestedDirs(items) {
    const out = {};
    (items || []).forEach(it => {
      if (it.type === 'folder' && fs[it.name]) {
        out[it.name] = fs[it.name];
        delete fs[it.name];
        Object.assign(out, detachNestedDirs(out[it.name]));
      }
    });
    return out;
  }

  function moveToTrash(dirKey, name) {
    const arr = fs[dirKey];
    if (!arr) return { ok: false, error: '目录不存在' };
    const idx = arr.findIndex(i => i.name === name);
    if (idx < 0) return { ok: false, error: '项目不存在' };
    const item = arr[idx];
    arr.splice(idx, 1);
    const entry = { ...item, fromPath: dirKey, deletedAt: Date.now() };
    if (item.type === 'folder' && fs[item.name]) {
      entry.dirContent = fs[item.name];
      delete fs[item.name];
      entry.nested = detachNestedDirs(entry.dirContent);
    }
    trash.unshift(entry);
    recents = recents.filter(r => !(r.dir === dirKey && r.name === name));
    return { ok: true, item: entry };
  }

  function deleteSelected() {
    const items = currentItems();
    const item = items.find(i => i.name === state.selected);
    if (!item) { window.Notifications.toast('访达', '请先选择一个项目。', 'finder'); return; }
    if (state.path === '废纸篓') { window.Notifications.toast('访达', '废纸篓中的项目可用右键"放回原处"或"立即抹掉"。', 'finder'); return; }
    if (state.path === '最近使用') { window.Notifications.toast('访达', '最近使用中的项目请在其所在文件夹操作。', 'finder'); return; }
    const r = moveToTrash(state.path, item.name);
    if (!r.ok) { window.Notifications.toast('访达', `无法移到废纸篓：${r.error}`, 'finder'); return; }
    state.selected = null;
    persist();
    render();
    U.beep(340, .08, 'triangle', .03);
    window.Notifications.toast('访达', `"${item.name}"已移到废纸篓`, 'finder');
  }

  function restoreFromTrash() {
    const item = trash.find(i => i.name === state.selected);
    if (!item) { window.Notifications.toast('访达', '请先选择废纸篓中的项目。', 'finder'); return; }
    const dest = fs[item.fromPath] ? item.fromPath : '桌面';
    const idx = trash.indexOf(item);
    trash.splice(idx, 1);
    const { fromPath, deletedAt, dirContent, nested, ...rest } = item;
    const finalName = rest.type === 'folder'
      ? uniqueDirName(rest.name)
      : uniqueFileName(dest, rest.name);
    rest.name = finalName;
    fs[dest].push(rest);
    if (rest.type === 'folder') {
      fs[finalName] = dirContent || [];
      Object.entries(nested || {}).forEach(([k, v]) => {
        if (!fs[k]) fs[k] = v;
      });
    }
    state.path = dest;
    state.history = state.history.slice(0, state.histIdx + 1);
    state.history.push(dest);
    state.histIdx = state.history.length - 1;
    state.selected = finalName;
    persist();
    render();
    window.Notifications.toast('访达', `"${finalName}"已恢复到"${dest}"`, 'finder');
  }

  function eraseFromTrash(name) {
    const idx = trash.findIndex(t => t.name === name);
    if (idx < 0) return false;
    trash.splice(idx, 1);
    persist();
    render();
    return true;
  }

  function emptyTrash() {
    if (!trash.length) { window.Notifications.toast('废纸篓', '废纸篓已经是空的。', 'trash'); return; }
    if (!confirm(`确定要永久抹掉废纸篓中的 ${trash.length} 个项目吗？`)) return;
    trash.length = 0;
    persist();
    render();
    window.Notifications.toast('废纸篓', '废纸篓已清空。', 'trash');
    U.beep(300, .1, 'triangle', .03);
  }

  /* ================= 上下文菜单 ================= */
  function itemContextMenu(x, y, item) {
    const ctx = document.getElementById('ctx-menu');
    ctx.innerHTML = '';
    const inTrash = state.path === '废纸篓';
    const dir = item.dir || state.path;
    const isText = item.type === 'text' || isTextName(item.name);
    const entries = inTrash
      ? [
          { label: '放回原处', action: restoreFromTrash },
          ...(item.type === 'folder' ? [] : [{ label: '快速查看', action: () => quickLook(item) }]),
          ...(isText ? [{ label: '在文本编辑中打开…', action: () => openTextItem(item, dir) }] : []),
          { sep: true },
          { label: '立即抹掉', action: () => { eraseFromTrash(item.name); window.Notifications.toast('废纸篓', `已永久抹掉"${item.name}"`, 'trash'); } },
        ]
      : [
          { label: '打开', action: () => activate(item) },
          { label: '快速查看', action: () => quickLook(item) },
          ...(isText ? [{ label: '在文本编辑中打开…', action: () => openTextItem(item, dir) }] : []),
          { sep: true },
          { label: '重命名…', action: renameSelected },
          { label: '复制', action: () => window.Notifications.toast('访达', `已拷贝"${item.name}"`, 'finder') },
          { label: '显示简介', shortcut: '⌘I', action: () => infoWindow(item) },
          { sep: true },
          { label: '移到废纸篓', action: deleteSelected },
        ];
    entries.forEach(it => {
      if (it.sep) { ctx.appendChild(U.el('div', { class: 'menu-sep' })); return; }
      const row = U.el('div', { class: 'menu-row' }, U.el('span', { text: it.label }));
      row.addEventListener('click', () => {
        ctx.classList.add('hidden');
        it.action();
      });
      ctx.appendChild(row);
    });
    ctx.style.left = Math.min(x, window.innerWidth - 220) + 'px';
    ctx.style.top = Math.min(y, window.innerHeight - 300) + 'px';
    ctx.classList.remove('hidden');
  }

  /* ================= 界面图标（内联 SVG，避免字体缺字） ================= */
  const fxSvg = (inner, sw = 1.5) =>
    `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  const fxIco = {
    back: fxSvg('<path d="M9.8 3.2 5 8l4.8 4.8"/>', 1.8),
    fwd: fxSvg('<path d="M6.2 3.2 11 8l-4.8 4.8"/>', 1.8),
    newFolder: fxSvg('<path d="M2 12.6V4.4h3.8l1.4 1.6h6.8v6.6z"/><path d="M8 8.2v3.2M6.4 9.8h3.2"/>', 1.35),
    rename: fxSvg('<path d="M3 13l1-3 6.4-6.4 2 2L6 12z"/>', 1.35),
    trash: fxSvg('<path d="M4 5h8l-.6 7.2a1.2 1.2 0 0 1-1.2 1.1H5.8A1.2 1.2 0 0 1 4.6 12.2zM3 5h10M6.2 5V3.4h3.6V5"/>', 1.3),
    restore: fxSvg('<path d="M3 8a5 5 0 1 0 1.6-3.7"/><path d="M3 2.8V5h2.2"/>', 1.5),
    grid: fxSvg('<rect x="2" y="2" width="5" height="5" rx="1.2"/><rect x="9" y="2" width="5" height="5" rx="1.2"/><rect x="2" y="9" width="5" height="5" rx="1.2"/><rect x="9" y="9" width="5" height="5" rx="1.2"/>', 1.3),
    list: fxSvg('<path d="M2.5 4h11M2.5 8h11M2.5 12h11"/>', 1.5),
    columns: fxSvg('<rect x="1.8" y="2.4" width="4" height="11.2" rx="1"/><rect x="6.8" y="2.4" width="3.4" height="11.2" rx="1"/><rect x="11.2" y="2.4" width="3" height="11.2" rx="1"/>', 1.2),
  };

  /* ================= 渲染 ================= */
  function render() {
    const body = window.WM.getBody(state.winId);
    if (!body) return;
    body.innerHTML = '';
    const keepSelected = state.selected;
    state.selected = null;
    if (state.winId && window.WM.exists(state.winId)) {
      window.WM.setTitle(state.winId, state.path);
    }

    // 工具栏（与标题栏同背景，紧凑统一）
    const toolbar = U.el('div', { class: 'fx-toolbar' },
      U.el('div', { class: 'fx-tool-group' },
        U.el('div', {
          class: `fx-nav-btn${state.histIdx <= 0 ? ' disabled' : ''}`,
          title: '后退',
          html: fxIco.back,
          onClick: () => {
            if (state.histIdx > 0) {
              state.histIdx -= 1;
              state.path = state.history[state.histIdx];
              state.selected = null;
              render();
            }
          },
        }),
        U.el('div', {
          class: `fx-nav-btn${state.histIdx >= state.history.length - 1 ? ' disabled' : ''}`,
          title: '前进',
          html: fxIco.fwd,
          onClick: () => {
            if (state.histIdx < state.history.length - 1) {
              state.histIdx += 1;
              state.path = state.history[state.histIdx];
              state.selected = null;
              render();
            }
          },
        }),
      ),
      U.el('div', { class: 'fx-path' },
        U.el('span', { class: 'fx-path-label', text: '访达' }),
        U.el('span', { class: 'fx-sep', text: '›' }),
        U.el('span', { class: 'fx-crumb current', text: state.path }),
      ),
      U.el('div', { class: 'fx-tool-spacer' }),
      U.el('div', { class: 'fx-tool-group' },
        U.el('div', {
          class: 'fx-tool-btn', title: '新建文件夹',
          html: `${fxIco.newFolder}<span>新建文件夹</span>`,
          onClick: newFolder,
        }),
        U.el('div', {
          class: 'fx-tool-btn', title: '重命名所选项目',
          html: `${fxIco.rename}<span>重命名</span>`,
          onClick: renameSelected,
        }),
        state.path === '废纸篓'
          ? U.el('div', {
              class: 'fx-tool-btn', title: '放回原处',
              html: `${fxIco.restore}<span>放回原处</span>`,
              onClick: restoreFromTrash,
            })
          : U.el('div', {
              class: 'fx-tool-btn', title: '移到废纸篓',
              html: `${fxIco.trash}<span>移到废纸篓</span>`,
              onClick: deleteSelected,
            }),
      ),
      U.el('div', { class: 'fx-tool-group' },
        U.el('select', {
          class: 'mac-select fx-sort', title: '排序方式',
          onChange: (e) => { state.sort = e.target.value; persist(); render(); },
        },
          U.el('option', { value: 'name', text: '按名称', selected: state.sort === 'name' ? '' : null }),
          U.el('option', { value: 'kind', text: '按种类', selected: state.sort === 'kind' ? '' : null }),
          U.el('option', { value: 'size', text: '按大小', selected: state.sort === 'size' ? '' : null }),
        ),
        U.el('div', { class: 'mac-seg fx-seg' },
          U.el('button', {
            class: state.view === 'grid' ? 'on' : '', title: '图标视图', html: fxIco.grid,
            onClick: () => { state.view = 'grid'; persist(); render(); },
          }),
          U.el('button', {
            class: state.view === 'list' ? 'on' : '', title: '列表视图', html: fxIco.list,
            onClick: () => { state.view = 'list'; persist(); render(); },
          }),
          U.el('button', {
            class: state.view === 'columns' ? 'on' : '', title: '分栏视图', html: fxIco.columns,
            onClick: () => { state.view = 'columns'; persist(); render(); },
          }),
        ),
        state.path === '废纸篓' ? U.el('div', {
          class: 'fx-tool-btn danger', title: '清倒废纸篓',
          html: '<span>清倒废纸篓</span>',
          onClick: emptyTrash,
        }) : null,
      ),
    );

    // 侧边栏
    const side = U.el('div', { class: 'app-sidebar' });
    sidebar.forEach(g => {
      side.appendChild(U.el('div', { class: 'sb-title', text: g.section }));
      g.items.forEach(name => {
        const item = U.el('div', {
          class: `sb-item ${state.path === name ? 'active' : ''}`,
        },
          U.el('div', { class: 'sb-emoji', html: sideIcon(name) }),
          U.el('div', { text: name }),
          name === '废纸篓' && trash.length
            ? U.el('div', { class: 'fx-badge', text: String(trash.length) })
            : null,
        );
        item.addEventListener('click', () => openFolder(name));
        side.appendChild(item);
      });
    });

    // 主内容
    const main = U.el('div', { class: 'app-main fx-main' });
    const items = currentItems();

    const selectItem = (el, item) => {
      main.querySelectorAll('.fx-item, .fx-row, .fx-col-row').forEach(x => x.classList.remove('selected'));
      el.classList.add('selected');
      state.selected = item.name;
    };
    const markKept = (el, item) => {
      if (keepSelected && item.name === keepSelected) {
        el.classList.add('selected');
        state.selected = item.name;
      }
    };

    if (!items.length) {
      const isTrash = state.path === '废纸篓';
      const isRecent = state.path === '最近使用';
      const title = state.path === 'AirDrop'
        ? '等待附近的设备…'
        : isTrash ? '废纸篓是空的'
        : isRecent ? '暂无最近使用'
        : '此文件夹为空';
      const sub = state.path === 'AirDrop'
        ? '请确保附近设备已打开 AirDrop，并允许被发现。'
        : isTrash ? '删除的项目会先放在这里，可随时恢复。'
        : isRecent ? '在访达中打开文件后，这里会记录最近使用。'
        : '使用工具栏的"新建文件夹"开始整理，或把项目拖移到这里。';
      main.appendChild(U.el('div', { class: 'fx-empty' },
        U.el('div', { class: 'fx-empty-ico', html: window.Icons.get(isTrash ? 'trash' : 'folder') }),
        U.el('div', { class: 'fx-empty-title', text: title }),
        U.el('div', { class: 'fx-empty-sub', text: sub }),
      ));
    } else if (state.view === 'grid') {
      const grid = U.el('div', { class: 'fx-grid' });
      items.forEach(item => {
        const el = U.el('div', { class: 'fx-item' },
          U.el('div', { class: 'fx-ico', html: iconFor(item) }),
          U.el('div', { class: 'fx-name', text: item.name }),
        );
        markKept(el, item);
        el.addEventListener('click', (e) => { e.stopPropagation(); selectItem(el, item); });
        el.addEventListener('dblclick', () => activate(item));
        el.addEventListener('contextmenu', (e) => {
          e.preventDefault(); e.stopPropagation();
          selectItem(el, item);
          itemContextMenu(e.clientX, e.clientY, item);
        });
        grid.appendChild(el);
      });
      main.appendChild(grid);
    } else if (state.view === 'list') {
      const list = U.el('div', { class: 'fx-list' },
        U.el('div', { class: 'fx-list-head' },
          U.el('div', { class: 'h-name', text: '名称' }),
          U.el('div', { class: 'h-kind', text: '种类' }),
          U.el('div', { class: 'h-size', text: '大小' }),
        ),
      );
      items.forEach(item => {
        const row = U.el('div', { class: 'fx-row' },
          U.el('div', { class: 'fx-row-ico', html: iconFor(item) }),
          U.el('div', { class: 'fx-row-name', text: item.name }),
          U.el('div', { class: 'fx-row-kind', text: typeName(item.type) }),
          U.el('div', { class: 'fx-row-size', text: item.size || '--' }),
        );
        markKept(row, item);
        row.addEventListener('click', (e) => { e.stopPropagation(); selectItem(row, item); });
        row.addEventListener('dblclick', () => activate(item));
        row.addEventListener('contextmenu', (e) => {
          e.preventDefault(); e.stopPropagation();
          selectItem(row, item);
          itemContextMenu(e.clientX, e.clientY, item);
        });
        list.appendChild(row);
      });
      main.appendChild(list);
    } else {
      // 分栏视图（Miller columns）：祖先目录链 + 当前目录
      const columns = U.el('div', { class: 'fx-columns' });
      const chain = (state.path === '废纸篓' || state.path === '最近使用')
        ? [] : ancestorsOf(state.path);
      const makeRow = (item, isLast) => {
        const row = U.el('div', { class: 'fx-col-row' },
          U.el('div', { class: 'fx-col-row-ico', html: iconFor(item) }),
          U.el('div', { class: 'fx-col-row-name', text: item.name }),
          U.el('div', { class: 'fx-col-row-kind', text: item.type === 'folder' ? '' : (item.size || '') }),
        );
        if (isLast) markKept(row, item);
        row.addEventListener('click', (e) => {
          e.stopPropagation();
          if (item.type === 'folder') { navigateTo(item.name); return; }
          selectItem(row, item);
        });
        row.addEventListener('dblclick', () => activate(item));
        row.addEventListener('contextmenu', (e) => {
          e.preventDefault(); e.stopPropagation();
          selectItem(row, item);
          itemContextMenu(e.clientX, e.clientY, item);
        });
        return row;
      };
      if (!chain.length) {
        const col = U.el('div', { class: 'fx-col is-last' });
        items.forEach(item => col.appendChild(makeRow(item, true)));
        columns.appendChild(col);
      } else {
        chain.forEach((dirName, idx) => {
          const isLast = idx === chain.length - 1;
          const nextName = isLast ? null : chain[idx + 1];
          const col = U.el('div', { class: `fx-col${isLast ? ' is-last' : ''}` });
          const entries = fs[dirName] || [];
          if (!entries.length) col.appendChild(U.el('div', { class: 'fx-col-empty', text: '空文件夹' }));
          entries.forEach(item => {
            const row = makeRow(item, isLast);
            if (nextName && item.name === nextName && item.type === 'folder') row.classList.add('current');
            col.appendChild(row);
          });
          columns.appendChild(col);
        });
      }
      main.appendChild(columns);
    }

    // 点击空白取消选择
    main.addEventListener('click', () => {
      main.querySelectorAll('.fx-item, .fx-row, .fx-col-row').forEach(x => x.classList.remove('selected'));
      state.selected = null;
    });

    // 状态栏
    let statusText;
    if (state.path === '废纸篓') statusText = `废纸篓中有 ${items.length} 个项目`;
    else if (state.path === '最近使用') statusText = `${items.length} 个最近使用的项目`;
    else statusText = `${items.length} 个项目，可用空间 327.4 GB`;
    const status = U.el('div', { class: 'fx-statusbar', text: statusText });

    // 路径栏：Macintosh HD › 用户 › 当前文件夹（历史记录可点击回退）
    const pathbar = U.el('div', { class: 'fx-pathbar' });
    const trail = state.history.slice(0, state.histIdx + 1);
    const pushCrumb = (text, opts = {}) => {
      if (pathbar.childNodes.length) pathbar.appendChild(U.el('span', { class: 'fx-sep', text: '›' }));
      pathbar.appendChild(U.el('span', {
        class: `fx-crumb${opts.muted ? ' muted' : ''}${opts.current ? ' current' : ''}`,
        title: opts.title || text,
        text,
        onClick: opts.onClick || null,
      }));
    };
    pushCrumb('Macintosh HD', { muted: true });
    pushCrumb('用户', { muted: true });
    trail.forEach((name, i) => {
      pushCrumb(name, {
        current: i === trail.length - 1,
        title: i === trail.length - 1 ? name : `回到"${name}"`,
        onClick: i === trail.length - 1 ? null : () => {
          state.histIdx = i;
          state.path = trail[i];
          state.selected = null;
          render();
        },
      });
    });

    const split = U.el('div', { class: 'app-split fx-split' });
    split.appendChild(side);
    split.appendChild(main);

    body.appendChild(toolbar);
    body.appendChild(split);
    body.appendChild(pathbar);
    body.appendChild(status);

    // 供键盘快捷键使用
    state.activate = activate;
    state.quickLook = quickLook;
    state.openTextItem = openTextItem;
  }

  /* ================= 打开项目（双击 / 回车 / 右键"打开"） ================= */
  function activate(item) {
    const dir = item.dir || state.path;
    if (state.path === '废纸篓') {
      if (item.type === 'folder') {
        window.Notifications.toast('访达', '请先用右键"放回原处"恢复文件夹。', 'finder');
        return;
      }
      if (item.type === 'text' || isTextName(item.name)) { openTextItem(item, '废纸篓'); return; }
      quickLook(item);
      return;
    }
    if (item.type === 'folder') { openFolder(item.name); return; }
    if (item.type === 'app') {
      const map = {
        'Safari.app': () => window.Apps.safari.open(),
        '日历.app': () => window.Apps.calendar.open(),
        '照片.app': () => window.Apps.photos.open(),
        '备忘录.app': () => window.Apps.notes.open(),
        '音乐.app': () => window.Apps.music.open(),
        '天气.app': () => window.Apps.weather.open(),
        '股市.app': () => window.Apps.stocks.open(),
        '终端.app': () => window.Apps.terminal.open(),
        '文本编辑.app': () => window.Apps.textedit && window.Apps.textedit.open(),
        '系统设置.app': () => window.Apps.settings.open(),
        'Siri.app': () => window.Siri.open(),
        'App Store.app': () => window.Notifications.toast('App Store', 'App Store（模拟）', 'appstore'),
        '信息.app': () => window.Apps.misc.messages(),
        '邮件.app': () => window.Apps.misc.mail(),
        '地图.app': () => window.Apps.misc.maps(),
        '活动监视器.app': () => window.Apps.activity.open(),
        '磁盘工具.app': () => window.Notifications.toast('磁盘工具', '磁盘工具（模拟）', 'diskutil'),
        '便签.app': () => window.Notifications.toast('便签', '便签（模拟）', 'stickynotes'),
        '系统信息.app': () => window.Apps.misc.sysInfo(),
      };
      (map[item.name] || (() => window.Notifications.toast('访达', `正在启动 ${item.name}…`, 'finder')))();
      return;
    }
    if (item.type === 'text' || isTextName(item.name)) { openTextItem(item, dir); return; }
    addRecent(item, dir);
    quickLook(item);
  }

  /* ================= 键盘 ================= */
  function bindKeyboard() {
    if (state.keyboardBound) return;
    state.keyboardBound = true;
    document.addEventListener('keydown', (e) => {
      const focused = window.WM.focused();
      if (!focused || focused.state.appId !== 'finder') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const items = currentItems();
      const item = items.find(i => i.name === state.selected);

      if (e.key === ' ' && item) {
        e.preventDefault();
        quickLook(item);
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        if (state.path === '废纸篓') restoreFromTrash();
        else deleteSelected();
      } else if (e.key === 'Enter' && item) {
        e.preventDefault();
        state.activate && state.activate(item);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'i' && item) {
        e.preventDefault();
        infoWindow(item);
      } else if (e.key === 'F2' && e.ctrlKey) {
        e.preventDefault();
        renameSelected();
      }
    });
  }

  function open(path) {
    if (path && (fs[path] || path === '废纸篓' || path === '最近使用')) {
      state.path = path;
      state.history = [path];
      state.histIdx = 0;
    }
    if (state.winId && window.WM.exists(state.winId)) {
      window.WM.focus(state.winId);
      render();
      bindKeyboard();
      return;
    }
    if (!state.history.length) {
      state.history = [state.path];
      state.histIdx = 0;
    }
    state.winId = window.WM.create({
      title: state.path,
      app: 'finder',
      width: 900, height: 580,
      minWidth: 640, minHeight: 360,
      icon: 'finder',
      onClose: () => { state.winId = null; },
    });
    render();
    bindKeyboard();
  }

  /* ================= 对外 API ================= */
  window.Apps.finder = {
    open,
    trashCount: () => trash.length,
    // 聚焦搜索用：按名称搜索所有目录
    search(q) {
      const k = q.toLowerCase();
      const out = [];
      Object.keys(fs).forEach(dir => {
        (fs[dir] || []).forEach(item => {
          if (item.name.toLowerCase().includes(k)) {
            out.push({ name: item.name, dir, kind: typeName(item.type), size: item.size || '—', item });
          }
        });
      });
      return out.slice(0, 5);
    },
    // 供终端/聚焦共享
    fs: { home: () => homeEntries(), dirs: () => Object.keys(fs) },
    resetData() {
      fs = JSON.parse(JSON.stringify(DEFAULT_FS));
      trash = [];
      recents = [];
      state.view = 'grid'; state.sort = 'name';
      store.set({ fs, trash, recents, view: state.view, sort: state.sort });
      render();
    },
  };

  /* ================= 共享虚拟文件系统（终端等应用使用） ================= */
  function segKey(segments) {
    return segments && segments.length ? segments[segments.length - 1] : null;
  }

  function listSegments(segments) {
    const key = segKey(segments);
    if (!key) return homeEntries().map(e => ({ ...e, dir: null }));
    return (fs[key] || []).map(i => ({ ...i, dir: key }));
  }

  function readFile(segments, name) {
    const key = segKey(segments);
    if (!key) return { ok: false, error: '请先进入某个文件夹' };
    const item = findItem(key, name);
    if (!item) return { ok: false, error: 'No such file or directory' };
    if (item.type === 'folder') return { ok: false, error: 'Is a directory' };
    const isText = item.type === 'text' || isTextName(item.name);
    if (!isText) return { ok: false, error: '不是文本文件', binary: true };
    const content = typeof item.content === 'string' ? item.content : defaultText(item.name);
    return { ok: true, name: item.name, content, item: { ...item } };
  }

  function writeFile(segments, name, content) {
    const key = segKey(segments);
    if (!key) return { ok: false, error: '请先进入某个文件夹（例如 cd 桌面）' };
    if (!fs[key]) return { ok: false, error: 'No such file or directory' };
    const clean = String(name || '').trim();
    if (!clean) return { ok: false, error: '缺少文件名' };
    if (clean.includes('/')) return { ok: false, error: '文件名不能包含"/"' };
    const existing = findItem(key, clean);
    if (existing && existing.type === 'folder') return { ok: false, error: 'Is a directory' };
    if (existing) {
      existing.content = String(content);
      existing.size = fmtSize(String(content).length);
      existing.modified = Date.now();
      if (!existing.type) existing.type = typeForName(clean);
    } else {
      fs[key].push({
        name: clean, type: typeForName(clean),
        size: fmtSize(String(content).length), content: String(content), modified: Date.now(),
      });
    }
    persist();
    notify('terminal');
    return { ok: true, name: clean };
  }

  function touchFile(segments, name) {
    const key = segKey(segments);
    if (!key) return { ok: false, error: '请先进入某个文件夹（例如 cd 桌面）' };
    if (!fs[key]) return { ok: false, error: 'No such file or directory' };
    const clean = String(name || '').trim();
    if (!clean) return { ok: false, error: '缺少文件名' };
    const existing = findItem(key, clean);
    if (existing) {
      existing.modified = Date.now();
      persist();
      notify('terminal');
      return { ok: true, name: clean, existed: true };
    }
    fs[key].push({ name: clean, type: typeForName(clean), size: '0 KB', content: '', modified: Date.now() });
    persist();
    notify('terminal');
    return { ok: true, name: clean };
  }

  function mkdirIn(segments, name) {
    const key = segKey(segments);
    const clean = String(name || '').trim();
    if (!clean) return { ok: false, error: '缺少目录名' };
    if (clean.includes('/')) return { ok: false, error: '目录名不能包含"/"' };
    if (!key) {
      // 主目录：创建顶层文件夹
      if (fs[clean]) return { ok: false, error: 'File exists' };
      fs[clean] = [];
      persist();
      notify('terminal');
      return { ok: true, name: clean };
    }
    if (!fs[key]) return { ok: false, error: 'No such file or directory' };
    if (findItem(key, clean) || fs[clean]) return { ok: false, error: 'File exists' };
    fs[key].push({ name: clean, type: 'folder', modified: Date.now() });
    fs[clean] = [];
    persist();
    notify('terminal');
    return { ok: true, name: clean };
  }

  function removeIn(segments, name) {
    const key = segKey(segments);
    if (!key) return { ok: false, error: '请先进入某个文件夹' };
    const r = moveToTrash(key, name);
    if (!r.ok) return r;
    persist();
    notify('terminal');
    return { ok: true, name };
  }

  function openIn(segments, name) {
    const key = segKey(segments);
    if (!key) {
      if (fs[name]) { openFolder(name === '废纸篓' ? '废纸篓' : name); return { ok: true }; }
      return { ok: false, error: 'No such file or directory' };
    }
    const item = findItem(key, name);
    if (!item) return { ok: false, error: 'No such file or directory' };
    if (item.type === 'folder') { window.Apps.finder.open(name); return { ok: true, kind: 'folder' }; }
    if (item.type === 'text' || isTextName(item.name)) {
      openTextItem(item, key);
      return { ok: true, kind: 'text' };
    }
    quickLook(item);
    addRecent(item, key);
    return { ok: true, kind: 'file' };
  }

  window.FinderFS = {
    home: () => homeEntries(),
    list: (segments) => listSegments(segments || []),
    isDir(segments) {
      if (!segments || !segments.length) return true;
      return !!fs[segKey(segments)];
    },
    exists(segments, name) {
      const key = segKey(segments || []);
      if (!key) return !!fs[name];
      return !!findItem(key, name);
    },
    read: (segments, name) => readFile(segments || [], name),
    write: (segments, name, content) => writeFile(segments || [], name, content),
    touch: (segments, name) => touchFile(segments || [], name),
    mkdir: (segments, name) => mkdirIn(segments || [], name),
    remove: (segments, name) => removeIn(segments || [], name),
    openItem: (segments, name) => openIn(segments || [], name),
    trash: () => trash.map(t => ({ ...t })),
    trashCount: () => trash.length,
    pwdFor(segments) {
      const user = window.Store.get('userName');
      const parts = (segments || []).filter(Boolean);
      return `/Users/${user}${parts.length ? '/' + parts.join('/') : ''}`;
    },
    subscribe(fn) {
      changeListeners.push(fn);
      return () => {
        const i = changeListeners.indexOf(fn);
        if (i >= 0) changeListeners.splice(i, 1);
      };
    },
  };

  // 终端等应用修改了共享 FS 时，若访达窗口开着则刷新视图
  window.FinderFS.subscribe((from) => {
    if (from === 'finder') return;
    if (!state.winId || !window.WM.exists(state.winId)) return;
    const alive = state.path === '废纸篓' || state.path === '最近使用' || !!fs[state.path];
    if (!alive) {
      state.path = '桌面';
      state.history = ['桌面'];
      state.histIdx = 0;
    }
    render();
  });
})();
