/* ===== apps/textedit.js — 文本编辑（TextEdit 轻量版） =====
   API：
     Apps.textedit.open()                                 新建文稿
     Apps.textedit.open({ name, content, onSave })        打开已有文稿
   文稿保存在 AppData('textedit')，刷新后仍在。
*/
window.Apps = window.Apps || {};

(() => {
  const store = () => window.AppData.makeStore('textedit', { docs: {}, order: [] });

  function docKey(name) { return name || '未命名.txt'; }

  const injected = { done: false };
  function injectStyle() {
    if (injected.done) return;
    injected.done = true;
    const style = document.createElement('style');
    style.id = 'textedit-style';
    style.textContent = `
      .te-wrap {
        display: flex; flex-direction: column; height: 100%;
        background: var(--app-content-bg); color: var(--label-1); font-size: 13px;
      }
      .te-toolbar {
        height: 38px; flex: none; display: flex; align-items: center; gap: 8px; padding: 0 12px;
        background: var(--app-toolbar-bg);
        border-bottom: .5px solid var(--app-hairline);
      }
      .te-btn {
        height: var(--ctl-h); padding: 0 11px; border-radius: var(--ctl-radius);
        font-size: 12.5px; font-weight: 400; color: var(--label-1);
        background: linear-gradient(180deg, #ffffff 0%, #f2f2f4 100%);
        border: .5px solid var(--app-hairline-strong);
        box-shadow: 0 .5px 1px rgba(0,0,0,.09), inset 0 .5px 0 #ffffff;
        transition: background .12s ease, box-shadow .12s ease;
      }
      .te-btn:hover { background: linear-gradient(180deg, #ffffff, #ececef); }
      .te-btn:active { background: linear-gradient(180deg, #ededf0, #e3e3e7); box-shadow: inset 0 .5px 2px rgba(0,0,0,.12); }
      .te-btn.on { background: linear-gradient(180deg, #e4e4e9, #dcdce2); box-shadow: inset 0 .5px 2px rgba(0,0,0,.14); }
      html.dark-mode .te-btn {
        background: linear-gradient(180deg, #5a5a5f, #4a4a4f);
        border-color: rgba(255,255,255,.16); color: var(--label-1);
        box-shadow: 0 .5px 1px rgba(0,0,0,.4), inset 0 .5px 0 rgba(255,255,255,.18);
      }
      html.dark-mode .te-btn:hover { background: linear-gradient(180deg, #636369, #535358); }
      html.dark-mode .te-btn:active { background: linear-gradient(180deg, #454549, #3d3d41); }
      .te-spacer { flex: 1; }
      .te-name { font-size: 11px; color: var(--label-2); }
      .te-toolbar .te-name { margin-right: 4px; }
      .te-body { flex: 1; display: flex; min-height: 0; overflow: hidden; background: var(--app-content-bg); }
      .win-body .te-editor {
        flex: 1; min-height: 0; width: 100%; height: 100%; box-sizing: border-box;
        border: 0; outline: none; resize: none;
        padding: 26px 40px 40px; font-size: 15px; line-height: 1.75;
        background: var(--app-content-bg); color: var(--label-1);
        font-family: ui-serif, "Songti SC", "SimSun", Georgia, serif;
        user-select: text; caret-color: var(--accent, #0a84ff);
      }
      .te-editor::placeholder { color: var(--label-3); }
      .win-body .te-editor:focus { box-shadow: none; }
      .win-body .te-editor.mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 13px; line-height: 1.7; }
      .te-status {
        flex: none; height: 24px; display: flex; align-items: center; gap: 14px;
        padding: 0 12px; font-size: 11px; color: var(--label-2);
        border-top: .5px solid var(--app-hairline);
        background: var(--app-sidebar-bg);
        font-variant-numeric: tabular-nums;
      }
    `;
    document.head.appendChild(style);
  }

  function open(opts = {}) {
    injectStyle();
    const initial = opts.content != null ? String(opts.content) : '';
    const name = docKey(opts.name);
    let dirty = false;
    let onSave = typeof opts.onSave === 'function' ? opts.onSave : null;
    let mono = false;

    const editor = U.el('textarea', {
      class: 'te-editor',
      spellcheck: 'false',
      placeholder: '开始输入…',
    });
    editor.value = initial;

    const status = U.el('div', { class: 'te-status' });
    const nameEl = U.el('span', { class: 'te-name', text: name });
    const countEl = U.el('span', { text: '' });
    const saveHint = U.el('span', { text: '⌘S 保存' });

    const updateStatus = () => {
      const text = editor.value;
      countEl.textContent = `${text.length} 个字符 · ${text.split('\n').length} 行`;
      nameEl.textContent = name + (dirty ? ' · 已修改' : '');
    };
    editor.addEventListener('input', () => { dirty = true; updateStatus(); });

    const save = () => {
      const text = editor.value;
      const s = store();
      const data = s.get();
      data.docs[name] = { content: text, modified: Date.now() };
      if (!data.order.includes(name)) data.order.unshift(name);
      data.order = data.order.slice(0, 40);
      s.set(data);
      if (onSave) { try { onSave(text, name); } catch (e) {} }
      dirty = false;
      updateStatus();
      window.Notifications.toast('文本编辑', `已保存「${name}」`, 'textedit');
      return text;
    };

    const wrap = U.el('div', { class: 'te-wrap' },
      U.el('div', { class: 'te-toolbar' },
        U.el('button', { class: 'te-btn', text: '保存', onClick: save }),
        U.el('button', {
          class: 'te-btn', text: '副本', title: '另存为新文稿',
          onClick: () => {
            const s = store();
            const data = s.get();
            const copyName = `副本 ${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}.txt`;
            data.docs[copyName] = { content: editor.value, modified: Date.now() };
            data.order.unshift(copyName);
            s.set(data);
            window.Notifications.toast('文本编辑', `已创建「${copyName}」`, 'textedit');
          },
        }),
        U.el('button', {
          class: 'te-btn', text: '等宽', title: '切换等宽字体',
          onClick: (e) => {
            mono = !mono;
            editor.classList.toggle('mono', mono);
            e.currentTarget.classList.toggle('on', mono);
          },
        }),
        U.el('div', { class: 'te-spacer' }),
        saveHint,
      ),
      U.el('div', { class: 'te-body' }, editor),
      status,
    );
    // status 内元素顺序：文件名 / 计数 / 提示
    status.appendChild(nameEl);
    status.appendChild(countEl);
    const spacer = U.el('div', { style: { flex: '1' } });
    status.appendChild(spacer);
    status.appendChild(saveHint);

    const winId = window.WM.create({
      title: name,
      app: 'textedit',
      icon: 'textedit',
      width: 680,
      height: 520,
      minWidth: 420,
      minHeight: 300,
      content: wrap,
      onClose: () => {
        if (dirty) {
          window.Notifications.toast('文本编辑', '文稿有未保存的修改，已自动保存', 'textedit');
          save();
        }
      },
    });
    updateStatus();
    setTimeout(() => editor.focus(), 120);

    // 窗口内 ⌘S / Ctrl+S
    const onKey = (e) => {
      if (!window.WM.exists(winId)) { document.removeEventListener('keydown', onKey); return; }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault(); e.stopPropagation();
        save();
      }
    };
    document.addEventListener('keydown', onKey);

    return { winId, editor, save };
  }

  /** 最近文稿列表（供 Finder/聚焦使用） */
  function recents() {
    const data = store().get();
    return (data.order || []).map(n => ({ name: n, ...(data.docs[n] || {}) }));
  }

  window.Apps.textedit = { open, recents };
})();
