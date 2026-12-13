/* ===== icons.js — macOS 图标重绘版（对照原版设计语言） =====
   规范：100×100 画布，squircle 圆角 rx=22，每图标独立渐变 id
   ============================================================ */

/* squircle 底座渐变 + 顶部玻璃高光 */
const SHEEN = `<rect x="3" y="3" width="94" height="47" rx="22" fill="url(#sheenG)" opacity=".22"/>`;
const SHEEN_DEF = `<linearGradient id="sheenG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;

const sq = (id, c1, c2, extra = '') => `
  <defs><linearGradient id="${id}bg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>${SHEEN_DEF}</defs>
  <rect x="3" y="3" width="94" height="94" rx="22" fill="url(#${id}bg)"/>${extra}${SHEEN}`;

window.Icons = {

  /* ---------- 访达：双色脸 ---------- */
  finder: `
  <defs>
    <linearGradient id="fndL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3ea6f5"/><stop offset="1" stop-color="#1a72e0"/></linearGradient>
    <linearGradient id="fndR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f8fd"/><stop offset="1" stop-color="#cfe2f7"/></linearGradient>
    <linearGradient id="fndTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="fndClip"><rect x="3" y="3" width="94" height="94" rx="22"/></clipPath>
  </defs>
  <g clip-path="url(#fndClip)">
    <rect x="3" y="3" width="47" height="94" fill="url(#fndL)"/>
    <rect x="50" y="3" width="47" height="94" fill="url(#fndR)"/>
    <rect x="3" y="3" width="94" height="47" fill="url(#fndTop)"/>
  </g>
  <g stroke-linecap="round" fill="none">
    <path d="M25 34c2.6 3.6 6.4 3.6 9 0" stroke="#fff" stroke-width="3.4"/>
    <path d="M66 34c2.6 3.6 6.4 3.6 9 0" stroke="#2f7fdc" stroke-width="3.4"/>
    <path d="M22 62c8 6.5 20 9.5 28 9.5s20-3 28-9.5" stroke="#2f7fdc" stroke-width="3.6"/>
    <path d="M22 62c8 6.5 20 9.5 28 9.5" stroke="#fff" stroke-width="3.6"/>
    <path d="M50 3v94" stroke="#1a5cb8" stroke-width=".8" opacity=".22"/>
  </g>`,

  /* ---------- 启动台：银色 + 火箭 ---------- */
  launchpad: `
  <defs>
    <linearGradient id="lpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f4f7"/><stop offset="1" stop-color="#b3b7c2"/></linearGradient>
    ${SHEEN_DEF}
  </defs>
  <rect x="3" y="3" width="94" height="94" rx="22" fill="url(#lpg)"/>
  <rect x="3" y="3" width="94" height="94" rx="22" fill="none" stroke="rgba(0,0,0,.10)" stroke-width="1"/>
  ${[
    { x: 16, y: 16, c: '#3b9dff' }, { x: 40, y: 16, c: '#34c759' }, { x: 64, y: 16, c: '#ff9f0a' },
    { x: 16, y: 40, c: '#af52de' }, { x: 40, y: 40, c: '#ff375f' }, { x: 64, y: 40, c: '#30b0c7' },
    { x: 16, y: 64, c: '#ffd60a' }, { x: 40, y: 64, c: '#ff453a' }, { x: 64, y: 64, c: '#5e5ce6' },
  ].map(tile => `<rect x="${tile.x}" y="${tile.y}" width="20" height="20" rx="5.5" fill="${tile.c}" opacity=".95"/>`).join('')}
  ${SHEEN}`,

  /* ---------- Safari：指南针 ---------- */
  safari: `
  <defs>
    <radialGradient id="sfG" cx=".5" cy=".28" r=".85"><stop offset="0" stop-color="#4fc3ff"/><stop offset="1" stop-color="#0a5fe0"/></radialGradient>
    ${SHEEN_DEF}
  </defs>
  <rect x="3" y="3" width="94" height="94" rx="22" fill="url(#sfG)"/>
  <circle cx="50" cy="50" r="36" fill="#fff"/>
  <circle cx="50" cy="50" r="36" fill="none" stroke="#d3d3d8" stroke-width=".8"/>
  <g stroke="#9a9aa2" stroke-width="1.2" stroke-linecap="round">
    <path d="M50 17v3.6M50 79.4V83M17 50h3.6M79.4 50H83
             M26.8 26.8l2.5 2.5M70.7 70.7l2.5 2.5M73.2 26.8l-2.5 2.5M29.3 70.7l-2.5 2.5"/>
  </g>
  <g>
    <path d="M69 31 45.5 45.5 31 69l23.5-14.5z" fill="#e9e9ee"/>
    <path d="M69 31 45.5 45.5 54.5 54.5z" fill="#ff3b30"/>
    <path d="M31 69l23.5-14.5L45.5 45.5z" fill="#c9c9d0"/>
  </g>
  <circle cx="50" cy="50" r="2.6" fill="#fff" stroke="#8e8e93" stroke-width=".8"/>
  ${SHEEN}`,

  /* ---------- 信息：绿底气泡 ---------- */
  messages: `
  ${sq('msg', '#6fe86a', '#0eb822')}
  <path d="M50 22c-16.5 0-29 10.6-29 23.5 0 7.7 4.3 14.4 11 18.7-.9 4.4-3.3 8.4-6.6 11.2 7-.9 13-3.6 17.2-7.2 2.4.5 4.8.8 7.4.8 16.5 0 29-10.6 29-23.5S66.5 22 50 22z" fill="#fff"/>`,

  /* ---------- 邮件：蓝底信封 ---------- */
  mail: `
  ${sq('ml', '#43b8f5', '#0a6ef2')}
  <rect x="18" y="31" width="64" height="39" rx="7" fill="#fff"/>
  <path d="M20.5 34.5 50 57l29.5-22.5" fill="none" stroke="#1189e8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M20.5 66.5 41 50M79.5 66.5 59 50" stroke="#cfe8fa" stroke-width="2.4" stroke-linecap="round"/>`,

  /* ---------- 地图：地图 + 大头针 ---------- */
  maps: `
  ${sq('mp', '#eaf4e2', '#dfe9d4')}
  <path d="M3 32c20-10 42-11 94 2V25a22 22 0 0 0-22-22H25A22 22 0 0 0 3 25z" fill="#9fd99a"/>
  <path d="M3 62c24-8 50-5 94 6v9a22 22 0 0 1-22 22H25A22 22 0 0 1 3 77z" fill="#f2d98c"/>
  <path d="M3 43c26-6 52-3 94 7v10c-42-10-68-13-94-7z" fill="#8fc6ea"/>
  <path d="M28 3 38 97M62 3l11 94" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".92"/>
  <g>
    <path d="M50 30c-8 0-14 6-14 14 0 10.5 14 25 14 25s14-14.5 14-25c0-8-6-14-14-14z" fill="#ff3b30"/>
    <circle cx="50" cy="44" r="5.2" fill="#fff"/>
  </g>`,

  /* ---------- 照片：八色花瓣 ---------- */
  photos: `
  ${sq('ph', '#ffffff', '#f2f2f5')}
  <g transform="translate(50 50)" opacity=".92">
    ${[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => {
      const colors = ['#ffb703', '#ff7a2f', '#ff3b6b', '#c840e8', '#4d6bff', '#22c1ee', '#2fd47c', '#ffd028'];
      return `<ellipse rx="8.4" ry="19" cy="-15" fill="${colors[i]}" transform="rotate(${a})" opacity=".85"/>`;
    }).join('')}
    <circle r="7" fill="#fff" opacity=".85"/>
  </g>`,

  /* ---------- FaceTime：绿底摄像机 ---------- */
  facetime: `
  ${sq('ft', '#5ce866', '#0cbe22')}
  <rect x="22" y="34" width="38" height="32" rx="8" fill="#fff"/>
  <path d="M62 45.5 78 36v28l-16-9.5z" fill="#fff"/>`,

  /* ---------- 日历（动态日期） ---------- */
  calendar: `
  ${sq('cal', '#ffffff', '#f4f4f7')}
  <path d="M3 25a22 22 0 0 1 22-22h50a22 22 0 0 1 22 22v3H3z" fill="#f23c30"/>
  <rect x="3" y="24" width="94" height="5" fill="#f23c30"/>
  <text x="50" y="21" font-size="12.5" font-weight="700" fill="#fff" text-anchor="middle"
    font-family="-apple-system,'PingFang SC',sans-serif">CAL</text>
  <text x="50" y="82" font-size="52" font-weight="200" fill="#1c1c1e" text-anchor="middle"
    font-family="-apple-system,'Helvetica Neue',sans-serif">18</text>`,

  /* ---------- 通讯录：人像 + 彩签 ---------- */
  contacts: `
  ${sq('ct', '#ffffff', '#f2f2f5')}
  <g>
    <rect x="82" y="22" width="14" height="11" rx="3" fill="#ff3b30"/>
    <rect x="82" y="35" width="14" height="11" rx="3" fill="#ff9500"/>
    <rect x="82" y="48" width="14" height="11" rx="3" fill="#ffd60a"/>
    <rect x="82" y="61" width="14" height="11" rx="3" fill="#34c759"/>
    <rect x="82" y="74" width="14" height="11" rx="3" fill="#0a84ff"/>
  </g>
  <circle cx="45" cy="40" r="13" fill="#8e8e93"/>
  <path d="M21 78c0-13.5 10.8-21 24-21s24 7.5 24 21z" fill="#8e8e93"/>`,

  /* ---------- 备忘录：黄头信纸 ---------- */
  notes: `
  ${sq('nt', '#ffffff', '#f6f6f9')}
  <path d="M3 25a22 22 0 0 1 22-22h50a22 22 0 0 1 22 22v3H3z" fill="#ffd426"/>
  <rect x="3" y="24" width="94" height="5" fill="#ffd426"/>
  <g stroke="#dcdce2" stroke-width="3.6" stroke-linecap="round">
    <path d="M22 45h56M22 59h56M22 73h34"/>
  </g>`,

  /* ---------- 提醒事项：彩点清单 ---------- */
  reminders: `
  ${sq('rm', '#ffffff', '#f6f6f9')}
  <g>
    <circle cx="26" cy="31" r="6" fill="#ff3b30"/><rect x="39" y="28.5" width="38" height="5" rx="2.5" fill="#d8d8de"/>
    <circle cx="26" cy="52" r="6" fill="#ff9500"/><rect x="39" y="49.5" width="38" height="5" rx="2.5" fill="#d8d8de"/>
    <circle cx="26" cy="73" r="6" fill="#0a84ff"/><rect x="39" y="70.5" width="38" height="5" rx="2.5" fill="#d8d8de"/>
  </g>`,

  /* ---------- 音乐：双八分音符 ---------- */
  music: `
  ${sq('mu', '#fc5c7d', '#f22d8e')}
  <g fill="#fff">
    <path d="M70 20v38.5a11 11 0 1 1-6-9.9V33.5l-22 5v28a11 11 0 1 1-6-9.9V33.8z"/>
    <path d="M42 38.5 64 33.5v6.4L42 44.9z" fill="#fff" opacity=".85"/>
  </g>`,

  /* ---------- App Store：工具构成的 A ---------- */
  appstore: `
  ${sq('as', '#1fc7ff', '#0a68f0')}
  <g stroke="#fff" stroke-width="6.4" stroke-linecap="round" fill="none">
    <path d="M32 70 48 33"/>
    <path d="M52 33 68 70"/>
    <path d="M38 55h24"/>
  </g>
  <circle cx="48" cy="31" r="3.4" fill="#fff"/>
  <circle cx="52" cy="31" r="3.4" fill="#fff"/>`,

  /* ---------- 计算器：显示屏 + 键盘 ---------- */
  calculator: `
  ${sq('cl', '#3a3a40', '#232328')}
  <rect x="15" y="15" width="70" height="19" rx="5.5" fill="#5c5c66"/>
  <rect x="18" y="18" width="42" height="13" rx="3" fill="#8e8e98" opacity=".55"/>
  <g fill="#77777f">
    <rect x="15" y="41" width="17" height="13.5" rx="4.5"/>
    <rect x="36" y="41" width="17" height="13.5" rx="4.5"/>
    <rect x="57" y="41" width="17" height="13.5" rx="4.5"/>
    <rect x="15" y="58" width="17" height="13.5" rx="4.5"/>
    <rect x="36" y="58" width="17" height="13.5" rx="4.5"/>
    <rect x="57" y="58" width="17" height="13.5" rx="4.5"/>
    <rect x="15" y="75" width="38" height="13.5" rx="4.5"/>
    <rect x="57" y="75" width="17" height="13.5" rx="4.5"/>
  </g>
  <rect x="78" y="41" width="12" height="30.5" rx="5" fill="#ff9f0a"/>
  <rect x="78" y="75" width="12" height="13.5" rx="5" fill="#ff9f0a"/>`,

  /* ---------- 终端：黑窗 + 提示符 ---------- */
  terminal: `
  ${sq('tm', '#2a2a30', '#141418')}
  <rect x="13" y="18" width="74" height="64" rx="9" fill="#0d0d11" stroke="#3c3c44" stroke-width="1.2"/>
  <path d="M13 27a9 9 0 0 1 9-9h56a9 9 0 0 1 9 9v2H13z" fill="#3c3c44"/>
  <circle cx="21" cy="23" r="1.8" fill="#ff5f57"/><circle cx="27" cy="23" r="1.8" fill="#febc2e"/><circle cx="33" cy="23" r="1.8" fill="#28c840"/>
  <path d="M25 46l11 10-11 10" stroke="#4ec9b0" stroke-width="4.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M44 66h20" stroke="#e4e4ea" stroke-width="4.6" stroke-linecap="round"/>`,

  /* ---------- 系统设置：齿轮组 ---------- */
  settings: `
  ${sq('st', '#9d9da8', '#63636d')}
  <g transform="translate(50 50)" fill="#fff">
    <g>
      <circle r="15.5" fill="none" stroke="#fff" stroke-width="7.5"/>
      ${[0, 45, 90, 135].map(a => `<rect x="-3.75" y="-24.5" width="7.5" height="13" rx="2.2" transform="rotate(${a})"/>`).join('')}
      ${[22.5, 67.5, 112.5, 157.5].map(a => `<rect x="-3.75" y="-24.5" width="7.5" height="13" rx="2.2" transform="rotate(${a})" opacity=".9"/>`).join('')}
      <circle r="6.2" fill="#8b8b94"/>
    </g>
    <g transform="translate(17 -17) scale(.52)">
      <circle r="15.5" fill="none" stroke="#fff" stroke-width="8.5"/>
      ${[0, 60, 120, 180, 240, 300].map(a => `<rect x="-4.4" y="-24.5" width="8.8" height="13" rx="2.2" transform="rotate(${a})"/>`).join('')}
      <circle r="6.6" fill="#8b8b94"/>
    </g>
  </g>`,

  /* ---------- Siri：多彩旋涡 ---------- */
  siri: `
  <defs>
    <radialGradient id="srA" cx=".35" cy=".3"><stop offset="0" stop-color="#38d9ff"/><stop offset=".55" stop-color="#6b5bff"/><stop offset="1" stop-color="#c13bff"/></radialGradient>
    <radialGradient id="srB" cx=".7" cy=".78"><stop offset="0" stop-color="#ff4fa3"/><stop offset="1" stop-color="#ff4fa3" stop-opacity="0"/></radialGradient>
    ${SHEEN_DEF}
  </defs>
  <rect x="3" y="3" width="94" height="94" rx="22" fill="url(#srA)"/>
  <rect x="3" y="3" width="94" height="94" rx="22" fill="url(#srB)"/>
  <path d="M30 56c0-13 9-22 21-22 9 0 16 5 18 13" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="4.4" stroke-linecap="round"/>
  <path d="M34 66c4 6 11 9 19 9 9 0 16-5 17-13" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3.6" stroke-linecap="round"/>
  <circle cx="66" cy="47" r="4.2" fill="#fff"/>
  ${SHEEN}`,

  /* ---------- 天气：太阳 + 云 ---------- */
  weather: `
  ${sq('wt', '#42b7f5', '#0a6ce8')}
  <circle cx="38" cy="38" r="13" fill="#ffd60a"/>
  <g stroke="#ffd60a" stroke-width="3.4" stroke-linecap="round">
    <path d="M38 17v5M38 54v5M17 38h5M54 38h5M23 23l3.5 3.5M49.5 49.5 53 53M53 23l-3.5 3.5M26.5 49.5 23 53"/>
  </g>
  <path d="M38 72a12 12 0 0 1 2.2-23.7 16 16 0 0 1 30 4.3A11 11 0 0 1 66.8 72z" fill="#fff"/>`,

  /* ---------- 股市：黑底走势 ---------- */
  stocks: `
  ${sq('sk', '#2c2c32', '#101014')}
  <polyline points="20,72 33,58 44,64 58,42 70,48 82,28" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="20,72 33,58 44,64 58,42 70,48 82,28 82,82 20,82" fill="#30d158" opacity=".16" stroke="none"/>
  <circle cx="82" cy="28" r="5.2" fill="#30d158"/>`,

  /* ---------- 活动监视器：黑底波形 ---------- */
  activity: `
  ${sq('ac', '#2c2c32', '#101014')}
  <path d="M14 58h13l7-20 11 38 9-27 6 9h26" stroke="#30d158" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M14 74h72" stroke="#48484f" stroke-width="2"/>`,

  /* ---------- Apple TV ---------- */
  tv: `
  ${sq('tv', '#2c2c32', '#0c0c10')}
  <text x="50" y="68" font-size="44" font-weight="200" fill="#fff" text-anchor="middle"
    font-family="-apple-system,'Helvetica Neue',sans-serif">tv</text>`,

  /* ---------- 播客 ---------- */
  podcast: `
  ${sq('pd', '#b45cff', '#7a1fe0')}
  <circle cx="50" cy="34" r="10.5" fill="#fff"/>
  <path d="M39 58a11 11 0 0 1 22 0v12H39z" fill="#fff"/>
  <path d="M28 64a22 22 0 0 1 44 0v10H28z" fill="#fff" opacity=".5"/>`,

  /* ---------- 图书 ---------- */
  books: `
  ${sq('bk', '#ffb02e', '#f28c0a')}
  <path d="M22 28h28a12 12 0 0 1 12 12v34H34a12 12 0 0 0-12 12z" fill="#fff"/>
  <path d="M62 40a12 12 0 0 0-12-12h-2v46h14z" fill="#ffe8bf"/>
  <path d="M30 40h18M30 50h18" stroke="#f2b45c" stroke-width="2.6" stroke-linecap="round"/>`,

  /* ---------- 家庭 ---------- */
  home: `
  ${sq('hm', '#ffb340', '#f2820a')}
  <path d="M20 52 50 26l30 26v21a5 5 0 0 1-5 5H25a5 5 0 0 1-5-5z" fill="#fff"/>
  <rect x="42" y="58" width="16" height="20" rx="3" fill="#f2a03f"/>`,

  /* ---------- Keynote 文稿 ---------- */
  pages: `
  ${sq('pg', '#ffffff', '#f2f2f5')}
  <rect x="18" y="22" width="64" height="50" rx="6" fill="#f2a03f"/>
  <rect x="18" y="22" width="64" height="14" rx="6" fill="#f28c0a"/>
  <g fill="#fff">
    <rect x="28" y="48" width="8" height="16" rx="2"/>
    <rect x="40" y="42" width="8" height="22" rx="2"/>
    <rect x="52" y="52" width="8" height="12" rx="2"/>
    <rect x="64" y="38" width="8" height="26" rx="2"/>
  </g>
  <rect x="34" y="77" width="32" height="5" rx="2.5" fill="#c9c9d0"/>`,

  /* ---------- 语音备忘录 ---------- */
  voice: `
  ${sq('vc', '#2c2c32', '#0c0c10')}
  <g fill="#ff453a">
    <rect x="18" y="46" width="5" height="10" rx="2.5"/>
    <rect x="28" y="38" width="5" height="26" rx="2.5"/>
    <rect x="38" y="26" width="5" height="50" rx="2.5"/>
    <rect x="48" y="34" width="5" height="34" rx="2.5"/>
    <rect x="58" y="28" width="5" height="46" rx="2.5"/>
    <rect x="68" y="40" width="5" height="22" rx="2.5"/>
    <rect x="78" y="46" width="5" height="10" rx="2.5"/>
  </g>`,

  /* ---------- 新闻 ---------- */
  news: `
  ${sq('nw', '#ffffff', '#f2f2f5')}
  <path d="M22 26h20l16 22V26h20v48H58L42 52v22H22z" fill="#ff3b30"/>`,

  /* ---------- 国际象棋 ---------- */
  chess: `
  ${sq('ch', '#f2ece0', '#d9cfbc')}
  <path d="M42 22h16v9l-5.5 8.5 11 17.5H36.5l11-17.5L42 31z" fill="#2c2c32"/>
  <rect x="34" y="61" width="32" height="9" rx="3.5" fill="#2c2c32"/>
  <rect x="29" y="74" width="42" height="9" rx="4.5" fill="#2c2c32"/>`,

  /* ---------- 预览 ---------- */
  preview: `
  ${sq('pv', '#5ec8fa', '#1a8fe8')}
  <rect x="22" y="24" width="56" height="44" rx="6" fill="#fff"/>
  <circle cx="38" cy="38" r="5.5" fill="#ffd60a"/>
  <path d="M28 62l14-17 10 10 8-8 12 15z" fill="#34c759"/>
  <g>
    <circle cx="62" cy="62" r="12" fill="none" stroke="#2c2c32" stroke-width="5"/>
    <path d="M70 70l10 10" stroke="#2c2c32" stroke-width="6" stroke-linecap="round"/>
  </g>`,

  /* ---------- 文本编辑 ---------- */
  textedit: `
  ${sq('te', '#ffffff', '#f2f2f5')}
  <g stroke="#c9c9d0" stroke-width="3.6" stroke-linecap="round">
    <path d="M22 34h56M22 47h56M22 60h40M22 73h28"/>
  </g>
  <path d="M60 78l22-22 7 7-22 22-9 2z" fill="#ff9500"/>`,

  /* ---------- 便签 ---------- */
  stickynotes: `
  ${sq('sn', '#ffe14d', '#f2c40a')}
  <path d="M20 24h60v38L62 80H20z" fill="#fff8c8"/>
  <path d="M80 62H62v18z" fill="#e8d47c"/>
  <path d="M30 38h40M30 50h30" stroke="#d8c96c" stroke-width="3" stroke-linecap="round"/>`,

  /* ---------- 磁盘工具 ---------- */
  diskutil: `
  ${sq('du', '#b9b9c2', '#8b8b94')}
  <circle cx="50" cy="50" r="27" fill="#e2e2e8"/>
  <circle cx="50" cy="50" r="21" fill="#c9c9d2"/>
  <circle cx="50" cy="50" r="7" fill="#8b8b94"/>
  <circle cx="50" cy="50" r="3" fill="#e2e2e8"/>`,

  /* ---------- 废纸篓（无底座） ---------- */
  trash: `
  <defs>
    <linearGradient id="trBody" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#c8c8d0"/><stop offset=".5" stop-color="#eeeef2"/><stop offset="1" stop-color="#b8b8c2"/>
    </linearGradient>
  </defs>
  <path d="M28 32h44l-4.2 50a7.5 7.5 0 0 1-7.5 6.8H39.7a7.5 7.5 0 0 1-7.5-6.8z" fill="url(#trBody)" stroke="#9a9aa4" stroke-width="1.6"/>
  <rect x="21" y="24" width="58" height="9.5" rx="4.75" fill="#d2d2da" stroke="#9a9aa4" stroke-width="1.6"/>
  <path d="M41 24v-4a5.5 5.5 0 0 1 5.5-5.5h7A5.5 5.5 0 0 1 59 20v4" stroke="#9a9aa4" stroke-width="3" fill="none"/>
  <g stroke="#a8a8b2" stroke-width="3" stroke-linecap="round">
    <path d="M42 43v32M50 43v32M58 43v32"/>
  </g>`,

  /* ---------- 内置磁盘（Macintosh HD） ---------- */
  drive: `
  <defs>
    <linearGradient id="drvG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef0f4"/><stop offset="1" stop-color="#b7bcc7"/></linearGradient>
    <linearGradient id="drvTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe3ea"/></linearGradient>
  </defs>
  <rect x="10" y="26" width="80" height="48" rx="9" fill="url(#drvG)" stroke="rgba(0,0,0,.18)" stroke-width="1"/>
  <rect x="10" y="26" width="80" height="16" rx="9" fill="url(#drvTop)" opacity=".9"/>
  <rect x="18" y="52" width="34" height="3.5" rx="1.75" fill="rgba(0,0,0,.14)"/>
  <rect x="18" y="60" width="22" height="3.5" rx="1.75" fill="rgba(0,0,0,.10)"/>
  <circle cx="76" cy="58" r="3.2" fill="#2ecc71"/>
  <rect x="10" y="26" width="80" height="48" rx="9" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1"/>`,

  /* ---------- 文件夹 ---------- */  folder: `
  <defs>
    <linearGradient id="fdB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ec5f8"/><stop offset="1" stop-color="#37a3ef"/></linearGradient>
    <linearGradient id="fdF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ad4fb"/><stop offset="1" stop-color="#5cb6f2"/></linearGradient>
  </defs>
  <path d="M10 26a7 7 0 0 1 7-7h19l7 8h40a7 7 0 0 1 7 7v12H10z" fill="url(#fdB)"/>
  <path d="M10 42h80v36a7 7 0 0 1-7 7H17a7 7 0 0 1-7-7z" fill="url(#fdF)"/>`,

  /* ---------- 文件 ---------- */
  file: `
  <defs><linearGradient id="flP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eeeef3"/></linearGradient></defs>
  <path d="M18 8h38l24 24v58a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6z" fill="url(#flP)" stroke="#c7c7cd" stroke-width="1.6"/>
  <path d="M56 8l24 24H62a6 6 0 0 1-6-6z" fill="#dfe2ea"/>`,

  /* ---------- 媒体小图标（访达用） ---------- */
  image: `
  <defs><linearGradient id="imP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eeeef3"/></linearGradient></defs>
  <path d="M18 8h38l24 24v58a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6z" fill="url(#imP)" stroke="#c7c7cd" stroke-width="1.6"/>
  <circle cx="34" cy="42" r="6.5" fill="#ffd60a"/>
  <path d="M20 78l16-19 11 11 8-8 15 16z" fill="#34c759"/>`,

  audio: `
  <defs><linearGradient id="auP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eeeef3"/></linearGradient></defs>
  <path d="M18 8h38l24 24v58a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6z" fill="url(#auP)" stroke="#c7c7cd" stroke-width="1.6"/>
  <path d="M60 40v28a9 9 0 1 1-5.4-8.2V47l-16 3.4v22a9 9 0 1 1-5.4-8.2V45z" fill="#ff2d55"/>`,
};

