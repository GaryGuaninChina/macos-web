/* ============================================================
   liquid-glass.js — Liquid Glass 材质运行时
   1) 注入 SVG 滤镜：折射（feDisplacementMap）与色散（RGB 错位）
   2) 指针跟随高光（--lg-mx/--lg-my/--lg-spec）
   3) 按压"液体回弹"（.lg--wobble）
   4) 能力检测：不支持 backdrop-filter: url() 时降级为纯模糊 + 高光
   ============================================================ */
window.LiquidGlass = (() => {
  const SUPPORTS_REFRACT = (() => {
    try { return CSS.supports('backdrop-filter', 'url("#lg-refract")'); } catch (e) { return false; }
  })();

  function injectDefs() {
    if (document.getElementById('lg-defs')) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('id', 'lg-defs');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    svg.innerHTML = `
      <defs>
        <!-- 折射：低频噪声构成的液态透镜 -->
        <filter id="lg-refract" x="-25%" y="-25%" width="150%" height="150%"
                color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.0065 0.0095" numOctaves="2"
                        seed="11" result="noise"/>
          <feGaussianBlur in="noise" stdDeviation="7" result="soft"/>
          <feDisplacementMap in="SourceGraphic" in2="soft" scale="14"
                             xChannelSelector="R" yChannelSelector="G"/>
        </filter>
        <!-- 色散：R/G/B 三通道用不同强度错位，边缘出现细微彩虹 -->
        <filter id="lg-disperse" x="-25%" y="-25%" width="150%" height="150%"
                color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.0065 0.0095" numOctaves="2"
                        seed="11" result="noise"/>
          <feGaussianBlur in="noise" stdDeviation="7" result="soft"/>
          <feColorMatrix in="SourceGraphic" type="matrix"
                         values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="cr"/>
          <feDisplacementMap in="cr" in2="soft" scale="22"
                             xChannelSelector="R" yChannelSelector="G" result="dr"/>
          <feColorMatrix in="SourceGraphic" type="matrix"
                         values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="cg"/>
          <feDisplacementMap in="cg" in2="soft" scale="17"
                             xChannelSelector="R" yChannelSelector="G" result="dg"/>
          <feColorMatrix in="SourceGraphic" type="matrix"
                         values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="cb"/>
          <feDisplacementMap in="cb" in2="soft" scale="12"
                             xChannelSelector="R" yChannelSelector="G" result="db"/>
          <feBlend in="dr" in2="dg" mode="screen" result="rg"/>
          <feBlend in="rg" in2="db" mode="screen"/>
        </filter>
        <!-- 边缘透镜：更强的位移，只作用在边框带（mask 裁切） -->
        <filter id="lg-edge" x="-25%" y="-25%" width="150%" height="150%"
                color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.018" numOctaves="2"
                        seed="4" result="noise"/>
          <feGaussianBlur in="noise" stdDeviation="4" result="soft"/>
          <feDisplacementMap in="SourceGraphic" in2="soft" scale="30"
                             xChannelSelector="R" yChannelSelector="G"/>
        </filter>
        <!-- 液态形变（用于小尺寸高光层，不做 backdrop） -->
        <filter id="lg-ripple" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.03" numOctaves="1"
                        seed="5" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="6"
                             xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>`;
    document.body.appendChild(svg);
  }

  const reduceMotion = () =>
    !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---- 指针跟随的镜面高光（带惯性，模拟 Fluid Glass 的弹簧跟随） ---- */
  let raf = 0;
  let target = null;
  let tx = 0, ty = 0;   // 目标（指针）位置
  let px = 0, py = 0;   // 当前平滑位置

  function paint() {
    raf = 0;
    if (!target) return;
    const r = target.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dx = tx - px, dy = ty - py;
    px += dx * 0.42;
    py += dy * 0.42;
    target.style.setProperty('--lg-mx', ((px - r.left) / r.width).toFixed(3));
    target.style.setProperty('--lg-my', ((py - r.top) / r.height).toFixed(3));
    if (Math.abs(dx) > 0.6 || Math.abs(dy) > 0.6) raf = requestAnimationFrame(paint);
  }

  function bindPointer() {
    const GLASS = '.lg, .lg-btn, .lg-input, [data-lg]';
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest && e.target.closest(GLASS);
      if (!el) return;
      if (target !== el) {
        if (target) target.style.setProperty('--lg-spec', '0');
        target = el;
        px = e.clientX; py = e.clientY;
        el.style.setProperty('--lg-spec', '.55');
      }
      tx = e.clientX; ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });

    /* 按压时的液体回弹（Fluid Glass 的 wobble/stretch 交互） */
    document.addEventListener('pointerdown', (e) => {
      const el = e.target.closest && e.target.closest('.dock-item, .lg-btn, .mac-btn, .menu-row');
      if (!el) return;
      el.classList.remove('lg--wobble');
      void el.offsetWidth;
      el.classList.add('lg--wobble');
      setTimeout(() => el.classList.remove('lg--wobble'), 560);
    }, { passive: true });

    document.addEventListener('pointerout', (e) => {
      const el = e.target.closest && e.target.closest(GLASS);
      if (el && el === target && !el.contains(e.relatedTarget)) {
        el.style.setProperty('--lg-spec', '0');
        target = null;
      }
    }, { passive: true });

    // 按压回弹：让"玻璃"像液体一样晃一下
    if (!reduceMotion()) {
      document.addEventListener('pointerdown', (e) => {
        const el = e.target.closest && e.target.closest(GLASS);
        if (!el) return;
        if (!el.classList.contains('lg--wobble-able') && !el.classList.contains('lg-btn')) return;
        el.classList.remove('lg--wobble');
        void el.offsetWidth; // 重启动画
        el.classList.add('lg--wobble');
        setTimeout(() => el.classList.remove('lg--wobble'), 560);
      }, { passive: true });
    }
  }

  /* 透明度档位：水晶 / 全透 / 极透 / 超透 / 标准 / 着色
     - 水晶（crystal）：真正"透明玻璃"——不压亮度、不铺颜色，只留折射/高光/发丝边；
       为了复用全透档的文字自适应规则，dataset 仍然写 full，另加 data-crystal 标记做覆盖。 */
  const CLARITY = ['crystal', 'full', 'xclear', 'ultra', 'standard', 'tinted'];
  function applyClarity(mode) {
    const m = CLARITY.includes(mode) ? mode : 'ultra';
    const crystal = m === 'crystal';
    document.documentElement.dataset.glass = crystal ? 'full' : m;
    if (crystal) document.documentElement.setAttribute('data-crystal', '1');
    else document.documentElement.removeAttribute('data-crystal');
  }

  function init() {
    if (!document.documentElement.classList.contains('lg-no-refract') &&
        !SUPPORTS_REFRACT) {
      document.documentElement.classList.add('lg-no-refract');
    }
    // 低性能设备：减半模糊半径、关闭流动扫光，保证滚动/拖动流畅
    const cores = navigator.hardwareConcurrency || 8;
    const mem = navigator.deviceMemory || 8;
    if (cores <= 4 || mem <= 4) document.documentElement.classList.add('lg-lite');
    applyClarity((window.Store && window.Store.get('glassClarity')) || 'ultra');
    if (window.Store && window.Store.on) {
      window.Store.on('glassClarity', applyClarity);
    }
    injectDefs();
    tagShell();
    observeAdded();
    observeScroll();
    bindPointer();
  }

  /* 给已有的桌面外壳元素打上 .lg 标记（获得镜面高光/流动/边缘色散图层）。
     样式本身在 liquid-glass.css 的"组件层"里通过选择器覆盖，不需要改组件 JS。 */
  const TAGS = [
    ['#menubar', 'lg--crisp'],
    ['#dock', 'lg--flow'],
    ['#menu-dropdown', 'lg--crisp'],
    ['#ctx-menu', 'lg--crisp'],
    ['#control-center', 'lg--flow'],
    ['.nc-card', ''],
    ['.nc-widget', 'lg--crisp'],
    ['.toast', 'lg--crisp'],
    ['.spot-box', 'lg--crisp'],
    ['.siri-panel', ''],
    ['.win-titlebar', ''],
    ['#launchpad-search', ''],
  ];

  function tagOne(el, variant) {
    if (!el || el.nodeType !== 1) return;
    if (!el.classList.contains('lg')) el.classList.add('lg');
    if (variant && !el.classList.contains(variant)) el.classList.add(variant);
    // 镜面高光需要独立的子层（::before 已用于边缘透镜）
    if (!el.querySelector(':scope > .lg-glare')) {
      const glare = document.createElement('i');
      glare.className = 'lg-glare';
      glare.setAttribute('aria-hidden', 'true');
      el.appendChild(glare);
    }
  }

  function tagShell() {
    for (const [sel, variant] of TAGS) {
      document.querySelectorAll(sel).forEach(el => tagOne(el, variant));
    }
  }

  let tagRaf = 0;
  function observeAdded() {
    const mo = new MutationObserver((records) => {
      let hit = false;
      for (const r of records) {
        if (r.addedNodes && r.addedNodes.length) { hit = true; break; }
      }
      if (!hit || tagRaf) return;
      tagRaf = requestAnimationFrame(() => { tagRaf = 0; tagShell(); });
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* macOS 27 的 scroll edge effect：
     内容滚动到浮动工具栏下方时，工具栏玻璃自动加厚 + 出现压边阴影 */
  const SCROLLERS =
    '.win-body, .fx-main, .mu-main, .rem-list, .cal-scroll, .nt-list-scroll, .ph-main, .st-main, ' +
    '.mc-reader, .mc-msg-scroll, .mc-maillist, .ex-stk-main, .ex-wx-main, .ex-am-tablewrap, ' +
    '.sf-page, .nt-editor, .term-wrap, .cal-view, .mu-wrap';

  function syncWindowScroll(win) {
    const scrolled = Array.from(win.querySelectorAll(SCROLLERS))
      .some(el => el.scrollTop > 2);
    win.classList.toggle('scrolled', scrolled);
  }

  function observeScroll() {
    document.addEventListener('scroll', (e) => {
      const t = e.target;
      if (!t || t.nodeType !== 1) return;
      const win = t.closest && t.closest('.win');
      if (!win) return;
      win.classList.toggle('scrolled', t.scrollTop > 2);
    }, true);
    // 兜底轮询：headless / 程序化滚动时 scroll 事件可能被节流
    setInterval(() => {
      document.querySelectorAll('.win').forEach(syncWindowScroll);
    }, 420);
  }

  return {
    init,
    supportsRefract: SUPPORTS_REFRACT,
    /** 供外部（如设置面板动效开关）暂停液体流动 */
    setFlow(enabled) {
      document.documentElement.classList.toggle('lg-no-flow', !enabled);
    },
    /** 透明度档位：ultra | standard | tinted */
    setClarity(mode) {
      applyClarity(mode);
      if (window.Store) window.Store.set('glassClarity', mode);
    },
    retag: tagShell,
  };
})();

/* 自启动：DOM 就绪后注入滤镜并绑定指针高光 */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => window.LiquidGlass.init());
} else {
  window.LiquidGlass.init();
}
