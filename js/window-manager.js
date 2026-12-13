/* ===== window-manager.js — 窗口系统（拖动/缩放/最小化/全屏/焦点/最小化还原动画） ===== */
window.WM = (() => {
  const windows = new Map();  // id -> {el, opts, state}
  let zTop = 1000;
  let focusedId = null;
  let onFocusedChange = [];
  const cascade = { i: 0 };

  const layer = () => document.getElementById('windows-layer');
  const reduceMotion = () =>
    !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* 作废窗口上挂着的 Web Animation，避免动画 onfinish 在状态改变后仍回调 */
  function cancelAnim(w, key) {
    const a = w && w.state && w.state[key];
    if (a) { try { a.cancel(); } catch (e) { /* ignore */ } w.state[key] = null; }
  }

  /* 几何操作（最大化/吸附/全屏）前清掉未完成的 min/restore 动画，
     否则入场动画可能仍把 transform 固定在 scale(.05)/opacity 0，导致尺寸测量错误 */
  function clearAnimStyles(w) {
    if (!w || !w.state) return;
    cancelAnim(w, 'minAnim');
    cancelAnim(w, 'restoreAnim');
    if (w.state.minTimer) { clearTimeout(w.state.minTimer); w.state.minTimer = null; }
    if (w.state.restoreTimer) { clearTimeout(w.state.restoreTimer); w.state.restoreTimer = null; }
    w.el.classList.remove('restore-pop');
    if (!w.state.minimized) {
      w.el.style.transform = '';
      w.el.style.opacity = '';
    }
  }

  /* 最小化目标：优先落向该应用在 Dock 中的图标 */
  function dockTarget(appId) {
    const item = document.querySelector(`#dock .dock-item[data-app="${appId}"]`);
    const r = (item || document.getElementById('dock-wrap')).getBoundingClientRect();
    return {
      x: r.left + r.width / 2, y: r.top + r.height / 2,
      left: r.left, top: r.top, width: r.width, height: r.height,
    };
  }

  /* ---------- Genie 动画：苹果式「吸入 / 弹出」 ----------
     不用 skew（会变成平行四边形），而是逐帧对「上下左右四条边」用不同缓动插值：
     靠近 Dock 的一侧先走、另一侧滞后，窗口自然被拉长再收拢，观感接近 macOS 的 genie。

     关键：transform 是按「元素当前布局盒」缩放的。
     - 最小化：布局盒 = from（窗口原尺寸）
     - 还原：布局盒 = to（窗口最终尺寸），否则会用 Dock 图标的小尺寸当分母，
       算出 75× 这种荒唐的 scale（窗口一瞬间撑满屏幕）。所以用 opts.base 显式指定。 */
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInCubic = (t) => t * t * t;
  const easeInOutCubic = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOutBack = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  const lerpNum = (a, b, t) => a + (b - a) * t;

  function genie(w, from, to, opts) {
    const el = w.el;
    const dur = opts.duration || 520;
    const start = performance.now();
    const base = opts.base || from;   // 元素布局盒尺寸（缩放的分母）
    const handle = {
      cancelled: false,
      cancel() { this.cancelled = true; },
    };
    el.style.transformOrigin = '50% 50%';
    el.style.willChange = 'transform, opacity, filter';
    const octx = base.left + base.width / 2;
    const octy = base.top + base.height / 2;
    const topEase = opts.topEase || easeInCubic;
    const botEase = opts.botEase || easeOutCubic;
    const sideEase = opts.sideEase || easeInOutCubic;

    const paint = (now) => {
      if (handle.cancelled) return;
      const t = Math.min(1, (now - start) / dur);
      const ex = sideEase(t);
      const left = lerpNum(from.left, to.left, ex);
      const right = lerpNum(from.left + from.width, to.left + to.width, ex);
      const top = lerpNum(from.top, to.top, topEase(t));
      const bottom = lerpNum(from.top + from.height, to.top + to.height, botEase(t));
      const bw = Math.max(1, right - left);
      const bh = Math.max(1, bottom - top);
      const sx = bw / base.width;
      const sy = bh / base.height;
      const cx = (left + right) / 2;
      const cy = (top + bottom) / 2;
      el.style.transform =
        `translate3d(${(cx - octx).toFixed(2)}px, ${(cy - octy).toFixed(2)}px, 0) ` +
        `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
      el.style.opacity = String(opts.opacity(t));
      if (opts.blur) el.style.filter = `blur(${(opts.blur * t).toFixed(2)}px)`;
      if (t < 1) {
        requestAnimationFrame(paint);
      } else {
        el.style.willChange = '';
        el.style.filter = '';
        if (opts.onDone) opts.onDone();
      }
    };
    // 先同步画第 0 帧：display 切回后浏览器还没机会绘制，避免闪一帧"原尺寸"
    paint(start);
    return handle;
  }

  /* 结束最小化后给 Dock 图标一个轻微回弹 */
  function popDockIcon(appId) {
    const item = document.querySelector(`#dock .dock-item[data-app="${appId}"]`);
    if (!item) return;
    item.classList.remove('dock-pop');
    void item.offsetWidth;
    item.classList.add('dock-pop');
    setTimeout(() => item.classList.remove('dock-pop'), 420);
  }

  function focus(id) {
    const w = windows.get(id);
    if (!w) return;
    if (w.state.minimized) restore(id);
    focusedId = id;
    zTop += 1;
    w.el.style.zIndex = zTop;
    windows.forEach((other, oid) => {
      other.el.classList.toggle('inactive', oid !== id);
    });
    onFocusedChange.forEach(fn => fn(id));
  }

  function focused() { return focusedId ? windows.get(focusedId) : null; }

  function onFocusChange(fn) { onFocusedChange.push(fn); }

  function create(opts) {
    const {
      title = '窗口', app = 'app', width = 720, height = 480,
      x, y, minWidth = 320, minHeight = 200,
      resizable = true, maximizable = true, icon = null,
      onClose = null, content = null, tools = null, className = '',
    } = opts;

    const id = 'win-' + U.randomId();
    const el = U.el('div', { class: `win opening ${className}`, id });
    el.style.width = width + 'px';
    el.style.height = height + 'px';

    // 位置：级联或指定
    const px = x !== undefined ? x : Math.max(30, 120 + (cascade.i % 7) * 32);
    const py = y !== undefined ? y : Math.max(40, 90 + (cascade.i % 7) * 28);
    cascade.i += 1;
    el.style.left = px + 'px';
    el.style.top = py + 'px';

    // 标题栏
    const lights = U.el('div', { class: 'traffic-lights' },
      U.el('div', { class: 'tl close', title: '关闭' }),
      U.el('div', { class: 'tl min', title: '最小化' }),
      maximizable ? U.el('div', { class: 'tl max', title: '全屏' }) : null,
    );
    const titleEl = U.el('div', { class: 'win-title', text: title });
    const toolsEl = U.el('div', { class: 'win-titlebar-tools' });
    if (tools) toolsEl.appendChild(tools);

    const bar = U.el('div', { class: 'win-titlebar' }, lights, titleEl, toolsEl);
    const body = U.el('div', { class: 'win-body no-scroll' });
    if (content) body.appendChild(content);

    el.appendChild(bar);
    el.appendChild(body);

    if (resizable) {
      ['e', 's', 'se', 'w', 'n', 'nw', 'ne', 'sw'].forEach(dir => {
        el.appendChild(U.el('div', { class: `resize-handle rh-${dir}`, 'data-dir': dir }));
      });
    }

    layer().appendChild(el);

    const state = {
      minimized: false, maximized: false, fullscreen: false,
      prevRect: null, onClose, appId: app,
      space: (window.Desktop && window.Desktop.currentSpaceId) ? window.Desktop.currentSpaceId() : 0,
      hiddenBySpace: false,
    };
    windows.set(id, { id, el, opts, state, title, body, bar, titleEl });

    // ---- 拖动（transform 位移，松手提交；含边缘吸附分屏） ----
    bar.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('.tl') || e.target.closest('.win-titlebar-tools') ||
          e.target.closest('input, button, select, textarea')) return;
      if (state.fullscreen) return;
      focus(id);
      clearAnimStyles(windows.get(id));

      let startX = e.clientX, startY = e.clientY;
      let origX = el.offsetLeft, origY = el.offsetTop;
      let moved = false, snapZone = null;
      const guide = getSnapGuide();

      const move = (ev) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!moved) {
          if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
          moved = true;
          el.classList.add('dragging');
          document.body.style.cursor = 'grabbing';
        }
        // 从最大化状态拖出：按抓取位置还原尺寸，并保持光标下的相对位置
        if (state.maximized && Math.abs(dx) > 8) {
          const relX = ev.clientX / Math.max(1, window.innerWidth);
          unmaximize(id);
          el.style.transform = '';
          const w = el.offsetWidth;
          origX = Math.min(Math.max(0, ev.clientX - w * relX), Math.max(0, window.innerWidth - w));
          origY = Math.max(28, ev.clientY - 18);
          el.style.left = origX + 'px';
          el.style.top = origY + 'px';
          startX = ev.clientX; startY = ev.clientY;
          return;
        }
        el.style.transform = `translate(${dx}px, ${dy}px)`;

        // 边缘吸附检测
        let zone = null;
        if (ev.clientY <= 4) zone = 'top';
        else if (ev.clientX <= 4) zone = 'left';
        else if (ev.clientX >= window.innerWidth - 5) zone = 'right';
        snapZone = zone;
        showSnapGuide(guide, zone);
      };
      const up = (ev) => {
        document.removeEventListener('mousemove', move);
        document.removeEventListener('mouseup', up);
        document.body.style.cursor = '';
        hideSnapGuide(guide);
        if (!moved) { focus(id); return; }
        el.classList.remove('dragging');
        const nx = origX + (ev.clientX - startX);
        const ny = Math.max(28, origY + (ev.clientY - startY));
        el.style.transform = '';
        el.style.left = nx + 'px';
        el.style.top = ny + 'px';
        if (snapZone === 'top') maximize(id);
        else if (snapZone === 'left') snapHalf(id, 'left');
        else if (snapZone === 'right') snapHalf(id, 'right');
      };
      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', up);
    });

    // ---- 缩放 ----
    el.addEventListener('mousedown', (e) => {
      const handle = e.target.closest('.resize-handle');
      if (!handle) return;
      e.preventDefault(); e.stopPropagation();
      focus(id);
      const dir = handle.dataset.dir;
      el.classList.add('resizing');
      const startX = e.clientX, startY = e.clientY;
      const r = { left: el.offsetLeft, top: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
      let raf = 0;
      const apply = (ev) => {
        const dx = ev.clientX - startX, dy = ev.clientY - startY;
        let nl = r.left, nt = r.top, nw = r.w, nh = r.h;
        if (dir.includes('e')) nw = Math.max(minWidth, r.w + dx);
        if (dir.includes('s')) nh = Math.max(minHeight, r.h + dy);
        if (dir.includes('w')) { nw = Math.max(minWidth, r.w - dx); nl = r.left + (r.w - nw); }
        if (dir.includes('n')) { nh = Math.max(minHeight, r.h - dy); nt = Math.max(28, r.top + (r.h - nh)); }
        el.style.width = nw + 'px'; el.style.height = nh + 'px';
        el.style.left = nl + 'px'; el.style.top = nt + 'px';
      };
      const move = (ev) => {
        if (raf) return;
        raf = requestAnimationFrame(() => { raf = 0; apply(ev); });
      };
      const up = () => {
        document.removeEventListener('mousemove', move);
        document.removeEventListener('mouseup', up);
        if (raf) cancelAnimationFrame(raf);
        el.classList.remove('resizing');
        dispatchResize(id);
      };
      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', up);
    });

    // ---- 交通灯 ----
    lights.querySelector('.tl.close').addEventListener('click', (e) => { e.stopPropagation(); close(id); });
    lights.querySelector('.tl.min').addEventListener('click', (e) => { e.stopPropagation(); minimize(id); });
    const maxBtn = lights.querySelector('.tl.max');
    if (maxBtn) maxBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.maximized ? unmaximize(id) : maximize(id);
    });
    // 双击标题栏最大化
    bar.addEventListener('dblclick', (e) => {
      if (e.target.closest('.tl') || e.target.closest('.win-titlebar-tools')) return;
      if (!maximizable) return;
      state.maximized ? unmaximize(id) : maximize(id);
    });

    el.addEventListener('mousedown', () => focus(id));

    // 焦点在内部 iframe/输入时不抢占
    setTimeout(() => el.classList.remove('opening'), 340);

    focus(id);
    return id;
  }

  function dispatchResize(id) {
    const w = windows.get(id);
    if (w) w.el.dispatchEvent(new CustomEvent('win-resize'));
  }

  /* ---- 边缘吸附辅助 ---- */
  function getSnapGuide() {
    let g = document.getElementById('snap-guide');
    if (!g) {
      g = U.el('div', {
        id: 'snap-guide',
        style: {
          position: 'fixed', zIndex: '8999', pointerEvents: 'none',
          background: 'rgba(10,132,255,.18)',
          border: '1.5px solid rgba(10,132,255,.55)',
          borderRadius: '12px',
          backdropFilter: 'blur(2px) saturate(140%)',
          webkitBackdropFilter: 'blur(2px) saturate(140%)',
          boxShadow: '0 8px 30px rgba(10,132,255,.18)',
          transition: 'opacity .16s ease, transform .16s cubic-bezier(.2,.9,.3,1.1), ' +
                      'left .16s ease, top .16s ease, width .16s ease, height .16s ease',
          opacity: '0',
          transform: 'scale(.985)',
        },
      });
      document.body.appendChild(g);
    }
    return g;
  }

  function showSnapGuide(g, zone) {
    if (!zone) { g.style.opacity = '0'; g.style.transform = 'scale(.985)'; return; }
    g.style.opacity = '1';
    g.style.transform = 'scale(1)';
    const H = window.innerHeight, W = window.innerWidth;
    if (zone === 'top') {
      Object.assign(g.style, { left: '4px', top: '4px', width: (W - 8) + 'px', height: (H - 8) + 'px' });
    } else if (zone === 'left') {
      Object.assign(g.style, { left: '4px', top: '32px', width: (W / 2 - 8) + 'px', height: (H - 42) + 'px' });
    } else if (zone === 'right') {
      Object.assign(g.style, { left: (W / 2 + 4) + 'px', top: '32px', width: (W / 2 - 8) + 'px', height: (H - 42) + 'px' });
    }
  }

  function hideSnapGuide(g) { if (g) g.style.opacity = '0'; }

  function snapHalf(id, side) {
    const w = windows.get(id);
    if (!w) return;
    clearAnimStyles(w);
    if (!w.state.maximized) {
      w.state.prevRect = {
        left: w.el.style.left, top: w.el.style.top,
        width: w.el.style.width, height: w.el.style.height,
      };
    }
    w.state.maximized = true;
    w.el.classList.add('maximized');
    const W = window.innerWidth, H = window.innerHeight;
    animateRect(id, () => {
      w.el.style.top = '28px';
      w.el.style.height = (H - 28) + 'px';
      w.el.style.width = Math.floor(W / 2) + 'px';
      w.el.style.left = side === 'left' ? '0px' : Math.ceil(W / 2) + 'px';
    }, 240);
    U.beep(520, .05, 'triangle', .025);
  }

  /* ---- 全屏时隐藏系统 UI ---- */
  function updateChromeVisibility() {
    const anyFullscreen = Array.from(windows.values()).some(x => x.state.fullscreen);
    const mb = document.getElementById('menubar');
    const dw = document.getElementById('dock-wrap');
    if (mb) {
      mb.style.transition = 'transform .28s ease, opacity .28s';
      mb.style.transform = anyFullscreen ? 'translateY(-100%)' : '';
      mb.style.opacity = anyFullscreen ? '0' : '1';
      mb.style.pointerEvents = anyFullscreen ? 'none' : '';
    }
    if (dw) {
      dw.style.transition = 'opacity .28s ease';
      dw.style.opacity = anyFullscreen ? '0' : '1';
      dw.style.pointerEvents = anyFullscreen ? 'none' : '';
    }
  }

  function close(id) {
    const w = windows.get(id);
    if (!w) return;
    if (w.state.onClose) { try { w.state.onClose(); } catch (e) { /* ignore */ } }
    cancelAnim(w, 'minAnim');
    cancelAnim(w, 'restoreAnim');
    w.el.classList.remove('opening', 'minimizing');
    w.el.classList.add('closing');
    const el = w.el;
    setTimeout(() => el.remove(), 170);
    windows.delete(id);
    updateChromeVisibility();
    if (focusedId === id) {
      focusedId = null;
      // 聚焦到最新的非最小化窗口
      const rest = Array.from(windows.values()).filter(x => !x.state.minimized);
      if (rest.length) {
        const top = rest.reduce((a, b) => (parseInt(b.el.style.zIndex) > parseInt(a.el.style.zIndex) ? b : a));
        const topId = Array.from(windows.entries()).find(([, v]) => v === top)[0];
        focus(topId);
      } else {
        onFocusedChange.forEach(fn => fn(null));
      }
    }
    if (window.Dock) window.Dock.refresh();
  }

  function minimize(id) {
    const w = windows.get(id);
    if (!w || w.state.minimized) return;
    U.beep(420, .07, 'sine', .03);

    w.state.minimized = true;
    cancelAnim(w, 'restoreAnim'); // 作废可能仍在进行的还原动画
    w.el.classList.remove('restore-pop');

    if (reduceMotion()) {
      w.el.style.display = 'none';
      w.state.minVec = { tx: 0, ty: 0 };
    } else {
      // genie：向 Dock 图标吸入（四边独立缓动，底部先收、顶部滞后 → 自然的拉长再收拢）
      // 若之前还原动画还没落位，先把残留 transform 清掉，否则测到的矩形是缩放后的
      w.el.style.transform = '';
      w.el.style.opacity = '';
      const target = dockTarget(w.state.appId);
      const r = w.el.getBoundingClientRect();
      const endW = Math.max(12, target.width * 0.22);
      const endH = Math.max(10, target.height * 0.22);
      const to = {
        left: target.x - endW / 2,
        top: target.y - endH / 2,
        width: endW,
        height: endH,
      };
      const from = { left: r.left, top: r.top, width: r.width, height: r.height };
      w.state.minVec = { tx: target.x - (r.left + r.width / 2), ty: target.y - (r.top + r.height / 2), from, to };

      const anim = genie(w, from, to, {
        duration: 520,
        base: from,                  // 布局盒 = 窗口原来的大小
        topEase: easeInCubic,        // 上边缘滞后 → 前段被拉长
        botEase: easeOutCubic,       // 下边缘先冲向 Dock
        sideEase: easeInOutCubic,
        blur: 0.8,
        opacity: (t) => (t < .62 ? 1 : Math.max(0, 1 - (t - .62) / .30)),
      });
      w.state.minAnim = anim;
      const finishMin = () => {
        // 动画可能已被还原/再次最小化作废：只有"仍然是最小化且是当前动画"才隐藏
        if (w.state.minAnim !== anim || !w.state.minimized) return;
        w.state.minAnim = null;
        if (w.state.minTimer) { clearTimeout(w.state.minTimer); w.state.minTimer = null; }
        if (anim && anim.cancel) { try { anim.cancel(); } catch (e) { /* ignore */ } }
        w.el.style.display = 'none';
        w.el.style.transform = '';
        w.el.style.opacity = '';
        w.el.style.filter = '';
        popDockIcon(w.state.appId);
      };
      anim.onDone = finishMin; // genie 内部回调
      // headless / 低帧率下兜底，保证窗口一定会隐藏
      if (w.state.minTimer) clearTimeout(w.state.minTimer);
      w.state.minTimer = setTimeout(finishMin, 760);
    }

    if (focusedId === id) {
      focusedId = null;
      onFocusedChange.forEach(fn => fn(null));
    }
    if (window.Dock) window.Dock.refresh();
  }

  function restore(id) {
    const w = windows.get(id);
    if (!w || !w.state.minimized) return;
    w.state.minimized = false;
    cancelAnim(w, 'minAnim'); // 作废未完成的吸入动画，避免它稍后把窗口再隐藏
    if (w.state.minTimer) { clearTimeout(w.state.minTimer); w.state.minTimer = null; }
    // 若窗口属于其他桌面空间，保持隐藏
    if (w.state.hiddenBySpace) return;
    w.el.classList.remove('restore-pop');
    w.el.style.display = '';
    w.el.style.transform = '';
    w.el.style.opacity = '';

    if (reduceMotion()) {
      /* 无动画 */
    } else {
      // 反向 genie：从 Dock 图标弹出（带回弹），同样不用 skew
      const target = dockTarget(w.state.appId);
      const r = w.el.getBoundingClientRect();
      const startW = Math.max(12, target.width * 0.22);
      const startH = Math.max(10, target.height * 0.22);
      const from = {
        left: target.x - startW / 2,
        top: target.y - startH / 2,
        width: startW,
        height: startH,
      };
      const to = { left: r.left, top: r.top, width: r.width, height: r.height };
      const anim = genie(w, from, to, {
        duration: 480,
        base: to,                    // 元素最终布局盒：缩放分母必须是它，不是 Dock 图标
        topEase: easeOutCubic,       // 几何位移不过冲（过冲会算出 >1 的 scale，看起来"涨大"）
        botEase: easeInOutCubic,
        sideEase: easeOutCubic,
        blur: 0.6,
        opacity: (t) => Math.min(1, t / .22),
      });
      w.state.restoreAnim = anim;
      const doneRestore = () => {
        if (w.state.restoreAnim !== anim) return;
        w.state.restoreAnim = null;
        w.el.style.transform = '';
        w.el.style.opacity = '';
        w.el.style.filter = '';
        w.el.style.willChange = '';
        // 落位后给一个 1.2% 的轻微回弹，代替几何过冲
        w.el.classList.remove('restore-pop');
        void w.el.offsetWidth;
        w.el.classList.add('restore-pop');
        setTimeout(() => w.el.classList.remove('restore-pop'), 260);
      };
      anim.onDone = doneRestore;
      // 兜底：动画因节流未推进时主动取消，保证窗口恢复为正常可见状态
      if (w.state.restoreTimer) clearTimeout(w.state.restoreTimer);
      w.state.restoreTimer = setTimeout(doneRestore, 760);
    }

    if (window.Dock) window.Dock.refresh();
  }

  function animateRect(id, apply, duration = 300) {
    const w = windows.get(id);
    if (!w) return;
    if (reduceMotion()) { apply(); dispatchResize(id); return; }
    w.el.classList.add('snapping');
    apply();
    setTimeout(() => {
      w.el.classList.remove('snapping');
      dispatchResize(id);
    }, duration);
  }

  function maximize(id) {
    const w = windows.get(id);
    if (!w) return;
    clearAnimStyles(w);
    if (!w.state.maximized) {
      w.state.prevRect = {
        left: w.el.style.left, top: w.el.style.top,
        width: w.el.style.width, height: w.el.style.height,
      };
    }
    w.state.maximized = true;
    w.el.classList.add('maximized');
    animateRect(id, () => {
      w.el.style.left = '0px';
      w.el.style.top = '28px';
      w.el.style.width = window.innerWidth + 'px';
      w.el.style.height = (window.innerHeight - 28) + 'px';
    });
  }

  function unmaximize(id) {
    const w = windows.get(id);
    if (!w || !w.state.prevRect) return;
    clearAnimStyles(w);
    w.state.maximized = false;
    w.el.classList.remove('maximized');
    animateRect(id, () => {
      Object.assign(w.el.style, w.state.prevRect);
    });
  }

  function toggleFullScreen(id) {
    const w = windows.get(id);
    if (!w) return;
    clearAnimStyles(w);
    if (w.state.fullscreen) {
      w.state.fullscreen = false;
      w.el.classList.remove('maximized');
      animateRect(id, () => {
        if (w.state.prevRect) Object.assign(w.el.style, w.state.prevRect);
      }, 300);
    } else {
      w.state.prevRect = {
        left: w.el.style.left, top: w.el.style.top,
        width: w.el.style.width, height: w.el.style.height,
      };
      w.state.fullscreen = true;
      w.el.classList.add('maximized');
      animateRect(id, () => {
        w.el.style.left = '0px'; w.el.style.top = '0px';
        w.el.style.width = window.innerWidth + 'px';
        w.el.style.height = window.innerHeight + 'px';
      }, 300);
    }
    updateChromeVisibility();
  }

  function setTitle(id, title) {
    const w = windows.get(id);
    if (w) { w.title = title; w.titleEl.textContent = title; }
  }

  function getBody(id) {
    const w = windows.get(id);
    return w ? w.body : null;
  }

  function list() {
    return Array.from(windows.entries()).map(([id, w]) => ({
      id, title: w.title, app: w.state.appId,
      minimized: w.state.minimized, focused: id === focusedId,
      el: w.el, rect: w.el.getBoundingClientRect(),
    }));
  }

  function exists(id) { return windows.has(id); }
  function anyWindowOf(appId) {
    return Array.from(windows.entries()).find(([, w]) => w.state.appId === appId);
  }

  // 空格键触发调度中心（无输入焦点时）
  return {
    create, close, minimize, restore, maximize, unmaximize, toggleFullScreen,
    focus, focused, onFocusChange, setTitle, getBody, list, exists, anyWindowOf,
    windows, dispatchResize, snapHalf, updateChromeVisibility,
  };
})();
