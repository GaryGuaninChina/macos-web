/* ===== apps/notes.js — 备忘录 ===== */
window.Apps = window.Apps || {};

(() => {
  const defaultNotes = [
    { id: 'n1', title: '会议记录', date: '今天 14:20', body: '周一产品评审要点：\n\n1. 新版落地页需要在月底前完成\n2. Siri 模块交互需要进一步打磨\n3. 视觉走查定在下周三\n\n跟进：联系设计团队确认字体规范。' },
    { id: 'n2', title: '购物清单', date: '今天 11:02', body: '• 牛奶\n• 鸡蛋\n• 面包\n• 咖啡豆\n• 苹果\n• 橄榄油' },
    { id: 'n3', title: '旅行计划', date: '昨天 09:30', body: '京都 5 日行程\n\nDay 1：伏见稻荷大社 → 京都站\nDay 2：金阁寺 → 龙安寺 → 岚山\nDay 3：奈良公园\nDay 4：二年坂 三年坂\nDay 5：返程' },
    { id: 'n4', title: '读书笔记', date: '10月14日', body: '《设计中的设计》— 原研哉\n\n"设计不是一种技能，而是捕捉事物本质的感觉能力与洞察能力。"\n\n留白不是空，而是可能性的容器。' },
    { id: 'n5', title: '灵感速记', date: '10月11日', body: '想法：做一个网页版 macOS，包含完整的窗口系统、Dock、Siri。' },
  ];

  let notes = JSON.parse(localStorage.getItem('macos-notes') || 'null') || defaultNotes;
  const state = { winId: null, selected: 'n1', folder: '备忘录', search: '', sort: 'pin' };
  let lastEditorNote = null; // 仅在切换备忘录时播放编辑器入场动效

  const ICON = {
    compose: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="2.4"/><path d="M8 5.4v5.2M5.4 8h5.2"/></svg>',
    trash: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.6 4.2h10.8M6.2 4.2V2.9c0-.5.4-.9.9-.9h1.8c.5 0 .9.4.9.9v1.3"/><path d="M4 4.2l.62 8.4c.05.7.6 1.2 1.3 1.2h4.16c.7 0 1.25-.5 1.3-1.2l.62-8.4"/><path d="M6.6 7v4.2M9.4 7v4.2"/></svg>',
    sort: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 2.8v10.4M5 13.2 3 11.2M5 13.2l2-2M11 13.2V2.8M11 2.8 9 4.8M11 2.8l2 2"/></svg>',
    folder: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.7 4.4c0-.7.6-1.2 1.2-1.2h3.2l1.4 1.5h4.6c.7 0 1.2.6 1.2 1.2v6c0 .7-.6 1.2-1.2 1.2H2.9c-.7 0-1.2-.6-1.2-1.2z" fill="#ffb800"/><path d="M1.7 6.6h12.6v5.3c0 .7-.6 1.2-1.2 1.2H2.9c-.7 0-1.2-.6-1.2-1.2z" fill="#ffd24a"/></svg>',
    folderBlue: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.7 4.4c0-.7.6-1.2 1.2-1.2h3.2l1.4 1.5h4.6c.7 0 1.2.6 1.2 1.2v6c0 .7-.6 1.2-1.2 1.2H2.9c-.7 0-1.2-.6-1.2-1.2z" fill="#0a84ff"/><path d="M1.7 6.6h12.6v5.3c0 .7-.6 1.2-1.2 1.2H2.9c-.7 0-1.2-.6-1.2-1.2z" fill="#4aa3ff"/></svg>',
    folderGray: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.7 4.4c0-.7.6-1.2 1.2-1.2h3.2l1.4 1.5h4.6c.7 0 1.2.6 1.2 1.2v6c0 .7-.6 1.2-1.2 1.2H2.9c-.7 0-1.2-.6-1.2-1.2z" fill="#8e8e93"/><path d="M1.7 6.6h12.6v5.3c0 .7-.6 1.2-1.2 1.2H2.9c-.7 0-1.2-.6-1.2-1.2z" fill="#aeaeb2"/></svg>',
    trashGray: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.1 4.5h9.8l-.7 8.6c-.05.6-.6 1.1-1.2 1.1H5c-.6 0-1.15-.5-1.2-1.1z" fill="#aeaeb2"/><rect x="5.9" y="2.2" width="4.2" height="1.7" rx=".8" fill="#8e8e93"/><rect x="2.4" y="3.8" width="11.2" height="1.5" rx=".7" fill="#8e8e93"/></svg>',
    listed: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M5.6 4.2h7.2M5.6 8h7.2M5.6 11.8h7.2"/><circle cx="3" cy="4.2" r=".95" fill="currentColor" stroke="none"/><circle cx="3" cy="8" r=".95" fill="currentColor" stroke="none"/><circle cx="3" cy="11.8" r=".95" fill="currentColor" stroke="none"/></svg>',
    checklist: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="2.4"/><path d="M5.2 8.1l1.7 1.7 3.9-4"/></svg>',
    calendar: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="11" height="10" rx="2"/><path d="M2.5 6.5h11M5.5 2v2.6M10.5 2v2.6"/></svg>',
    heading: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M4 3.2v9.6M12 3.2v9.6M4 8h8"/></svg>',
    pin: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.2 2.2h3.6l-.5 3 2.3 2.3-4.6 1.1L4.4 13 3 12.4l1.3-3.2-1.6-2.9 2.3-2.3z"/></svg>',
  };

  function save() {
    try { localStorage.setItem('macos-notes', JSON.stringify(notes)); } catch (e) {}
  }

  function sortNotes(a, b) {
    if (state.sort === 'title') return (a.title || '').localeCompare(b.title || '', 'zh-Hans-CN');
    return (b.pin ? 1 : 0) - (a.pin ? 1 : 0);
  }

  function newNote() {
    const id = 'n' + Date.now();
    notes.unshift({ id, title: '新建备忘录', date: '刚刚', body: '', pin: false });
    state.selected = id;
    state.search = '';
    save();
    render();
    const body = window.WM.getBody(state.winId);
    if (body) {
      const ta = body.querySelector('.nt-body');
      if (ta) ta.focus();
    }
  }

  function deleteNote() {
    const target = notes.find(n => n.id === state.selected);
    if (!target) return;
    notes = notes.filter(n => n.id !== state.selected);
    const sorted = [...notes].sort(sortNotes);
    state.selected = sorted.length ? sorted[0].id : null;
    save();
    render();
    window.Notifications.toast('备忘录', `已删除“${target.title || '新建备忘录'}”`, 'notes');
  }

  function render() {
    const body = window.WM.getBody(state.winId);
    if (!body) return;
    const prevListScroll = body.querySelector('.nt-list-scroll')?.scrollTop || 0;
    body.innerHTML = '';

    const wrap = U.el('div', { class: 'nt-wrap' });

    /* ---------- 工具栏（图标按钮） ---------- */
    const toolbar = U.el('div', { class: 'nt-toolbar' },
      U.el('button', {
        class: 'nt-tool-btn', title: '新建备忘录（⌘N）',
        html: ICON.compose,
        onClick: newNote,
      }),
      U.el('button', {
        class: 'nt-tool-btn', title: '删除当前备忘录',
        html: ICON.trash,
        onClick: deleteNote,
      }),
      U.el('button', {
        class: `nt-tool-btn ${state.sort === 'title' ? 'on' : ''}`,
        title: state.sort === 'title' ? '当前排序：按标题 — 点击改为置顶优先' : '当前排序：置顶优先 — 点击改为按标题',
        html: ICON.sort,
        onClick: () => {
          state.sort = state.sort === 'title' ? 'pin' : 'title';
          render();
          window.Notifications.toast('备忘录', `排序：${state.sort === 'title' ? '按标题' : '置顶优先 · 修改日期'}`, 'notes');
        },
      }),
      U.el('div', { class: 'nt-toolbar-meta', text: `${notes.length} 条备忘录` }),
    );

    /* ---------- 文件夹侧栏 ---------- */
    const FOLDER_ICON = {
      '备忘录': ICON.folder,
      '快速备忘录': ICON.folder,
      '共享': ICON.folderBlue,
      '最近删除': ICON.trashGray,
    };
    const side = U.el('div', { class: 'app-sidebar nt-side' },
      U.el('div', { class: 'sb-title', text: 'iCloud' }),
      ...['备忘录', '快速备忘录', '共享', '最近删除'].map(f => {
        const item = U.el('div', { class: `sb-item ${state.folder === f ? 'active' : ''}` },
          U.el('div', { class: 'sb-emoji nt-folder-ico', html: FOLDER_ICON[f] || ICON.folder }),
          U.el('div', { class: 'sb-label', text: f }),
          U.el('div', { class: 'sb-count', text: f === '备忘录' ? String(notes.length) : '' }),
        );
        item.addEventListener('click', () => {
          if (state.folder === f) return;
          state.folder = f;
          render();
          if (f !== '备忘录') window.Notifications.toast('备忘录', `${f} 文件夹已选择。`, 'notes');
        });
        return item;
      }),
      U.el('div', { class: 'sb-title sb-title-gap', text: '标签' }),
      ...[['重要', '#ff3b30'], ['工作', '#ff9500'], ['个人', '#34c759']].map(([t, c]) =>
        U.el('div', { class: 'sb-item' },
          U.el('div', { class: 'sb-emoji' },
            U.el('span', { class: 'nt-tag-dot', style: { background: c } })),
          U.el('div', { class: 'sb-label', text: t }),
        ),
      ),
    );

    /* ---------- 笔记列表 ---------- */
    const list = U.el('div', { class: 'nt-list' });

    const searchInput = U.el('input', {
      class: 'nt-search',
      type: 'text',
      placeholder: '搜索备忘录',
      value: state.search,
      onInput: (e) => {
        state.search = e.target.value;
        render();
        const again = window.WM.getBody(state.winId)?.querySelector('.nt-search');
        if (again) {
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      },
    });
    list.appendChild(U.el('div', { class: 'nt-search-wrap' }, searchInput));

    const q = state.search.trim();
    const visible = [...notes]
      .filter(n => !q || (n.title || '').includes(q) || (n.body || '').includes(q))
      .sort(sortNotes);

    // 选中项若被搜索过滤掉，自动选中第一条可见结果，避免编辑器与列表脱节
    if (!state.selected || !visible.some(n => n.id === state.selected)) {
      state.selected = visible.length ? visible[0].id : null;
    }

    const listScroll = U.el('div', { class: 'nt-list-scroll' });
    listScroll.appendChild(U.el('div', { class: 'nt-group', text: q ? `搜索结果 · ${visible.length}` : '全部备忘录' }));

    if (!visible.length) {
      listScroll.appendChild(U.el('div', {
        class: 'nt-empty-list',
        text: q ? '没有匹配的备忘录。' : '还没有备忘录，点击左上角“新建备忘录”。',
      }));
    }

    visible.forEach(n => {
      const item = U.el('div', {
        class: `nt-item ${state.selected === n.id ? 'is-sel' : ''}`,
        onClick: () => {
          if (state.selected === n.id) return;
          state.selected = n.id;
          render();
        },
      },
        U.el('div', { class: 'nt-item-head' },
          n.pin ? U.el('div', { class: 'nt-pin', html: ICON.pin, title: '已置顶' }) : null,
          U.el('div', { class: 'nt-item-title', text: n.title || '新建备忘录' }),
        ),
        U.el('div', { class: 'nt-item-prev', text: (n.body || '').split('\n')[0] || '暂无内容' }),
        U.el('div', { class: 'nt-item-date', text: n.date }),
      );
      listScroll.appendChild(item);
    });
    listScroll.scrollTop = prevListScroll;
    list.appendChild(listScroll);

    /* ---------- 编辑器 ---------- */
    const editor = U.el('div', { class: 'nt-editor' });
    const note = notes.find(n => n.id === state.selected);

    if (note) {
      const animateEditor = state.selected !== lastEditorNote;
      lastEditorNote = state.selected;
      const inner = U.el('div', { class: `nt-editor-inner ${animateEditor ? '' : 'no-anim'}`.trim() });

      const titleInput = U.el('input', {
        class: 'nt-title-input',
        type: 'text',
        placeholder: '标题',
        value: note.title,
        onInput: (e) => {
          note.title = e.target.value;
          save();
          const rowTitle = window.WM.getBody(state.winId)?.querySelector('.nt-item.is-sel .nt-item-title');
          if (rowTitle) rowTitle.textContent = note.title || '新建备忘录';
        },
      });

      const metaDate = U.el('span', { text: note.date });
      const metaCount = U.el('span', { text: `${(note.body || '').length} 字` });

      const ta = U.el('textarea', {
        class: 'nt-body',
        placeholder: '开始输入…（支持清单：点击“清单”按钮插入 ☐ 项）',
        onInput: (e) => {
          note.body = e.target.value;
          note.date = '刚刚';
          metaDate.textContent = note.date;
          metaCount.textContent = `${note.body.length} 字`;
          save();
        },
      });
      ta.value = note.body;

      const insertAtCursor = (text) => {
        const s = ta.selectionStart ?? ta.value.length;
        const e = ta.selectionEnd ?? s;
        ta.value = ta.value.slice(0, s) + text + ta.value.slice(e);
        ta.focus();
        ta.selectionStart = ta.selectionEnd = s + text.length;
        note.body = ta.value;
        save();
      };

      const pinBtn = U.el('button', {
        class: `win-tool-btn ${note.pin ? 'on' : ''}`,
        html: `${ICON.pin}<span>${note.pin ? '已置顶' : '置顶'}</span>`,
        title: note.pin ? '取消置顶' : '置顶备忘录',
        onClick: () => {
          note.pin = !note.pin;
          save();
          window.Notifications.toast('备忘录', note.pin ? '备忘录已置顶' : '已取消置顶', 'notes');
          render();
        },
      });

      const fmtBar = U.el('div', { class: 'nt-fmtbar' },
        U.el('button', {
          class: 'win-tool-btn', html: `${ICON.checklist}<span>清单</span>`, title: '插入清单项',
          onClick: () => insertAtCursor((ta.value && !ta.value.endsWith('\n') ? '\n' : '') + '☐ '),
        }),
        U.el('button', {
          class: 'win-tool-btn', html: `${ICON.calendar}<span>日期</span>`, title: '插入当前日期',
          onClick: () => insertAtCursor(U.fmtDateLong(new Date()) + ' ' + U.fmtTime(new Date())),
        }),
        U.el('button', {
          class: 'win-tool-btn', html: `${ICON.heading}<span>标题</span>`, title: '插入标题行',
          onClick: () => insertAtCursor('\n## '),
        }),
        U.el('div', { class: 'spacer' }),
        pinBtn,
      );

      inner.appendChild(U.el('div', { class: 'nt-editor-head' }, titleInput));
      inner.appendChild(U.el('div', { class: 'nt-editor-meta' },
        metaDate,
        U.el('span', { class: 'dot', text: '·' }),
        metaCount,
      ));
      inner.appendChild(fmtBar);
      inner.appendChild(ta);
      editor.appendChild(inner);
    } else {
      editor.appendChild(U.el('div', { class: 'nt-empty-editor' },
        U.el('div', { class: 'big', text: '📝' }),
        U.el('div', { text: '没有选择备忘录' }),
      ));
    }

    wrap.appendChild(toolbar);
    wrap.appendChild(U.el('div', { class: 'app-split' }, side, list, editor));
    body.appendChild(wrap);
  }

  function open() {
    if (state.winId && window.WM.exists(state.winId)) {
      window.WM.focus(state.winId);
      render();
      return;
    }
    state.winId = window.WM.create({
      title: '备忘录',
      app: 'notes',
      width: 880, height: 540,
      minWidth: 620, minHeight: 340,
      icon: 'notes',
      onClose: () => { state.winId = null; },
    });
    render();
  }

  window.Apps.notes = {
    open,
    addNote(title, body) {
      const id = 'n' + Date.now();
      notes.unshift({ id, title, date: '刚刚', body });
      state.selected = id;
      save();
      if (state.winId && window.WM.exists(state.winId)) render();
      return id;
    },
    search(q) {
      const k = q.toLowerCase();
      return notes
        .filter(n => (n.title || '').toLowerCase().includes(k) || (n.body || '').toLowerCase().includes(k))
        .slice(0, 4)
        .map(n => ({ id: n.id, title: n.title || '新建备忘录', preview: (n.body || '').split('\n')[0] || '' }));
    },
    openNote(id) {
      state.selected = id;
      open();
    },
  };
})();
