/* ===== notifications.js — 通知系统 + Toast + 强制退出 ===== */
window.Notifications = (() => {
  const items = [];
  let seq = 0;

  /* 当前可见横幅（保存 dismiss 句柄，供 CC/NC 打开时统一清理） */
  const activeToasts = new Set();
  /* 控制中心 / 通知中心打开期间暂停横幅，避免盖住面板顶部 */
  let bannersSuppressed = false;
  const pendingBanners = [];

  function list() { return [...items].reverse(); }

  function reduceMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function add(title, body, icon = 'settings', { silent = false, toast = true } = {}) {
    const now = new Date();
    items.push({
      id: ++seq, title, body, icon,
      time: `${U.fmtDate(now)} ${U.fmtTime(now)}`,
    });
    if (items.length > 20) items.shift();
    if (toast && !window.Store.get('focus')) showToast(title, body, icon);
    if (!silent) U.beep(660, .07, 'sine', .04);
    if (window.CC) window.CC.renderNC();
  }

  /* ---- 横幅 ---- */
  function showToast(title, body, icon = 'settings') {
    if (bannersSuppressed) {
      // 面板打开中：先暂存，关闭面板后再补显（最多保留 4 条）
      pendingBanners.push({ title, body, icon });
      if (pendingBanners.length > 4) pendingBanners.shift();
      return () => {};
    }
    const area = document.getElementById('toast-area');
    if (!area) return () => {};

    const closeBtn = U.el('div', { class: 'toast-close', text: '✕' });

    const toast = U.el('div', {
      class: 'toast',
      style: { position: 'relative', touchAction: 'pan-y', cursor: 'grab' },
    },
      closeBtn,
      U.el('div', {
        class: 'toast-icon',
        html: `<div style="width:34px;height:34px">${window.Icons.get(icon) || ''}</div>`,
      }),
      U.el('div', { style: { flex: '1' } },
        U.el('div', { class: 'toast-title', text: title }),
        U.el('div', { class: 'toast-body', text: body }),
      ),
    );

    let dismissed = false;
    let timer = null;

    function dismiss(immediate) {
      if (dismissed) return;
      dismissed = true;
      clearTimeout(timer);
      activeToasts.delete(dismiss);
      toast.classList.remove('toast-enter');
      if (immediate) { toast.remove(); return; }
      toast.classList.add('toast-exit');
      toast.style.transition = '';
      toast.style.transform = 'translateX(360px)';
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 190);
    }

    // 拖动滑走清除（保留原有交互，阈值 80px）
    let startX = null, dx = 0, dragging = false;
    toast.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.toast-close')) return;
      startX = e.clientX; dx = 0; dragging = true;
      toast.classList.remove('toast-enter');
      toast.style.transition = 'none';
      toast.style.cursor = 'grabbing';
      try { toast.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    });
    toast.addEventListener('pointermove', (e) => {
      if (!dragging || startX === null) return;
      dx = e.clientX - startX;
      toast.style.transform = `translateX(${dx}px)`;
      toast.style.opacity = String(Math.max(0.25, 1 - Math.abs(dx) / 220));
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      toast.style.cursor = 'grab';
      if (Math.abs(dx) > 80) {
        dismiss();
      } else {
        toast.style.transition = 'transform var(--dur-base) var(--ease-spring), opacity var(--dur-base) var(--ease-spring)';
        toast.style.transform = '';
        toast.style.opacity = '1';
        setTimeout(() => { if (!dismissed) toast.style.transition = ''; }, 260);
      }
      startX = null; dx = 0;
    };
    toast.addEventListener('pointerup', endDrag);
    toast.addEventListener('pointercancel', endDrag);

    closeBtn.addEventListener('click', (e) => { e.stopPropagation(); dismiss(); });

    // 悬停时暂停自动消失（macOS 行为）
    toast.addEventListener('mouseenter', () => clearTimeout(timer));
    toast.addEventListener('mouseleave', () => {
      if (!dismissed) { clearTimeout(timer); timer = setTimeout(dismiss, 3200); }
    });

    // 新横幅在最上方（与 macOS 一致）
    area.insertBefore(toast, area.firstChild);

    // 入场：回弹滑入（减弱动态效果时直接呈现）
    if (!reduceMotion()) {
      toast.classList.add('toast-enter');
      const clearEnter = () => toast.classList.remove('toast-enter');
      toast.addEventListener('animationend', clearEnter, { once: true });
      setTimeout(clearEnter, 620);
    }

    activeToasts.add(dismiss);
    timer = setTimeout(dismiss, 5200);
    return dismiss;
  }

  /* 清掉当前所有可见横幅（打开控制中心 / 通知中心时调用）
     immediate=true：立即移除、不播退场动画，避免与面板入场叠加闪烁 */
  function clearToasts(immediate) {
    [...activeToasts].forEach(fn => { try { fn(!!immediate); } catch (e) { /* noop */ } });
    activeToasts.clear();
    pendingBanners.length = 0;
  }

  /* 面板打开时暂停横幅；关闭面板后直接丢弃暂存（不补显、不留残影） */
  function setBannersSuppressed(v) {
    v = !!v;
    if (v === bannersSuppressed) return;
    bannersSuppressed = v;
    if (!v) pendingBanners.length = 0;
  }

  function clear() {
    items.length = 0;
    if (window.CC) window.CC.renderNC();
  }

  // 强制退出面板
  function forceQuit() {
    const wins = window.WM.list();
    const overlay = U.el('div', { class: 'fq-overlay' });
    const box = U.el('div', { class: 'fq-box' },
      U.el('div', { class: 'fq-title', text: '强制退出应用程序' }),
      U.el('div', { class: 'fq-desc', text: '如果应用无响应，请选择并点击"强制退出"。' }),
      U.el('div', { class: 'fq-list', id: 'fq-list' }),
      U.el('div', { class: 'fq-actions' },
        U.el('button', {
          class: 'mac-btn secondary', text: '取消',
          onClick: () => overlay.remove(),
        }),
        U.el('button', {
          class: 'mac-btn', text: '强制退出',
          onClick: () => {
            const sel = overlay.querySelector('.fq-row.sel');
            if (!sel) return;
            window.WM.close(sel.dataset.id);
            overlay.remove();
            add('强制退出', '应用已被强制退出。', 'settings', { toast: true });
          },
        }),
      ),
    );
    const listEl = box.querySelector('#fq-list');
    if (!wins.length) {
      listEl.appendChild(U.el('div', { class: 'fq-empty', text: '当前没有运行中的应用' }));
    }
    wins.forEach((w, i) => {
      const row = U.el('div', {
        class: `fq-row ${i === 0 ? 'sel' : ''}`, 'data-id': w.id,
      },
        U.el('div', { class: 'fq-ico', html: window.Icons.get(w.app) || '' }),
        U.el('div', { text: w.title }),
      );
      row.addEventListener('click', (e) => {
        listEl.querySelectorAll('.fq-row').forEach(r => r.classList.remove('sel'));
        e.currentTarget.classList.add('sel');
      });
      listEl.appendChild(row);
    });
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  }

  // toast(title, body, icon) —— 仅弹出横幅，不进入通知中心（很多调用方使用此 API）
  function toast(title, body, icon = 'settings') { return showToast(title, body, icon); }

  return {
    add, list, clear, showToast, toast, forceQuit,
    clearToasts, setBannersSuppressed,
    isBannersSuppressed: () => bannersSuppressed,
  };
})();