/* 统一包裹 <svg> 根元素（模板本身只写图形内容） */
Object.keys(window.Icons).forEach(k => {
  const v = window.Icons[k];
  if (typeof v === 'string' && !v.includes('<svg')) {
    window.Icons[k] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${v}</svg>`;
  }
});

/* 生成 dock / launchpad 用小图标 */
/* ---------- 真实 macOS 27 应用图标（PNG 资源） ----------
   来源：zagnut531/macOS-27-Icons（从 macOS 27 系统导出的应用图标），
   已缩放到 256px 存放在 assets/icons/。缺失的键继续使用上面的手绘 SVG 兜底。 */
window.Icons.png = {
  finder: 'finder', safari: 'safari', mail: 'mail', messages: 'messages', maps: 'maps',
  photos: 'photos', facetime: 'facetime', contacts: 'contacts', notes: 'notes',
  reminders: 'reminders', music: 'music', weather: 'weather', stocks: 'stocks',
  calculator: 'calculator', settings: 'settings', siri: 'siri', appstore: 'appstore',
  books: 'books', podcast: 'podcast', tv: 'tv', home: 'home', voice: 'voice',
  chess: 'chess', preview: 'preview', textedit: 'textedit', stickynotes: 'stickynotes',
  pages: 'pages', news: 'news', terminal: 'terminal', activity: 'activity',
  diskutil: 'diskutil',
};

/* 每个图标实例使用独立的渐变/defs id。
   原因：dock 和启动台会同时渲染同一份 SVG（例如日历的 #cal 渐变），
   重复 id 时 url(#cal) 可能解析到启动台里那份；启动台隐藏后其资源被回收，
   dock 图标的渐变背景就画不出来（表现为只剩红色横幅和数字、白底消失）。 */
let __iconSeq = 0;
function uniqueSvgIds(html) {
  if (typeof html !== 'string' || html.indexOf('id="') < 0) return html;
  __iconSeq += 1;
  const map = {};
  const suffix = '_' + __iconSeq;
  let out = html.replace(/\bid="([^"]+)"/g, (m, id) => {
    const next = id + suffix;
    map[id] = next;
    return `id="${next}"`;
  });
  out = out.replace(/url\(#([^)]+)\)/g, (m, id) => (map[id] ? `url(#${map[id]})` : m));
  out = out.replace(/href="#([^"]+)"/g, (m, id) => (map[id] ? `href="#${map[id]}"` : m));
  return out;
}

/* 生成 dock / launchpad 用小图标 */
window.Icons.get = (name) => {
  // 日历动态显示今天（真实 macOS 的日历图标会显示当天日期）
  if (name === 'calendar') {
    const now = new Date();
    const week = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][now.getDay()];
    return uniqueSvgIds(window.Icons.calendar
      .replace('>CAL<', `>${week}<`)
      .replace('>18<', `>${now.getDate()}<`));
  }
  if (window.Icons.png && window.Icons.png[name]) {
    return `<img class="app-icon-img" src="assets/icons/${window.Icons.png[name]}.png" alt="" draggable="false">`;
  }
  return uniqueSvgIds(window.Icons[name] || window.Icons.file);
};
