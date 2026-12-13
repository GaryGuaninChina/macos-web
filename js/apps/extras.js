/* ===== apps/extras.js — 天气 / 股市 / App Store / 活动监视器 ===== */
window.Apps = window.Apps || {};

(() => {
  /* ------------------------------------------------------------------
   * 作用域样式（ex-*）：这些应用全部由 JS 内联样式构建，动效/暗色/hover
   * 统一放在本文件的样式表里，只作用于本文件创建的界面。
   * 设计基准：_macos_qa/POLISH-SPEC.md（卡片 10-15px 圆角、发丝线、
   * 100-250ms、var(--ease-standard) / var(--ease-out)）。
   * ------------------------------------------------------------------ */
  if (!document.getElementById('ex-polish-style')) {
    const tag = document.createElement('style');
    tag.id = 'ex-polish-style';
    tag.textContent = `
/* ============ 公用 ============ */
.ex-in { animation: exFadeUp 320ms var(--ease-out) both; }
@keyframes exFadeUp { from { opacity: 0; transform: translateY(7px); } to { opacity: 1; transform: none; } }
.ex-chart-in { animation: exChartIn 260ms var(--ease-out) both; }
@keyframes exChartIn { from { opacity: 0; transform: translateY(5px) scale(.995); } to { opacity: 1; transform: none; } }

/* ============ 天气 ============ */
.ex-wx { display: flex; height: 100%; font-size: 13px; }
.ex-wx-side {
  width: 186px; flex: none; overflow-y: auto; padding: 12px 9px; color: #fff;
  background: linear-gradient(180deg, rgba(34,39,58,.94), rgba(21,24,38,.97));
  border-right: .5px solid rgba(255,255,255,.1);
}
.ex-wx-side-title {
  font-size: 10.5px; font-weight: 700; letter-spacing: .7px; opacity: .55;
  padding: 6px 10px 8px;
}
.ex-wx-city {
  display: flex; align-items: center; gap: 8px; padding: 9px 10px;
  border-radius: 10px; cursor: pointer; margin-bottom: 2px;
  transition: background-color 140ms var(--ease-standard);
}
.ex-wx-city:hover { background: rgba(255,255,255,.1); }
.ex-wx-city.active { background: rgba(255,255,255,.19); box-shadow: inset 0 0 0 .5px rgba(255,255,255,.14); }
.ex-wx-city-name { font-size: 12px; opacity: .9; width: 44px; flex: none; }
.ex-wx-city-temp {
  margin-left: auto; font-size: 20px; font-weight: 300; font-variant-numeric: tabular-nums;
}
.ex-wx-main {
  flex: 1; overflow-y: auto; color: #fff; min-width: 0;
  background: linear-gradient(170deg, #3f83d6, #5aa2e8 45%, #9ccaf4);
}
html.dark-mode .ex-wx-main { background: linear-gradient(170deg, #0e2542, #14395f 48%, #1d4a73); }
.ex-wx-hero {
  position: relative; padding: 32px 20px 16px; display: flex;
  flex-direction: column; align-items: center; gap: 3px;
}
.ex-wx-unit {
  position: absolute; top: 13px; right: 15px; display: flex; gap: 2px; padding: 2px;
  border-radius: 9px; background: rgba(255,255,255,.18);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
}
.ex-wx-unit button {
  padding: 3px 10px; border-radius: 7px; font-size: 12px; color: #fff; opacity: .78;
  transition: background-color 140ms var(--ease-standard), color 140ms var(--ease-standard), opacity 140ms var(--ease-standard);
}
.ex-wx-unit button:hover { opacity: 1; background: rgba(255,255,255,.14); }
.ex-wx-unit button:active { transform: scale(.96); }
.ex-wx-unit button.on {
  background: rgba(255,255,255,.92); color: #1c3c6e; opacity: 1; font-weight: 700;
}
.ex-wx-city-label { font-size: 18px; font-weight: 600; letter-spacing: .2px; }
.ex-wx-temp {
  font-size: 84px; font-weight: 200; line-height: 1.03; letter-spacing: -2px;
  font-variant-numeric: tabular-nums;
}
.ex-wx-desc { font-size: 16px; opacity: .94; }
.ex-wx-range { font-size: 13.5px; opacity: .82; font-variant-numeric: tabular-nums; }
.ex-wx-card {
  margin: 4px 15px 11px; padding: 12px 14px; border-radius: 15px;
  background: rgba(255,255,255,.16); border: 1px solid rgba(255,255,255,.18);
  backdrop-filter: blur(20px) saturate(150%); -webkit-backdrop-filter: blur(20px) saturate(150%);
}
html.dark-mode .ex-wx-card { background: rgba(255,255,255,.075); border-color: rgba(255,255,255,.1); }
.ex-wx-card-title {
  font-size: 10.5px; font-weight: 600; letter-spacing: .7px; opacity: .7; margin-bottom: 9px;
}
.ex-wx-hours { display: flex; gap: 4px; overflow-x: auto; padding-bottom: 2px; }
.ex-wx-hours::-webkit-scrollbar { height: 5px; }
.ex-wx-hour {
  display: flex; flex-direction: column; align-items: center; gap: 6px;
  min-width: 54px; padding: 7px 0; border-radius: 11px;
  transition: background-color 140ms var(--ease-standard);
}
.ex-wx-hour:hover { background: rgba(255,255,255,.12); }
.ex-wx-hour.now { background: rgba(255,255,255,.16); }
.ex-wx-hour-t { font-size: 11px; opacity: .82; }
.ex-wx-hour-i { font-size: 21px; line-height: 1; }
.ex-wx-hour-v { font-size: 15px; font-weight: 500; font-variant-numeric: tabular-nums; }
.ex-wx-day {
  display: flex; align-items: center; gap: 10px; padding: 5px 4px; border-radius: 8px;
  transition: background-color 140ms var(--ease-standard);
}
.ex-wx-day:hover { background: rgba(255,255,255,.09); }
.ex-wx-day-name { width: 48px; flex: none; font-size: 13px; }
.ex-wx-day-ico { width: 26px; flex: none; text-align: center; font-size: 18px; }
.ex-wx-day-lo, .ex-wx-day-hi {
  width: 32px; flex: none; font-size: 13px; opacity: .84; font-variant-numeric: tabular-nums;
}
.ex-wx-day-lo { text-align: right; }
.ex-wx-bar {
  flex: 1; height: 5px; border-radius: 3px; background: rgba(255,255,255,.2);
  position: relative; overflow: hidden; min-width: 40px;
}
.ex-wx-bar span { position: absolute; top: 0; bottom: 0; border-radius: 3px; }
.ex-wx-grid {
  margin: 0 15px 22px; display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px;
}
.ex-wx-detail {
  padding: 12px 14px; border-radius: 14px; background: rgba(255,255,255,.14);
  border: 1px solid rgba(255,255,255,.16);
  transition: background-color 140ms var(--ease-standard);
}
html.dark-mode .ex-wx-detail { background: rgba(255,255,255,.07); border-color: rgba(255,255,255,.1); }
.ex-wx-detail:hover { background: rgba(255,255,255,.2); }
html.dark-mode .ex-wx-detail:hover { background: rgba(255,255,255,.12); }
.ex-wx-detail-k { font-size: 10.5px; letter-spacing: .4px; opacity: .72; }
.ex-wx-detail-v {
  font-size: 20px; font-weight: 500; margin-top: 5px; font-variant-numeric: tabular-nums;
}

/* ============ 股市 ============ */
.ex-stk { display: flex; height: 100%; background: #1c1c1e; color: #fff; font-size: 13px; }
.ex-stk ::selection { background: rgba(10,132,255,.42); }
.ex-stk-side {
  width: 236px; flex: none; overflow-y: auto; padding: 10px 9px; position: relative;
  background: rgba(28,28,32,.97); border-right: .5px solid rgba(255,255,255,.1);
}
.ex-stk-head { display: flex; align-items: center; padding: 4px 9px 10px; }
.ex-stk-title { font-size: 17px; font-weight: 700; letter-spacing: -.2px; }
.ex-stk-add {
  margin-left: auto; width: 24px; height: 24px; border-radius: 7px;
  background: rgba(255,255,255,.12); color: #fff; font-size: 15px; line-height: 1;
  display: flex; align-items: center; justify-content: center;
  transition: background-color 140ms var(--ease-standard), transform 90ms var(--ease-standard);
}
.ex-stk-add:hover { background: rgba(255,255,255,.2); }
.ex-stk-add:active { transform: scale(.94); }
.ex-stk-row {
  display: flex; align-items: center; gap: 9px; padding: 9px 10px; border-radius: 10px;
  cursor: pointer; margin-bottom: 2px;
  transition: background-color 140ms var(--ease-standard);
}
.ex-stk-row:hover { background: rgba(255,255,255,.07); }
.ex-stk-row.active { background: rgba(255,255,255,.14); }
.ex-stk-sym { font-size: 12.5px; font-weight: 700; letter-spacing: .1px; }
.ex-stk-name { font-size: 10px; opacity: .55; margin-top: 1px; }
.ex-stk-spark { flex: none; width: 54px; height: 26px; }
.ex-stk-quote { margin-left: auto; text-align: right; font-variant-numeric: tabular-nums; }
.ex-stk-price { font-size: 12.5px; font-weight: 600; }
.ex-stk-chg {
  display: inline-block; margin-top: 2px; padding: 1px 6px; border-radius: 5px;
  font-size: 10.5px; font-weight: 600;
}
/* 自选股：行内移除按钮（hover 出现）/ 右键移除 */
.ex-stk-row { position: relative; padding-right: 20px; }
.ex-stk-row .ex-stk-quote { margin-right: 2px; }
.ex-stk-rm {
  position: absolute; top: 50%; right: 2px; transform: translateY(-50%);
  width: 18px; height: 18px; border-radius: 50%; font-size: 12px; line-height: 1;
  display: flex; align-items: center; justify-content: center;
  background: rgba(255,255,255,.14); color: rgba(255,255,255,.82);
  opacity: 0; pointer-events: none;
  transition: opacity 140ms var(--ease-standard), background-color 140ms var(--ease-standard), transform 90ms var(--ease-standard);
}
.ex-stk-row:hover .ex-stk-rm { opacity: 1; pointer-events: auto; }
.ex-stk-rm:hover { background: rgba(255,69,58,.82); color: #fff; }
.ex-stk-rm:active { transform: translateY(-50%) scale(.9); }
.ex-stk-empty { padding: 28px 12px; text-align: center; font-size: 11.5px; line-height: 1.6; opacity: .55; }
/* 添加自选股面板 */
.ex-stk-addpanel {
  position: absolute; top: 44px; left: 9px; right: 9px; z-index: 30;
  padding: 8px; border-radius: 12px;
  background: rgba(44,44,50,.985); border: .5px solid rgba(255,255,255,.16);
  box-shadow: 0 20px 44px rgba(0,0,0,.55), inset 0 .5px 0 rgba(255,255,255,.12);
  animation: exAddIn 170ms var(--ease-out) both;
}
@keyframes exAddIn { from { opacity: 0; transform: translateY(-5px) scale(.98); } to { opacity: 1; transform: none; } }
.ex-stk-addhead {
  display: flex; align-items: center; padding: 0 2px 7px;
  font-size: 11px; font-weight: 700; letter-spacing: .3px; color: rgba(255,255,255,.62);
}
.ex-stk-addclose {
  margin-left: auto; width: 18px; height: 18px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; color: rgba(255,255,255,.8); background: rgba(255,255,255,.12);
  transition: background-color 140ms var(--ease-standard);
}
.ex-stk-addclose:hover { background: rgba(255,255,255,.24); }
.ex-stk-addsearch {
  width: 100%; height: 28px; border-radius: 8px; padding: 0 9px; margin-bottom: 6px;
  background: rgba(255,255,255,.1); border: .5px solid rgba(255,255,255,.16);
  color: #fff; font-size: 12px; outline: none;
  transition: border-color 140ms var(--ease-standard), background-color 140ms var(--ease-standard);
}
.ex-stk-addsearch::placeholder { color: rgba(255,255,255,.42); }
.ex-stk-addsearch:focus { background: rgba(255,255,255,.15); border-color: rgba(10,132,255,.7); }
.ex-stk-addlist { max-height: 214px; overflow-y: auto; display: flex; flex-direction: column; gap: 2px; }
.ex-stk-opt {
  display: flex; align-items: center; gap: 8px; padding: 7px 8px; border-radius: 8px;
  cursor: pointer; transition: background-color 140ms var(--ease-standard);
}
.ex-stk-opt:hover { background: rgba(255,255,255,.1); }
.ex-stk-opt-sym { width: 54px; flex: none; font-weight: 700; font-size: 11.5px; }
.ex-stk-opt-name {
  flex: 1; min-width: 0; font-size: 11px; opacity: .72;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.ex-stk-opt-add { font-size: 10.5px; color: #6ea8ff; flex: none; }
.ex-stk-addempty { padding: 16px 8px; text-align: center; font-size: 11px; opacity: .5; }
.ex-stk-main { flex: 1; overflow-y: auto; padding: 22px 26px 26px; min-width: 0; }
.ex-stk-top { display: flex; align-items: flex-end; gap: 13px; }
.ex-stk-sym-label { font-size: 11.5px; letter-spacing: 1.2px; opacity: .55; }
.ex-stk-name-big { font-size: 26px; font-weight: 700; margin-top: 3px; letter-spacing: -.3px; }
.ex-stk-badge {
  margin-left: auto; padding: 5px 12px; border-radius: 9px;
  font-size: 12.5px; font-weight: 600; font-variant-numeric: tabular-nums;
}
.ex-stk-big-price {
  font-size: 52px; font-weight: 200; margin: 10px 0 3px; letter-spacing: -1.5px;
  font-variant-numeric: tabular-nums;
}
.ex-stk-sub { font-size: 11.5px; opacity: .5; }
.ex-stk-chart {
  position: relative; margin: 16px 0; height: 224px; border-radius: 13px;
  overflow: hidden; background: rgba(255,255,255,.05);
  border: .5px solid rgba(255,255,255,.07);
}
.ex-stk-chart svg { display: block; width: 100%; height: 100%; }
.ex-stk-dot {
  position: absolute; width: 7px; height: 7px; border-radius: 50%;
  transform: translate(-50%,-50%);
}
.ex-stk-ranges { display: flex; gap: 6px; margin-bottom: 16px; flex-wrap: wrap; }
.ex-range {
  padding: 5px 12px; border-radius: 8px; font-size: 11.5px;
  color: rgba(255,255,255,.85); background: rgba(255,255,255,.07);
  transition: background-color 140ms var(--ease-standard), color 140ms var(--ease-standard), transform 90ms var(--ease-standard);
}
.ex-range:hover { background: rgba(255,255,255,.14); }
.ex-range:active { transform: scale(.96); }
.ex-range.on { background: rgba(255,255,255,.92); color: #1c1c1e; font-weight: 600; }
.ex-stk-stats {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(148px, 1fr)); gap: 9px;
}
.ex-stk-stat {
  padding: 12px 14px; border-radius: 11px; background: rgba(255,255,255,.055);
  border: .5px solid rgba(255,255,255,.06);
  transition: background-color 140ms var(--ease-standard);
}
.ex-stk-stat:hover { background: rgba(255,255,255,.1); }
.ex-stk-stat-k { font-size: 10.5px; opacity: .55; }
.ex-stk-stat-v {
  font-size: 16.5px; font-weight: 600; margin-top: 4px; font-variant-numeric: tabular-nums;
}

/* ============ App Store ============ */
.ex-as {
  --ex-hair: rgba(0,0,0,.1);
  --ex-hair-soft: rgba(0,0,0,.07);
  --ex-field: rgba(0,0,0,.045);
  --ex-hover: rgba(0,0,0,.045);
  --ex-card: #fff;
  display: flex; flex-direction: column; height: 100%;
  background: var(--win-bg); color: var(--text-main); font-size: 13px;
}
html.dark-mode .ex-as {
  --ex-hair: rgba(255,255,255,.1);
  --ex-hair-soft: rgba(255,255,255,.07);
  --ex-field: rgba(255,255,255,.08);
  --ex-hover: rgba(255,255,255,.07);
  --ex-card: #2c2c30;
}
.ex-as-main { padding: 20px 26px 30px; overflow-y: auto; flex: 1; }
.ex-as-top { display: flex; gap: 10px; align-items: center; margin-bottom: 14px; }
.ex-as-search {
  flex: 1; max-width: 320px; height: 30px; border-radius: 8px;
  border: .5px solid var(--ex-hair); background: var(--ex-field);
  padding: 0 12px; font-size: 12.5px; color: var(--text-main); outline: none;
  transition: border-color 150ms var(--ease-standard), background-color 150ms var(--ease-standard), box-shadow 150ms var(--ease-standard);
}
.ex-as-search:focus {
  border-color: var(--accent); background: transparent;
  box-shadow: 0 0 0 3px rgba(10,132,255,.16);
}
.ex-as-search::placeholder { color: var(--text-sec); opacity: .75; }
.ex-as-chips { display: flex; gap: 7px; flex-wrap: wrap; margin-bottom: 18px; }
.ex-as-chip {
  padding: 4px 12px; border-radius: 11px; font-size: 12px; color: var(--text-main);
  background: var(--ex-field);
  transition: background-color 140ms var(--ease-standard), color 140ms var(--ease-standard), transform 90ms var(--ease-standard);
}
.ex-as-chip:hover { background: var(--ex-hover); }
.ex-as-chip:active { transform: scale(.96); }
.ex-as-chip.on { background: var(--accent); color: #fff; font-weight: 600; }
.ex-as-banner {
  position: relative; overflow: hidden; height: 168px; border-radius: 16px;
  padding: 22px 26px; margin-bottom: 22px; color: #fff;
  background: linear-gradient(135deg, #4a3aff, #a64bff 55%, #ff4b9e);
  display: flex; flex-direction: column; justify-content: center; gap: 7px;
  box-shadow: 0 10px 28px rgba(74,58,255,.22);
}
.ex-as-banner::after {
  content: ""; position: absolute; right: -60px; top: -80px; width: 260px; height: 260px;
  border-radius: 50%; background: radial-gradient(circle, rgba(255,255,255,.24), transparent 62%);
  pointer-events: none;
}
.ex-as-banner-k { font-size: 11px; letter-spacing: 1.5px; opacity: .85; }
.ex-as-banner-t { font-size: 27px; font-weight: 700; letter-spacing: -.3px; }
.ex-as-banner-d { font-size: 13px; opacity: .9; }
.ex-as-banner-btn {
  align-self: flex-start; margin-top: 6px; padding: 7px 19px; border-radius: 16px;
  background: #fff; color: #7a3aff; font-size: 12.5px; font-weight: 600;
  box-shadow: 0 2px 8px rgba(0,0,0,.16);
  transition: transform 140ms var(--ease-standard), box-shadow 140ms var(--ease-standard);
}
.ex-as-banner-btn:hover { transform: translateY(-1px); box-shadow: 0 5px 14px rgba(0,0,0,.22); }
.ex-as-banner-btn:active { transform: scale(.96); }
/* liquid-glass.css 的 .win-body .ex-as-banner 会用玻璃底覆盖渐变，这里按本应用作用域恢复 */
.ex-as .ex-as-banner {
  background: linear-gradient(135deg, #4a3aff, #a64bff 55%, #ff4b9e);
  color: #fff;
  box-shadow: 0 10px 28px rgba(74,58,255,.22);
}
html.dark-mode .ex-as .ex-as-banner {
  background: linear-gradient(135deg, #3a2cd0, #8a3ad6 55%, #d13a80);
  color: #fff;
  box-shadow: 0 10px 28px rgba(0,0,0,.4);
}
.ex-as-section {
  display: flex; align-items: baseline; gap: 9px; margin-bottom: 12px;
}
.ex-as-h2 { font-size: 19px; font-weight: 700; letter-spacing: -.2px; color: var(--text-main); }
.ex-as-count { font-size: 11.5px; color: var(--text-sec); }
.ex-as-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px;
}
.ex-as-card {
  display: flex; gap: 12px; align-items: center; padding: 13px 15px; border-radius: 14px;
  background: var(--ex-card); border: .5px solid var(--ex-hair); cursor: pointer;
  transition: transform 160ms var(--ease-standard), box-shadow 160ms var(--ease-standard), background-color 160ms var(--ease-standard);
}
.ex-as-card:hover { transform: translateY(-1px); box-shadow: 0 6px 18px rgba(0,0,0,.1); }
html.dark-mode .ex-as-card:hover { box-shadow: 0 6px 18px rgba(0,0,0,.5); }
.ex-as-card:active { transform: scale(.99); }
.ex-as-icon {
  width: 52px; height: 52px; border-radius: 13px; flex: none;
  display: flex; align-items: center; justify-content: center; font-size: 24px;
  box-shadow: inset 0 .5px 0 rgba(255,255,255,.4), 0 2px 6px rgba(0,0,0,.18);
}
.ex-as-info { flex: 1; min-width: 0; }
.ex-as-name { font-size: 13.5px; font-weight: 700; color: var(--text-main); }
.ex-as-desc {
  font-size: 11px; color: var(--text-sec); margin-top: 2px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.ex-as-meta { font-size: 10px; color: var(--text-sec); margin-top: 3px; opacity: .7; }
.ex-as-get {
  flex: none; padding: 4px 15px; border-radius: 13px; font-size: 12px; font-weight: 700;
  color: var(--accent); background: rgba(10,132,255,.12);
  transition: background-color 140ms var(--ease-standard), color 140ms var(--ease-standard), transform 90ms var(--ease-standard);
}
.ex-as-get:hover { background: rgba(10,132,255,.22); }
.ex-as-get:active { transform: scale(.95); }
.ex-as-get.installing {
  display: flex; align-items: center; gap: 6px; padding: 4px 12px;
  color: var(--text-sec); background: var(--ex-field);
}
.ex-as-spin {
  width: 11px; height: 11px; border-radius: 50%;
  border: 1.6px solid rgba(120,120,128,.32); border-top-color: var(--accent);
  animation: exSpin .7s linear infinite;
}
@keyframes exSpin { to { transform: rotate(360deg); } }
.ex-as-get.open { color: #fff; background: var(--accent); }
.ex-as-empty {
  display: none; padding: 46px 0; text-align: center; font-size: 13px; color: var(--text-sec);
}

/* ============ 活动监视器 ============ */
.ex-am {
  --ex-hair: rgba(0,0,0,.1);
  --ex-hair-soft: rgba(0,0,0,.07);
  --ex-field: rgba(0,0,0,.045);
  --ex-hover: rgba(0,0,0,.045);
  --ex-card: #fff;
  display: flex; flex-direction: column; height: 100%;
  background: var(--win-bg); color: var(--text-main); font-size: 13px;
}
html.dark-mode .ex-am {
  --ex-hair: rgba(255,255,255,.1);
  --ex-hair-soft: rgba(255,255,255,.07);
  --ex-field: rgba(255,255,255,.08);
  --ex-hover: rgba(255,255,255,.07);
  --ex-card: #2c2c30;
}
.ex-am-toolbar { display: flex; align-items: center; gap: 9px; padding: 11px 16px 0; }
.ex-am-toolbar .mac-seg button {
  transition: color 140ms var(--ease-standard), background-color 140ms var(--ease-standard);
}
.ex-am-toolbar .mac-seg button:hover:not(.on) { background: var(--hover-tint); }
.ex-am-toolbar .win-tool-btn { transition: background-color 140ms var(--ease-standard); }
.ex-am-graphs { padding: 12px 16px 4px; display: flex; gap: 12px; }
.ex-am-card {
  flex: 1; min-width: 0; padding: 11px 14px 9px; border-radius: 12px;
  background: var(--ex-card); border: .5px solid var(--ex-hair);
  transition: background-color 140ms var(--ease-standard);
}
.ex-am-card-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.ex-am-card-title {
  font-size: 10.5px; color: var(--text-sec); font-weight: 700; letter-spacing: .4px;
}
.ex-am-card-value {
  font-size: 18px; font-weight: 700; color: var(--text-main); font-variant-numeric: tabular-nums;
}
.ex-am-tablewrap { flex: 1; overflow-y: auto; padding: 3px 14px 12px; }
.ex-am-table {
  border-radius: 10px; overflow: hidden;
  border: .5px solid var(--ex-hair); background: var(--ex-card);
}
.ex-am-thead {
  display: flex; padding: 7px 13px; font-size: 10.5px; font-weight: 700;
  color: var(--text-sec); background: var(--ex-field); letter-spacing: .3px;
  border-bottom: .5px solid var(--ex-hair-soft);
}
.ex-am-row {
  display: flex; padding: 6px 13px; font-size: 12px; color: var(--text-main);
  border-bottom: .5px solid var(--ex-hair-soft); cursor: default;
  transition: background-color 120ms var(--ease-standard);
}
.ex-am-row:last-child { border-bottom: none; }
.ex-am-row:hover { background: var(--ex-hover); }
.ex-am-row.sel { background: rgba(10,132,255,.16); }
.ex-am-cell {
  min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  font-variant-numeric: tabular-nums; padding-right: 6px;
}
.ex-am-status {
  height: 26px; flex: none; border-top: .5px solid var(--ex-hair);
  font-size: 11px; color: var(--text-sec); display: flex; align-items: center;
  gap: 18px; padding: 0 15px; overflow: hidden; white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
`;
    document.head.appendChild(tag);
  }

  /* ------------------------------------------------------------------
   * AppKit 覆写层：在 app-solid / liquid-glass / macos-apps 之后注入，
   * 用与共享层相同（或更高）选择器权重 + 更晚的插入顺序把天气 / 股市 /
   * App Store / 活动监视器 收敛到真实 macOS 观感（尺寸、行高、实心表面）。
   * ------------------------------------------------------------------ */
  if (!document.getElementById('ex-appkit-style')) {
    const tag = document.createElement('style');
    tag.id = 'ex-appkit-style';
    tag.textContent = `
/* ============================================================
   天气（彩色内容 + AppKit 字号层级）
   ============================================================ */
/* 深色 / 彩色应用的窗口 chrome（由 JS 给窗口加类） */
.win.app-dark-chrome .win-titlebar {
  background: linear-gradient(180deg, #2c2c30, #232326) !important;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.08) !important;
  border-bottom-color: rgba(0,0,0,.5) !important;
}
.win.app-dark-chrome .win-title { color: rgba(255,255,255,.88); }
.win.app-wx-chrome .win-titlebar {
  background: linear-gradient(180deg, #4a86cf, #3d79c2) !important;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.20) !important;
  border-bottom-color: rgba(0,0,0,.12) !important;
}
.win.app-wx-chrome .win-title { color: rgba(255,255,255,.94); }
html.dark-mode .win.app-wx-chrome .win-titlebar {
  background: linear-gradient(180deg, #254d78, #1d3c5e) !important;
}
.win-body .ex-wx { background: var(--app-content-bg); color: #fff; font-size: 13px; }
.win-body .ex-wx-side {
  width: 190px; padding: 10px 8px; overflow-y: auto;
  background: var(--app-sidebar-bg) !important;
  border-right: .5px solid var(--app-hairline);
  color: var(--label-1);
}
.win-body .ex-wx-side-title {
  font-size: 11px; font-weight: 600; letter-spacing: .01em; color: var(--label-2);
  padding: 5px 8px 8px;
}
.win-body .ex-wx-city {
  min-height: 32px; padding: 4px 8px; gap: 8px; margin-bottom: 1px;
  border-radius: 6px;
}
.win-body .ex-wx-city:hover { background: var(--app-hover); }
.win-body .ex-wx-city.active {
  background: var(--sel-bg) !important; box-shadow: none !important;
}
.win-body .ex-wx-city.active .ex-wx-city-name,
.win-body .ex-wx-city.active .ex-wx-city-temp { color: #fff; }
.win-body .ex-wx-city-name { width: 56px; font-size: 15px; font-weight: 400; color: var(--label-1); }
.win-body .ex-wx-city .ex-wx-city-temp { font-size: 17px; font-weight: 400; color: var(--label-1); }
.win-body .ex-wx-city .ex-wx-city-ico { width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; flex: none; color: var(--label-2); }
.win-body .ex-wx-city .ex-wx-city-ico svg { width: 18px; height: 18px; }
.win-body .ex-wx-main { color: #fff; background: linear-gradient(170deg, #3f83d6, #5aa2e8 45%, #9ccaf4); }
html.dark-mode .win-body .ex-wx-main { background: linear-gradient(170deg, #0e2542, #14395f 48%, #1d4a73); }
.ex-wx-main { font-size: 13px; }
.ex-wx-hero { padding: 26px 20px 16px; gap: 3px; }
.ex-wx-unit {
  top: 12px; right: 12px; padding: 2px; gap: 1px; border-radius: 6px;
  background: rgba(255,255,255,.18);
}
.ex-wx-unit button {
  height: 18px; min-width: 32px; padding: 0 8px; border-radius: 4px;
  font-size: 11px; font-weight: 400; opacity: .82;
}
.ex-wx-unit button.on { font-weight: 500; }
.ex-wx-city-label { font-size: 26px; font-weight: 500; letter-spacing: -.01em; }
.ex-wx-temp {
  font-size: 64px; font-weight: 200; line-height: 1.04; letter-spacing: -1.5px;
  font-variant-numeric: tabular-nums;
}
.ex-wx-desc {
  display: flex; align-items: center; gap: 7px;
  font-size: 15px; font-weight: 500; opacity: .96;
}
.ex-wx-desc svg { width: 20px; height: 20px; }
.ex-wx-range { font-size: 12.5px; opacity: .82; font-variant-numeric: tabular-nums; }
/* 卡片：显式半透明白（不要用 --glass-panel，实心白会让白字消失） */
.win-body .ex-wx-card,
.win .ex-wx-card {
  margin: 0 14px 10px; padding: 11px 13px; border-radius: 10px !important;
  background: rgba(255,255,255,.16) !important;
  border: .5px solid rgba(255,255,255,.20) !important;
  box-shadow: inset 0 .5px 0 rgba(255,255,255,.16) !important;
  color: #fff;
}
html.dark-mode .win-body .ex-wx-card,
html.dark-mode .win .ex-wx-card {
  background: rgba(255,255,255,.075) !important;
  border-color: rgba(255,255,255,.10) !important;
}
.ex-wx-card-title {
  font-size: 11px; font-weight: 600; letter-spacing: .02em;
  opacity: .74; margin-bottom: 8px;
}
.ex-wx-hours { gap: 2px; padding-bottom: 1px; }
.ex-wx-hour { min-width: 52px; padding: 6px 0; gap: 5px; border-radius: 8px; }
.ex-wx-hour:hover { background: rgba(255,255,255,.10); }
.ex-wx-hour.now { background: rgba(255,255,255,.16); }
.ex-wx-hour-t { font-size: 10.5px; opacity: .82; }
.ex-wx-hour-i { height: 22px; display: flex; align-items: center; justify-content: center; }
.ex-wx-hour-i svg { width: 20px; height: 20px; }
.ex-wx-hour-v { font-size: 14px; font-weight: 500; font-variant-numeric: tabular-nums; }
.ex-wx-day { min-height: 30px; padding: 2px 4px; gap: 8px; border-radius: 6px; }
.ex-wx-day:hover { background: rgba(255,255,255,.08); }
.ex-wx-day-name { width: 52px; font-size: 12.5px; }
.ex-wx-day-ico { width: 22px; display: flex; align-items: center; justify-content: center; }
.ex-wx-day-ico svg { width: 18px; height: 18px; }
.ex-wx-day-lo, .ex-wx-day-hi { width: 30px; font-size: 12.5px; opacity: .85; }
.ex-wx-day-hi { text-align: right; }
.ex-wx-bar { height: 4px; border-radius: 2px; background: rgba(255,255,255,.22); }
.ex-wx-grid { margin: 0 14px 18px; display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
.win-body .ex-wx-detail {
  padding: 10px 12px; border-radius: 10px;
  background: rgba(255,255,255,.14) !important;
  border: .5px solid rgba(255,255,255,.18) !important;
  box-shadow: none;
}
html.dark-mode .win-body .ex-wx-detail { background: rgba(255,255,255,.07) !important; }
.ex-wx-detail:hover { background: rgba(255,255,255,.2) !important; }
.ex-wx-detail-k { display: flex; align-items: center; gap: 5px; font-size: 10.5px; letter-spacing: .01em; opacity: .74; }
.ex-wx-detail-k svg { width: 13px; height: 13px; opacity: .9; }
.ex-wx-detail-v { font-size: 17px; font-weight: 500; margin-top: 4px; font-variant-numeric: tabular-nums; }

/* ============================================================
   股市（Dark HUD，44px 行 / 22px 分段 / 12-16px 统计卡）
   ============================================================ */
.win-body .ex-stk, .win-body .ex-stk-side { background: #1c1c1e; }
.win-body .ex-stk { font-size: 13px; color: #fff; }
.win-body .ex-stk-side {
  width: 220px; padding: 8px 8px 10px;
  background: #202022 !important;
  border-right: .5px solid rgba(255,255,255,.08);
}
.win-body .ex-stk-head { padding: 6px 8px 10px; }
.ex-stk-title { font-size: 13px; font-weight: 600; letter-spacing: .01em; color: rgba(255,255,255,.55); }
.win-body .ex-stk-add {
  width: 22px; height: 22px; border-radius: 5px; font-size: 14px; line-height: 1;
  background: rgba(255,255,255,.10) !important;
  border: .5px solid rgba(255,255,255,.12);
  color: #fff;
}
.win-body .ex-stk-add:hover { background: rgba(255,255,255,.18) !important; }
.win-body .ex-stk-add.on { background: rgba(255,255,255,.20) !important; }
.win-body .ex-stk-row {
  min-height: 44px; height: 44px; padding: 4px 8px; gap: 8px;
  border-radius: 6px; margin-bottom: 1px; color: #fff;
}
.win-body .ex-stk-row:hover { background: rgba(255,255,255,.07) !important; }
.win-body .ex-stk-row.active { background: rgba(10,132,255,.24) !important; box-shadow: inset 0 0 0 .5px rgba(10,132,255,.38); }
.win-body .ex-stk-row.active .ex-stk-sym,
.win-body .ex-stk-row.active .ex-stk-name,
.win-body .ex-stk-row.active .ex-stk-price { color: #fff !important; }
.ex-stk-sym { font-size: 12.5px; font-weight: 600; letter-spacing: 0; }
.ex-stk-name { font-size: 10.5px; opacity: .55; margin-top: 1px; }
.ex-stk-quote { margin-left: auto; text-align: right; }
.ex-stk-price { font-size: 12.5px; font-weight: 500; }
.ex-stk-chg { font-size: 10.5px; margin-top: 2px; padding: 0 5px; border-radius: 4px; }
.win-body .ex-stk-rm {
  width: 16px; height: 16px; font-size: 11px; right: 2px;
  background: rgba(255,255,255,.14);
}
.ex-stk-main { padding: 18px 22px 20px; }
.ex-stk-sym-label { font-size: 11px; letter-spacing: .08em; opacity: .5; }
.ex-stk-name-big { font-size: 22px; font-weight: 600; letter-spacing: -.01em; margin-top: 2px; }
.ex-stk-badge { padding: 4px 9px; border-radius: 6px; font-size: 11.5px; font-weight: 500; }
.ex-stk-big-price {
  font-size: 44px; font-weight: 300; margin: 6px 0 2px; letter-spacing: -1px;
  font-variant-numeric: tabular-nums;
}
.ex-stk-sub { font-size: 11px; opacity: .5; }
.win-body .ex-stk-chart {
  height: 190px; margin: 12px 0; border-radius: 12px;
  background: rgba(255,255,255,.035) !important;
  border: .5px solid rgba(255,255,255,.07) !important;
}
.ex-stk-ranges {
  display: inline-flex; gap: 1px; height: 22px; box-sizing: border-box;
  padding: 1px; border-radius: 6px;
  background: rgba(255,255,255,.08); margin-bottom: 14px;
}
.ex-stk-ranges .ex-range {
  height: 19px; padding: 0 10px; border-radius: 5px; font-size: 11.5px;
  background: transparent; color: rgba(255,255,255,.80);
}
.ex-stk-ranges .ex-range:hover { background: rgba(255,255,255,.10); }
.ex-stk-ranges .ex-range.on { background: rgba(255,255,255,.92); color: #1c1c1e; font-weight: 500; }
.win-body .ex-stk-stats { gap: 8px; }
.win-body .ex-stk-stat {
  padding: 12px 14px; border-radius: 12px;
  background: rgba(255,255,255,.05) !important;
  border: .5px solid rgba(255,255,255,.08) !important;
  box-shadow: none !important;
}
.win-body .ex-stk-stat:hover { background: rgba(255,255,255,.09) !important; }
.win-body .ex-stk-stat-k { font-size: 11px; letter-spacing: .01em; color: rgba(255,255,255,.55) !important; }
.win-body .ex-stk-stat-v { font-size: 17px; font-weight: 500; margin-top: 3px; letter-spacing: -.01em; color: #fff !important; font-variant-numeric: tabular-nums; }
.win-body .ex-stk-addpanel { top: 44px; left: 8px; right: 8px; border-radius: 8px; background: #2c2c2e; border-color: rgba(255,255,255,.14); }
.win-body .ex-stk-empty { font-size: 12px; }

/* ============================================================
   App Store（侧栏 26px 行 + 16:9 卡片 + 20px 按钮）
   ============================================================ */
.win-body .ex-as {
  display: flex; flex-direction: row; height: 100%;
  background: var(--app-content-bg); color: var(--label-1); font-size: 13px;
}
.win-body .ex-as-side {
  width: 194px; flex: none; padding: 8px 8px 10px; overflow-y: auto;
  background: var(--app-sidebar-bg) !important;
  border-right: .5px solid var(--app-hairline);
}
.ex-as-side-title {
  font-size: 11px; font-weight: 600; color: var(--label-2);
  padding: 4px 8px 6px; letter-spacing: .02em;
}
.win-body .ex-as-nav {
  display: flex; align-items: center; gap: 8px;
  height: 26px; padding: 0 8px; margin-bottom: 1px; border-radius: 6px;
  font-size: 13px; color: var(--label-1); cursor: pointer;
  transition: background .12s ease, color .12s ease;
}
.win-body .ex-as-nav:hover { background: var(--app-hover); }
.win-body .ex-as-nav.on { background: rgba(0,0,0,.10) !important; color: var(--label-1); }
html.dark-mode .win-body .ex-as-nav.on { background: rgba(255,255,255,.16) !important; }
.win-body .ex-as-nav.on svg { color: var(--label-1); opacity: .9; }
.ex-as-nav svg { width: 16px; height: 16px; flex: none; opacity: .8; color: var(--label-2); }
.ex-as-nav .ex-as-nav-badge {
  margin-left: auto; font-size: 11px; color: var(--label-3);
  font-variant-numeric: tabular-nums;
}
.win-body .ex-as-nav.on .ex-as-nav-badge { color: var(--label-2); }
.win-body .ex-as-main {
  flex: 1; min-width: 0; overflow-y: auto;
  background: var(--app-content-bg);
  padding: 0 0 18px;
}
.win-body .ex-as-top {
  position: sticky; top: 0; z-index: 3;
  display: flex; align-items: center; gap: 10px;
  padding: 9px 16px; background: var(--app-content-bg) !important;
  border-bottom: .5px solid var(--app-hairline);
}
.win-body .ex-as-search {
  width: 240px; height: 22px; padding: 0 8px; border-radius: 5px;
  font-size: 12.5px;
}
.win-body .ex-as-top .ex-as-topmeta { margin-left: auto; font-size: 11px; color: var(--label-2); }
.ex-as-chips { display: flex; gap: 6px; flex-wrap: wrap; padding: 10px 16px 0; margin-bottom: 12px; }
.win-body .ex-as-chip {
  height: 20px; padding: 0 10px; border-radius: 10px;
  font-size: 11px; color: var(--label-1);
  background: var(--app-surface) !important;
  border: .5px solid var(--app-hairline);
  box-shadow: 0 .5px 1px rgba(0,0,0,.05);
}
.win-body .ex-as-chip:hover { background: var(--app-surface-alt) !important; }
.win-body .ex-as-chip.on { background: var(--accent) !important; color: #fff; border-color: transparent; }
/* 精选横幅：恢复渐变（app-solid 会把 .ex-as-banner 变实心白） */
.win-body .ex-as .ex-as-banner {
  position: relative; overflow: hidden;
  height: 120px; margin: 0 16px 14px; padding: 16px 20px; border-radius: 10px;
  background: linear-gradient(135deg, #4a3aff 0%, #a64bff 55%, #ff4b9e 100%) !important;
  border: 0 !important; box-shadow: 0 6px 18px rgba(74,58,255,.18) !important;
  color: #fff; display: flex; flex-direction: column; justify-content: center; gap: 4px;
}
html.dark-mode .win-body .ex-as .ex-as-banner {
  background: linear-gradient(135deg, #3a2cd0 0%, #8a3ad6 55%, #d13a80 100%) !important;
}
.win-body .ex-as .ex-as-banner-k { font-size: 10.5px; letter-spacing: .08em; opacity: .85; }
.win-body .ex-as .ex-as-banner-t { font-size: 20px; font-weight: 700; letter-spacing: -.01em; }
.win-body .ex-as .ex-as-banner-d { font-size: 12px; opacity: .9; }
.win-body .ex-as .ex-as-banner-btn {
  height: 22px; padding: 0 12px; margin-top: 5px; border-radius: 6px;
  background: #fff; color: #5a34d8; font-size: 12px; font-weight: 500;
  box-shadow: 0 1px 2px rgba(0,0,0,.14);
}
.win-body .ex-as-section { display: flex; align-items: baseline; gap: 8px; margin: 0 16px 10px; }
.win-body .ex-as-h2 { font-size: 15px; font-weight: 700; color: var(--label-1); letter-spacing: -.01em; }
.win-body .ex-as-count { font-size: 11px; color: var(--label-2); }
.win-body .ex-as-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
  gap: 14px; padding: 0 16px;
}
.win-body .ex-as-card {
  display: flex; flex-direction: column; gap: 0;
  padding: 0; overflow: hidden; border-radius: 14px;
  background: var(--app-surface) !important;
  border: .5px solid var(--app-hairline) !important;
  box-shadow: none !important;
  transition: transform .16s ease, box-shadow .16s ease;
}
.win-body .ex-as-card:hover { transform: translateY(-1px); box-shadow: 0 4px 14px rgba(0,0,0,.10) !important; }
html.dark-mode .win-body .ex-as-card:hover { box-shadow: 0 4px 14px rgba(0,0,0,.5) !important; }
.ex-as-card-art { width: 100%; aspect-ratio: 16 / 9; overflow: hidden; background: #d9d9de; }
.ex-as-card-art svg { display: block; width: 100%; height: 100%; }
.ex-as-card-body { padding: 11px 12px 12px; display: flex; flex-direction: column; gap: 6px; }
.ex-as-card-head { display: flex; align-items: center; gap: 8px; min-width: 0; }
.ex-as-icon-sm {
  width: 32px; height: 32px; border-radius: 8px; flex: none;
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; color: #fff;
  box-shadow: inset 0 .5px 0 rgba(255,255,255,.38), 0 1px 2px rgba(0,0,0,.18);
}
.ex-as-titles { min-width: 0; flex: 1; }
.ex-as-name { font-size: 12px; font-weight: 600; color: var(--label-1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ex-as-meta { font-size: 10.5px; color: var(--label-2); margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ex-as-desc {
  font-size: 11px; line-height: 1.4; color: var(--label-2); min-height: 30px;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.ex-as-card-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 1px; }
.ex-as-price { font-size: 10.5px; color: var(--label-3); }
.win-body .ex-as-get {
  height: 20px; padding: 0 12px; border-radius: 10px; font-size: 11px; font-weight: 600;
  color: var(--accent); background: rgba(10,132,255,.12) !important; flex: none;
}
.win-body .ex-as-get:hover { background: rgba(10,132,255,.28) !important; }
.win-body .ex-as-get:active { background: rgba(10,132,255,.34) !important; }
.win-body .ex-as-get.open { background: var(--accent) !important; color: #fff; }
.win-body .ex-as-get.installing { background: var(--app-hover) !important; color: var(--label-2); }
.ex-as-spin { width: 10px; height: 10px; border-width: 1.4px; }
.win-body .ex-as-empty { padding: 40px 0; font-size: 12px; color: var(--label-2); }

/* ============================================================
   活动监视器（24px 行 / 11px 表头 / 右对齐等宽数字 / accent 选中）
   ============================================================ */
.win-body .ex-am { background: var(--app-content-bg); color: var(--label-1); font-size: 13px; }
.win-body .ex-am-toolbar {
  height: 38px; flex: none; display: flex; align-items: center; gap: 10px;
  padding: 0 12px; background: var(--app-toolbar-bg) !important;
  border-bottom: .5px solid var(--app-hairline);
}
.win-body .ex-am-toolbar .mac-seg { height: 24px; }
.win-body .ex-am-quit {
  height: 22px; padding: 0 10px; border-radius: 6px;
  font-size: 12px; font-weight: 400; color: var(--label-1);
  background: linear-gradient(180deg, #ffffff 0%, #f2f2f4 100%);
  border: .5px solid var(--app-hairline-strong);
  box-shadow: 0 .5px 1px rgba(0,0,0,.09), inset 0 .5px 0 #fff;
  transition: background .12s ease, box-shadow .12s ease;
}
.win-body .ex-am-quit:hover { background: linear-gradient(180deg, #fff, #ececef); }
.win-body .ex-am-quit:active { background: linear-gradient(180deg, #ededf0, #e3e3e7); box-shadow: inset 0 .5px 2px rgba(0,0,0,.12); }
html.dark-mode .win-body .ex-am-quit {
  background: linear-gradient(180deg, #5a5a5f, #4a4a4f);
  border-color: rgba(255,255,255,.16); color: var(--label-1);
  box-shadow: 0 .5px 1px rgba(0,0,0,.4), inset 0 .5px 0 rgba(255,255,255,.18);
}
.win-body .ex-am-graphs { padding: 10px 12px 8px; gap: 12px; }
.win-body .ex-am-card {
  padding: 10px 13px 8px; border-radius: 12px;
  background: var(--app-surface) !important;
  border: .5px solid var(--app-hairline) !important;
  box-shadow: none !important;
}
.ex-am-card-title { font-size: 11px; font-weight: 600; color: var(--label-2); letter-spacing: .01em; }
.ex-am-card-value { font-size: 15px; font-weight: 600; color: var(--label-1); font-variant-numeric: tabular-nums; }
.win-body .ex-am-tablewrap { padding: 0 12px 0; background: transparent !important; }
.win-body .ex-am-table {
  border: .5px solid var(--app-hairline); border-radius: 6px; overflow: hidden;
  background: var(--app-surface) !important;
}
.win-body .ex-am-thead {
  height: 24px; padding: 0 10px; font-size: 11px; font-weight: 500;
  color: var(--label-2); background: var(--app-sidebar-bg) !important;
  border-bottom: .5px solid var(--app-hairline);
}
.win-body .ex-am-row {
  height: 24px; min-height: 24px; padding: 0 10px; font-size: 12px;
  border-bottom: 0; border-radius: 0;
}
.win-body .ex-am-row:last-child { border-bottom: none; }
.win-body .ex-am-row:hover { background: var(--app-hover) !important; }
.win-body .ex-am-row.sel { background: var(--sel-bg) !important; color: #fff !important; }
.win-body .ex-am-row.sel .ex-am-cell { color: #fff !important; }
.win:not(.focused) .win-body .ex-am-row.sel {
  background: rgba(120,120,128,.24) !important; color: var(--label-1) !important;
}
.win:not(.focused) .win-body .ex-am-row.sel .ex-am-cell { color: var(--label-1) !important; }
.ex-am-cell { line-height: 24px; padding-right: 8px; font-variant-numeric: tabular-nums; }
.ex-am-cell.num { text-align: right; }
.ex-am-cell.sec { color: var(--label-2); }
.ex-am-cell.name { font-weight: 500; }
.ex-am-thead .ex-am-cell.num { text-align: right; }
.win-body .ex-am-status {
  height: 24px; flex: none; padding: 0 12px; gap: 16px;
  background: var(--app-sidebar-bg) !important;
  border-top: .5px solid var(--app-hairline);
  font-size: 11px; color: var(--label-2); font-variant-numeric: tabular-nums;
}
`;
    document.head.appendChild(tag);
  }

  /* ---------------- 工具：命名空间正确的 SVG / 入场错峰 ---------------- */
  const svgEl = (viewBox, style, inner) => {
    const box = document.createElement('div');
    box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="none">${inner}</svg>`;
    const s = box.firstElementChild;
    if (style) Object.assign(s.style, style);
    return s;
  };
  const stagger = (el, i) => {
    el.style.animationDelay = (Math.min(i, 10) * 22) + 'ms';
    el.classList.add('ex-in');
    return el;
  };

  /* ---------------- 天气图标：内联 SVG（SF Symbols 风格，替代 emoji） ---------------- */
  const WX_PATHS = {
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.3 5.3l1.9 1.9M16.8 16.8l1.9 1.9M18.7 5.3l-1.9 1.9M7.2 16.8l-1.9 1.9"/>',
    cloudsun: '<circle cx="9" cy="9" r="3"/><path d="M9 2.9v1.8M2.9 9h1.8M4.7 4.7l1.3 1.3M13.3 4.7l-1.3 1.3"/><path d="M9.9 16.6h6.7a2.8 2.8 0 0 0 .3-5.6 4 4 0 0 0-7.6.6 2.6 2.6 0 0 0 .6 5z"/>',
    cloud: '<path d="M7.2 17.4h9a3.1 3.1 0 0 0 .3-6.2 4.6 4.6 0 0 0-8.7.7 2.9 2.9 0 0 0-.6 5.5z"/>',
    rain: '<path d="M7.2 15h9a3.1 3.1 0 0 0 .3-6.2 4.6 4.6 0 0 0-8.7.7 2.9 2.9 0 0 0-.6 5.5z"/><path d="M8.5 17.8v2.1M12 17.8v2.6M15.5 17.8v2.1"/>',
    drizzle: '<path d="M7.2 15h9a3.1 3.1 0 0 0 .3-6.2 4.6 4.6 0 0 0-8.7.7 2.9 2.9 0 0 0-.6 5.5z"/><path d="M9 17.8l-.8 2M12.5 17.8l-.8 2.4M16 17.8l-.8 2"/>',
    moon: '<path d="M20 14.4A8.4 8.4 0 0 1 9.6 4 8.4 8.4 0 1 0 20 14.4z"/>',
    sunset: '<path d="M3.2 16.8h17.6"/><path d="M7.5 12.6a4.5 4.5 0 0 1 9 0"/><path d="M12 3.2v2.4M4.9 6.2l1.7 1.7M19.1 6.2l-1.7 1.7"/>',
    fog: '<path d="M6 9.4h12M4.4 12.8h15.2M7.4 16.2h9.2"/>',
  };
  const wxSvg = (kind, size) => `<svg viewBox="0 0 24 24" width="${size || 20}" height="${size || 20}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${WX_PATHS[kind] || WX_PATHS.cloud}</svg>`;
  const WX_KIND = {
    '☀️': 'sun', '🌤': 'cloudsun', '⛅️': 'cloudsun', '☁️': 'cloud',
    '🌦': 'drizzle', '🌧': 'rain', '🌫': 'fog', '🌇': 'sunset', '🌙': 'moon',
  };
  const DETAIL_PATHS = {
    thermo: '<path d="M10 14.3V5.2a2 2 0 1 1 4 0v9.1a4 4 0 1 1-4 0z"/>',
    drop: '<path d="M12 3.6s5.4 6 5.4 9.5a5.4 5.4 0 0 1-10.8 0C6.6 9.6 12 3.6 12 3.6z"/>',
    wind: '<path d="M3.6 8h8.8a2.4 2.4 0 1 0-2.4-2.4"/><path d="M3.6 12h12.8a2.4 2.4 0 1 1-2.4 2.4"/><path d="M3.6 16h5.8"/>',
    rain: '<path d="M7.2 14.4h9a3 3 0 0 0 .3-6 4.5 4.5 0 0 0-8.6.7 2.8 2.8 0 0 0-.7 5.3z"/><path d="M8.6 17v2.2M12 17v2.7M15.4 17v2.2"/>',
    sun: WX_PATHS.sun,
    eye: '<path d="M2.6 12S6.2 6.6 12 6.6 21.4 12 21.4 12 17.8 17.4 12 17.4 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="2.5"/>',
    gauge: '<path d="M4 17.2a8 8 0 1 1 16 0"/><path d="M12 13.4l3.6-3.6"/>',
    sunrise: '<path d="M3.2 17h17.6"/><path d="M7.5 12.8a4.5 4.5 0 0 1 9 0"/><path d="M12 3.4v2.4M4.9 6.4l1.7 1.7M19.1 6.4l-1.7 1.7"/><path d="M9.4 20l2.6-2 2.6 2"/>',
    sunset2: '<path d="M3.2 17h17.6"/><path d="M7.5 12.8a4.5 4.5 0 0 1 9 0"/><path d="M12 5.6v-2.2M4.9 6.4l1.7 1.7M19.1 6.4l-1.7 1.7"/><path d="M9.4 20l2.6 2 2.6-2"/>',
  };
  const detailSvg = (kind) => `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${DETAIL_PATHS[kind] || DETAIL_PATHS.thermo}</svg>`;

  /* ================= 天气 ================= */
  const cities = {
    '上海': { temp: 23, icon: '☀️', desc: '晴', hi: 25, lo: 17, wind: '东南风 3 级', hum: '45%', uv: '中等', vis: '16 km', pres: '1018 hPa', rain: '0%' },
    '北京': { temp: 15, icon: '🌤', desc: '多云', hi: 18, lo: 8, wind: '西北风 4 级', hum: '32%', uv: '中等', vis: '22 km', pres: '1022 hPa', rain: '10%' },
    '广州': { temp: 27, icon: '⛅️', desc: '多云', hi: 29, lo: 22, wind: '南风 2 级', hum: '68%', uv: '高', vis: '12 km', pres: '1012 hPa', rain: '20%' },
    '深圳': { temp: 26, icon: '🌦', desc: '阵雨', hi: 28, lo: 23, wind: '东南风 3 级', hum: '75%', uv: '中等', vis: '9 km', pres: '1010 hPa', rain: '60%' },
    '成都': { temp: 19, icon: '☁️', desc: '阴', hi: 21, lo: 15, wind: '东北风 2 级', hum: '62%', uv: '低', vis: '14 km', pres: '1015 hPa', rain: '30%' },
    '东京': { temp: 20, icon: '☀️', desc: '晴', hi: 22, lo: 14, wind: '北风 2 级', hum: '50%', uv: '中等', vis: '20 km', pres: '1020 hPa', rain: '5%' },
    '纽约': { temp: 12, icon: '🌧', desc: '小雨', hi: 14, lo: 7, wind: '西风 5 级', hum: '80%', uv: '低', vis: '8 km', pres: '1006 hPa', rain: '80%' },
    '伦敦': { temp: 11, icon: '🌫', desc: '雾', hi: 13, lo: 6, wind: '西南风 3 级', hum: '85%', uv: '低', vis: '5 km', pres: '1008 hPa', rain: '40%' },
  };
  const hourly = [
    ['现在', '☀️', 23], ['15时', '☀️', 24], ['16时', '🌤', 24], ['17时', '🌤', 22],
    ['18时', '🌇', 20], ['19时', '🌙', 19], ['20时', '🌙', 18], ['21时', '🌙', 18],
    ['22时', '☁️', 17], ['23时', '☁️', 17], ['0时', '☁️', 16], ['1时', '🌤', 16],
  ];
  const forecast = [
    ['今天', '☀️', 17, 25], ['周四', '🌤', 16, 24], ['周五', '⛅️', 15, 22], ['周六', '🌦', 14, 20],
    ['周日', '🌧', 13, 18], ['周一', '⛅️', 14, 21], ['周二', '☀️', 15, 23], ['周三', '☀️', 16, 24],
    ['下周四', '🌤', 17, 25], ['下周五', '⛅️', 16, 23],
  ];

  function openWeather() {
    const existing = window.WM.anyWindowOf('weather');
    if (existing) { window.WM.focus(existing[0]); return; }
    let city = '上海';
    let unit = 'C';
    const conv = (t) => unit === 'C' ? t : Math.round(t * 9 / 5 + 32);
    const unitLabel = () => unit === 'C' ? '°C' : '°F';

    const content = U.el('div', { class: 'app-split ex-wx' });
    const side = U.el('div', { class: 'ex-wx-side' });
    const main = U.el('div', { class: 'ex-wx-main' });

    function renderSide() {
      side.innerHTML = '';
      side.appendChild(U.el('div', { class: 'ex-wx-side-title', text: '我的位置' }));
      Object.keys(cities).forEach((name, i) => {
        const c = cities[name];
        side.appendChild(stagger(U.el('div', {
          class: 'ex-wx-city' + (city === name ? ' active' : ''),
          title: `${name} · ${c.desc}`,
          onclick: () => { if (city === name) return; city = name; renderSide(); renderMain(); },
        },
          U.el('div', { class: 'ex-wx-city-name', text: name }),
          U.el('div', { class: 'ex-wx-city-ico', html: wxSvg(WX_KIND[c.icon], 18) }),
          U.el('div', { class: 'ex-wx-city-temp', text: `${c.temp}°` }),
        ), i));
      });
    }

    function renderMain() {
      const c = cities[city];
      main.innerHTML = '';

      const hero = U.el('div', { class: 'ex-wx-hero' },
        U.el('div', { class: 'ex-wx-unit' },
          ...['C', 'F'].map(u => U.el('button', {
            class: unit === u ? 'on' : '',
            text: `°${u}`,
            onclick: () => { if (unit === u) return; unit = u; renderMain(); },
          })),
        ),
        U.el('div', { class: 'ex-wx-city-label', text: `${city} ${unitLabel()}` }),
        U.el('div', { class: 'ex-wx-temp', text: `${conv(c.temp)}°` }),
        U.el('div', { class: 'ex-wx-desc' },
          U.el('span', { html: wxSvg(WX_KIND[c.icon], 20) }),
          U.el('span', { text: c.desc }),
        ),
        U.el('div', { class: 'ex-wx-range', text: `最高 ${conv(c.hi)}°   最低 ${conv(c.lo)}°` }),
      );
      main.appendChild(stagger(hero, 0));

      // 未来 24 小时
      const hourCard = U.el('div', { class: 'ex-wx-card' },
        U.el('div', { class: 'ex-wx-card-title', text: '未来 24 小时' }),
        U.el('div', { class: 'ex-wx-hours' },
          hourly.map(([t, ic, temp], i) => stagger(U.el('div', {
            class: 'ex-wx-hour' + (i === 0 ? ' now' : ''),
            title: `${t} · ${conv(temp)}°`,
          },
            U.el('div', { class: 'ex-wx-hour-t', text: t }),
            U.el('div', { class: 'ex-wx-hour-i', html: wxSvg(WX_KIND[ic], 20) }),
            U.el('div', { class: 'ex-wx-hour-v', text: `${conv(temp)}°` }),
          ), i)),
        ),
      );
      main.appendChild(stagger(hourCard, 1));

      // 未来 10 天
      const loMin = Math.min(...forecast.map(f => f[2]));
      const hiMax = Math.max(...forecast.map(f => f[3]));
      const span = Math.max(1, hiMax - loMin);
      const dayCard = U.el('div', { class: 'ex-wx-card' },
        U.el('div', { class: 'ex-wx-card-title', text: '未来 10 天' }),
        U.el('div', {}, ...forecast.map(([d, ic, lo, hi], i) => stagger(U.el('div', { class: 'ex-wx-day' },
          U.el('div', { class: 'ex-wx-day-name', text: d }),
          U.el('div', { class: 'ex-wx-day-ico', html: wxSvg(WX_KIND[ic], 18) }),
          U.el('div', { class: 'ex-wx-day-lo', text: `${conv(lo)}°` }),
          U.el('div', { class: 'ex-wx-bar' },
            U.el('span', {
              style: {
                left: `${((lo - loMin) / span) * 100}%`,
                width: `${Math.max(6, ((hi - lo) / span) * 100)}%`,
                background: 'linear-gradient(90deg,#8fe0ff,#ffd60a 58%,#ff9500)',
              },
            }),
          ),
          U.el('div', { class: 'ex-wx-day-hi', text: `${conv(hi)}°` }),
        ), i))),
      );
      main.appendChild(stagger(dayCard, 2));

      // 详细信息
      const details = [
        { icon: 'thermo', k: '体感温度', v: `${conv(c.temp + 1)}°` },
        { icon: 'drop', k: '湿度', v: c.hum },
        { icon: 'wind', k: '风', v: c.wind },
        { icon: 'rain', k: '降水概率', v: c.rain },
        { icon: 'sun', k: '紫外线', v: c.uv },
        { icon: 'eye', k: '能见度', v: c.vis },
        { icon: 'gauge', k: '气压', v: c.pres },
        { icon: 'sunrise', k: '日出', v: '06:12' },
        { icon: 'sunset2', k: '日落', v: '17:23' },
      ];
      const grid = U.el('div', { class: 'ex-wx-grid' },
        details.map((d, i) => stagger(U.el('div', { class: 'ex-wx-detail' },
          U.el('div', { class: 'ex-wx-detail-k', html: `${detailSvg(d.icon)}<span>${d.k}</span>` }),
          U.el('div', { class: 'ex-wx-detail-v', text: d.v }),
        ), i)),
      );
      main.appendChild(grid);

      main.scrollTop = 0;
    }

    renderSide();
    renderMain();
    content.appendChild(side);
    content.appendChild(main);

    const winId = window.WM.create({
      title: '天气', app: 'weather', icon: 'weather',
      width: 800, height: 600, minWidth: 560, minHeight: 420,
      content,
    });
    const wxEl = document.getElementById(winId);
    if (wxEl) wxEl.classList.add('app-wx-chrome');
  }

  /* ================= 股市 ================= */
  /* 可添加的股票池（前 9 支为默认自选股） */
  const stockPool = [
    { sym: 'AAPL', name: 'Apple', price: 229.87, chg: +1.42, color: '#0a84ff' },
    { sym: 'MSFT', name: 'Microsoft', price: 417.62, chg: -0.83, color: '#34c759' },
    { sym: 'GOOGL', name: 'Alphabet', price: 178.35, chg: +2.11, color: '#ff9500' },
    { sym: 'AMZN', name: 'Amazon', price: 197.12, chg: +0.56, color: '#af52de' },
    { sym: 'NVDA', name: 'NVIDIA', price: 134.29, chg: +3.87, color: '#ff2d55' },
    { sym: 'TSLA', name: 'Tesla', price: 248.98, chg: -2.14, color: '#5ac8fa' },
    { sym: 'META', name: 'Meta', price: 563.27, chg: +1.05, color: '#0a84ff' },
    { sym: 'BABA', name: '阿里巴巴', price: 86.42, chg: -0.42, color: '#ff9500' },
    { sym: '0700', name: '腾讯控股', price: 412.60, chg: +0.88, color: '#34c759' },
    { sym: 'NFLX', name: 'Netflix', price: 862.35, chg: +2.64, color: '#e50914' },
    { sym: 'AMD', name: 'AMD', price: 158.71, chg: +1.93, color: '#ff9500' },
    { sym: 'INTC', name: 'Intel', price: 22.84, chg: -1.27, color: '#0a84ff' },
    { sym: 'JPM', name: 'JPMorgan Chase', price: 221.09, chg: +0.34, color: '#2f6fb3' },
    { sym: 'V', name: 'Visa', price: 289.55, chg: -0.21, color: '#8e6bd6' },
    { sym: 'DIS', name: 'Disney', price: 96.12, chg: -0.95, color: '#3f7fd0' },
    { sym: 'BA', name: 'Boeing', price: 152.44, chg: +1.18, color: '#2c6ea8' },
    { sym: 'PDD', name: '拼多多', price: 118.76, chg: +2.35, color: '#e02e24' },
    { sym: '9988', name: '阿里巴巴集团', price: 98.35, chg: -0.66, color: '#ff8a00' },
  ];
  const DEFAULT_SYMBOLS = stockPool.slice(0, 9).map((s) => s.sym);
  const RANGES = ['1日', '1周', '1月', '3月', '6月', '1年', '5年'];

  /** 自选股持久化（只存 symbol，行情数据来自 stockPool） */
  const stocksStore = () => window.AppData.makeStore('stocks', { symbols: DEFAULT_SYMBOLS.slice() });
  function loadSymbols() {
    const data = stocksStore().get() || {};
    const syms = Array.isArray(data.symbols) ? data.symbols : DEFAULT_SYMBOLS;
    return syms.filter((sym) => stockPool.some((p) => p.sym === sym));
  }
  function saveSymbols(syms) { stocksStore().set({ symbols: syms }); }

  function sparkPoints(seed, up, count = 40) {
    const pts = [];
    let v = 40 + (seed % 20);
    for (let i = 0; i < count; i++) {
      v += Math.sin(i / 3 + seed) * 4 + (Math.random() - 0.5) * 6 + (up ? 0.55 : -0.55);
      pts.push(`${((i / (count - 1)) * 100).toFixed(2)},${U.clamp(100 - v, 8, 92).toFixed(2)}`);
    }
    return pts;
  }

  function openStocks() {
    const existing = window.WM.anyWindowOf('stocks');
    if (existing) { window.WM.focus(existing[0]); return; }
    let watch = loadSymbols();
    if (!watch.length) watch = DEFAULT_SYMBOLS.slice();
    let selectedSym = watch[0];
    let range = 2; // 默认「1月」，与既有选中态一致
    let addOpen = false;
    let addQuery = '';

    const content = U.el('div', { class: 'app-split ex-stk' });
    const side = U.el('div', { class: 'ex-stk-side' });
    const main = U.el('div', { class: 'ex-stk-main' });

    const current = () => stockPool.find((s) => s.sym === selectedSym) || null;

    function commit(nextWatch) {
      watch = nextWatch;
      saveSymbols(watch);
      if (!watch.includes(selectedSym)) selectedSym = watch[0] || null;
      renderSide();
      renderMain();
    }
    function addSymbol(sym) {
      if (watch.includes(sym)) return;
      watch.push(sym);
      saveSymbols(watch);
      selectedSym = sym;
      addOpen = false;
      addQuery = '';
      renderSide();
      renderMain();
      const s = stockPool.find((x) => x.sym === sym);
      window.Notifications.toast('股市', `已将 ${s ? s.name : sym} 加入自选股`, 'stocks');
    }
    function removeSymbol(sym) {
      if (!watch.includes(sym)) return;
      const idx = watch.indexOf(sym);
      const s = stockPool.find((x) => x.sym === sym);
      const next = watch.filter((x) => x !== sym);
      if (selectedSym === sym) selectedSym = next[Math.min(idx, next.length - 1)] || null;
      commit(next);
      window.Notifications.toast('股市', `已移除 ${s ? s.name : sym}`, 'stocks');
    }

    /* ---------- 添加自选股面板 ---------- */
    function buildAddPanel() {
      const panel = U.el('div', { class: 'ex-stk-addpanel' });
      panel.appendChild(U.el('div', { class: 'ex-stk-addhead' },
        U.el('span', { text: '添加自选股' }),
        U.el('button', {
          class: 'ex-stk-addclose', text: '✕', title: '关闭',
          onclick: () => { addOpen = false; renderSide(); },
        }),
      ));
      const input = U.el('input', {
        class: 'ex-stk-addsearch',
        placeholder: '搜索代码或名称…',
        value: addQuery,
        oninput: (e) => {
          addQuery = e.target.value;
          renderOptions();
        },
      });
      panel.appendChild(input);
      const listEl = U.el('div', { class: 'ex-stk-addlist' });
      panel.appendChild(listEl);

      function renderOptions() {
        listEl.innerHTML = '';
        const q = addQuery.trim().toLowerCase();
        const candidates = stockPool.filter((s) => {
          if (watch.includes(s.sym)) return false;
          if (!q) return true;
          return s.sym.toLowerCase().includes(q) || s.name.toLowerCase().includes(q);
        });
        if (!candidates.length) {
          listEl.appendChild(U.el('div', { class: 'ex-stk-addempty', text: q ? '没有匹配的股票' : '所有股票都已添加' }));
          return;
        }
        candidates.forEach((s) => {
          listEl.appendChild(U.el('div', {
            class: 'ex-stk-opt',
            title: `添加 ${s.name}`,
            onclick: () => addSymbol(s.sym),
          },
            U.el('div', { class: 'ex-stk-opt-sym', text: s.sym }),
            U.el('div', { class: 'ex-stk-opt-name', text: s.name }),
            U.el('div', { class: 'ex-stk-opt-add', text: '＋ 添加' }),
          ));
        });
      }
      renderOptions();
      setTimeout(() => {
        if (input.isConnected) { input.focus(); input.select(); }
      }, 30);
      return panel;
    }

    function renderSide() {
      side.innerHTML = '';
      side.appendChild(U.el('div', { class: 'ex-stk-head' },
        U.el('div', { class: 'ex-stk-title', text: '自选股' }),
        U.el('div', {
          class: 'ex-stk-add' + (addOpen ? ' on' : ''), text: addOpen ? '✕' : '+',
          title: addOpen ? '关闭添加面板' : '添加股票',
          onclick: () => { addOpen = !addOpen; renderSide(); },
        }),
      ));

      if (!watch.length) {
        side.appendChild(U.el('div', { class: 'ex-stk-empty' },
          U.el('div', { text: '自选股为空' }),
          U.el('div', { style: { marginTop: '4px' }, text: '点击右上角 + 添加股票' }),
        ));
      } else {
        watch.forEach((sym) => {
          const s = stockPool.find((x) => x.sym === sym);
          if (!s) return;
          const up = s.chg >= 0;
          const color = up ? '#30d158' : '#ff453a';
          const row = U.el('div', {
            class: 'ex-stk-row' + (selectedSym === sym ? ' active' : ''),
            title: `${s.name} ${s.price.toFixed(2)}`,
            onclick: () => { if (selectedSym === sym) return; selectedSym = sym; renderSide(); renderMain(); },
          },
            U.el('div', { style: { width: '58px', flex: 'none' } },
              U.el('div', { class: 'ex-stk-sym', text: s.sym }),
              U.el('div', { class: 'ex-stk-name', text: s.name }),
            ),
            svgEl('0 0 100 100', { width: '54px', height: '26px', flex: 'none' },
              `<polyline points="${sparkPoints(sym.length * 7 + s.price, up).join(' ')}" fill="none" stroke="${color}" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linecap="round"/>`),
            U.el('div', { class: 'ex-stk-quote' },
              U.el('div', { class: 'ex-stk-price', text: s.price.toFixed(2) }),
              U.el('div', {
                class: 'ex-stk-chg',
                style: { color, background: up ? 'rgba(48,209,88,.16)' : 'rgba(255,69,58,.16)' },
                text: `${up ? '+' : ''}${s.chg.toFixed(2)}%`,
              }),
            ),
          );
          row.appendChild(U.el('button', {
            class: 'ex-stk-rm', text: '−', title: '从自选股移除',
            onclick: (e) => { e.stopPropagation(); removeSymbol(sym); },
          }));
          // 右键也可移除
          row.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            removeSymbol(sym);
          });
          side.appendChild(row);
        });
      }

      if (addOpen) side.appendChild(buildAddPanel());
    }

    function chartBlock(s, up, color) {
      const seed = s.sym.length * 11 + Math.round(s.price) + range * 7;
      const pts = sparkPoints(seed, up, 56);
      const id = 'exFill' + U.randomId();
      const lastY = pts[pts.length - 1].split(',')[1];
      const grid = [25, 50, 75].map(y =>
        `<line x1="0" y1="${y}" x2="100" y2="${y}" stroke="rgba(255,255,255,.06)" stroke-width="1" vector-effect="non-scaling-stroke"/>`,
      ).join('');
      const svg = svgEl('0 0 100 100', { width: '100%', height: '100%', display: 'block' }, `
        <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${color}" stop-opacity=".34"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
        </linearGradient></defs>
        ${grid}
        <polyline points="${pts.join(' ')} 100,100 0,100" fill="url(#${id})" stroke="none"/>
        <polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="1.6"
          vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>
      `);
      const dot = U.el('div', {
        class: 'ex-stk-dot',
        style: {
          left: '99.4%', top: lastY + '%', background: color,
          boxShadow: `0 0 0 3px ${up ? 'rgba(48,209,88,.18)' : 'rgba(255,69,58,.18)'}`,
        },
      });
      return U.el('div', { class: 'ex-stk-chart ex-chart-in' }, svg, dot);
    }

    function renderMain() {
      const s = current();
      main.innerHTML = '';
      if (!s) {
        // 自选股为空时的占位，引导添加
        main.appendChild(U.el('div', { class: 'ex-stk-empty', style: { paddingTop: '120px' } },
          U.el('div', { style: { fontSize: '34px', marginBottom: '10px' }, text: '📈' }),
          U.el('div', { text: '还没有自选股' }),
          U.el('div', { style: { marginTop: '6px', opacity: '.7' }, text: '点击左侧 + 添加你想关注的股票' }),
        ));
        return;
      }
      const up = s.chg >= 0;
      const color = up ? '#30d158' : '#ff453a';

      main.appendChild(U.el('div', { class: 'ex-stk-top' },
        U.el('div', {},
          U.el('div', { class: 'ex-stk-sym-label', text: s.sym }),
          U.el('div', { class: 'ex-stk-name-big', text: s.name }),
        ),
        U.el('div', {
          class: 'ex-stk-badge',
          style: { background: up ? 'rgba(48,209,88,.18)' : 'rgba(255,69,58,.18)', color },
          text: `${up ? '▲' : '▼'} ${Math.abs(s.chg).toFixed(2)}%`,
        }),
      ));
      main.appendChild(U.el('div', { class: 'ex-stk-big-price', text: s.price.toFixed(2) }));
      main.appendChild(U.el('div', {
        class: 'ex-stk-sub',
        text: `收盘价 · ${new Date().toLocaleDateString('zh-CN')} 15:00 HKT`,
      }));
      main.appendChild(chartBlock(s, up, color));

      // 区间切换
      main.appendChild(U.el('div', { class: 'ex-stk-ranges' },
        RANGES.map((r, i) => U.el('button', {
          class: 'ex-range' + (i === range ? ' on' : ''),
          text: r,
          onclick: () => {
            if (range === i) return;
            range = i;
            renderMain();
          },
        })),
      ));

      // 统计
      const stats = [
        ['今开', (s.price * 0.99).toFixed(2)], ['昨收', (s.price / (1 + s.chg / 100)).toFixed(2)],
        ['最高', (s.price * 1.012).toFixed(2)], ['最低', (s.price * 0.984).toFixed(2)],
        ['成交量', '48.2M'], ['成交额', '10.9B'],
        ['市值', '3.42T'], ['市盈率', '34.8'],
        ['52 周最高', (s.price * 1.18).toFixed(2)], ['52 周最低', (s.price * 0.72).toFixed(2)],
      ];
      main.appendChild(U.el('div', { class: 'ex-stk-stats' },
        stats.map(([k, v]) => U.el('div', { class: 'ex-stk-stat' },
          U.el('div', { class: 'ex-stk-stat-k', text: k }),
          U.el('div', { class: 'ex-stk-stat-v', text: v }),
        )),
      ));
      main.scrollTop = 0;
    }

    renderSide();
    renderMain();
    content.appendChild(side);
    content.appendChild(main);

    const winId = window.WM.create({
      title: '股市', app: 'stocks', icon: 'stocks',
      width: 900, height: 620, minWidth: 620, minHeight: 420,
      content,
    });
    const winEl = document.getElementById(winId);
    if (winEl) winEl.classList.add('app-dark-chrome');
  }

  /* ================= App Store ================= */
  const featuredApps = [
    { name: 'Things 3', dev: 'Cultured Code', cat: '效率', color: '#3d7fd4', icon: '✅', desc: '优雅的任务管理工具' },
    { name: 'Bear', dev: 'Shiny Frog', cat: '效率', color: '#e94b5b', icon: '🐻', desc: '写作与笔记应用' },
    { name: 'Spark', dev: 'Readdle', cat: '效率', color: '#2f93f3', icon: '⚡️', desc: '智能邮件客户端' },
    { name: 'Nova', dev: 'Panic', cat: '开发', color: '#f2b23c', icon: '🚀', desc: '强大的代码编辑器' },
    { name: 'Pixelmator Pro', dev: 'Pixelmator', cat: '摄影', color: '#7b5cf0', icon: '🎨', desc: '专业图像编辑' },
    { name: 'DaVinci Resolve', dev: 'Blackmagic', cat: '视频', color: '#e2624a', icon: '🎬', desc: '专业视频剪辑' },
    { name: 'Notion', dev: 'Notion Labs', cat: '效率', color: '#2c2c2e', icon: '📄', desc: '一体化工作空间' },
    { name: 'Spotify', dev: 'Spotify', cat: '音乐', color: '#1db954', icon: '🎵', desc: '音乐流媒体' },
  ];

  /* App Store 侧栏导航（SF Symbols 风格内联图标） */
  const AS_NAV = [
    { key: '全部', label: '发现', icon: '<rect x="3.2" y="3.2" width="7" height="7" rx="1.6"/><rect x="13.8" y="3.2" width="7" height="7" rx="1.6"/><rect x="3.2" y="13.8" width="7" height="7" rx="1.6"/><rect x="13.8" y="13.8" width="7" height="7" rx="1.6"/>' },
    { key: '效率', label: '效率', icon: '<path d="M13 3 4.6 13.4h5.1L9.9 21l8.5-10.4h-5.1z"/>' },
    { key: '开发', label: '开发', icon: '<path d="M8.4 7.4 3.8 12l4.6 4.6M15.6 7.4 20.2 12l-4.6 4.6M13.3 4.4l-2.6 15.2"/>' },
    { key: '摄影', label: '摄影', icon: '<rect x="3" y="6.6" width="18" height="12.8" rx="2.6"/><circle cx="12" cy="13" r="3.4"/><path d="M8.4 6.6 9.8 4.1h4.4l1.4 2.5"/>' },
    { key: '视频', label: '视频', icon: '<rect x="2.6" y="5.6" width="13" height="12.8" rx="2.4"/><path d="M15.6 10.4l5.8-3v9.2l-5.8-3z"/>' },
    { key: '音乐', label: '音乐', icon: '<path d="M9.6 18.2V6.4l8.8-1.8v11.2"/><circle cx="7.2" cy="18.2" r="2.4"/><circle cx="16" cy="15.8" r="2.4"/>' },
  ];
  function shadeHex(hex, f) {
    const h = String(hex).replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    const r = Math.round(((n >> 16) & 255) * f);
    const g = Math.round(((n >> 8) & 255) * f);
    const b = Math.round((n & 255) * f);
    return `rgb(${r},${g},${b})`;
  }
  /** App Store 卡片 16:9 头图（无网络资源，纯 SVG 几何） */
  function asArtwork(color, seed, name) {
    const a = (seed * 47) % 200, b = (seed * 31) % 86;
    const c = (seed * 23) % 150, d = (seed * 17) % 80;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="asg${seed}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="${shadeHex(color, .58)}"/>
      </linearGradient></defs>
      <rect width="320" height="180" fill="url(#asg${seed})"/>
      <circle cx="${46 + a}" cy="${20 + b}" r="${44 + (seed % 3) * 20}" fill="rgba(255,255,255,.16)"/>
      <circle cx="${256 - c}" cy="${156 - d}" r="${30 + (seed % 4) * 14}" fill="rgba(255,255,255,.10)"/>
      <rect x="${-46 + (seed * 53) % 150}" y="${116 + (seed * 11) % 34}" width="238" height="112" rx="26"
        fill="rgba(255,255,255,.09)" transform="rotate(${((seed * 19) % 34) - 16} 160 172)"/>
      <path d="M0 152 Q 80 ${96 + (seed * 9) % 44} 160 150 T 320 138 V180 H0Z" fill="rgba(0,0,0,.10)"/>
      <text x="160" y="112" text-anchor="middle" font-family="-apple-system,PingFang SC,sans-serif"
        font-size="58" font-weight="700" fill="rgba(255,255,255,.26)">${String(name || '').slice(0, 1).toUpperCase()}</text>
    </svg>`;
  }

  function openAppStore() {
    const existing = window.WM.anyWindowOf('appstore');
    if (existing) { window.WM.focus(existing[0]); return; }

    // 安装状态持久化：已安装的 App 刷新后仍显示「打开」
    const asStore = window.AppData.makeStore('appstore', { installed: {} });
    const asData = asStore.get() || {};
    if (!asData.installed || typeof asData.installed !== 'object') asData.installed = {};
    const saveInstalled = () => asStore.set(asData);

    const state = { q: '', cat: '全部', status: Object.create(null) };
    featuredApps.forEach((a) => { state.status[a.name] = asData.installed[a.name] ? 'open' : 'idle'; });
    const cats = ['全部', ...new Set(featuredApps.map(a => a.cat))];

    const side = U.el('div', { class: 'ex-as-side' });
    const main = U.el('div', { class: 'ex-as-main' });

    // 顶栏：搜索 + 结果数
    const metaEl = U.el('div', { class: 'ex-as-topmeta', text: `${featuredApps.length} 个 App` });
    const search = U.el('input', {
      class: 'ex-as-search',
      placeholder: '搜索 App',
      oninput: (e) => { state.q = e.target.value.trim().toLowerCase(); applyFilter(); },
    });
    main.appendChild(U.el('div', { class: 'ex-as-top' }, search, metaEl));

    // 分类 chips（与侧栏双向同步）
    const chipRow = U.el('div', { class: 'ex-as-chips' });
    const chips = cats.map(c => U.el('button', {
      class: 'ex-as-chip' + (c === state.cat ? ' on' : ''),
      text: c,
      onclick: () => {
        if (state.cat === c) return;
        state.cat = c;
        syncChips();
        renderSide();
        applyFilter();
      },
    }));
    chips.forEach(b => chipRow.appendChild(b));
    main.appendChild(chipRow);

    function syncChips() {
      chips.forEach(b => b.classList.toggle('on', b.textContent === state.cat));
    }

    // 侧栏（26px 行）
    function renderSide() {
      side.innerHTML = '';
      side.appendChild(U.el('div', { class: 'ex-as-side-title', text: 'App Store' }));
      AS_NAV.forEach((item) => {
        const count = item.key === '全部' ? featuredApps.length : featuredApps.filter(a => a.cat === item.key).length;
        side.appendChild(U.el('div', {
          class: 'ex-as-nav' + (state.cat === item.key ? ' on' : ''),
          onClick: () => {
            if (state.cat === item.key) return;
            state.cat = item.key;
            renderSide();
            syncChips();
            applyFilter();
          },
        },
          U.el('span', { html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${item.icon}</svg>` }),
          U.el('span', { text: item.label }),
          U.el('span', { class: 'ex-as-nav-badge', text: String(count) }),
        ));
      });
    }

    // 精选横幅
    main.appendChild(U.el('div', { class: 'ex-as-banner ex-in' },
      U.el('div', { class: 'ex-as-banner-k', text: '本周精选' }),
      U.el('div', { class: 'ex-as-banner-t', text: '创造力工具专题' }),
      U.el('div', { class: 'ex-as-banner-d', text: '探索让创意自由流动的应用集合' }),
      U.el('button', {
        class: 'ex-as-banner-btn', text: '查看专题',
        onclick: () => window.Notifications.toast('App Store', '专题页面（模拟）', 'appstore'),
      }),
    ));

    // 热门 App
    const countEl = U.el('div', { class: 'ex-as-count', text: `${featuredApps.length} 款` });
    main.appendChild(U.el('div', { class: 'ex-as-section' },
      U.el('div', { class: 'ex-as-h2', text: '热门 App' }),
      countEl,
    ));

    const grid = U.el('div', { class: 'ex-as-grid' });
    const empty = U.el('div', { class: 'ex-as-empty', text: '没有找到相关 App' });

    featuredApps.forEach((a, i) => {
      const installed = state.status[a.name] === 'open';
      const btn = U.el('button', {
        class: 'ex-as-get' + (installed ? ' open' : ''),
        text: installed ? '打开' : '获取',
      });
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const st = state.status[a.name] || 'idle';
        if (st === 'idle') {
          state.status[a.name] = 'installing';
          btn.className = 'ex-as-get installing';
          btn.innerHTML = '<span class="ex-as-spin"></span>安装中';
          window.Notifications.toast('App Store', `正在下载 ${a.name}…`, 'appstore');
          setTimeout(() => {
            state.status[a.name] = 'open';
            // 持久化安装状态（即使窗口已关闭也保留）
            asData.installed[a.name] = true;
            saveInstalled();
            if (!btn.isConnected) return;
            btn.className = 'ex-as-get open';
            btn.textContent = '打开';
            const priceEl = card.querySelector('.ex-as-price');
            if (priceEl) priceEl.textContent = '已安装';
            window.Notifications.toast('App Store', `${a.name} 已安装。`, 'appstore');
          }, 1500);
        } else if (st === 'open') {
          window.Notifications.toast('App Store', `正在打开 ${a.name}…`, 'appstore');
        }
      });

      const card = U.el('div', {
        class: 'ex-as-card',
        'data-app-card': '1',
        'data-cat': a.cat,
        'data-search': `${a.name} ${a.desc} ${a.dev} ${a.cat}`.toLowerCase(),
        onclick: () => window.Notifications.toast('App Store', `${a.name} — ${a.desc}（模拟详情页）`, 'appstore'),
      },
        U.el('div', { class: 'ex-as-card-art', html: asArtwork(a.color, i, a.name) }),
        U.el('div', { class: 'ex-as-card-body' },
          U.el('div', { class: 'ex-as-card-head' },
            U.el('div', {
              class: 'ex-as-icon-sm',
              style: { background: `linear-gradient(135deg, ${a.color}, ${shadeHex(a.color, .72)})` },
              text: a.icon,
            }),
            U.el('div', { class: 'ex-as-titles' },
              U.el('div', { class: 'ex-as-name', text: a.name }),
              U.el('div', { class: 'ex-as-meta', text: `${a.cat} · ${a.dev}` }),
            ),
          ),
          U.el('div', { class: 'ex-as-desc', text: a.desc }),
          U.el('div', { class: 'ex-as-card-foot' },
            U.el('div', { class: 'ex-as-price', text: state.status[a.name] === 'open' ? '已安装' : '免费' }),
            btn,
          ),
        ),
      );
      stagger(card, i);
      grid.appendChild(card);
    });
    main.appendChild(grid);
    main.appendChild(empty);

    function applyFilter() {
      let visible = 0;
      grid.querySelectorAll('[data-app-card]').forEach(card => {
        const okQ = !state.q || card.dataset.search.includes(state.q);
        const okC = state.cat === '全部' || card.dataset.cat === state.cat;
        const show = okQ && okC;
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      countEl.textContent = visible === featuredApps.length ? `${featuredApps.length} 款` : `${visible} / ${featuredApps.length} 款`;
      metaEl.textContent = visible === featuredApps.length ? `${featuredApps.length} 个 App` : `${visible} 个结果`;
      empty.style.display = visible ? 'none' : 'block';
    }

    const content = U.el('div', { class: 'app-split ex-as' }, side, main);
    renderSide();
    applyFilter();

    window.WM.create({
      title: 'App Store', app: 'appstore', icon: 'appstore',
      width: 980, height: 764, minWidth: 680, minHeight: 440,
      content,
    });
  }

  /* ================= 活动监视器 ================= */
  const baseProcesses = [
    { name: 'Finder', user: '用户', cpu: 2.1, mem: 148, pid: 288 },
    { name: 'Safari 浏览器', user: '用户', cpu: 8.4, mem: 622, pid: 512 },
    { name: '系统设置', user: '用户', cpu: 1.2, mem: 186, pid: 640 },
    { name: 'Siri', user: '用户', cpu: 4.8, mem: 340, pid: 712 },
    { name: '控制中心', user: '用户', cpu: 0.8, mem: 96, pid: 402 },
    { name: 'Dock', user: '用户', cpu: 1.6, mem: 112, pid: 415 },
    { name: 'WindowServer', user: '窗口服务', cpu: 12.2, mem: 890, pid: 128 },
    { name: 'kernel_task', user: 'root', cpu: 6.7, mem: 1240, pid: 0 },
    { name: 'bluetoothd', user: 'root', cpu: 0.3, mem: 42, pid: 156 },
    { name: 'airportd', user: 'root', cpu: 0.2, mem: 38, pid: 161 },
    { name: 'mds_stores', user: 'root', cpu: 1.9, mem: 210, pid: 189 },
    { name: 'loginwindow', user: '用户', cpu: 0.4, mem: 74, pid: 214 },
    { name: 'NotificationCenter', user: '用户', cpu: 0.6, mem: 88, pid: 431 },
    { name: 'Music', user: '用户', cpu: 2.8, mem: 254, pid: 801 },
    { name: 'Terminal', user: '用户', cpu: 1.1, mem: 96, pid: 822 },
    { name: 'webcontent', user: '用户', cpu: 5.2, mem: 520, pid: 534 },
  ];
  const AM_TABS = ['CPU', '内存', '能量', '磁盘', '网络'];

  function openActivity() {
    const existing = window.WM.anyWindowOf('activity');
    if (existing) { window.WM.focus(existing[0]); return; }

    let tab = 'CPU';
    let selectedPid = null;

    const processes = baseProcesses.map((p, i) => ({
      ...p,
      energy: +(p.cpu * 0.75 + 1 + (i % 5) * 0.6).toFixed(1),
      read: +(p.cpu * 0.8 + (i % 7) * 0.4 + 0.2).toFixed(1),
      write: +(p.cpu * 0.5 + (i % 4) * 0.3 + 0.1).toFixed(1),
      netIn: +(p.cpu * 0.45 + (i % 6) * 0.2 + 0.05).toFixed(2),
      netOut: +(p.cpu * 0.18 + (i % 3) * 0.1).toFixed(2),
    }));

    const seedSeries = () => Array.from({ length: 60 }, () => 25 + Math.random() * 35);
    const hist = {};
    AM_TABS.forEach(t => { hist[t] = [seedSeries(), seedSeries()]; });

    const GRAPH = {
      'CPU': [{ title: 'CPU 负载', color: '#0a84ff', unit: '%' }, { title: '内存压力', color: '#34c759', unit: '%' }],
      '内存': [{ title: '内存压力', color: '#34c759', unit: '%' }, { title: '已用内存', color: '#5ac8fa', unit: '%' }],
      '能量': [{ title: '能源影响', color: '#ff9f0a', unit: '%' }, { title: 'GPU 负载', color: '#af52de', unit: '%' }],
      '磁盘': [{ title: '磁盘读取', color: '#0a84ff', unit: 'MB/s', scale: 0.18 }, { title: '磁盘写入', color: '#ff9500', unit: 'MB/s', scale: 0.12 }],
      '网络': [{ title: '网络接收', color: '#34c759', unit: 'MB/s', scale: 0.15 }, { title: '网络发送', color: '#5ac8fa', unit: 'MB/s', scale: 0.07 }],
    };
    const cpuColor = (v) => v > 8 ? '#ff3b30' : v > 4 ? '#ff9500' : null;

    const COLS = {
      'CPU': {
        sort: p => p.cpu,
        cols: [
          { label: '进程名称', flex: 2, value: p => p.name, bold: true },
          { label: '用户', flex: 1, value: p => p.user, sec: true },
          { label: '% CPU', flex: 1, right: true, value: p => p.cpu.toFixed(1), color: p => cpuColor(p.cpu) },
          { label: '内存', flex: 1, right: true, value: p => `${p.mem} MB` },
          { label: 'PID', flex: 1, right: true, value: p => String(p.pid), sec: true },
        ],
      },
      '内存': {
        sort: p => p.mem,
        cols: [
          { label: '进程名称', flex: 2, value: p => p.name, bold: true },
          { label: '用户', flex: 1, value: p => p.user, sec: true },
          { label: '内存', flex: 1, right: true, value: p => `${p.mem} MB` },
          { label: '% CPU', flex: 1, right: true, value: p => p.cpu.toFixed(1), color: p => cpuColor(p.cpu) },
          { label: 'PID', flex: 1, right: true, value: p => String(p.pid), sec: true },
        ],
      },
      '能量': {
        sort: p => p.energy,
        cols: [
          { label: '进程名称', flex: 2, value: p => p.name, bold: true },
          { label: '用户', flex: 1, value: p => p.user, sec: true },
          { label: '能源影响', flex: 1, right: true, value: p => p.energy.toFixed(1), color: p => cpuColor(p.energy) },
          { label: '内存', flex: 1, right: true, value: p => `${p.mem} MB` },
          { label: 'PID', flex: 1, right: true, value: p => String(p.pid), sec: true },
        ],
      },
      '磁盘': {
        sort: p => p.read,
        cols: [
          { label: '进程名称', flex: 2, value: p => p.name, bold: true },
          { label: '用户', flex: 1, value: p => p.user, sec: true },
          { label: '读取', flex: 1, right: true, value: p => `${p.read.toFixed(1)} MB/s` },
          { label: '写入', flex: 1, right: true, value: p => `${p.write.toFixed(1)} MB/s` },
          { label: 'PID', flex: 1, right: true, value: p => String(p.pid), sec: true },
        ],
      },
      '网络': {
        sort: p => p.netIn,
        cols: [
          { label: '进程名称', flex: 2, value: p => p.name, bold: true },
          { label: '用户', flex: 1, value: p => p.user, sec: true },
          { label: '接收', flex: 1, right: true, value: p => `${p.netIn.toFixed(2)} MB/s` },
          { label: '发送', flex: 1, right: true, value: p => `${p.netOut.toFixed(2)} MB/s` },
          { label: 'PID', flex: 1, right: true, value: p => String(p.pid), sec: true },
        ],
      },
    };

    const content = U.el('div', { class: 'ex-am' });
    const graphs = U.el('div', { class: 'ex-am-graphs' });
    const tableWrap = U.el('div', { class: 'ex-am-tablewrap' });
    const statusBar = U.el('div', { class: 'ex-am-status' });

    function fmtGraphValue(cfg, v) {
      return cfg.unit === '%' ? `${v.toFixed(1)}%` : `${(v * cfg.scale).toFixed(1)} MB/s`;
    }
    function toPoints(arr) {
      return arr.map((v, i) => `${((i / (arr.length - 1)) * 100).toFixed(2)},${U.clamp(100 - v, 2, 98).toFixed(2)}`).join(' ');
    }
    function lineSvg(points, color, fillId) {
      return `<defs><linearGradient id="${fillId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${color}" stop-opacity=".38"/>
        <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
      </linearGradient></defs>
      <polyline points="${points} 100,100 0,100" fill="url(#${fillId})" stroke="none"/>
      <polyline points="${points}" fill="none" stroke="${color}" stroke-width="1.4"
        vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>`;
    }

    function renderGraphs() {
      graphs.innerHTML = '';
      GRAPH[tab].forEach((cfg, ci) => {
        const data = hist[tab][ci];
        const last = data[data.length - 1];
        graphs.appendChild(U.el('div', { class: 'ex-am-card' },
          U.el('div', { class: 'ex-am-card-head' },
            U.el('div', { class: 'ex-am-card-title', text: cfg.title }),
            U.el('div', { class: 'ex-am-card-value', text: fmtGraphValue(cfg, last) }),
          ),
          svgEl('0 0 100 100', { width: '100%', height: '52px', display: 'block', marginTop: '4px' },
            lineSvg(toPoints(data), cfg.color, 'exAm' + U.randomId())),
        ));
      });
    }

    function renderTable() {
      const keepScroll = tableWrap.scrollTop;
      tableWrap.innerHTML = '';
      const def = COLS[tab];
      const sorted = [...processes].sort((a, b) => def.sort(b) - def.sort(a));
      const table = U.el('div', { class: 'ex-am-table' });
      table.appendChild(U.el('div', { class: 'ex-am-thead' },
        def.cols.map(c => U.el('div', {
          class: 'ex-am-cell' + (c.right ? ' num' : '') + (c.bold ? ' name' : ''),
          style: { flex: c.flex },
          text: c.label,
        })),
      ));
      sorted.forEach(p => {
        const row = U.el('div', {
          class: 'ex-am-row' + (p.pid === selectedPid ? ' sel' : ''),
          title: `${p.name} · PID ${p.pid}`,
          onclick: () => { selectedPid = p.pid; renderTable(); },
        });
        def.cols.forEach(c => {
          const st = { flex: c.flex };
          const color = c.color ? c.color(p) : null;
          if (color) st.color = color;
          row.appendChild(U.el('div', {
            class: 'ex-am-cell' + (c.right ? ' num' : '') + (c.sec ? ' sec' : '') + (c.bold ? ' name' : ''),
            style: st,
          }, c.value(p)));
        });
        table.appendChild(row);
      });
      tableWrap.appendChild(table);
      tableWrap.scrollTop = keepScroll;
    }

    function renderStatus() {
      const totalCpu = processes.reduce((s, p) => s + p.cpu, 0);
      const totalMem = processes.reduce((s, p) => s + p.mem, 0);
      statusBar.innerHTML = '';
      [
        `进程数：${processes.length + 184}`,
        `CPU 使用：${totalCpu.toFixed(1)}%`,
        `内存使用：${(totalMem / 1024).toFixed(2)} GB / 18 GB`,
        `系统：12 天 3:24`,
        `负载：2.48 2.31 2.18`,
      ].forEach(t => statusBar.appendChild(U.el('span', { text: t })));
    }

    const toolbar = U.el('div', { class: 'ex-am-toolbar' },
      U.el('div', { class: 'mac-seg' },
        AM_TABS.map(t => U.el('button', {
          class: tab === t ? 'on' : '',
          text: t,
          onclick: () => {
            if (tab === t) return;
            tab = t;
            toolbar.querySelectorAll('.mac-seg button').forEach(b => b.classList.toggle('on', b.textContent === t));
            renderGraphs();
            renderTable();
            if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
              graphs.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' });
            }
            window.Notifications.toast('活动监视器', `已切换到${t}视图`, 'activity');
          },
        })),
      ),
      U.el('button', {
        class: 'ex-am-quit', style: { marginLeft: 'auto' }, text: '退出进程',
        onclick: () => {
          if (selectedPid === null) {
            window.Notifications.toast('活动监视器', '请选择要退出的进程（模拟）', 'activity');
            return;
          }
          const p = processes.find(x => x.pid === selectedPid);
          window.Notifications.toast('活动监视器', p ? `已退出 ${p.name}（模拟）` : '请选择要退出的进程（模拟）', 'activity');
        },
      }),
    );

    renderGraphs();
    renderTable();
    renderStatus();
    content.appendChild(toolbar);
    content.appendChild(graphs);
    content.appendChild(tableWrap);
    content.appendChild(statusBar);

    // 实时刷新
    const state = { winId: null };
    const timer = setInterval(() => {
      AM_TABS.forEach(t => {
        hist[t] = hist[t].map(series => [
          ...series.slice(1),
          U.clamp(series[series.length - 1] + (Math.random() - 0.5) * 10, 6, 94),
        ]);
      });
      processes.forEach(p => {
        p.cpu = U.clamp(p.cpu + (Math.random() - 0.5) * 1.4, 0.1, 22);
        p.energy = U.clamp(p.energy + (Math.random() - 0.5) * 0.6, 0.1, 22);
        p.read = U.clamp(p.read + (Math.random() - 0.5) * 0.8, 0, 24);
        p.write = U.clamp(p.write + (Math.random() - 0.5) * 0.5, 0, 16);
        p.netIn = U.clamp(p.netIn + (Math.random() - 0.5) * 0.12, 0, 8);
        p.netOut = U.clamp(p.netOut + (Math.random() - 0.5) * 0.08, 0, 6);
      });
      if (window.WM.exists(state.winId)) {
        renderGraphs();
        renderTable();
        renderStatus();
      }
    }, 1500);

    state.winId = window.WM.create({
      title: '活动监视器', app: 'activity', icon: 'activity',
      width: 860, height: 600, minWidth: 580, minHeight: 400,
      content,
      onClose: () => clearInterval(timer),
    });
  }

  window.Apps.weather = { open: openWeather };
  window.Apps.stocks = { open: openStocks };
  window.Apps.appstore = { open: openAppStore };
  window.Apps.activity = { open: openActivity };
})();
