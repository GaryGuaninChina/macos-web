/* ===== wallpapers.js — 多层 CSS 渐变壁纸生成器（Sonoma / Ventura 质感） =====
 *
 * 纯 CSS 多层渐变（radial-gradient + linear-gradient）叠加，无网络资源、file:// 直接可用。
 * 相比旧的「SVG + 大半径高斯模糊」方案：
 *   - 不再有 blur(70) 造成的巨大色块与色带；
 *   - 多层 radial 叠加出丝绸般的柔和过渡；
 *   - 额外的 sheen（斜向柔光）+ vignette（轻微暗角）让桌面更有纵深。
 *
 * 对外 API 保持不变（设置页壁纸网格、desktop.js 依赖）：
 *   Wallpapers.css(id)  -> 可直接赋给 backgroundImage 的字符串
 *   Wallpapers.list()   -> [{ id, name }]
 *   Wallpapers.make(def)-> 由定义对象生成背景
 */
window.Wallpapers = (() => {
  /* ---------- 工具 ---------- */
  function hexToRgba(hex, a = 1) {
    let h = String(hex || '').trim().replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    if (h.length === 8) {
      a = parseInt(h.slice(6, 8), 16) / 255;
      h = h.slice(0, 6);
    }
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return `rgba(176,74,192,${a})`;
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  /* ---------- 生成器 ---------- */
  function make({ base = [], blobs = [], angle = 155, sheen = true, vignette = 0.22 } = {}) {
    const n = Math.max(1, base.length - 1);
    const stops = base
      .map((c, i) => `${c} ${((i / n) * 100).toFixed(1)}%`)
      .join(', ');

    const layers = [];

    // 1) 斜向柔光 sheen：让平面有「丝绸受光」的方向感
    if (sheen) {
      layers.push(
        'linear-gradient(118deg,' +
        ' rgba(255,255,255,.10) 0%,' +
        ' rgba(255,255,255,.025) 20%,' +
        ' rgba(255,255,255,0) 42%,' +
        ' rgba(255,255,255,0) 62%,' +
        ' rgba(255,255,255,.045) 84%,' +
        ' rgba(255,255,255,0) 100%)'
      );
      layers.push(
        'radial-gradient(68% 58% at 20% 8%,' +
        ' rgba(255,255,255,.075) 0%,' +
        ' rgba(255,255,255,.02) 45%,' +
        ' rgba(255,255,255,0) 72%)'
      );
    }

    // 2) 有机色团：每个 blob 一颗柔和径向光斑（同色透明过渡，避免黑边）
    blobs.forEach(b => {
      const o = b.o === undefined ? 0.8 : b.o;
      const c = b.c;
      // 兼容旧定义的 px 尺寸（viewBox 1600x1000），统一转成百分比
      const rx = b.rx > 100 ? (b.rx / 1600) * 100 : b.rx;
      const ry = b.ry > 100 ? (b.ry / 1000) * 100 : b.ry;
      const x = b.x > 100 ? (b.x / 1600) * 100 : b.x;
      const y = b.y > 100 ? (b.y / 1000) * 100 : b.y;
      layers.push(
        `radial-gradient(${rx.toFixed(1)}% ${ry.toFixed(1)}% at ${x.toFixed(1)}% ${y.toFixed(1)}%,` +
        ` ${hexToRgba(c, o)} 0%,` +
        ` ${hexToRgba(c, o * 0.55)} 34%,` +
        ` ${hexToRgba(c, o * 0.2)} 58%,` +
        ` ${hexToRgba(c, 0)} 76%)`
      );
    });

    // 3) 轻微暗角，压住四角、突出中心光感
    if (vignette > 0) {
      layers.push(
        `radial-gradient(124% 108% at 50% 44%,` +
        ` rgba(0,0,0,0) 46%, rgba(0,0,0,${(vignette * 0.45).toFixed(3)}) 78%,` +
        ` rgba(0,0,0,${vignette.toFixed(3)}) 100%)`
      );
    }

    // 4) 基底：多停靠点线性渐变（7 个左右停靠点，过渡细腻）
    layers.push(`linear-gradient(${angle}deg, ${stops})`);

    return layers.join(', ');
  }

  /* ---------- 壁纸定义（id / name 保持不变） ---------- */
  const defs = [
    {
      id: 'sonoma', name: 'Sonoma', angle: 152,
      base: ['#0f1e42', '#1d3a70', '#3f5f9e', '#8566b0', '#c47f8e', '#e79a72', '#f4c084'],
      blobs: [
        { x: 16, y: 16, rx: 40, ry: 30, c: '#3f6ec4', o: 0.55 },
        { x: 74, y: 22, rx: 38, ry: 27, c: '#8f5cc0', o: 0.5 },
        { x: 48, y: 62, rx: 46, ry: 32, c: '#d97a6d', o: 0.5 },
        { x: 84, y: 84, rx: 34, ry: 26, c: '#f0a96f', o: 0.55 },
        { x: 18, y: 88, rx: 32, ry: 24, c: '#2c4c8c', o: 0.5 },
        { x: 62, y: 8, rx: 26, ry: 20, c: '#f6d3a0', o: 0.22 },
      ],
    },
    {
      id: 'ventura', name: 'Ventura', angle: 142,
      base: ['#0b0b34', '#221a72', '#4b25a8', '#832fc4', '#c23aa4', '#e6608c', '#f58ba0'],
      blobs: [
        { x: 26, y: 20, rx: 44, ry: 24, c: '#4a2ec8', o: 0.55 },
        { x: 70, y: 38, rx: 40, ry: 22, c: '#9a2fd0', o: 0.5 },
        { x: 38, y: 68, rx: 48, ry: 26, c: '#d8439c', o: 0.5 },
        { x: 88, y: 84, rx: 34, ry: 22, c: '#f47f8e', o: 0.5 },
        { x: 12, y: 78, rx: 30, ry: 22, c: '#2a1e86', o: 0.5 },
        { x: 58, y: 4, rx: 26, ry: 18, c: '#ffc2d4', o: 0.2 },
      ],
    },
    {
      id: 'monterey', name: 'Monterey', angle: 148,
      base: ['#0e1b46', '#1e3c86', '#2f63ba', '#4f8ada', '#7fb4ee', '#a8cdf2', '#cfe4f8'],
      blobs: [
        { x: 24, y: 30, rx: 44, ry: 26, c: '#3666d2', o: 0.55 },
        { x: 72, y: 18, rx: 36, ry: 22, c: '#78a6f2', o: 0.5 },
        { x: 50, y: 70, rx: 48, ry: 28, c: '#2a50b0', o: 0.5 },
        { x: 86, y: 80, rx: 32, ry: 24, c: '#b0d4f8', o: 0.45 },
        { x: 16, y: 86, rx: 30, ry: 22, c: '#183a80', o: 0.5 },
        { x: 60, y: 6, rx: 24, ry: 18, c: '#e2f0fd', o: 0.22 },
      ],
    },
    {
      id: 'sequoia', name: 'Sequoia', angle: 156,
      base: ['#1b1044', '#3a1d76', '#6a2fa8', '#9c3eb4', '#cc55a2', '#e97c92', '#f6ab84'],
      blobs: [
        { x: 18, y: 22, rx: 40, ry: 26, c: '#5426a2', o: 0.55 },
        { x: 76, y: 28, rx: 36, ry: 22, c: '#ac46bc', o: 0.5 },
        { x: 44, y: 64, rx: 46, ry: 28, c: '#d65aa0', o: 0.5 },
        { x: 86, y: 86, rx: 34, ry: 22, c: '#f2a072', o: 0.55 },
        { x: 16, y: 88, rx: 32, ry: 22, c: '#7438c0', o: 0.5 },
        { x: 56, y: 8, rx: 26, ry: 18, c: '#ffc9a8', o: 0.22 },
      ],
    },
    {
      id: 'big-sur', name: 'Big Sur', angle: 162,
      base: ['#102e6a', '#2156a8', '#3f86d8', '#74b8e8', '#a8d6ef', '#e6cf9e', '#f2b98a'],
      blobs: [
        { x: 20, y: 24, rx: 42, ry: 20, c: '#3f8ae0', o: 0.55 },
        { x: 56, y: 44, rx: 46, ry: 20, c: '#79bce8', o: 0.5 },
        { x: 84, y: 66, rx: 34, ry: 20, c: '#f0cd94', o: 0.45 },
        { x: 34, y: 80, rx: 40, ry: 22, c: '#dd8a68', o: 0.5 },
        { x: 10, y: 58, rx: 28, ry: 22, c: '#1c4a96', o: 0.5 },
        { x: 66, y: 10, rx: 24, ry: 16, c: '#dff0fb', o: 0.2 },
      ],
    },
    {
      id: 'catalina', name: 'Catalina', angle: 150,
      base: ['#080f2c', '#0f1d4e', '#1b3276', '#2f57a2', '#7c6aa8', '#d4765a', '#f2b483'],
      blobs: [
        { x: 30, y: 22, rx: 44, ry: 24, c: '#16296e', o: 0.55 },
        { x: 78, y: 52, rx: 36, ry: 24, c: '#d06a48', o: 0.5 },
        { x: 42, y: 82, rx: 44, ry: 26, c: '#f2a274', o: 0.5 },
        { x: 88, y: 20, rx: 28, ry: 22, c: '#24357c', o: 0.5 },
        { x: 8, y: 66, rx: 30, ry: 24, c: '#12225c', o: 0.55 },
        { x: 62, y: 34, rx: 30, ry: 20, c: '#9c6aa8', o: 0.3 },
      ],
    },
    {
      id: 'gradient-teal', name: '碧海', angle: 146,
      base: ['#04222e', '#073c52', '#0b6074', '#128e9e', '#2fbcc4', '#7ee2dc', '#c8f6ef'],
      blobs: [
        { x: 24, y: 30, rx: 42, ry: 26, c: '#0d8ba6', o: 0.5 },
        { x: 74, y: 48, rx: 38, ry: 24, c: '#2cc0c8', o: 0.5 },
        { x: 44, y: 80, rx: 46, ry: 26, c: '#0b5e7c', o: 0.5 },
        { x: 88, y: 18, rx: 28, ry: 20, c: '#7fe0dc', o: 0.3 },
        { x: 10, y: 84, rx: 30, ry: 22, c: '#053847', o: 0.5 },
      ],
    },
    {
      id: 'gradient-pink', name: '霞光', angle: 150,
      base: ['#3d0f5e', '#64188a', '#9a2998', '#c439a0', '#e860a8', '#fa8fbe', '#ffc3d6'],
      blobs: [
        { x: 28, y: 26, rx: 44, ry: 24, c: '#c2459c', o: 0.5 },
        { x: 76, y: 50, rx: 38, ry: 24, c: '#f77ab8', o: 0.5 },
        { x: 40, y: 82, rx: 46, ry: 26, c: '#9c2f9c', o: 0.5 },
        { x: 88, y: 20, rx: 26, ry: 20, c: '#ffd0e2', o: 0.28 },
        { x: 8, y: 62, rx: 28, ry: 24, c: '#6b1f8c', o: 0.5 },
      ],
    },
    {
      id: 'sunset', name: '日落', angle: 158,
      base: ['#2a0d4e', '#521a72', '#8a2470', '#c23a63', '#e2584f', '#f79040', '#ffd27c'],
      blobs: [
        { x: 22, y: 24, rx: 40, ry: 24, c: '#7c2288', o: 0.5 },
        { x: 70, y: 42, rx: 40, ry: 24, c: '#e2604c', o: 0.5 },
        { x: 44, y: 80, rx: 48, ry: 26, c: '#f2a04c', o: 0.55 },
        { x: 90, y: 18, rx: 26, ry: 20, c: '#ffde9e', o: 0.3 },
        { x: 6, y: 66, rx: 28, ry: 24, c: '#3c1266', o: 0.5 },
      ],
    },
    {
      id: 'forest', name: '森林', angle: 148,
      base: ['#081f14', '#0d2f1c', '#12502e', '#1c7340', '#309c58', '#63c07c', '#a8dcae'],
      blobs: [
        { x: 26, y: 30, rx: 42, ry: 24, c: '#1c7c44', o: 0.5 },
        { x: 74, y: 48, rx: 38, ry: 24, c: '#42a862', o: 0.5 },
        { x: 42, y: 82, rx: 46, ry: 26, c: '#124c2c', o: 0.5 },
        { x: 88, y: 20, rx: 28, ry: 20, c: '#8cd49c', o: 0.28 },
        { x: 8, y: 62, rx: 28, ry: 24, c: '#0b3420', o: 0.5 },
      ],
    },
  ];

  const cache = {};
  function imgUrl(rel) {
    // 用绝对 URL：--mc-wallpaper 这类自定义属性会在 css/ 里解析相对路径，
    // 相对写法会变成 css/assets/...，所以这里直接拼成绝对地址。
    try {
      return new URL(rel, document.baseURI).href;
    } catch (e) {
      return rel;
    }
  }

  /* 照片壁纸清单：新增用户图片时在这里加一行即可（列表与亮度图各一处）
     桌面用原始 PNG（不压缩），设置里的缩略图用 -thumb.jpg（只影响网格加载速度） */
  const PHOTOS = {
    coast: { file: 'assets/wallpapers/coast.png', thumb: 'assets/wallpapers/coast-thumb.jpg', name: '海岸' },
    bg2: { file: 'assets/wallpapers/bg2.png', thumb: 'assets/wallpapers/bg2-thumb.jpg', name: 'bg2' },
    bg3: { file: 'assets/wallpapers/bg3.png', thumb: 'assets/wallpapers/bg3-thumb.jpg', name: 'bg3' },
  };

  function css(id) {
    // 照片壁纸（用户提供的背景图，原图不压缩）
    const photoId = id === 'background' ? 'coast' : id;
    if (PHOTOS[photoId]) {
      return `url('${imgUrl(PHOTOS[photoId].file)}')`;
    }
    if (id === 'solid-dark') {
      return cache[id] || (cache[id] = make({
        angle: 160,
        base: ['#232329', '#2e2e35', '#3a3a42'],
        blobs: [
          { x: 68, y: 18, rx: 42, ry: 30, c: '#4a4a56', o: 0.4 },
          { x: 22, y: 76, rx: 38, ry: 28, c: '#1a1a1f', o: 0.5 },
        ],
        vignette: 0.3,
      }));
    }
    if (id === 'solid-light') {
      return cache[id] || (cache[id] = make({
        angle: 160,
        base: ['#f2f4f8', '#e6e9f0', '#d8dce6'],
        blobs: [
          { x: 26, y: 20, rx: 44, ry: 30, c: '#ffffff', o: 0.55 },
          { x: 78, y: 74, rx: 38, ry: 28, c: '#c8cede', o: 0.45 },
        ],
        vignette: 0.1,
      }));
    }
    if (!cache[id]) {
      const d = defs.find(x => x.id === id) || defs[0];
      cache[id] = make(d);
    }
    return cache[id];
  }

  /* 设置页缩略图：有 thumb 用 thumb（小图），没有就退回原图/渐变 */
  function thumb(id) {
    const photoId = id === 'background' ? 'coast' : id;
    const p = PHOTOS[photoId];
    if (p) return `url('${imgUrl(p.thumb || p.file)}')`;
    return css(id);
  }

  function list() {
    return [
      ...Object.keys(PHOTOS).map(k => ({ id: k, name: PHOTOS[k].name })),
      ...defs.map(d => ({ id: d.id, name: d.name })),
      { id: 'solid-dark', name: '深空灰' },
      { id: 'solid-light', name: '银色' },
    ];
  }

  return { css, thumb, list, make };
})();
