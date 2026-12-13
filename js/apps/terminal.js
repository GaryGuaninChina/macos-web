/* ===== apps/terminal.js — 终端（真实命令 + 共享访达 FS + AppData 持久化） ===== */
window.Apps = window.Apps || {};

(() => {
  /* ---------- 持久化：命令历史 + 当前目录 ---------- */
  const shellStore = window.AppData.makeStore('terminal', { history: [], cwd: [] });
  const saved = shellStore.get() || {};
  const savedHistory = Array.isArray(saved.history) ? saved.history.slice(-200) : [];
  const savedCwd = Array.isArray(saved.cwd) ? saved.cwd.filter(x => typeof x === 'string') : [];

  const state = {
    winId: null,
    history: savedHistory,
    histIdx: savedHistory.length,
    cwd: savedCwd,
    lines: [
      { text: 'Last login: ' + new Date().toLocaleString('zh-CN'), cls: '' },
      { text: '输入 "help" 查看可用命令；文件系统与访达共享，数据会自动保存。', cls: '' },
      { text: '', cls: '' },
    ],
  };

  function saveShell() {
    shellStore.set({ history: state.history.slice(-200), cwd: state.cwd.slice() });
  }

  /* ---------- 共享文件系统（由 finder.js 暴露） ---------- */
  function api() { return window.FinderFS || null; }

  function cwdPath() {
    return state.cwd.length ? '~/' + state.cwd.join('/') : '~';
  }

  function promptText() {
    return `${window.Store.get('userName')}@MacBook-Pro ${cwdPath()} % `;
  }

  /* ---------- 参数解析（支持引号） ---------- */
  function tokenize(line) {
    const out = [];
    let cur = '';
    let quote = null;
    for (const ch of line) {
      if (quote) {
        if (ch === quote) quote = null; else cur += ch;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (/\s/.test(ch)) {
        if (cur) { out.push(cur); cur = ''; }
      } else {
        cur += ch;
      }
    }
    if (cur) out.push(cur);
    return out;
  }

  /* ---------- 路径解析 ---------- */
  function normalizeSegs(segs) {
    const out = [];
    segs.forEach(s => {
      if (!s || s === '.') return;
      if (s === '..') { out.pop(); return; }
      out.push(s);
    });
    return out;
  }

  function resolvePathArg(arg) {
    if (!arg || arg === '~' || arg === '/' || arg === '~/') return [];
    let raw = arg;
    const absolute = raw.startsWith('/');
    if (raw.startsWith('~/')) raw = raw.slice(2);
    if (absolute) {
      const parts = raw.split('/').filter(Boolean);
      const ui = parts.findIndex(p => p === window.Store.get('userName'));
      raw = (ui >= 0 ? parts.slice(ui + 1) : parts).join('/');
    }
    const segs = raw.split('/').filter(Boolean);
    if (absolute || arg.startsWith('~')) return normalizeSegs(segs);
    return normalizeSegs([...state.cwd, ...segs]);
  }

  function entriesOf(segments) {
    return api() ? api().list(segments) : [];
  }

  function entryInCwd(name) {
    return entriesOf(state.cwd).find(e => e.name === name) || null;
  }

  /* ---------- 应用别名 ---------- */
  const APP_ALIASES = {
    settings: ['settings', '系统设置', '系统偏好设置'],
    finder: ['finder', '访达'],
    notes: ['notes', '备忘录'],
    calculator: ['calculator', '计算器'],
    safari: ['safari', '浏览器'],
    calendar: ['calendar', '日历'],
    photos: ['photos', '照片'],
    music: ['music', '音乐'],
    terminal: ['terminal', '终端'],
    siri: ['siri'],
    weather: ['weather', '天气'],
    stocks: ['stocks', '股市'],
    appstore: ['appstore', 'app store', 'appstore商店', '商店'],
    activity: ['activity', '活动监视器'],
    reminders: ['reminders', '提醒事项'],
    textedit: ['textedit', '文本编辑'],
    trash: ['trash', '废纸篓'],
  };
  const APP_OPEN = {
    settings: () => window.Apps.settings.open(),
    finder: () => window.Apps.finder.open(),
    notes: () => window.Apps.notes.open(),
    calculator: () => window.Apps.calculator.open(),
    safari: () => window.Apps.safari.open(),
    calendar: () => window.Apps.calendar.open(),
    photos: () => window.Apps.photos.open(),
    music: () => window.Apps.music.open(),
    terminal: () => window.Apps.terminal.open(),
    siri: () => window.Siri.open(),
    weather: () => window.Apps.weather.open(),
    stocks: () => window.Apps.stocks.open(),
    appstore: () => window.Apps.appstore.open(),
    activity: () => window.Apps.activity.open(),
    reminders: () => window.Apps.reminders.open(),
    textedit: () => window.Apps.textedit && window.Apps.textedit.open(),
    trash: () => window.Apps.finder.open('废纸篓'),
  };

  function matchApp(candidate) {
    const c = String(candidate || '').trim().toLowerCase();
    if (!c) return null;
    for (const [key, aliases] of Object.entries(APP_ALIASES)) {
      if (aliases.some(a => a.toLowerCase() === c)) return key;
    }
    if (c.length >= 2) {
      for (const [key, aliases] of Object.entries(APP_ALIASES)) {
        if (aliases.some(a => a.toLowerCase().startsWith(c))) return key;
      }
    }
    return null;
  }

  /* ---------- 命令表 ---------- */
  const commands = {
    help() {
      return [
        '可用命令：',
        '  help              显示此帮助',
        '  pwd               显示当前目录',
        '  ls [-a] [目录]     列出目录内容（-a 显示 . 与 ..）',
        '  cd <目录>          切换目录（支持 .. / ~ / 绝对路径）',
        '  cat <文件>         显示文本文件内容',
        '  echo <文字>        输出文字；echo 文字 > 文件 可写入文件',
        '  mkdir <目录>       新建文件夹（与访达共享）',
        '  touch <文件>       新建空文件（存在则更新时间）',
        '  rm <文件/目录>     移到访达废纸篓',
        '  open <应用/文件>   打开应用或文件（如 open notes / open 会议记录.txt）',
        '  date              显示当前日期与时间',
        '  whoami            显示当前用户',
        '  history           查看命令历史（已持久化）',
        '  clear             清屏',
        '  uname / uptime / ps / top / neofetch  系统信息',
        '  siri <问题>        向 Siri 提问',
        '',
        '提示：文件与访达共用同一套虚拟文件系统，刷新页面后仍在。',
      ];
    },
    pwd() {
      if (api() && api().pwdFor) return [api().pwdFor(state.cwd)];
      return ['/Users/' + window.Store.get('userName') + (state.cwd.length ? '/' + state.cwd.join('/') : '')];
    },
    whoami() { return [window.Store.get('userName')]; },
    date() { return [new Date().toLocaleString('zh-CN')]; },
    clear() {
      state.lines = [];
      return [];
    },
    ls(args) {
      if (!api()) return ['ls: 访达文件系统不可用'];
      const showAll = args.some(a => a.startsWith('-') && a.includes('a'));
      const dirArg = args.find(a => !a.startsWith('-'));
      let segs = state.cwd;
      if (dirArg) {
        segs = resolvePathArg(dirArg);
        if (!api().isDir(segs)) return [`ls: ${dirArg}: No such file or directory`];
      }
      const names = entriesOf(segs).map(e => e.name);
      if (showAll) names.unshift('.', '..');
      return names.length ? [names.join('   ')] : [];
    },
    cat(args) {
      if (!api()) return ['cat: 访达文件系统不可用'];
      const name = args.join(' ');
      if (!name) return ['用法：cat <文件名>'];
      const entry = entryInCwd(name);
      if (!entry) return [`cat: ${name}: No such file or directory`];
      const r = api().read(state.cwd, name);
      if (!r.ok) return [`cat: ${name}: ${r.binary ? '二进制文件，无法显示' : r.error}`];
      return [r.content];
    },
    echo(args) {
      const gt = args.indexOf('>');
      if (gt >= 0) {
        if (!api()) return ['echo: 访达文件系统不可用'];
        const text = args.slice(0, gt).join(' ');
        const target = args.slice(gt + 1).join(' ');
        if (!target) return ['echo: 缺少重定向目标文件'];
        const r = api().write(state.cwd, target, text);
        return r.ok ? [] : [`echo: ${r.error}`];
      }
      return [args.join(' ')];
    },
    mkdir(args) {
      if (!api()) return ['mkdir: 访达文件系统不可用'];
      const name = args.join(' ');
      if (!name) return ['用法：mkdir <目录名>'];
      const r = api().mkdir(state.cwd, name);
      return r.ok ? [] : [`mkdir: ${name}: ${r.error}`];
    },
    touch(args) {
      if (!api()) return ['touch: 访达文件系统不可用'];
      const name = args.join(' ');
      if (!name) return ['用法：touch <文件名>'];
      const r = api().touch(state.cwd, name);
      return r.ok ? [] : [`touch: ${name}: ${r.error}`];
    },
    rm(args) {
      if (!api()) return ['rm: 访达文件系统不可用'];
      const name = args.filter(a => !a.startsWith('-')).join(' ');
      if (!name) return ['用法：rm <文件或目录>'];
      const r = api().remove(state.cwd, name);
      return r.ok ? [] : [`rm: ${name}: ${r.error}`];
    },
    open(args) {
      if (!args.length) return ['用法：open <应用名或文件名>'];
      const name = args.join(' ');
      if (api()) {
        const entry = entryInCwd(name) || (args.length > 1 ? entryInCwd(args[0]) : null);
        if (entry) {
          const r = api().openItem(state.cwd, entry.name);
          return r.ok ? [`已打开 ${entry.name}`] : [`open: ${entry.name}: ${r.error}`];
        }
      }
      const app = matchApp(name);
      if (app) {
        APP_OPEN[app]();
        return [`已打开 ${app}。`];
      }
      return [
        `open: 未知应用或文件 "${name}"`,
        '可用应用：' + Object.keys(APP_ALIASES).join(' '),
      ];
    },
    history() {
      const list = state.history;
      return list.length ? list.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`) : ['  (空)'];
    },
    uname() { return ['Darwin MacBook-Pro.local 24.2.0 Darwin Kernel Version 24.2.0 arm64']; },
    uptime() {
      return [` ${U.fmtTime(new Date())}  up 3 days, 3:24, 2 users, load averages: 2.48 2.31 2.18`];
    },
    ps() {
      return [
        '  PID TTY           TIME CMD',
        '  288 ttys000    0:03.42 -zsh',
        '  512 ttys000    0:12.08 /Applications/Safari.app/Contents/MacOS/Safari',
        '  640 ttys000    0:01.16 /System/Applications/System Settings.app/Contents/MacOS/System Settings',
        '  712 ttys000    0:04.55 /System/Library/CoreServices/Siri.app/Contents/MacOS/Siri',
        '  822 ttys000    0:00.38 ps',
      ];
    },
    top() {
      const rows = [
        ['WindowServer', '12.2', '890M'],
        ['Safari', '8.4', '622M'],
        ['kernel_task', '6.7', '1.2G'],
        ['webcontent', '5.2', '520M'],
        ['Siri', '4.8', '340M'],
        ['Music', '2.8', '254M'],
      ];
      return [
        `Processes: ${rows.length + 184} total, 2 running, ${rows.length + 182} sleeping`,
        'Load Avg: 2.48, 2.31, 2.18  CPU usage: 14.2% user, 6.8% sys, 79.0% idle',
        'MemRegions: 142,308 total, 4.2G resident, 128M private, 1.1G shared.',
        'PhysMem: 11G used (2.1G wired), 6.9G unused.',
        '',
        'PID    COMMAND          %CPU  MEM',
        ...rows.map(([n, c, m]) => `${String(Math.floor(Math.random() * 700) + 200).padEnd(6)} ${n.padEnd(16)} ${c.padStart(4)}  ${m}`),
      ];
    },
    neofetch() {
      const u = window.Store.get('userName');
      return [
        `        ###            ${u}@MacBook-Pro`,
        '      ####             -----------------',
        '     #####             OS: macOS Sequoia 15.2 (模拟) arm64/web',
        '     #####             Host: MacBook Pro (14-inch, 2023)',
        '     #####             Kernel: Darwin 24.2.0',
        '     #####             Shell: zsh 5.9',
        `     #####             Resolution: ${window.innerWidth}x${window.innerHeight}`,
        '  ######               DE: Aqua (macOS Web)',
        ' ########              WM: Quartz Compositor (模拟)',
        '##########             Terminal: Apple_Terminal',
        '',
      ];
    },
    siri(args) {
      const q = args.join(' ');
      if (!q) return ['用法：siri <问题>'];
      window.Siri.open();
      window.Siri.ask(q);
      return [`→ 正在询问 Siri：${q}`];
    },
  };

  /* ---------- cd（需要修改当前目录） ---------- */
  function doCd(args) {
    if (!api()) return ['cd: 访达文件系统不可用'];
    const arg = args.join(' ');
    if (!arg) {
      state.cwd = [];
      return [];
    }
    const target = resolvePathArg(arg);
    if (!target.length) {
      state.cwd = [];
      return [];
    }
    const parent = target.slice(0, -1);
    const name = target[target.length - 1];
    const hit = entriesOf(parent).find(e => e.name === name && e.type === 'folder');
    if (!hit) return [`cd: no such file or directory: ${arg}`];
    state.cwd = target;
    return [];
  }

  function isErrorLine(text) {
    return /^(cd|ls|cat|rm|mkdir|touch|open|echo|chmod|cp|mv):/.test(text);
  }

  function pushOutput(out) {
    (out || []).forEach(l => {
      if (l && typeof l === 'object') {
        state.lines.push({ text: String(l.text != null ? l.text : ''), cls: l.cls || '' });
        return;
      }
      const text = String(l == null ? '' : l);
      state.lines.push({ text, cls: isErrorLine(text) ? 'error' : '' });
    });
  }

  function exec(raw) {
    const line = raw.trim();
    state.lines.push({ text: `${promptText()}${line}`, cls: 'echo' });
    if (!line) { render(); return; }
    state.history.push(line);
    if (state.history.length > 200) state.history.shift();
    state.histIdx = state.history.length;

    const tokens = tokenize(line);
    const [cmd, ...args] = tokens;
    let out = [];
    try {
      if (cmd === 'cd') out = doCd(args);
      else if (commands[cmd]) out = commands[cmd](args) || [];
      else {
        out = [`zsh: command not found: ${cmd}`, '输入 "help" 查看可用命令。'];
      }
    } catch (err) {
      out = [`zsh: error: ${err && err.message ? err.message : err}`];
    }
    pushOutput(out);
    saveShell();
    render();
  }

  /* ---------- 块状光标定位（等宽字体，用 canvas 量出文本宽度） ---------- */
  function measureTextWidth(el, text) {
    try {
      const cs = getComputedStyle(el);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      return ctx.measureText(text).width;
    } catch (e) { return text.length * 7.4; }
  }

  function updateCaret() {
    const input = document.querySelector('.term-input');
    const caret = document.querySelector('.term-caret');
    if (!input || !caret) return;
    const field = input.parentElement;
    if (!field) return;
    const pos = input.selectionStart != null ? input.selectionStart : input.value.length;
    const x = measureTextWidth(input, input.value.slice(0, pos));
    const max = Math.max(0, field.clientWidth - 8);
    caret.style.left = Math.min(x, max) + 'px';
  }

  function scrollToBottom(wrap) {
    if (!wrap) return;
    wrap.scrollTop = wrap.scrollHeight;
    requestAnimationFrame(() => { wrap.scrollTop = wrap.scrollHeight; });
  }

  function promptEl() {
    return U.el('span', { class: 'term-prompt' },
      U.el('span', { class: 'term-user', text: window.Store.get('userName') }),
      U.el('span', { class: 'term-at', text: '@MacBook-Pro ' }),
      U.el('span', { class: 'term-path', text: cwdPath() }),
      U.el('span', { class: 'term-pct', text: ' % ' }),
    );
  }

  /* ---------- Tab 补全 ---------- */
  function complete(e) {
    const input = e.target;
    const val = input.value;
    const parts = val.split(/\s+/);
    const last = parts[parts.length - 1] || '';
    if (parts.length <= 1) {
      const matches = Object.keys(commands).filter(c => c.startsWith(val));
      if (matches.length === 1) {
        input.value = matches[0] + ' ';
        updateCaret();
      } else if (matches.length > 1) {
        state.lines.push({ text: `${promptText()}${val}`, cls: 'echo' });
        pushOutput([matches.join('   ')]);
        render();
        setTimeout(() => {
          const inp = document.querySelector('.term-input');
          if (inp) { inp.value = val; inp.focus(); updateCaret(); }
        }, 10);
      }
      return;
    }
    if (!api()) return;
    const entries = entriesOf(state.cwd).map(x => x.name);
    const matches = entries.filter(n => n.startsWith(last));
    if (matches.length === 1) {
      const filled = matches[0].includes(' ') ? `"${matches[0]}"` : matches[0];
      parts[parts.length - 1] = filled;
      input.value = parts.join(' ');
      updateCaret();
    } else if (matches.length > 1) {
      state.lines.push({ text: `${promptText()}${val}`, cls: 'echo' });
      pushOutput([matches.join('   ')]);
      render();
      setTimeout(() => {
        const inp = document.querySelector('.term-input');
        if (inp) { inp.value = val; inp.focus(); updateCaret(); }
      }, 10);
    } else if (parts[0] === 'open') {
      const apps = Object.keys(APP_ALIASES);
      const appMatches = apps.filter(a => a.startsWith(parts[1] || ''));
      if (appMatches.length === 1) {
        input.value = `open ${appMatches[0]}`;
        updateCaret();
      }
    }
  }

  /* ---------- 渲染 ---------- */
  function render() {
    const body = window.WM.getBody(state.winId);
    if (!body) return;
    body.innerHTML = '';
    const wrap = U.el('div', { class: 'term-wrap', id: 'term-wrap' });

    state.lines.forEach(l => {
      wrap.appendChild(U.el('div', {
        class: `term-line ${l.cls || ''}`.trim(),
        text: l.text,
      }));
    });

    const input = U.el('input', {
      class: 'term-input', type: 'text', autofocus: true,
      spellcheck: 'false', autocomplete: 'off',
      onInput: () => updateCaret(),
      onClick: () => updateCaret(),
      onKeyup: (e) => {
        if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) updateCaret();
      },
      onKeydown: (e) => {
        if (e.key === 'Enter') {
          exec(e.target.value);
        } else if (e.key === 'Tab') {
          e.preventDefault();
          complete(e);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (state.histIdx > 0) {
            state.histIdx -= 1;
            e.target.value = state.history[state.histIdx] || '';
            updateCaret();
          }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (state.histIdx < state.history.length - 1) {
            state.histIdx += 1;
            e.target.value = state.history[state.histIdx] || '';
          } else {
            state.histIdx = state.history.length;
            e.target.value = '';
          }
          updateCaret();
        }
      },
    });

    const row = U.el('div', { class: 'term-input-row' },
      promptEl(),
      U.el('div', { class: 'term-field' },
        input,
        U.el('span', { class: 'term-caret' }),
      ),
    );
    wrap.appendChild(row);

    // 点击面板任意处聚焦输入
    wrap.addEventListener('mousedown', (e) => {
      if (e.target !== input) {
        e.preventDefault();
        input.focus();
        updateCaret();
      }
    });

    body.appendChild(wrap);
    setTimeout(() => {
      input.focus();
      updateCaret();
      scrollToBottom(wrap);
    }, 10);
    scrollToBottom(wrap);
  }

  function open() {
    if (state.winId && window.WM.exists(state.winId)) {
      window.WM.focus(state.winId);
      render();
      return;
    }
    state.winId = window.WM.create({
      title: '终端 — zsh — 80×24',
      app: 'terminal',
      width: 720, height: 440,
      minWidth: 480, minHeight: 260,
      icon: 'terminal',
      onClose: () => { state.winId = null; },
    });
    render();
  }

  /* 供其它模块/调试使用（例如清空 shell 历史） */
  window.Apps.terminal = {
    open,
    exec: (line) => exec(line),
    history: () => state.history.slice(),
    cwd: () => state.cwd.slice(),
    resetShell() {
      state.history = [];
      state.histIdx = 0;
      state.cwd = [];
      state.lines = [{ text: 'Last login: ' + new Date().toLocaleString('zh-CN'), cls: '' }, { text: '', cls: '' }];
      saveShell();
      if (state.winId && window.WM.exists(state.winId)) render();
    },
  };
})();
