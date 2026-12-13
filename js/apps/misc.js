/* ===== apps/misc.js — 其他应用（关于本机、邮件、地图、信息、FaceTime、系统信息、键盘快捷键） ===== */
window.Apps = window.Apps || {};

(() => {
  /* ------------------------------------------------------------------
   * 作用域样式（mc-*）：本文件中的应用全部用内联样式构建，因此把
   * 材质 / 发丝线 / hover / 动效统一放在这里（只作用于 mc-* 子树）。
   * 基准：_macos_qa/POLISH-SPEC.md
   * ------------------------------------------------------------------ */
  if (!document.getElementById('mc-polish-style')) {
    const tag = document.createElement('style');
    tag.id = 'mc-polish-style';
    tag.textContent = `
/* ============================================================
   misc.js 作用域样式 — AppKit 观感（越接近真实 macOS 越好）
   只作用于 .mc-app 子树；材质/颜色优先使用共享层变量：
   --label-1/2/3、--app-content-bg、--app-sidebar-bg、--app-toolbar-bg、
   --app-field-bg、--app-hairline、--ctl-h、--row-h、--sel-bg。
   不引入大面积阴影，卡片用 0.5px 发丝线。
   ============================================================ */

/* ---------- 基础 ---------- */
.mc-app {
  --mc-hover: var(--app-hover);
  --mc-in: rgba(120, 120, 128, .16);
  color: var(--label-1);
  font-size: 13px;
  line-height: 1.35;
  -webkit-font-smoothing: antialiased;
  letter-spacing: -.006em;
}
html.dark-mode .mc-app { --mc-in: rgba(255, 255, 255, .15); }
.win .mc-app { background: var(--app-content-bg); }

.mc-pane {
  width: 100%; height: 100%; overflow-y: auto;
  padding: 20px 22px; background: var(--app-content-bg);
}
.mc-h1 {
  font-size: 20px; font-weight: 700; letter-spacing: -.3px;
  color: var(--label-1); margin-bottom: 13px;
}
.mc-note { font-size: 11px; line-height: 1.55; color: var(--label-2); }

/* ---------- 图标 ---------- */
.mc-ico { display: inline-flex; align-items: center; justify-content: center; flex: none; color: currentColor; }
.mc-ico svg { display: block; }
.mc-app .mac-btn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; }

/* ---------- 卡片 / 行 ---------- */
.win .mc-app .mc-card {
  background: var(--app-content-bg);
  border: .5px solid var(--app-hairline);
  border-radius: 10px;
  box-shadow: none;
  overflow: hidden;
}
.mc-row {
  position: relative;
  display: flex; align-items: center; gap: 10px;
  min-height: var(--row-h); padding: 0 12px;
  transition: background-color 120ms var(--ease-standard);
}
.mc-row::after {
  content: ""; position: absolute; left: 12px; right: 0; bottom: 0;
  height: .5px; background: var(--app-hairline); pointer-events: none;
}
.mc-row:last-child::after { display: none; }
.mc-row:hover { background: var(--app-hover); }
.mc-row-label { font-size: 12.5px; color: var(--label-1); }
.mc-row-right {
  margin-left: auto; font-size: 12px; color: var(--label-2);
  text-align: right; font-variant-numeric: tabular-nums;
}
.mc-row-group {
  min-height: 30px; background: var(--app-surface-alt);
  font-size: 12px; font-weight: 600; color: var(--label-2);
}
.mc-row-group:hover { background: var(--app-surface-alt); }

/* ---------- 图标按钮 ---------- */
.mc-icon-btn {
  width: 26px; height: 24px; flex: none; padding: 0;
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 5px; color: var(--label-1); background: transparent;
  transition: background-color 120ms var(--ease-standard), transform 90ms var(--ease-standard);
}
.mc-icon-btn:hover { background: var(--app-hover); }
.mc-icon-btn:active { background: rgba(0, 0, 0, .10); transform: scale(.96); }
html.dark-mode .mc-icon-btn:active { background: rgba(255, 255, 255, .16); }
.mc-mail-toolbar .mc-icon-btn { width: 28px; height: 28px; }
.mc-compose-btn { height: 24px; padding: 0 9px; font-size: 12.5px; }

/* ---------- 输入框（共享层已给基础，这里统一为 AppKit 尺寸） ---------- */
.win .mc-app .mc-search,
.win .mc-app .mc-msg-search,
.win .mc-app .mc-contacts-search,
.win .mc-app .mc-picker-search {
  height: var(--ctl-h);
  padding: 0 7px 0 22px;
  border-radius: 5px;
  border: .5px solid var(--app-hairline-strong);
  background: var(--app-field-bg);
  box-shadow: inset 0 .5px 1.5px rgba(0, 0, 0, .06);
  font-size: 12px;
  color: var(--label-1);
  outline: none;
  background-image: radial-gradient(circle at 10px 50%, transparent 0, transparent 0);
  transition: border-color 140ms var(--ease-standard), box-shadow 140ms var(--ease-standard);
}
html.dark-mode .win .mc-app .mc-search,
html.dark-mode .win .mc-app .mc-msg-search,
html.dark-mode .win .mc-app .mc-contacts-search,
html.dark-mode .win .mc-app .mc-picker-search {
  border-color: rgba(255, 255, 255, .16);
  box-shadow: inset 0 .5px 1.5px rgba(0, 0, 0, .28);
}
.win .mc-app .mc-search:focus,
.win .mc-app .mc-msg-search:focus,
.win .mc-app .mc-contacts-search:focus,
.win .mc-app .mc-picker-search:focus {
  border-color: rgba(10, 132, 255, .65);
  box-shadow: var(--focus-ring);
}

/* ---------- 空状态 / 动画 ---------- */
.mc-empty {
  height: 100%; min-height: 90px; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 6px;
  color: var(--label-2); font-size: 12px; text-align: center; padding: 18px;
}
.mc-empty-ico {
  width: 26px; height: 26px; display: flex; align-items: center;
  justify-content: center; color: var(--label-3);
}
.mc-empty-ico svg { width: 26px; height: 26px; }
.mc-in { animation: mcFadeUp 260ms var(--ease-out) both; }
@keyframes mcFadeUp {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
}
@keyframes mcMaskIn { from { opacity: 0; } to { opacity: 1; } }

/* ============================================================
   关于本机
   ============================================================ */
.mc-about { padding: 20px 22px 24px; }
.mc-about-hero {
  display: flex; flex-direction: column; align-items: center;
  gap: 3px; padding: 8px 0 17px;
}
.mc-mac-wrap { display: flex; flex-direction: column; align-items: center; }
.mc-mac {
  width: 190px; height: 114px; border-radius: 10px 10px 4px 4px;
  padding: 5px 5px 7px; display: flex;
  background: linear-gradient(155deg, #e3e7ee, #b9c2d1 58%, #a6b0c1);
  box-shadow: inset 0 .5px 0 rgba(255, 255, 255, .7);
}
html.dark-mode .mc-mac {
  background: linear-gradient(155deg, #4a4f59, #343941 60%, #2b2f36);
  box-shadow: inset 0 .5px 0 rgba(255, 255, 255, .2);
}
.mc-mac-screen {
  flex: 1; border-radius: 6px; overflow: hidden; position: relative;
  background:
    radial-gradient(60% 55% at 30% 30%, rgba(255, 255, 255, .4), transparent 62%),
    linear-gradient(150deg, #2d4a86, #a06bb4 52%, #e69a72);
  box-shadow: inset 0 0 0 .5px rgba(0, 0, 0, .3);
}
.mc-mac-notch {
  position: absolute; top: 0; left: 50%; transform: translateX(-50%);
  width: 34px; height: 6px; border-radius: 0 0 4px 4px; background: #16171a;
}
.mc-mac-base {
  width: 208px; height: 6px; margin-top: 1px; border-radius: 0 0 5px 5px;
  background: linear-gradient(180deg, #d5dae3, #aeb7c6);
}
html.dark-mode .mc-mac-base { background: linear-gradient(180deg, #464b55, #33373e); }
.mc-about-name {
  font-size: 20px; font-weight: 700; margin-top: 9px;
  letter-spacing: -.3px; color: var(--label-1);
}
.mc-about-sub { font-size: 11px; color: var(--label-2); }
.mc-about .mc-card { max-width: 360px; margin: 0 auto; }
.mc-about .mc-row { min-height: 28px; padding: 0 12px; }
.mc-about .mc-row::after { left: 0; }
.mc-about .mc-row-label { font-size: 12px; }
.mc-about .mc-row-right { font-size: 12px; }
.mc-about-note { text-align: center; margin-top: 13px; }

/* ============================================================
   邮件
   ============================================================ */
.win .mc-app.mc-mail { display: flex; flex-direction: column; background: var(--app-content-bg); }
.mc-mail-toolbar {
  display: flex; align-items: center; gap: 2px; flex: none;
  height: 40px; padding: 0 10px;
  background: var(--app-toolbar-bg);
  border-bottom: .5px solid var(--app-hairline);
  box-shadow: none;
}
html.dark-mode .mc-mail-toolbar { background: var(--app-toolbar-bg); }
.mc-mail-sep { width: 1px; height: 16px; flex: none; margin: 0 5px; background: var(--app-hairline); }
.mc-mail-toolbar .mc-search { margin-left: auto; width: 170px; }
.mc-mail-body { flex: 1; display: flex; min-height: 0; background: transparent; }
.mc-mail-boxes {
  width: 200px; flex: none; overflow-y: auto; padding: 8px 3px;
  background: var(--app-sidebar-bg);
  border-right: .5px solid var(--app-hairline);
}
.mc-box-title {
  font-size: 11px; font-weight: 600; color: var(--label-2);
  padding: 10px 8px 2px;
}
.mc-box {
  display: flex; align-items: center; gap: 7px;
  height: var(--side-row-h); min-height: var(--side-row-h);
  margin: 0 4px; padding: 0 8px; border-radius: 6px;
  font-size: 13px; color: var(--label-1); cursor: pointer;
  transition: background-color 120ms var(--ease-standard), color 120ms var(--ease-standard);
}
.mc-box.has-count { height: 28px; min-height: 28px; }
.mc-box:hover { background: var(--side-hover); }
.mc-box.active { background: var(--side-sel); color: var(--label-1); }
.mc-box.active .mc-box-count { color: var(--label-2); }
.mc-box .mc-ico { width: 16px; height: 16px; color: var(--label-2); }
.mc-box .mc-ico-inbox, .mc-box .mc-ico-sent { color: #0a84ff; }
.mc-box .mc-ico-star { color: #ff9f0a; }
.mc-box .mc-ico-draft, .mc-box .mc-ico-spam { color: #8e8e93; }
html.dark-mode .mc-box .mc-ico-draft,
html.dark-mode .mc-box .mc-ico-spam { color: rgba(255, 255, 255, .55); }
.mc-box-count {
  margin-left: auto; font-size: 11px; color: var(--label-2);
  font-variant-numeric: tabular-nums;
}
.mc-maillist {
  width: 300px; flex: none; overflow-y: auto;
  background: var(--app-content-bg);
  border-right: .5px solid var(--app-hairline);
}
.mc-list-head {
  position: sticky; top: 0; z-index: 1;
  display: flex; align-items: center; gap: 6px;
  height: 24px; padding: 0 12px;
  font-size: 11px; font-weight: 500; color: var(--label-2);
  background: var(--app-content-bg);
  border-bottom: .5px solid var(--app-hairline);
}
.mc-list-sub { margin-left: auto; font-size: 11px; font-weight: 400; color: var(--label-2); }
.mc-mail-row {
  position: relative; display: flex; align-items: center; gap: 7px;
  height: 52px; padding: 0 10px 0 9px;
  cursor: pointer;
  transition: background-color 120ms var(--ease-standard);
}
.mc-mail-row:hover { background: var(--app-hover); }
.win .win-body .mc-app.mc-mail .mc-mail-row.sel { background: var(--sel-bg); }
.win .win-body .mc-app.mc-mail .mc-mail-row.sel * { color: #fff !important; }
.win .win-body .mc-app.mc-mail .mc-mail-row.sel .mc-unread-dot { background: #fff; }
.win.inactive .win-body .mc-app.mc-mail .mc-mail-row.sel { background: rgba(120, 120, 128, .28); }
.win.inactive .win-body .mc-app.mc-mail .mc-mail-row.sel * { color: var(--label-1) !important; }
.mc-unread-dot {
  width: 6px; height: 6px; border-radius: 50%; flex: none;
  background: var(--accent); opacity: 0;
  transition: opacity 120ms var(--ease-standard);
}
.mc-mail-row.unread .mc-unread-dot { opacity: 1; }
.mc-mail-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.mc-mail-line { display: flex; align-items: baseline; gap: 8px; }
.mc-mail-from {
  font-size: 12.5px; font-weight: 500; color: var(--label-1);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.mc-mail-row.unread .mc-mail-from { font-weight: 700; }
.mc-mail-date { margin-left: auto; flex: none; font-size: 10.5px; color: var(--label-3); }
.mc-mail-subject {
  font-size: 11.5px; color: var(--label-2);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.mc-mail-row.unread .mc-mail-subject { color: var(--label-1); }
.mc-star {
  width: 20px; height: 20px; flex: none; display: flex;
  align-items: center; justify-content: center;
  border-radius: 4px; color: var(--label-2); opacity: 0; cursor: pointer;
  transition: opacity 120ms var(--ease-standard), background-color 120ms var(--ease-standard);
}
.mc-star svg path { fill: none; }
.mc-mail-row:hover .mc-star { opacity: .55; }
.mc-mail-row.starred .mc-star { opacity: 1; color: #ff9f0a; }
.mc-mail-row.starred .mc-star svg path { fill: currentColor; }
.mc-star:hover { opacity: 1; background: rgba(0, 0, 0, .06); }
html.dark-mode .mc-star:hover { background: rgba(255, 255, 255, .12); }
.mc-reader {
  flex: 1; min-width: 0; overflow-y: auto;
  padding: 18px 22px 24px; background: var(--app-content-bg);
}
.mc-reader-subject {
  font-size: 17px; font-weight: 600; letter-spacing: -.2px;
  color: var(--label-1); margin-bottom: 5px;
}
.mc-reader-meta {
  font-size: 11px; color: var(--label-2);
  padding-bottom: 10px; border-bottom: .5px solid var(--app-hairline);
  margin-bottom: 14px;
}
.mc-reader-body {
  font-size: 14px; line-height: 1.8; color: var(--label-1); white-space: pre-wrap;
}
.mc-reader-actions { display: flex; align-items: center; gap: 7px; margin-top: 20px; flex-wrap: wrap; }

/* 撰写 */
.win .mc-app.mc-compose { display: flex; flex-direction: column; background: var(--app-content-bg); }
.mc-compose-form {
  flex: 1; min-height: 0; overflow-y: auto;
  display: flex; flex-direction: column; padding: 8px 16px 0;
}
.mc-compose-field {
  position: relative; display: flex; align-items: center; gap: 8px;
  min-height: 28px; border-bottom: .5px solid var(--app-hairline);
  transition: border-bottom-color 140ms var(--ease-standard);
}
.mc-compose-field:focus-within { border-bottom-color: var(--accent); }
.mc-compose-label { width: 46px; flex: none; font-size: 12px; color: var(--label-2); }
.win .mc-app .mc-compose-input {
  flex: 1; min-width: 0; height: var(--ctl-h);
  padding: 0 1px; border: none; border-radius: 0;
  background: transparent; box-shadow: none;
  font-size: 13px; color: var(--label-1); outline: none;
}
.win .mc-app .mc-compose-input:focus { border: none; box-shadow: none; }
.mc-compose-body {
  flex: 1; min-height: 120px; margin: 8px 0 0; padding: 4px 1px;
  resize: none; border: none; outline: none; background: transparent;
  font-family: var(--ui-font); font-size: 13px; line-height: 1.6;
  color: var(--label-1);
}
.win .mc-app.mc-compose .mc-compose-body,
.win .mc-app.mc-compose .mc-compose-body:focus {
  border: none; border-radius: 0; background: transparent; box-shadow: none;
}
.mc-compose-hints {
  display: none; position: absolute; top: 26px; left: 46px; right: 0; z-index: 6;
  background: #fff; border: .5px solid var(--app-hairline); border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, .16); overflow: hidden;
}
html.dark-mode .mc-compose-hints { background: #2c2c2e; border-color: rgba(255, 255, 255, .14); }
.mc-compose-hints.show { display: block; }
.mc-hint-row {
  display: flex; align-items: center; gap: 8px;
  min-height: 28px; padding: 0 10px;
  font-size: 12.5px; color: var(--label-1); cursor: pointer;
  transition: background-color 120ms var(--ease-standard);
}
.mc-hint-row:hover { background: var(--app-hover); }
html.dark-mode .mc-hint-row:hover { background: rgba(255, 255, 255, .08); }
.mc-hint-sub {
  margin-left: auto; font-size: 11px; color: var(--label-2);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.mc-compose-foot {
  flex: none; display: flex; align-items: center; gap: 8px;
  height: 40px; padding: 0 16px;
  border-top: .5px solid var(--app-hairline);
  background: var(--app-toolbar-bg);
}
.mc-compose-foot .mc-note { margin-left: auto; }

/* ============================================================
   地图
   ============================================================ */
.mc-map { position: relative; height: 100%; overflow: hidden; background: #dfe8d8; }
.mc-map-canvas {
  position: absolute; inset: -12%; transform-origin: 50% 55%;
  transition: transform 260ms var(--ease-standard);
  background:
    radial-gradient(45% 38% at 25% 28%, #b6e3b6, transparent 62%),
    radial-gradient(38% 32% at 72% 62%, #b6d6e8, transparent 62%),
    radial-gradient(32% 28% at 60% 22%, #e8e6b6, transparent 60%),
    linear-gradient(135deg, #e8e4d0, #d8e8d0 42%, #c8dce8 82%);
}
html.dark-mode .mc-map-canvas {
  background:
    radial-gradient(45% 38% at 25% 28%, #1d3a2a, transparent 62%),
    radial-gradient(38% 32% at 72% 62%, #16303f, transparent 62%),
    radial-gradient(32% 28% at 60% 22%, #33321f, transparent 60%),
    linear-gradient(135deg, #191b1d, #1b2420 42%, #182530 82%);
}
.mc-road { position: absolute; background: #fff; opacity: .9; box-shadow: 0 0 0 1.5px #e8c992; }
.mc-road.minor { box-shadow: none; opacity: .62; }
html.dark-mode .mc-road { background: #55575e; box-shadow: 0 0 0 1.5px #6b6350; opacity: .9; }
html.dark-mode .mc-road.minor { background: #3f4148; opacity: .7; }
.mc-block { position: absolute; border-radius: 3px; background: rgba(255, 255, 255, .5); box-shadow: inset 0 0 0 .5px rgba(0, 0, 0, .05); }
html.dark-mode .mc-block { background: rgba(255, 255, 255, .08); box-shadow: inset 0 0 0 .5px rgba(255, 255, 255, .05); }
.mc-park { position: absolute; border-radius: 10px; background: rgba(112, 182, 112, .42); border: 1.5px solid rgba(90, 160, 90, .45); }
html.dark-mode .mc-park { background: rgba(58, 132, 86, .36); border-color: rgba(90, 190, 120, .34); }
.mc-lake { position: absolute; border-radius: 14px; background: rgba(118, 178, 220, .44); border: 1.5px solid rgba(90, 150, 190, .45); }
html.dark-mode .mc-lake { background: rgba(42, 102, 164, .42); border-color: rgba(80, 150, 210, .4); }
.mc-map-label {
  position: absolute; font-size: 10.5px; font-weight: 600; color: #2c5c2c;
  text-shadow: 0 1px 0 rgba(255, 255, 255, .5); pointer-events: none;
}
.mc-map-label-water { color: #2c5c8c; }
html.dark-mode .mc-map-label { color: rgba(232, 242, 238, .88); text-shadow: 0 1px 2px rgba(0, 0, 0, .7); }
html.dark-mode .mc-map-label-water { color: rgba(160, 208, 255, .92); }
.mc-map-pin { position: absolute; width: 30px; height: 42px; transform: translate(-50%, -100%); pointer-events: none; filter: drop-shadow(0 3px 5px rgba(0, 0, 0, .28)); }
.mc-map-pin-head {
  position: absolute; left: 0; top: 0; width: 30px; height: 30px; border-radius: 50%;
  background: radial-gradient(circle at 34% 28%, #ff7183, #ff2d55 58%, #d70015);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, .45), inset 0 -1px 2px rgba(0, 0, 0, .22);
}
.mc-map-pin-dot {
  position: absolute; left: 50%; top: 50%; width: 10px; height: 10px;
  margin: -5px 0 0 -5px; border-radius: 50%; background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, .3);
}
.mc-map-pin-tail {
  position: absolute; left: 50%; bottom: 0; margin-left: -5px;
  width: 0; height: 0; border-left: 5px solid transparent;
  border-right: 5px solid transparent; border-top: 14px solid #d70015;
}
.mc-map-search {
  position: absolute; top: 12px; left: 12px;
  width: 220px; height: 28px; display: flex; align-items: center; gap: 6px;
  padding: 0 9px; border-radius: 6px; cursor: text;
  background: rgba(255, 255, 255, .94);
  border: .5px solid rgba(0, 0, 0, .14);
  box-shadow: 0 1px 3px rgba(0, 0, 0, .12);
  font-size: 12.5px; color: var(--label-2);
  transition: background-color 140ms var(--ease-standard), box-shadow 140ms var(--ease-standard);
}
.mc-map-search:hover { background: #fff; box-shadow: 0 2px 6px rgba(0, 0, 0, .16); }
html.dark-mode .mc-map-search { background: rgba(44, 44, 46, .94); border-color: rgba(255, 255, 255, .14); color: var(--label-2); }
.mc-map-ctrls { position: absolute; top: 12px; right: 12px; display: flex; flex-direction: column; gap: 6px; }
.mc-map-ctrl {
  width: 28px; height: 28px; border-radius: 6px;
  display: flex; align-items: center; justify-content: center;
  color: var(--label-1); cursor: pointer;
  background: rgba(255, 255, 255, .94);
  border: .5px solid rgba(0, 0, 0, .14);
  box-shadow: 0 1px 3px rgba(0, 0, 0, .12);
  transition: background-color 120ms var(--ease-standard), opacity 140ms var(--ease-standard), transform 90ms var(--ease-standard);
}
.mc-map-ctrl:hover { background: #fff; }
.mc-map-ctrl:active { transform: scale(.95); }
.mc-map-ctrl.off { opacity: .4; pointer-events: none; }
html.dark-mode .mc-map-ctrl { background: rgba(44, 44, 46, .94); border-color: rgba(255, 255, 255, .14); color: var(--label-1); }
html.dark-mode .mc-map-ctrl:hover { background: rgba(64, 64, 68, .96); }
.mc-map-card {
  position: absolute; left: 12px; right: 12px; bottom: 12px;
  display: flex; align-items: center; gap: 12px;
  padding: 10px 13px; border-radius: 10px;
  background: rgba(255, 255, 255, .94);
  border: .5px solid rgba(0, 0, 0, .12);
  box-shadow: 0 2px 10px rgba(0, 0, 0, .14);
}
html.dark-mode .mc-map-card { background: rgba(44, 44, 46, .94); border-color: rgba(255, 255, 255, .14); }
.mc-map-card-ico { width: 30px; height: 30px; flex: none; display: flex; align-items: center; justify-content: center; color: var(--label-1); }
.mc-map-card-title { font-size: 13px; font-weight: 600; color: var(--label-1); }
.mc-map-card-sub { font-size: 11px; color: var(--label-2); margin-top: 1px; }
.mc-map-attrib { position: absolute; right: 14px; bottom: 76px; font-size: 9.5px; color: rgba(0, 0, 0, .42); pointer-events: none; }
html.dark-mode .mc-map-attrib { color: rgba(255, 255, 255, .42); }

/* ============================================================
   信息
   ============================================================ */
.win .mc-app.mc-messages { display: flex; height: 100%; background: var(--app-content-bg); }
.mc-msg-side {
  width: 260px; flex: none; display: flex; flex-direction: column;
  overflow: hidden; background: var(--app-sidebar-bg);
  border-right: .5px solid var(--app-hairline);
}
.mc-msg-side-head {
  display: flex; align-items: center; gap: 6px;
  padding: 8px 10px 6px;
  font-size: 13px; font-weight: 600; color: var(--label-1);
}
.mc-msg-side-head .mc-icon-btn { margin-left: auto; }
.mc-msg-search-wrap { flex: none; padding: 0 8px 6px; }
.mc-conv-list { flex: 1; overflow-y: auto; padding: 4px 6px 6px; }
.mc-conv {
  display: flex; align-items: center; gap: 9px;
  height: 56px; padding: 0 8px; border-radius: 7px;
  cursor: pointer;
  transition: background-color 120ms var(--ease-standard);
}
.mc-conv:hover { background: var(--side-hover); }
.win .mc-app .mc-conv.active { background: var(--sel-bg); }
.win .mc-app .mc-conv.active * { color: #fff !important; }
.win .mc-app .mc-conv.active .mc-unread { background: rgba(255, 255, 255, .92); color: var(--accent) !important; }
.win.inactive .mc-app .mc-conv.active { background: rgba(120, 120, 128, .26); }
.win.inactive .mc-app .mc-conv.active * { color: var(--label-1) !important; }
.mc-avatar {
  width: 32px; height: 32px; border-radius: 50%; flex: none;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 13px; font-weight: 600;
  box-shadow: inset 0 .5px 0 rgba(255, 255, 255, .3);
}
.mc-conv-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.mc-conv-top { display: flex; align-items: baseline; gap: 6px; }
.mc-conv-name {
  font-size: 12.5px; font-weight: 600; color: var(--label-1);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.mc-conv-time { margin-left: auto; flex: none; font-size: 10px; color: var(--label-3); }
.mc-conv-preview {
  font-size: 11px; color: var(--label-2);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.mc-unread {
  min-width: 16px; height: 16px; padding: 0 4px; border-radius: 8px;
  background: var(--accent); color: #fff; font-size: 9.5px; font-weight: 600;
  display: flex; align-items: center; justify-content: center; flex: none;
}
.mc-msg-chat {
  flex: 1; display: flex; flex-direction: column; min-width: 0;
  position: relative; background: var(--app-content-bg);
}
.mc-msg-head {
  height: 44px; flex: none; display: flex; align-items: center; justify-content: center;
  border-bottom: .5px solid var(--app-hairline);
  font-size: 12.5px; font-weight: 600; color: var(--label-1);
  background: var(--app-toolbar-bg);
}
html.dark-mode .mc-msg-head { background: var(--app-toolbar-bg); }
.mc-msg-scroll {
  flex: 1; overflow-y: auto; padding: 14px 16px;
  display: flex; flex-direction: column; gap: 3px;
}
.mc-time-sep {
  align-self: center; margin: 2px 0 8px;
  font-size: 10.5px; color: var(--label-2); font-weight: 500;
}
.mc-bubble {
  max-width: 66%; padding: 8px 12px; font-size: 13px; line-height: 1.35;
  border-radius: 18px; word-break: break-word;
}
.mc-bubble.in {
  align-self: flex-start; background: var(--mc-in);
  color: var(--label-1); border-bottom-left-radius: 4px;
}
.mc-bubble.out {
  align-self: flex-end; background: var(--accent);
  color: #fff; border-bottom-right-radius: 4px;
}
.mc-typing {
  align-self: flex-start; display: flex; gap: 4px;
  padding: 10px 12px; border-radius: 18px; border-bottom-left-radius: 4px;
  background: var(--mc-in);
}
.mc-typing span {
  width: 5px; height: 5px; border-radius: 50%; background: var(--label-2);
  animation: mcTyping 1.1s infinite ease-in-out;
}
.mc-typing span:nth-child(2) { animation-delay: .15s; }
.mc-typing span:nth-child(3) { animation-delay: .3s; }
@keyframes mcTyping {
  0%, 60%, 100% { opacity: .3; transform: translateY(0); }
  30% { opacity: .9; transform: translateY(-2px); }
}
.mc-msg-inputrow {
  flex: none; display: flex; align-items: center; gap: 7px;
  padding: 8px 12px 10px;
  background: var(--app-toolbar-bg);
  border-top: .5px solid var(--app-hairline);
}
.win .mc-app .mc-msg-input {
  flex: 1; height: 24px; min-height: 24px; border-radius: 12px;
  border: .5px solid var(--app-hairline-strong);
  background: var(--app-field-bg);
  padding: 0 10px; font-size: 12.5px; color: var(--label-1);
  box-shadow: inset 0 .5px 1.5px rgba(0, 0, 0, .06);
  outline: none;
}
html.dark-mode .win .mc-app .mc-msg-input {
  border-color: rgba(255, 255, 255, .16);
  box-shadow: inset 0 .5px 1.5px rgba(0, 0, 0, .28);
}
.win .mc-app .mc-msg-input:focus { border-color: rgba(10, 132, 255, .6); box-shadow: var(--focus-ring); }
.mc-msg-send {
  width: 24px; height: 24px; border-radius: 50%; flex: none;
  display: flex; align-items: center; justify-content: center;
  background: var(--accent); color: #fff;
  transition: transform 90ms var(--ease-standard), filter 120ms var(--ease-standard), opacity 120ms var(--ease-standard);
}
.mc-msg-send:hover { filter: brightness(1.06); }
.mc-msg-send:active { transform: scale(.93); }
.mc-msg-send.idle { opacity: .45; }

/* 新建会话浮层 */
.mc-picker-mask {
  position: absolute; inset: 0; z-index: 20;
  display: flex; align-items: flex-start; justify-content: center;
  padding-top: 46px;
  background: rgba(0, 0, 0, .14);
  backdrop-filter: blur(2px); -webkit-backdrop-filter: blur(2px);
  animation: mcMaskIn 140ms var(--ease-out);
}
.mc-picker {
  width: 300px; max-height: 380px; display: flex; flex-direction: column;
  overflow: hidden; border-radius: 10px;
  background: #fff; border: .5px solid rgba(0, 0, 0, .14);
  box-shadow: 0 18px 48px rgba(0, 0, 0, .30), 0 1px 3px rgba(0, 0, 0, .12);
  animation: mcFadeUp 180ms var(--ease-spring) both;
}
html.dark-mode .mc-picker { background: #2c2c2e; border-color: rgba(255, 255, 255, .14); }
.mc-picker-head {
  display: flex; align-items: center; gap: 6px;
  padding: 10px 12px 6px;
  font-size: 13px; font-weight: 600; color: var(--label-1);
}
.mc-picker-close { margin-left: auto; }
.mc-picker-search-wrap { padding: 0 10px 8px; }
.mc-picker-list { overflow-y: auto; padding: 0 6px 8px; }
.mc-picker-row {
  display: flex; align-items: center; gap: 8px;
  min-height: 36px; padding: 0 8px; border-radius: 6px; cursor: pointer;
  transition: background-color 120ms var(--ease-standard);
}
.mc-picker-row:hover { background: var(--app-hover); }
html.dark-mode .mc-picker-row:hover { background: rgba(255, 255, 255, .08); }
.mc-picker-row .mc-contact-name { font-size: 12.5px; font-weight: 500; }
.mc-picker-row .mc-contact-sub { font-size: 10.5px; }
.mc-picker-empty { padding: 20px 10px; text-align: center; font-size: 12px; color: var(--label-2); }

/* ============================================================
   通讯录
   ============================================================ */
.win .mc-app.mc-contacts { display: flex; height: 100%; background: var(--app-content-bg); }
.mc-contacts-side {
  width: 220px; flex: none; display: flex; flex-direction: column; min-height: 0;
  background: var(--app-sidebar-bg); border-right: .5px solid var(--app-hairline);
}
.mc-contacts-side-head { display: flex; align-items: center; gap: 6px; padding: 8px 10px 6px; }
.mc-contacts-title { font-size: 13px; font-weight: 600; color: var(--label-1); }
.mc-contacts-search-wrap { padding: 0 8px 6px; }
.mc-contacts-list { flex: 1; overflow-y: auto; padding: 0 6px 8px; }
.mc-contact-row {
  display: flex; align-items: center; gap: 8px;
  height: 40px; margin: 0 4px; padding: 0 8px;
  border-radius: 6px; cursor: pointer;
  transition: background-color 120ms var(--ease-standard);
}
.mc-contact-row:hover { background: var(--side-hover); }
.mc-contact-row.active { background: var(--side-sel); }
.mc-avatar-sm {
  width: 28px; height: 28px; border-radius: 50%; flex: none;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 11.5px; font-weight: 600;
}
.mc-contact-row-main { flex: 1; min-width: 0; }
.mc-contact-name {
  font-size: 12.5px; font-weight: 500; color: var(--label-1);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.mc-contact-sub {
  font-size: 10.5px; color: var(--label-2);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.mc-contacts-detail {
  flex: 1; overflow-y: auto; padding: 20px 24px; min-width: 0;
  background: var(--app-content-bg);
}
.mc-contact-hero { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
.mc-avatar-lg {
  width: 52px; height: 52px; border-radius: 50%; flex: none;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 20px; font-weight: 600;
}
.mc-contact-h1 { font-size: 17px; font-weight: 600; color: var(--label-1); letter-spacing: -.2px; }
.mc-contact-h2 { font-size: 11px; color: var(--label-2); margin-top: 1px; }
.mc-contact-actions { margin-left: auto; display: flex; gap: 6px; flex: none; }
.mc-contact-section { font-size: 12px; font-weight: 600; color: var(--label-2); margin: 14px 0 6px; }
.mc-contact-card {
  background: var(--app-content-bg);
  border: .5px solid var(--app-hairline); border-radius: 10px; overflow: hidden;
}
.mc-field-row {
  display: flex; align-items: center; gap: 10px;
  min-height: 30px; padding: 0 12px;
  border-bottom: .5px solid var(--app-hairline);
}
.mc-field-row:last-child { border-bottom: none; }
.mc-field-k { width: 64px; flex: none; font-size: 12px; color: var(--label-2); }
.mc-field-v { font-size: 12.5px; color: var(--label-1); overflow: hidden; text-overflow: ellipsis; }
.win .mc-app .mc-field-input {
  flex: 1; min-width: 0; height: var(--ctl-h);
  padding: 0 7px; border-radius: 5px;
  border: .5px solid var(--app-hairline-strong);
  background: var(--app-field-bg);
  box-shadow: inset 0 .5px 1.5px rgba(0, 0, 0, .06);
  font-size: 12.5px; color: var(--label-1); outline: none;
}
html.dark-mode .win .mc-app .mc-field-input {
  border-color: rgba(255, 255, 255, .16);
  box-shadow: inset 0 .5px 1.5px rgba(0, 0, 0, .28);
}
.win .mc-app .mc-field-input:focus { border-color: rgba(10, 132, 255, .65); box-shadow: var(--focus-ring); }

/* ============================================================
   快捷指令 / 系统信息（统一表格与键帽）
   ============================================================ */
.mc-shortcuts { padding: 18px 20px 20px; }
.mc-shortcuts .mc-h1 { margin-bottom: 10px; }
.mc-shortcuts .mc-group-title {
  font-size: 12px; font-weight: 600; color: var(--label-2);
  margin: 12px 0 5px;
}
.mc-shortcuts .mc-card { margin-bottom: 0; }
.mc-shortcuts .mc-row {
  min-height: 28px; padding: 0 12px; gap: 10px;
}
.mc-kbd {
  min-width: 104px; height: 22px; flex: none;
  display: inline-flex; align-items: center; justify-content: center;
  padding: 0 8px; border-radius: 5px;
  background: var(--app-surface-alt);
  border: .5px solid var(--app-hairline);
  font-size: 11.5px; color: var(--label-1);
  box-shadow: 0 1px 0 rgba(0, 0, 0, .06);
}
html.dark-mode .mc-kbd { box-shadow: 0 1px 0 rgba(0, 0, 0, .3); }
.mc-desc { flex: 1; font-size: 12.5px; color: var(--label-1); }
.mc-sysinfo .mc-row { min-height: 30px; }

/* ============================================================
   FaceTime / 通用占位
   ============================================================ */
.mc-simple {
  height: 100%; display: flex; align-items: center; justify-content: center;
  padding: 20px; background: var(--app-content-bg);
}
.win .mc-app .mc-simple-card {
  width: 100%; max-width: 420px; padding: 24px 22px 20px;
  display: flex; flex-direction: column; align-items: center; text-align: center;
  background: var(--app-content-bg);
  border: .5px solid var(--app-hairline); border-radius: 10px;
  box-shadow: none;
}
.mc-simple-ico {
  width: 64px; height: 64px; border-radius: 15px; flex: none;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 30px;
  box-shadow: inset 0 .5px 0 rgba(255, 255, 255, .4);
}
.mc-simple-ico .mc-ico { color: #fff; }
.mc-simple-title { font-size: 17px; font-weight: 600; color: var(--label-1); margin-top: 14px; }
.mc-simple-body {
  font-size: 12.5px; line-height: 1.6; color: var(--label-2);
  max-width: 340px; margin-top: 6px;
}
.mc-simple-actions { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; margin-top: 18px; }

/* ---------- 补丁：图标尺寸 / 对齐 ---------- */
.mc-contacts-side-head .mc-icon-btn { margin-left: auto; }
.mc-msg-send .mc-ico { color: #fff; }
.mc-map-ctrl .mc-ico { color: inherit; }
.mc-map-card-ico .mc-ico { color: var(--label-1); }
.mc-compose-btn .mc-ico { color: #fff; }
.mc-reader-actions .mc-ico { color: inherit; }
.mc-mail-row.sel .mc-star svg path { fill: none; }
`;
    document.head.appendChild(tag);
  }

  /* ---------- 内联 SVG 图标（SF Symbols 风格，避免 emoji 当图标） ---------- */
  const ICON_PATHS = {
    compose: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="M15 5.5l3.5 3.5"/>',
    reply: '<path d="M9.5 14.5L4 9l5.5-5.5"/><path d="M4 9h8.5a6 6 0 0 1 6 6v2.5"/>',
    forward: '<path d="M14.5 14.5L20 9l-5.5-5.5"/><path d="M20 9h-8.5a6 6 0 0 0-6 6v2.5"/>',
    trash: '<path d="M4.5 7h15"/><path d="M9.5 7V4.5h5V7"/><path d="M6.5 7l.9 12.5h9.2L17.5 7"/><path d="M10 10.5v6M14 10.5v6"/>',
    star: '<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8L12 3.6z"/>',
    inbox: '<path d="M3.5 13L6 5.5h12L20.5 13v5.5h-17V13z"/><path d="M3.5 13h5l1.4 2.5h4.2L15.5 13h5"/>',
    sent: '<path d="M20.5 3.5L3.5 10l6 2.5 2.5 6 8.5-15z"/><path d="M9.5 12.5l11-9"/>',
    draft: '<path d="M6 3.5h8l4 4v13H6v-17z"/><path d="M14 3.5v4h4"/><path d="M9 12h6M9 15.5h6"/>',
    spam: '<circle cx="12" cy="12" r="8.5"/><path d="M6.5 6.5l11 11"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
    camera: '<rect x="2.5" y="6.5" width="13" height="11" rx="3"/><path d="M15.5 10.5l5.5-3v9l-5.5-3"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2.4 5.1-5.1 2.4 2.4-5.1 5.1-2.4z"/>',
    restaurant: '<path d="M7 3.5v6a2.5 2.5 0 0 0 5 0v-6"/><path d="M9.5 9.5V20.5"/><path d="M17 3.5c-1.5 1.8-2.2 3.8-2.2 6 0 1.4.8 2.2 2.2 2.2h1V3.5h-1z"/><path d="M18 11.7v8.8"/>',
    arrowUp: '<path d="M12 19V5"/><path d="M5.5 11.5L12 5l6.5 6.5"/>',
    chat: '<path d="M20 11.5c0 3.6-3.6 6.5-8 6.5-1 0-2-.1-2.9-.4L5 19l1.1-3.1C4.8 14.6 4 13.2 4 11.5 4 7.9 7.6 5 12 5s8 2.9 8 6.5z"/>',
    person: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5"/>',
    people: '<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19c0-2.9 2.5-4.8 5.5-4.8s5.5 1.9 5.5 4.8"/><circle cx="17" cy="9.5" r="2.6"/><path d="M15.5 14.6c2.6.2 5 2 5 4.4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.8 6.5L12 13l8.2-6.5"/>',
  };
  function svgIcon(name, size = 14) {
    const el = document.createElement('span');
    el.className = 'mc-ico';
    el.style.width = el.style.height = size + 'px';
    el.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name] || ''}</svg>`;
    return el;
  }

  const REDUCE = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pop = (el, { y = 7, scale = 0.94, dur = 220 } = {}) => {
    if (REDUCE() || !el.animate) return;
    el.animate(
      [{ opacity: 0, transform: `translateY(${y}px) scale(${scale})` }, { opacity: 1, transform: 'none' }],
      { duration: dur, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
  };

  /* ================= 数据层（AppData 持久化：邮件 / 信息 / 通讯录） ================= */
  const AVATAR_COLORS = ['#0a84ff', '#af52de', '#ff9500', '#34c759', '#ff2d55', '#5ac8fa'];
  const cloneData = (v) => JSON.parse(JSON.stringify(v));

  const DEFAULT_CONTACTS = [
    { id: 'c-zhangsan', name: '张三', phone: '138 0013 8000', email: 'zhangsan@example.com', company: '设计部', color: '#0a84ff' },
    { id: 'c-lisi', name: '李四', phone: '139 0013 9000', email: 'lisi@example.com', company: '产品部', color: '#af52de' },
    { id: 'c-mama', name: '妈妈', phone: '136 0013 6000', email: 'mama@example.com', company: '家人', color: '#34c759' },
    { id: 'c-design', name: '设计群（5）', phone: '', email: 'design-group@example.com', company: '设计团队', color: '#ff9500' },
    { id: 'c-apple', name: 'Apple', phone: '400-666-8800', email: 'support@apple.com', company: 'Apple', color: '#8e8e93' },
    { id: 'c-icloud', name: 'iCloud 团队', phone: '', email: 'icloud@apple.com', company: 'Apple', color: '#5ac8fa' },
    { id: 'c-appstore', name: 'App Store', phone: '', email: 'no-reply@appstore.com', company: 'Apple', color: '#0a84ff' },
    { id: 'c-calendar', name: '日历', phone: '', email: 'calendar@icloud.com', company: 'Apple', color: '#ff3b30' },
  ];

  const DEFAULT_MAIL = [
    { id: 'm-welcome', from: 'Apple', to: '我', subject: '欢迎使用 Mac', date: '今天', read: false, star: false, folder: 'inbox', body: '欢迎使用 MacBook Pro。\n\n这是一个由 HTML / CSS / JavaScript 构建的完整 macOS 模拟器，包含窗口管理、Dock、Siri、系统设置等所有核心功能。' },
    { id: 'm-icloud', from: 'iCloud 团队', to: '我', subject: '你的 iCloud 存储空间', date: '今天', read: false, star: false, folder: 'inbox', body: '你已使用 iCloud 42.1 GB，共 200 GB。\n\n存储分布：\n• 照片 28.4 GB\n• 备份 9.2 GB\n• 云盘 4.5 GB' },
    { id: 'm-appstore', from: 'App Store', to: '我', subject: '本周推荐应用', date: '昨天', read: true, star: false, folder: 'inbox', body: '本周我们为你精选了以下应用：\n\n1. Things 3 — 优雅的任务管理\n2. Bear — 写作与笔记\n3. Spark — 智能邮件客户端\n4. Nova — 代码编辑器' },
    { id: 'm-calendar', from: '日历', to: '我', subject: '明天 14:00 产品评审', date: '昨天', read: true, star: false, folder: 'inbox', body: '提醒：明天下午 2:00 有一场产品评审会议。\n\n地点：会议室 3A\n参与人：设计团队、产品团队' },
  ];

  const DEFAULT_CONVOS = [
    {
      id: 'cv-zhangsan', name: '张三', color: '#0a84ff', unread: 0, time: '14:22',
      messages: [
        { id: 'mm1', dir: 'in', text: '嗨，最近怎么样？' },
        { id: 'mm2', dir: 'out', text: '还不错，最近在做一个有趣的 macOS 网页模拟项目' },
        { id: 'mm3', dir: 'in', text: '哇！很酷！有什么需要帮忙的吗？' },
        { id: 'mm4', dir: 'out', text: '暂时不用，谢谢！改天给你演示一下' },
        { id: 'mm5', dir: 'in', text: '好的，明天见！' },
      ],
    },
    { id: 'cv-design', name: '设计群（5）', color: '#af52de', unread: 3, time: '13:15', messages: [{ id: 'md1', dir: 'in', text: '[图片]' }] },
    { id: 'cv-lisi', name: '李四', color: '#ff9500', unread: 0, time: '11:30', messages: [{ id: 'ml1', dir: 'in', text: '会议改到 3 点' }] },
    { id: 'cv-mama', name: '妈妈', color: '#34c759', unread: 1, time: '昨天', messages: [{ id: 'mmama1', dir: 'in', text: '记得吃晚饭' }] },
  ];

  let contactsStore = null, mailStore = null, convosStore = null;
  const fallbackData = {
    contacts: cloneData(DEFAULT_CONTACTS),
    mail: cloneData(DEFAULT_MAIL),
    convos: cloneData(DEFAULT_CONVOS),
  };

  function ensureStore(kind) {
    if (!window.AppData) return null;
    if (kind === 'contacts' && !contactsStore) {
      contactsStore = window.AppData.makeStore('contacts', { list: cloneData(DEFAULT_CONTACTS) });
    }
    if (kind === 'mail' && !mailStore) {
      mailStore = window.AppData.makeStore('mail', { emails: cloneData(DEFAULT_MAIL) });
    }
    if (kind === 'messages' && !convosStore) {
      convosStore = window.AppData.makeStore('messages', { convos: cloneData(DEFAULT_CONVOS) });
    }
    return { contacts: contactsStore, mail: mailStore, messages: convosStore }[kind];
  }

  function contactsList() {
    const s = ensureStore('contacts');
    if (!s) return fallbackData.contacts;
    const d = s.get();
    if (!d || !Array.isArray(d.list)) { s.set({ list: cloneData(DEFAULT_CONTACTS) }); return s.get().list; }
    d.list.forEach((c, i) => {
      if (!c.id) c.id = 'c-' + i;
      if (!c.color) c.color = AVATAR_COLORS[i % AVATAR_COLORS.length];
    });
    return d.list;
  }
  function saveContacts() { const s = ensureStore('contacts'); if (s) s.save(); }

  function mailList() {
    const s = ensureStore('mail');
    if (!s) return fallbackData.mail;
    let d = s.get();
    if (!d || !Array.isArray(d.emails)) { s.set({ emails: cloneData(DEFAULT_MAIL) }); d = s.get(); }
    d.emails.forEach((e, i) => {
      if (!e.id) e.id = 'e-' + i;
      if (!e.folder) e.folder = 'inbox';
      if (typeof e.read !== 'boolean') e.read = true;
      if (typeof e.star !== 'boolean') e.star = false;
      if (!e.from) e.from = '我';
      if (!e.to) e.to = '我';
    });
    return d.emails;
  }
  function saveMail() { const s = ensureStore('mail'); if (s) s.save(); }
  function newMailId() { return 'm-' + U.randomId(); }

  function convosList() {
    const s = ensureStore('messages');
    if (!s) return fallbackData.convos;
    let d = s.get();
    if (!d || !Array.isArray(d.convos)) { s.set({ convos: cloneData(DEFAULT_CONVOS) }); d = s.get(); }
    d.convos.forEach((c, i) => {
      if (!c.id) c.id = 'cv-' + i;
      if (!Array.isArray(c.messages)) c.messages = [];
      if (typeof c.unread !== 'number') c.unread = 0;
      if (!c.time) c.time = '昨天';
    });
    return d.convos;
  }
  function saveConvos() { const s = ensureStore('messages'); if (s) s.save(); }
  function initialsOf(name) { return (String(name || '?').trim()[0] || '?'); }
  function contactByName(name) { return contactsList().find(c => c.name === name) || null; }

  /* ================= 关于本机 ================= */
  function aboutOpen() {
    const existing = window.WM.anyWindowOf('about');
    if (existing) {
      window.WM.focus(existing[0]);
      return;
    }
    const content = U.el('div', { class: 'mc-app mc-pane mc-about' },
      U.el('div', { class: 'mc-about-hero' },
        U.el('div', { class: 'mc-mac-wrap' },
          U.el('div', { class: 'mc-mac' },
            U.el('div', { class: 'mc-mac-screen' }, U.el('div', { class: 'mc-mac-notch' })),
          ),
          U.el('div', { class: 'mc-mac-base' }),
        ),
        U.el('div', { class: 'mc-about-name', text: 'MacBook Pro' }),
        U.el('div', { class: 'mc-about-sub', text: '14 英寸，2023 年 11 月 · macOS Sequoia 15.2（模拟）' }),
      ),
      U.el('div', { class: 'mc-card' },
        ...[
          ['芯片', 'Apple M3 Pro'],
          ['内存', '18 GB'],
          ['启动磁盘', 'Macintosh HD'],
          ['序列号', 'C02XW1YAJG5H'],
          ['显示器', '14.2 英寸 Liquid Retina XDR'],
          ['macOS', 'Sequoia 15.2（模拟器）'],
        ].map(([a, b]) => U.el('div', { class: 'mc-row' },
          U.el('div', { class: 'mc-row-label', text: a }),
          U.el('div', { class: 'mc-row-right', text: b }),
        )),
      ),
      U.el('div', {
        class: 'mc-note mc-about-note',
        html: '此 Mac 是一个纯前端 HTML 模拟器<br>由 JavaScript / CSS 构建，无需任何后端',
      }),
    );

    window.WM.create({
      title: '关于本机',
      app: 'about',
      width: 500, height: 540,
      minWidth: 420, minHeight: 440,
      resizable: true, maximizable: false,
      icon: 'settings',
      content,
    });
  }

  /* ================= 通用模拟窗口 ================= */
  function simpleApp({ title, appId, icon, emoji, body, actions = [], tint = null, iconSvg = null }) {
    const existing = window.WM.anyWindowOf(appId);
    if (existing) {
      window.WM.focus(existing[0]);
      return;
    }

    const bg = tint
      ? `linear-gradient(140deg, ${tint}, ${tint}bb)`
      : 'linear-gradient(140deg, #6ab8ff, #0a84ff 60%, #0064d8)';

    const content = U.el('div', { class: 'mc-app mc-simple' },
      U.el('div', { class: 'mc-simple-card mc-in' },
        U.el('div', { class: 'mc-simple-ico', style: { background: bg } }, iconSvg ? svgIcon(iconSvg, 30) : emoji),
        U.el('div', { class: 'mc-simple-title', text: title }),
        U.el('div', { class: 'mc-simple-body', html: body }),
        actions.length ? U.el('div', { class: 'mc-simple-actions' },
          actions.map(a => U.el('button', {
            class: a.secondary ? 'mac-btn' : 'mac-btn primary',
            text: a.label,
            onclick: a.onClick,
          })),
        ) : null,
      ),
    );

    window.WM.create({
      title, app: appId, icon,
      width: 520, height: 420,
      minWidth: 420, minHeight: 320,
      content,
    });
  }

  /* ================= 邮件 ================= */
  const MAIL_FOLDERS = [
    { name: '收件箱', ic: 'inbox' },
    { name: '星标', ic: 'star' },
    { name: '已发送', ic: 'sent' },
    { name: '草稿', ic: 'draft' },
    { name: '垃圾邮件', ic: 'spam' },
  ];

  // 撰写 / 回复 / 转发窗口
  function openCompose(prefill = {}, onChange = null) {
    const kind = prefill.kind === 'reply' ? '回复邮件' : prefill.kind === 'forward' ? '转发邮件' : '新邮件';
    const replyTo = prefill.to || '';

    const toInput = U.el('input', {
      class: 'mc-compose-input', placeholder: '输入姓名或邮箱', value: replyTo,
      autocomplete: 'off', spellcheck: 'false',
    });
    const subjectInput = U.el('input', {
      class: 'mc-compose-input', placeholder: '输入主题', value: prefill.subject || '',
      autocomplete: 'off', spellcheck: 'false',
    });
    const bodyInput = U.el('textarea', { class: 'mc-compose-body', placeholder: '正文', text: prefill.body || '' });

    // 收件人联想（来自通讯录）
    const hintBox = U.el('div', { class: 'mc-compose-hints' });
    function paintHints() {
      const q = toInput.value.trim().toLowerCase();
      hintBox.innerHTML = '';
      if (!q) { hintBox.classList.remove('show'); return; }
      const matches = contactsList()
        .filter(c => (c.name || '').toLowerCase().includes(q) || (c.email || '').toLowerCase().includes(q))
        .slice(0, 5);
      if (!matches.length) { hintBox.classList.remove('show'); return; }
      matches.forEach(c => {
        hintBox.appendChild(U.el('div', {
          class: 'mc-hint-row',
          onclick: () => {
            toInput.value = c.email || c.name;
            hintBox.classList.remove('show');
            toInput.focus();
          },
        },
          U.el('div', { class: 'mc-avatar-sm', style: { background: c.color || '#8e8e93' }, text: initialsOf(c.name) }),
          U.el('div', { text: c.name }),
          U.el('div', { class: 'mc-hint-sub', text: c.email || '' }),
        ));
      });
      hintBox.classList.add('show');
    }
    toInput.addEventListener('input', paintHints);
    toInput.addEventListener('focus', paintHints);
    toInput.addEventListener('blur', () => setTimeout(() => hintBox.classList.remove('show'), 160));

    let winId = null;
    const closeSelf = () => { if (winId && window.WM.exists(winId)) window.WM.close(winId); };
    const finish = () => {
      if (onChange) onChange();
      closeSelf();
    };

    const send = () => {
      const to = toInput.value.trim();
      if (!to) {
        window.Notifications.toast('邮件', '请填写收件人。', 'mail');
        toInput.focus();
        return;
      }
      mailList().push({
        id: newMailId(), from: '我', to,
        subject: subjectInput.value.trim() || '（无主题）',
        date: '今天', read: true, star: false, folder: 'sent', body: bodyInput.value,
      });
      saveMail();
      window.Notifications.toast('邮件', '邮件已发送。', 'mail');
      finish();
    };

    const saveDraft = () => {
      mailList().push({
        id: newMailId(), from: '我',
        to: toInput.value.trim() || '（未填写）',
        subject: subjectInput.value.trim() || '（无主题）',
        date: '今天', read: true, star: false, folder: 'drafts', body: bodyInput.value,
      });
      saveMail();
      window.Notifications.toast('邮件', '已存入草稿。', 'mail');
      finish();
    };

    const content = U.el('div', { class: 'mc-app mc-compose' },
      U.el('div', { class: 'mc-compose-form' },
        U.el('div', { class: 'mc-compose-field' },
          U.el('div', { class: 'mc-compose-label', text: '收件人' }),
          toInput,
          hintBox,
        ),
        U.el('div', { class: 'mc-compose-field' },
          U.el('div', { class: 'mc-compose-label', text: '主题' }),
          subjectInput,
        ),
        bodyInput,
      ),
      U.el('div', { class: 'mc-compose-foot' },
        U.el('button', { class: 'mac-btn primary', text: '发送', onclick: send }),
        U.el('button', { class: 'mac-btn', text: '存草稿', onclick: saveDraft }),
        U.el('button', { class: 'mac-btn', text: '取消', onclick: closeSelf }),
        U.el('div', { class: 'mc-note', text: '⌘ + Enter 发送' }),
      ),
    );
    // ⌘ / Ctrl + Enter 快捷发送
    content.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); send(); }
    });

    winId = window.WM.create({
      title: kind, app: 'mail-compose', icon: 'mail',
      width: 580, height: 500, minWidth: 460, minHeight: 380,
      content,
    });
    setTimeout(() => {
      const focusEl = replyTo ? (prefill.body ? bodyInput : subjectInput) : toInput;
      focusEl.focus();
      if (replyTo && prefill.body) { try { bodyInput.setSelectionRange(bodyInput.value.length, bodyInput.value.length); } catch (e) { /* ignore */ } }
    }, 90);
  }

  function mail() {
    const existing = window.WM.anyWindowOf('mail');
    if (existing) { window.WM.focus(existing[0]); return; }

    const emails = mailList();
    let folder = '收件箱';
    let query = '';
    let currentId = (emails.find(e => e.folder === 'inbox') || emails[0] || {}).id || null;

    const content = U.el('div', { class: 'app-split mc-app mc-mail' });
    const listPane = U.el('div', { class: 'mc-maillist' });
    const readPane = U.el('div', { class: 'mc-reader' });
    const boxPane = U.el('div', { class: 'mc-mail-boxes' });

    function folderEmails() {
      if (folder === '收件箱') return emails.filter(e => e.folder === 'inbox');
      if (folder === '星标') return emails.filter(e => e.star && e.folder !== 'trash');
      if (folder === '已发送') return emails.filter(e => e.folder === 'sent');
      if (folder === '草稿') return emails.filter(e => e.folder === 'drafts');
      if (folder === '垃圾邮件') return emails.filter(e => e.folder === 'trash');
      return [];
    }
    const currentMail = () => emails.find(e => e.id === currentId) || null;
    const rowName = (e) => (e.folder === 'sent' || e.folder === 'drafts') ? `我 → ${e.to}` : e.from;
    const countOf = (name) => {
      if (name === '收件箱') return emails.filter(e => e.folder === 'inbox' && !e.read).length;
      if (name === '星标') return emails.filter(e => e.star && e.folder !== 'trash').length;
      if (name === '已发送') return emails.filter(e => e.folder === 'sent').length;
      if (name === '草稿') return emails.filter(e => e.folder === 'drafts').length;
      if (name === '垃圾邮件') return emails.filter(e => e.folder === 'trash').length;
      return 0;
    };
    const markRead = (e) => { if (e && !e.read) { e.read = true; saveMail(); } };
    const reSubject = (s) => /^re:/i.test(s) ? s : 'Re: ' + s;
    const fwdSubject = (s) => /^fwd:/i.test(s) ? s : 'Fwd: ' + s;
    const quotedBody = (e) => `\n\n————\n在 ${e.date}，${e.from} 写道：\n${e.body.split('\n').map(l => '> ' + l).join('\n')}`;
    const forwardedBody = (e) => `\n\n———— 转发邮件 ————\n发件人：${e.from}\n收件人：${e.to}\n主题：${e.subject}\n\n${e.body}`;

    function refreshAll() { renderBoxes(); renderList(); renderRead(); }

    function renderBoxes() {
      boxPane.innerHTML = '';
      boxPane.appendChild(U.el('div', { class: 'mc-box-title', text: '邮箱' }));
      MAIL_FOLDERS.forEach(f => {
        const n = countOf(f.name);
        const folderIco = svgIcon(f.ic, 16);
        folderIco.classList.add('mc-ico-' + f.ic);
        boxPane.appendChild(U.el('div', {
          class: 'mc-box' + (folder === f.name ? ' active' : '') + (n ? ' has-count' : ''),
          onclick: () => {
            if (folder === f.name) return;
            folder = f.name;
            const list = folderEmails();
            currentId = list[0] ? list[0].id : null;
            if (currentId) markRead(currentMail());
            refreshAll();
            window.Notifications.toast('邮件', `已切换到「${f.name}」`, 'mail');
          },
        },
          folderIco,
          U.el('div', { text: f.name }),
          n ? U.el('div', { class: 'mc-box-count', text: String(n) }) : null,
        ));
      });
    }

    function renderList() {
      listPane.innerHTML = '';
      const list = folderEmails();
      const q = query.trim().toLowerCase();
      const shown = q
        ? list.filter(e => `${e.from} ${e.to} ${e.subject} ${e.body} ${e.date}`.toLowerCase().includes(q))
        : list;
      listPane.appendChild(U.el('div', { class: 'mc-list-head' },
        U.el('div', { text: folder }),
        U.el('div', { class: 'mc-list-sub', text: `${shown.length} 封` }),
      ));
      if (!shown.length) {
        listPane.appendChild(U.el('div', { class: 'mc-empty' },
          U.el('div', { class: 'mc-empty-ico' }, svgIcon(q ? 'search' : 'inbox', 26)),
          U.el('div', { text: q ? '没有匹配的邮件' : '这个邮箱还没有邮件' }),
        ));
        return;
      }
      shown.forEach((e, i) => {
        listPane.appendChild(U.el('div', {
          class: 'mc-mail-row'
            + (e.id === currentId ? ' sel' : '')
            + (e.folder === 'inbox' && !e.read ? ' unread' : '')
            + (e.star ? ' starred' : ''),
          style: { animationDelay: (Math.min(i, 10) * 22) + 'ms' },
          onclick: () => {
            currentId = e.id;
            markRead(e);
            renderBoxes();
            renderList();
            renderRead();
          },
        },
          U.el('div', { class: 'mc-unread-dot' }),
          U.el('div', { class: 'mc-mail-main' },
            U.el('div', { class: 'mc-mail-line' },
              U.el('div', { class: 'mc-mail-from', text: rowName(e) }),
              U.el('div', { class: 'mc-mail-date', text: e.date }),
            ),
            U.el('div', { class: 'mc-mail-subject', text: e.subject }),
          ),
          U.el('div', {
            class: 'mc-star', title: '星标',
            onclick: (ev) => {
              ev.stopPropagation();
              e.star = !e.star;
              saveMail();
              refreshAll();
              window.Notifications.toast('邮件', e.star ? '已加星标' : '已取消星标', 'mail');
            },
          }, svgIcon('star', 13)),
        ));
      });
    }

    function deleteMail(e) {
      if (!e) return;
      if (e.folder === 'trash') {
        const i = emails.indexOf(e);
        if (i >= 0) emails.splice(i, 1);
        window.Notifications.toast('邮件', '邮件已删除。', 'mail');
      } else {
        e.folder = 'trash';
        e.star = false;
        window.Notifications.toast('邮件', '已移到垃圾邮件。', 'mail');
      }
      if (currentId === e.id) currentId = null;
      saveMail();
      refreshAll();
    }

    function toggleStar(e) {
      if (!e) return;
      e.star = !e.star;
      saveMail();
      refreshAll();
      window.Notifications.toast('邮件', e.star ? '已加星标' : '已取消星标', 'mail');
    }

    function replyTo(e) {
      openCompose({
        kind: 'reply',
        to: e.from === '我' ? e.to : e.from,
        subject: reSubject(e.subject),
        body: quotedBody(e),
      }, refreshAll);
    }
    function forward(e) {
      openCompose({
        kind: 'forward',
        to: '',
        subject: fwdSubject(e.subject),
        body: forwardedBody(e),
      }, refreshAll);
    }
    const composeNew = () => openCompose({}, refreshAll);

    function renderRead() {
      readPane.innerHTML = '';
      const e = currentMail();
      if (!e) {
        readPane.appendChild(U.el('div', { class: 'mc-empty' },
          U.el('div', { class: 'mc-empty-ico' }, svgIcon('mail', 26)),
          U.el('div', { text: '没有选择邮件' }),
        ));
        return;
      }
      const meta = (e.folder === 'sent' || e.folder === 'drafts')
        ? `发给 ${e.to} · ${e.date}`
        : `来自 ${e.from} · ${e.date}`;
      readPane.appendChild(U.el('div', { class: 'mc-reader-subject', text: e.subject }));
      readPane.appendChild(U.el('div', { class: 'mc-reader-meta', text: meta }));
      readPane.appendChild(U.el('div', { class: 'mc-reader-body', text: e.body }));
      readPane.appendChild(U.el('div', { class: 'mc-reader-actions' },
        U.el('button', { class: 'mac-btn primary', onclick: () => replyTo(e) }, svgIcon('reply', 13), '回复'),
        U.el('button', { class: 'mac-btn', onclick: () => forward(e) }, svgIcon('forward', 13), '转发'),
        U.el('button', { class: 'mac-btn', style: { marginLeft: 'auto' }, onclick: () => deleteMail(e) }, svgIcon('trash', 13), '删除'),
      ));
    }

    const iconBtn = (ic, title, onClick) => U.el('button', {
      class: 'mc-icon-btn', title, onclick: onClick,
    }, svgIcon(ic, 14));

    const toolbar = U.el('div', { class: 'mc-mail-toolbar' },
      U.el('button', { class: 'mac-btn primary mc-compose-btn', onclick: composeNew }, svgIcon('compose', 13), '写邮件'),
      U.el('div', { class: 'mc-mail-sep' }),
      iconBtn('reply', '回复', () => {
        const e = currentMail();
        if (!e) return window.Notifications.toast('邮件', '请选择一封邮件', 'mail');
        replyTo(e);
      }),
      iconBtn('forward', '转发', () => {
        const e = currentMail();
        if (!e) return window.Notifications.toast('邮件', '请选择一封邮件', 'mail');
        forward(e);
      }),
      iconBtn('trash', '删除', () => {
        const e = currentMail();
        if (!e) return;
        deleteMail(e);
      }),
      U.el('div', { class: 'mc-mail-sep' }),
      iconBtn('star', '星标', () => toggleStar(currentMail())),
      U.el('input', {
        class: 'mc-search', placeholder: '搜索邮件', type: 'search',
        oninput: (ev) => { query = ev.target.value; renderList(); },
      }),
    );

    refreshAll();
    content.appendChild(toolbar);
    const body = U.el('div', { class: 'mc-mail-body' }, boxPane, listPane, readPane);
    content.appendChild(body);

    window.WM.create({
      title: '邮件', app: 'mail', icon: 'mail',
      width: 960, height: 600, minWidth: 780, minHeight: 440,
      content,
    });
  }

  /* ================= 地图 ================= */
  function maps() {
    const existing = window.WM.anyWindowOf('maps');
    if (existing) { window.WM.focus(existing[0]); return; }

    const canvas = U.el('div', { class: 'mc-map-canvas' });

    // 街区（浅色方块，暗色下由滤镜统一反相）
    const blocks = [
      [6, 60, 70, 46, 4], [8, 68, 58, 34, 3], [14, 8, 54, 42, 5], [20, 20, 40, 28, 3],
      [27, 54, 62, 30, 4], [33, 72, 44, 24, 3], [40, 14, 38, 32, 3], [46, 62, 52, 27, 4],
      [52, 8, 42, 30, 3], [59, 78, 36, 22, 3], [64, 30, 48, 30, 4], [71, 52, 30, 26, 3],
      [77, 12, 44, 30, 3], [84, 68, 40, 28, 4], [90, 34, 30, 22, 3], [7, 34, 32, 22, 3],
    ];
    blocks.forEach(([x, y, w, h, r]) => {
      canvas.appendChild(U.el('div', {
        class: 'mc-block',
        style: { left: x + '%', top: y + '%', width: w + 'px', height: h + 'px', borderRadius: r + 'px' },
      }));
    });

    // 主干道 / 次干道
    const roads = [
      { style: { left: '-6%', right: '-6%', top: '42%', height: '9px', transform: 'rotate(-4deg)' } },
      { style: { top: '-8%', bottom: '-8%', left: '37%', width: '8px', transform: 'rotate(6deg)' } },
      { style: { top: '-6%', bottom: '-6%', left: '66%', width: '5px', transform: 'rotate(-3deg)', class: 'minor' } },
      { style: { left: '-6%', right: '-6%', top: '74%', height: '5px', transform: 'rotate(2deg)', class: 'minor' } },
      { style: { top: '-8%', bottom: '-8%', left: '16%', width: '4px', transform: 'rotate(-2deg)', class: 'minor' } },
      { style: { left: '-6%', right: '-6%', top: '17%', height: '4px', transform: 'rotate(-1deg)', class: 'minor' } },
    ];
    roads.forEach(r => {
      const cls = 'mc-road' + (r.style.class ? ' ' + r.style.class : '');
      const st = { ...r.style };
      delete st.class;
      canvas.appendChild(U.el('div', { class: cls, style: st }));
    });

    // 公园 / 湖
    canvas.appendChild(U.el('div', {
      class: 'mc-park',
      style: { top: '53%', left: '22%', width: '120px', height: '78px' },
    }));
    canvas.appendChild(U.el('div', { class: 'mc-map-label', style: { top: '55%', left: '23%' }, text: '人民公园' }));
    canvas.appendChild(U.el('div', {
      class: 'mc-lake',
      style: { top: '18%', left: '70%', width: '150px', height: '95px' },
    }));
    canvas.appendChild(U.el('div', { class: 'mc-map-label mc-map-label-water', style: { top: '20%', left: '71%' }, text: '人工湖' }));

    // 地标图钉
    canvas.appendChild(U.el('div', {
      class: 'mc-map-pin',
      style: { top: '40%', left: '50%' },
      title: '我的位置',
    },
      U.el('div', { class: 'mc-map-pin-head' }, U.el('div', { class: 'mc-map-pin-dot' })),
      U.el('div', { class: 'mc-map-pin-tail' }),
    ));

    let zoom = 1;
    const MIN_ZOOM = 1, MAX_ZOOM = 2.2;
    const zoomIn = U.el('div', { class: 'mc-map-ctrl', title: '放大' }, svgIcon('plus', 15));
    const zoomOut = U.el('div', { class: 'mc-map-ctrl', title: '缩小' }, svgIcon('minus', 15));
    const compass = U.el('div', { class: 'mc-map-ctrl', title: '重新定位' }, svgIcon('compass', 15));

    function applyZoom(notify) {
      canvas.style.transform = `scale(${zoom})`;
      zoomIn.classList.toggle('off', zoom >= MAX_ZOOM);
      zoomOut.classList.toggle('off', zoom <= MIN_ZOOM);
      if (notify) window.Notifications.toast('地图', notify, 'maps');
    }

    zoomIn.addEventListener('click', () => {
      if (zoom >= MAX_ZOOM) return;
      zoom = Math.min(MAX_ZOOM, +(zoom + 0.3).toFixed(2));
      applyZoom('已放大地图视图。');
    });
    zoomOut.addEventListener('click', () => {
      if (zoom <= MIN_ZOOM) return;
      zoom = Math.max(MIN_ZOOM, +(zoom - 0.3).toFixed(2));
      applyZoom('已缩小地图视图。');
    });
    compass.addEventListener('click', () => {
      zoom = 1;
      applyZoom('正在重新定位…');
    });
    applyZoom(null);

    const content = U.el('div', { class: 'mc-app mc-map' },
      canvas,
      U.el('div', {
        class: 'mc-map-search', title: '搜索地图',
        onclick: () => window.Notifications.toast('地图', '搜索地图（模拟）', 'maps'),
      },
        svgIcon('search', 13),
        U.el('div', { text: '搜索地图' }),
      ),
      U.el('div', { class: 'mc-map-ctrls' }, zoomIn, zoomOut, compass),
      U.el('div', { class: 'mc-map-attrib', text: 'Apple 地图（模拟）' }),
      U.el('div', { class: 'mc-map-card mc-in' },
        U.el('div', { class: 'mc-map-card-ico' }, svgIcon('restaurant', 20)),
        U.el('div', { style: { flex: '1', minWidth: '0' } },
          U.el('div', { class: 'mc-map-card-title', text: '推荐餐厅' }),
          U.el('div', { class: 'mc-map-card-sub', text: '附近有 23 家评价 4.5 星以上的餐厅' }),
        ),
        U.el('button', {
          class: 'mac-btn primary', text: '路线',
          onclick: () => window.Notifications.toast('地图', '正在规划路线…', 'maps'),
        }),
      ),
    );

    window.WM.create({
      title: '地图', app: 'maps', icon: 'maps',
      width: 880, height: 560, minWidth: 620, minHeight: 400,
      content,
    });
  }

  /* ================= 信息 ================= */
  const MSG_REPLIES = [
    '收到！👌', '哈哈，好的', '听起来不错！', '没问题～', '晚点聊！',
    '真的吗？太棒了！', '我看看，回头告诉你', '好的，就这么定了',
  ];

  function messages() {
    const existing = window.WM.anyWindowOf('messages');
    if (existing) { window.WM.focus(existing[0]); return; }

    const convos = convosList();
    let currentId = convos[0] ? convos[0].id : null;
    let query = '';

    const content = U.el('div', { class: 'app-split mc-app mc-messages' });
    const side = U.el('div', { class: 'mc-msg-side' });
    const chat = U.el('div', { class: 'mc-msg-chat' });
    const convList = U.el('div', { class: 'mc-conv-list' });

    const currentConvo = () => convos.find(c => c.id === currentId) || null;
    const previewOf = (c) => {
      const last = c.messages[c.messages.length - 1];
      return last ? last.text : '暂无消息';
    };

    function selectConvo(c) {
      if (!c) return;
      const changed = currentId !== c.id;
      currentId = c.id;
      if (c.unread) { c.unread = 0; saveConvos(); }
      renderConvos();
      renderChat(true);
      if (changed) window.Notifications.toast('信息', `正在切换到与 ${c.name} 的对话`, 'messages');
    }

    function renderConvos() {
      convList.innerHTML = '';
      const q = query.trim().toLowerCase();
      const shown = q
        ? convos.filter(c => (c.name || '').toLowerCase().includes(q) || previewOf(c).toLowerCase().includes(q))
        : convos;
      if (!shown.length) {
        convList.appendChild(U.el('div', { class: 'mc-empty' },
          U.el('div', { class: 'mc-empty-ico' }, svgIcon(q ? 'search' : 'chat', 26)),
          U.el('div', { text: q ? '没有匹配的会话' : '还没有会话' }),
        ));
        return;
      }
      shown.forEach(c => {
        convList.appendChild(U.el('div', {
          class: 'mc-conv' + (c.id === currentId ? ' active' : ''),
          onclick: () => selectConvo(c),
        },
          U.el('div', { class: 'mc-avatar', style: { background: c.color || '#8e8e93' }, text: initialsOf(c.name) }),
          U.el('div', { class: 'mc-conv-body' },
            U.el('div', { class: 'mc-conv-top' },
              U.el('div', { class: 'mc-conv-name', text: c.name }),
              U.el('div', { class: 'mc-conv-time', text: c.time || '昨天' }),
            ),
            U.el('div', { class: 'mc-conv-preview', text: previewOf(c) }),
          ),
          c.unread ? U.el('div', { class: 'mc-unread', text: String(c.unread) }) : null,
        ));
      });
    }

    function renderSide() {
      side.innerHTML = '';
      side.appendChild(U.el('div', { class: 'mc-msg-side-head' },
        U.el('div', { text: '信息' }),
        U.el('button', { class: 'mc-icon-btn', title: '新建会话', onclick: openPicker }, svgIcon('compose', 14)),
      ));
      const search = U.el('input', {
        class: 'mc-search mc-msg-search', placeholder: '搜索会话',
        oninput: (ev) => { query = ev.target.value; renderConvos(); },
      });
      side.appendChild(U.el('div', { class: 'mc-msg-search-wrap' }, search));
      side.appendChild(convList);
      renderConvos();
    }

    function bubbleEl(m) {
      return U.el('div', { class: `mc-bubble ${m.dir}` }, m.text);
    }

    function scrollBottom(scroll) { scroll.scrollTop = scroll.scrollHeight; }

    function renderChat(animate) {
      const c = currentConvo();
      chat.innerHTML = '';
      chat.appendChild(U.el('div', { class: 'mc-msg-head', text: c ? c.name : '信息' }));
      if (!c) {
        chat.appendChild(U.el('div', { class: 'mc-empty' },
          U.el('div', { class: 'mc-empty-ico' }, svgIcon('chat', 26)),
          U.el('div', { text: '选择一个会话开始聊天' }),
        ));
        return;
      }

      const scroll = U.el('div', { class: 'mc-msg-scroll' });
      scroll.appendChild(U.el('div', { class: 'mc-time-sep', text: '今天' }));
      if (!c.messages.length) {
        scroll.appendChild(U.el('div', {
          class: 'mc-time-sep', style: { marginTop: '30px' },
          text: `还没有消息，给 ${c.name} 发条消息吧`,
        }));
      }
      c.messages.forEach((m, i) => {
        const b = bubbleEl(m);
        if (animate) {
          b.classList.add('mc-in');
          b.style.animationDelay = (Math.min(i, 8) * 24) + 'ms';
        }
        scroll.appendChild(b);
      });
      chat.appendChild(scroll);

      const input = U.el('input', { class: 'mc-msg-input', placeholder: 'iMessage', autocomplete: 'off' });
      const sendBtn = U.el('button', { class: 'mc-msg-send idle', title: '发送' }, svgIcon('arrowUp', 14));
      chat.appendChild(U.el('div', { class: 'mc-msg-inputrow' }, input, sendBtn));

      const refreshIdle = () => sendBtn.classList.toggle('idle', !input.value.trim());
      const appendBubble = (dir, text, withAnim) => {
        const b = bubbleEl({ dir, text });
        scroll.appendChild(b);
        if (withAnim) pop(b, { y: 8, scale: 0.96, dur: 230 });
        scrollBottom(scroll);
        return b;
      };

      function send() {
        const text = input.value.trim();
        if (!text) return;
        input.value = '';
        refreshIdle();
        c.messages.push({ id: 'msg-' + U.randomId(), dir: 'out', text });
        c.time = '现在';
        saveConvos();
        appendBubble('out', text, true);
        renderConvos();
        U.beep(620, .05, 'sine', .025);

        let typing = null;
        setTimeout(() => {
          if (!chat.isConnected) return;
          typing = U.el('div', { class: 'mc-typing' }, U.el('span'), U.el('span'), U.el('span'));
          scroll.appendChild(typing);
          scrollBottom(scroll);
        }, 320);
        setTimeout(() => {
          if (typing && typing.isConnected) typing.remove();
          const reply = MSG_REPLIES[Math.floor(Math.random() * MSG_REPLIES.length)];
          c.messages.push({ id: 'msg-' + U.randomId(), dir: 'in', text: reply });
          c.time = '现在';
          saveConvos();
          if (chat.isConnected && currentConvo() === c) appendBubble('in', reply, true);
          renderConvos();
          U.beep(520, .05, 'sine', .02);
        }, 900 + Math.random() * 800);
      }

      sendBtn.addEventListener('click', send);
      input.addEventListener('input', refreshIdle);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
      setTimeout(() => { if (chat.isConnected) input.focus(); }, 80);
      scrollBottom(scroll);
    }

    /* ---- 新建会话：从通讯录选择 ---- */
    function startConversation(c) {
      let convo = convos.find(x => x.contactId === c.id || x.name === c.name);
      const existed = !!convo;
      if (!convo) {
        convo = {
          id: 'cv-' + U.randomId(), contactId: c.id, name: c.name,
          color: c.color || AVATAR_COLORS[convos.length % AVATAR_COLORS.length],
          unread: 0, time: '现在', messages: [],
        };
        convos.unshift(convo);
        saveConvos();
      }
      currentId = convo.id;
      convo.unread = 0;
      saveConvos();
      renderConvos();
      renderChat(true);
      window.Notifications.toast('信息', `${existed ? '正在切换到与' : '已开始与'} ${c.name} 的对话`, 'messages');
      const mask = chat.querySelector('.mc-picker-mask');
      if (mask) mask.remove();
      const input = chat.querySelector('.mc-msg-input');
      if (input) input.focus();
    }

    function openPicker() {
      const close = () => mask.remove();
      const listWrap = U.el('div', { class: 'mc-picker-list' });
      const pickSearch = U.el('input', { class: 'mc-search mc-picker-search', placeholder: '搜索联系人' });
      const paint = () => {
        listWrap.innerHTML = '';
        const q = pickSearch.value.trim().toLowerCase();
        const matches = contactsList().filter(c =>
          !q || (c.name || '').toLowerCase().includes(q)
          || (c.email || '').toLowerCase().includes(q)
          || (c.company || '').toLowerCase().includes(q));
        if (!matches.length) {
          listWrap.appendChild(U.el('div', { class: 'mc-picker-empty', text: '没有找到联系人' }));
          return;
        }
        matches.forEach(c => {
          listWrap.appendChild(U.el('div', {
            class: 'mc-picker-row',
            onclick: () => startConversation(c),
          },
            U.el('div', { class: 'mc-avatar-sm', style: { background: c.color || '#8e8e93' }, text: initialsOf(c.name) }),
            U.el('div', { style: { flex: '1', minWidth: '0' } },
              U.el('div', { class: 'mc-contact-name', text: c.name }),
              U.el('div', { class: 'mc-contact-sub', text: c.email || c.company || '' }),
            ),
          ));
        });
      };
      pickSearch.addEventListener('input', paint);
      const mask = U.el('div', {
        class: 'mc-picker-mask',
        onclick: (e) => { if (e.target === mask) close(); },
      },
        U.el('div', { class: 'mc-picker' },
          U.el('div', { class: 'mc-picker-head' },
            U.el('div', { text: '新建会话' }),
            U.el('button', { class: 'mc-icon-btn mc-picker-close', title: '关闭', onclick: close }, svgIcon('x', 12)),
          ),
          U.el('div', { class: 'mc-picker-search-wrap' }, pickSearch),
          listWrap,
        ),
      );
      chat.appendChild(mask);
      paint();
      setTimeout(() => pickSearch.focus(), 60);
    }

    renderSide();
    renderChat(false);
    content.appendChild(side);
    content.appendChild(chat);

    window.WM.create({
      title: '信息', app: 'messages', icon: 'messages',
      width: 860, height: 560, minWidth: 640, minHeight: 380,
      content,
    });
  }

  /* ================= FaceTime ================= */
  function facetime() {
    simpleApp({
      title: 'FaceTime 通话',
      appId: 'facetime',
      icon: 'facetime',
      emoji: '📹',
      tint: '#34c759',
      iconSvg: 'camera',
      subtitle: 'FaceTime 通话',
      body: '输入联系人的名字或号码来发起 FaceTime 通话。<br><br>这是一个模拟的 FaceTime 应用，在真实 macOS 中，FaceTime 支持视频通话、屏幕共享、同播共享等功能。',
      actions: [
        { label: '发起视频通话', onClick: () => window.Notifications.toast('FaceTime', '正在发起视频通话…（模拟）', 'facetime') },
        { label: '发起音频通话', secondary: true, onClick: () => window.Notifications.toast('FaceTime', '正在发起音频通话…（模拟）', 'facetime') },
      ],
    });
  }

  /* ================= 系统信息 ================= */
  function sysInfo() {
    const existing = window.WM.anyWindowOf('sysinfo');
    if (existing) { window.WM.focus(existing[0]); return; }

    const groupRows = (title, rows) => U.el('div', {},
      U.el('div', { class: 'mc-row mc-row-group' }, U.el('div', { class: 'mc-row-label', text: title })),
      ...rows.map(([a, b]) => U.el('div', { class: 'mc-row' },
        U.el('div', { class: 'mc-row-label', text: a }),
        U.el('div', { class: 'mc-row-right', text: b }),
      )),
    );

    const content = U.el('div', { class: 'mc-app mc-pane mc-sysinfo' },
      U.el('div', { class: 'mc-h1', text: '系统信息' }),
      U.el('div', { class: 'mc-card', style: { marginBottom: '17px' } },
        groupRows('硬件概览', [
          ['MacBook Pro', '14 英寸，2023 年 11 月'],
          ['芯片', 'Apple M3 Pro'],
          ['核心', '11 核 CPU（8 性能 + 3 能效）'],
          ['GPU', '14 核 GPU'],
          ['神经网络引擎', '16 核'],
          ['内存', '18 GB'],
          ['序列号', 'C02XW1YAJG5H'],
          ['启动 ROM', '11881.1.1'],
          ['SMC', '1.0.0'],
        ]),
      ),
      U.el('div', { class: 'mc-card' },
        groupRows('软件概览', [
          ['系统版本', 'macOS Sequoia 15.2（模拟）'],
          ['内核版本', 'Darwin 24.2.0'],
          ['启动卷', 'Macintosh HD'],
          ['启动模式', '常规模式'],
          ['系统完整性保护', '已启用'],
          ['时间自上次启动', '0 天 3:24'],
        ]),
      ),
    );

    window.WM.create({
      title: '系统信息',
      app: 'sysinfo', icon: 'settings',
      width: 640, height: 620,
      minWidth: 480, minHeight: 420,
      content,
    });
  }

  /* ================= 键盘快捷键一览 ================= */
  function shortcuts() {
    const existing = window.WM.anyWindowOf('shortcuts');
    if (existing) { window.WM.focus(existing[0]); return; }

    const groups = [
      ['系统', [
        ['⌘ + 空格', '打开聚焦搜索'],
        ['F3 / ⌃ + ↑', '打开调度中心'],
        ['F4', '打开启动台'],
        ['F1 / F2', '屏幕亮度 − / +'],
        ['F10', '静音开关'],
        ['F11 / F12', '系统音量 − / +'],
        ['⌘ + F3', '显示桌面（最小化所有窗口）'],
      ]],
      ['窗口与程序', [
        ['⌘ + N', '新建窗口'],
        ['⌘ + W', '关闭当前窗口'],
        ['⌘ + M', '最小化当前窗口'],
        ['⌘ + Q', '退出应用'],
      ]],
      ['系统与其他', [
        ['⌃ + ⌘ + Q', '锁定屏幕'],
        ['⌥ + ⌘ + ⎋', '强制退出应用'],
        ['⌘ + ,', '打开系统设置'],
        ['⌘ + ⇧ + S', '打开 Siri'],
        ['⌘ + ⇧ + 5', '截屏（闪光 + 缩略图）'],
        ['Esc', '关闭当前弹出层（聚焦、菜单、Siri）'],
        ['拖动窗口到屏幕边缘', '左 / 右半屏吸附，顶部最大化'],
      ]],
    ];

    const content = U.el('div', { class: 'mc-app mc-pane mc-shortcuts' },
      U.el('div', { class: 'mc-h1', text: '键盘快捷键一览' }),
      ...groups.map(([title, rows]) => U.el('div', {},
        U.el('div', { class: 'mc-group-title', text: title }),
        U.el('div', { class: 'mc-card' },
          ...rows.map(([k, d]) => U.el('div', { class: 'mc-row' },
            U.el('div', { class: 'mc-kbd', text: k }),
            U.el('div', { class: 'mc-desc', text: d }),
          )),
        ),
      )),
      U.el('div', {
        class: 'mc-note',
        style: { marginTop: '14px' },
        text: '注：在 Windows 上，⌘ 可用 Win 键或 Ctrl 键触发（本模拟器将 Ctrl 映射到部分快捷键）。在输入框内输入时，单键快捷键不会触发。',
      }),
    );

    window.WM.create({
      title: '键盘快捷键',
      app: 'shortcuts', icon: 'settings',
      width: 580, height: 620,
      minWidth: 440, minHeight: 400,
      content,
    });
  }

  /* ================= 通讯录 ================= */
  function contacts() {
    const existing = window.WM.anyWindowOf('contacts');
    if (existing) { window.WM.focus(existing[0]); return; }

    const list = contactsList();
    let query = '';
    let selectedId = list[0] ? list[0].id : null;
    let editing = false;
    let draft = null;

    const content = U.el('div', { class: 'app-split mc-app mc-contacts' });
    const side = U.el('div', { class: 'mc-contacts-side' });
    const detail = U.el('div', { class: 'mc-contacts-detail' });
    const listWrap = U.el('div', { class: 'mc-contacts-list' });

    const selected = () => list.find(c => c.id === selectedId) || null;

    function renderList() {
      listWrap.innerHTML = '';
      const q = query.trim().toLowerCase();
      const shown = q
        ? list.filter(c => `${c.name} ${c.phone} ${c.email} ${c.company}`.toLowerCase().includes(q))
        : list;
      if (!shown.length) {
        listWrap.appendChild(U.el('div', { class: 'mc-empty' },
          U.el('div', { class: 'mc-empty-ico' }, svgIcon('people', 26)),
          U.el('div', { text: q ? '没有匹配的联系人' : '还没有联系人' }),
        ));
        return;
      }
      shown.forEach(c => {
        listWrap.appendChild(U.el('div', {
          class: 'mc-contact-row' + (c.id === selectedId ? ' active' : ''),
          onclick: () => {
            if (selectedId === c.id && !editing) return;
            selectedId = c.id;
            editing = false;
            draft = null;
            renderList();
            renderDetail();
          },
        },
          U.el('div', { class: 'mc-avatar-sm', style: { background: c.color || '#8e8e93' }, text: initialsOf(c.name) }),
          U.el('div', { class: 'mc-contact-row-main' },
            U.el('div', { class: 'mc-contact-name', text: c.name }),
            U.el('div', { class: 'mc-contact-sub', text: c.email || c.phone || '' }),
          ),
        ));
      });
    }

    function fieldRow(label, value) {
      return U.el('div', { class: 'mc-field-row' },
        U.el('div', { class: 'mc-field-k', text: label }),
        U.el('div', { class: 'mc-field-v', text: value || '—' }),
      );
    }

    function renderDetail() {
      detail.innerHTML = '';
      const c = selected();
      if (!c) {
        detail.appendChild(U.el('div', { class: 'mc-empty' },
          U.el('div', { class: 'mc-empty-ico' }, svgIcon('person', 26)),
          U.el('div', { text: '选择一个联系人' }),
        ));
        return;
      }

      if (!editing) {
        detail.appendChild(U.el('div', { class: 'mc-contact-hero' },
          U.el('div', { class: 'mc-avatar-lg', style: { background: c.color || '#8e8e93' }, text: initialsOf(c.name) }),
          U.el('div', {},
            U.el('div', { class: 'mc-contact-h1', text: c.name }),
            U.el('div', { class: 'mc-contact-h2', text: c.company || '未填写公司' }),
          ),
          U.el('div', { class: 'mc-contact-actions' },
            U.el('button', {
              class: 'mac-btn primary', text: '编辑',
              onclick: () => { editing = true; draft = { name: c.name, phone: c.phone || '', email: c.email || '', company: c.company || '' }; renderDetail(); },
            }),
          ),
        ));
        detail.appendChild(U.el('div', { class: 'mc-contact-section', text: '联系信息' }));
        detail.appendChild(U.el('div', { class: 'mc-contact-card' },
          fieldRow('电话', c.phone),
          fieldRow('邮箱', c.email),
          fieldRow('公司', c.company),
        ));
        detail.appendChild(U.el('div', {
          class: 'mc-note', style: { marginTop: '18px' },
          text: '在通讯录中编辑联系人，修改会保存到本机（AppData），刷新后仍然保留。',
        }));
        return;
      }

      // 编辑态
      const nameInput = U.el('input', {
        class: 'mc-field-input', value: draft.name,
        oninput: (e) => { draft.name = e.target.value; },
      });
      const phoneInput = U.el('input', {
        class: 'mc-field-input', value: draft.phone, placeholder: '电话',
        oninput: (e) => { draft.phone = e.target.value; },
      });
      const emailInput = U.el('input', {
        class: 'mc-field-input', value: draft.email, placeholder: '邮箱',
        oninput: (e) => { draft.email = e.target.value; },
      });
      const companyInput = U.el('input', {
        class: 'mc-field-input', value: draft.company, placeholder: '公司',
        oninput: (e) => { draft.company = e.target.value; },
      });

      const save = () => {
        const name = String(draft.name || '').trim();
        if (!name) {
          window.Notifications.toast('通讯录', '姓名不能为空。', 'contacts');
          nameInput.focus();
          return;
        }
        c.name = name;
        c.phone = String(draft.phone || '').trim();
        c.email = String(draft.email || '').trim();
        c.company = String(draft.company || '').trim();
        saveContacts();
        editing = false;
        draft = null;
        renderList();
        renderDetail();
        window.Notifications.toast('通讯录', '联系人已保存。', 'contacts');
      };
      const cancel = () => { editing = false; draft = null; renderDetail(); };

      detail.appendChild(U.el('div', { class: 'mc-contact-hero' },
        U.el('div', { class: 'mc-avatar-lg', style: { background: c.color || '#8e8e93' }, text: initialsOf(draft.name) }),
        U.el('div', { style: { flex: '1', minWidth: '0' } },
          U.el('div', { class: 'mc-contact-h1', style: { marginBottom: '6px' }, text: '编辑联系人' }),
          nameInput,
        ),
        U.el('div', { class: 'mc-contact-actions' },
          U.el('button', { class: 'mac-btn primary', text: '保存', onclick: save }),
          U.el('button', { class: 'mac-btn', text: '取消', onclick: cancel }),
        ),
      ));
      detail.appendChild(U.el('div', { class: 'mc-contact-section', text: '联系信息' }));
      detail.appendChild(U.el('div', { class: 'mc-contact-card' },
        [
          ['电话', phoneInput], ['邮箱', emailInput], ['公司', companyInput],
        ].map(([label, input]) => U.el('div', { class: 'mc-field-row' },
          U.el('div', { class: 'mc-field-k', text: label }),
          input,
        )),
      ));
      setTimeout(() => { if (detail.isConnected) nameInput.focus(); }, 40);
    }

    function addContact() {
      const c = {
        id: 'c-' + U.randomId(), name: '新联系人', phone: '', email: '', company: '',
        color: AVATAR_COLORS[list.length % AVATAR_COLORS.length],
      };
      list.push(c);
      saveContacts();
      selectedId = c.id;
      editing = true;
      draft = { name: '', phone: '', email: '', company: '' };
      renderList();
      renderDetail();
    }

    side.appendChild(U.el('div', { class: 'mc-contacts-side-head' },
      U.el('div', { class: 'mc-contacts-title', text: '通讯录' }),
      U.el('button', { class: 'mc-icon-btn', title: '新建联系人', onclick: addContact }, svgIcon('plus', 14)),
    ));
    const search = U.el('input', {
      class: 'mc-search mc-contacts-search', placeholder: '搜索联系人',
      oninput: (e) => { query = e.target.value; renderList(); },
    });
    side.appendChild(U.el('div', { class: 'mc-contacts-search-wrap' }, search));
    side.appendChild(listWrap);

    renderList();
    renderDetail();
    content.appendChild(side);
    content.appendChild(detail);

    window.WM.create({
      title: '通讯录', app: 'contacts', icon: 'contacts',
      width: 780, height: 560, minWidth: 580, minHeight: 380,
      content,
    });
  }


  window.Apps.misc = {
    about: { open: aboutOpen },
    mail,
    maps,
    messages,
    facetime,
    sysInfo,
    shortcuts,
    contacts,
  };
  window.Apps.about = { open: aboutOpen };
  window.Apps.maps = { open: maps };
})();
