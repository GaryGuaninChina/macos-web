/* ===== apps/more.js — 图书 / 播客 / Apple TV / 家庭 / 语音备忘录 =====
   这些应用之前只有通知占位，这里是可交互的轻量实现：
     Apps.books.open()    书架 + 阅读器（分章/分页、字号、进度持久化）
     Apps.podcast.open()  单集列表 + 模拟播放进度（进度/已听持久化）
     Apps.tv.open()       海报网格 + 详情面板 + 模拟播放
     Apps.home.open()     房间设备开关（持久化）+ 全屋摘要
     Apps.voice.open()     真实计时录音 + 列表播放/删除/重命名（持久化）
   数据统一走 window.AppData（localStorage 命名空间），样式全部在本文件注入。
*/
window.Apps = window.Apps || {};

(() => {
  /* ============================================================
     1. 样式（作用域 mo-/bk-/pc-/tv-/hm-/vo-，复用玻璃令牌）
     ============================================================ */
  if (!document.getElementById('more-apps-style')) {
    const tag = document.createElement('style');
    tag.id = 'more-apps-style';
    tag.textContent = `
/* ---------- 公用骨架 ---------- */
.mo-app { display: flex; height: 100%; min-height: 0; color: var(--text-main); font-size: 13px; }
.mo-app * { box-sizing: border-box; }
.mo-main { flex: 1; min-width: 0; overflow-y: auto; padding: 18px 22px 24px; }
.mo-side {
  width: 196px; flex: none; overflow-y: auto; padding: 14px 10px;
  background: var(--glass-panel-soft); border-right: .5px solid var(--glass-panel-line);
}
.mo-head { display: flex; align-items: flex-end; gap: 12px; margin-bottom: 16px; }
.mo-h1 { font-size: 21px; font-weight: 700; letter-spacing: -.2px; color: var(--text-main); }
.mo-sub { font-size: 11.5px; color: var(--text-sec); margin-top: 3px; }
.mo-spacer { flex: 1; }
.mo-btn {
  height: 28px; padding: 0 12px; border-radius: 8px; font-size: 12px; color: var(--text-main);
  display: inline-flex; align-items: center; gap: 6px;
  background: var(--glass-panel); border: .5px solid var(--glass-panel-line);
  box-shadow: var(--glass-panel-inner);
  transition: background-color var(--dur-fast) var(--ease-standard),
              transform var(--dur-instant) var(--ease-standard),
              box-shadow var(--dur-fast) var(--ease-standard);
}
.mo-btn:hover { background: rgba(255,255,255,.34); }
html.dark-mode .mo-btn:hover { background: rgba(255,255,255,.12); }
.mo-btn:active { transform: scale(.96); }
.mo-btn.primary {
  color: #fff; border-color: transparent;
  background-color: var(--accent);
  background-image: linear-gradient(180deg, rgba(255,255,255,.24), rgba(255,255,255,0));
  box-shadow: 0 4px 12px rgba(10,132,255,.28), inset 0 1px 0 rgba(255,255,255,.3);
}
.mo-btn.primary:hover { filter: brightness(1.07); background-color: var(--accent); }
.mo-btn.ghost { background: transparent; border-color: transparent; box-shadow: none; color: var(--text-sec); }
.mo-btn.ghost:hover { background: var(--hover-tint); color: var(--text-main); }
.mo-empty {
  padding: 46px 20px; text-align: center; color: var(--text-sec); font-size: 12.5px;
  border: 1px dashed var(--glass-panel-line); border-radius: 14px; margin-top: 10px;
}
.mo-empty-ico { font-size: 30px; display: block; margin-bottom: 8px; opacity: .8; }
.mo-chip {
  height: 24px; padding: 0 11px; border-radius: 12px; font-size: 11.5px; color: var(--text-sec);
  background: var(--glass-panel-soft); border: .5px solid var(--glass-panel-line);
  transition: background-color var(--dur-fast) var(--ease-standard), color var(--dur-fast) var(--ease-standard);
}
.mo-chip:hover { color: var(--text-main); background: rgba(255,255,255,.3); }
html.dark-mode .mo-chip:hover { background: rgba(255,255,255,.12); }
.mo-chip.on { color: #fff; background-color: var(--accent); border-color: transparent; font-weight: 600; }
.mo-bar { height: 5px; border-radius: 3px; background: var(--press-tint); overflow: hidden; }
.mo-bar > i { display: block; height: 100%; border-radius: 3px; background: var(--accent); }
.mo-in { animation: moIn 280ms var(--ease-out) both; }
@keyframes moIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }

/* ---------- 图书 ---------- */
.bk-continue {
  display: flex; align-items: center; gap: 14px; padding: 12px 16px; margin-bottom: 20px;
  border-radius: 14px; background: var(--glass-panel); border: .5px solid var(--glass-panel-line);
  box-shadow: var(--glass-panel-inner); cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-standard), transform var(--dur-fast) var(--ease-standard);
}
.bk-continue:hover { background: rgba(255,255,255,.34); transform: translateY(-1px); }
html.dark-mode .bk-continue:hover { background: rgba(255,255,255,.12); }
.bk-continue-cover { width: 38px; height: 52px; border-radius: 5px; flex: none; box-shadow: 0 4px 10px rgba(0,0,0,.24); }
.bk-continue-k { font-size: 10.5px; letter-spacing: .1em; color: var(--text-sec); }
.bk-continue-t { font-size: 13.5px; font-weight: 600; margin-top: 2px; }
.bk-continue-bar { width: 120px; margin-top: 6px; }
.bk-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(128px, 1fr)); gap: 20px 16px; }
.bk-card { cursor: pointer; animation: moIn 300ms var(--ease-out) both; }
.bk-cover {
  position: relative; aspect-ratio: 2 / 3; border-radius: 8px; overflow: hidden;
  border: .5px solid rgba(255,255,255,.28);
  box-shadow: 0 10px 22px rgba(0,0,0,.22), inset 0 1px 0 rgba(255,255,255,.34);
  transition: transform var(--dur-fast) var(--ease-spring), box-shadow var(--dur-fast) var(--ease-standard);
}
.bk-card:hover .bk-cover { transform: translateY(-4px) scale(1.015); box-shadow: 0 18px 34px rgba(0,0,0,.3), inset 0 1px 0 rgba(255,255,255,.4); }
.bk-cover::before {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(90deg, rgba(0,0,0,.32) 0, rgba(255,255,255,.16) 2.2%, rgba(255,255,255,0) 9%);
  z-index: 1; pointer-events: none;
}
.bk-cover::after {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(104deg, rgba(255,255,255,.2) 0%, rgba(255,255,255,.04) 18%, rgba(255,255,255,0) 42%);
}
.bk-cover-body { position: absolute; inset: 0; display: flex; flex-direction: column; padding: 16px 13px 14px; z-index: 2; }
.bk-cover-genre { font-size: 9.5px; letter-spacing: .16em; color: rgba(255,255,255,.72); }
.bk-cover-title { margin-top: 8px; font-size: 16px; font-weight: 700; line-height: 1.3; color: #fff; text-shadow: 0 1px 8px rgba(0,0,0,.28); }
.bk-cover-author { margin-top: auto; font-size: 10.5px; color: rgba(255,255,255,.8); }
.bk-card-title { margin-top: 9px; font-size: 12.5px; font-weight: 600; color: var(--text-main); }
.bk-card-author { font-size: 11px; color: var(--text-sec); margin-top: 1px; }
.bk-card-bar { margin-top: 7px; height: 3px; }
.bk-card-note { font-size: 10px; color: var(--text-sec); margin-top: 5px; }
/* 阅读器 */
.bk-reader { display: flex; flex-direction: column; height: 100%; min-height: 0; }
.bk-toolbar {
  flex: none; display: flex; align-items: center; gap: 8px; padding: 9px 14px;
  border-bottom: .5px solid var(--glass-panel-line); background: var(--glass-panel-soft);
}
.bk-tool-title { font-size: 12.5px; font-weight: 600; color: var(--text-main); }
.bk-tool-ch { font-size: 11px; color: var(--text-sec); }
.bk-page-wrap { flex: 1; min-height: 0; overflow-y: auto; padding: 30px 20px 34px; }
.bk-paper { width: min(640px, 100%); margin: 0 auto; animation: bkPageIn 260ms var(--ease-out) both; }
@keyframes bkPageIn { from { opacity: 0; transform: translateX(8px); } to { opacity: 1; transform: none; } }
.bk-chapter-k { font-size: 11px; letter-spacing: .14em; color: var(--text-sec); }
.bk-chapter-title { font-size: 23px; font-weight: 700; letter-spacing: -.2px; margin: 5px 0 20px; color: var(--text-main); }
.bk-para {
  font-family: ui-serif, "Songti SC", "SimSun", Georgia, serif;
  font-size: var(--bk-font, 17px); line-height: 1.95; text-indent: 2em;
  margin-bottom: 14px; color: var(--text-main); text-align: justify;
}
.bk-footer {
  flex: none; display: flex; align-items: center; gap: 10px; padding: 8px 14px;
  border-top: .5px solid var(--glass-panel-line); background: var(--glass-panel-soft);
  font-size: 11px; color: var(--text-sec);
}
.bk-footer .mo-spacer { flex: 1; }
.bk-page-ind { font-variant-numeric: tabular-nums; }

/* ---------- 播客 ---------- */
.pc-list { display: flex; flex-direction: column; gap: 4px; }
.pc-ep {
  display: flex; gap: 12px; padding: 11px 12px; border-radius: 12px; cursor: pointer;
  border: .5px solid transparent;
  transition: background-color var(--dur-fast) var(--ease-standard), border-color var(--dur-fast) var(--ease-standard);
}
.pc-ep:hover { background: var(--hover-tint); }
.pc-ep.active { background: var(--glass-panel); border-color: var(--glass-panel-line); box-shadow: var(--glass-panel-inner); }
.pc-art {
  width: 60px; height: 60px; border-radius: 10px; flex: none; color: #fff;
  display: flex; align-items: center; justify-content: center; font-size: 24px;
  box-shadow: 0 6px 16px rgba(0,0,0,.2), inset 0 1px 0 rgba(255,255,255,.3);
  border: .5px solid rgba(255,255,255,.24);
}
.pc-ep-body { flex: 1; min-width: 0; }
.pc-ep-title { font-size: 13px; font-weight: 600; color: var(--text-main); }
.pc-ep-desc {
  font-size: 11.5px; color: var(--text-sec); margin-top: 3px; line-height: 1.5;
  display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden;
}
.pc-ep-meta { font-size: 10.5px; color: var(--text-sec); margin-top: 5px; display: flex; gap: 10px; align-items: center; }
.pc-badge {
  padding: 1px 7px; border-radius: 8px; font-size: 9.5px; font-weight: 700; letter-spacing: .04em;
  color: var(--accent); background: rgba(10,132,255,.14); border: .5px solid rgba(10,132,255,.22);
}
.pc-player {
  flex: none; display: flex; align-items: center; gap: 14px; padding: 12px 16px;
  border-top: .5px solid var(--glass-panel-line); background: var(--glass-panel-soft);
}
.pc-player-art { width: 44px; height: 44px; border-radius: 9px; flex: none; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 19px; box-shadow: 0 4px 12px rgba(0,0,0,.2); }
.pc-player-body { flex: 1; min-width: 0; }
.pc-player-title { font-size: 12.5px; font-weight: 600; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pc-player-track { margin-top: 7px; display: flex; align-items: center; gap: 9px; }
.pc-bar { flex: 1; cursor: pointer; height: 5px; border-radius: 3px; background: var(--press-tint); overflow: hidden; }
.pc-bar > i { display: block; height: 100%; border-radius: 3px; background: var(--accent); transition: width 240ms linear; }
.pc-time { font-size: 10.5px; color: var(--text-sec); font-variant-numeric: tabular-nums; width: 88px; text-align: right; }
.pc-play {
  width: 38px; height: 38px; border-radius: 50%; flex: none; color: #fff;
  display: flex; align-items: center; justify-content: center; font-size: 13px;
  background-color: var(--accent);
  background-image: linear-gradient(180deg, rgba(255,255,255,.26), rgba(255,255,255,0));
  box-shadow: 0 5px 14px rgba(10,132,255,.32), inset 0 1px 0 rgba(255,255,255,.3);
  transition: transform var(--dur-instant) var(--ease-standard), filter var(--dur-fast) var(--ease-standard);
}
.pc-play:hover { filter: brightness(1.08); }
.pc-play:active { transform: scale(.94); }

/* ---------- Apple TV ---------- */
.tv-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: 16px; }
.tv-poster {
  position: relative; aspect-ratio: 2 / 3; border-radius: 10px; overflow: hidden; cursor: pointer;
  border: .5px solid rgba(255,255,255,.22);
  box-shadow: 0 10px 22px rgba(0,0,0,.24);
  transition: transform var(--dur-fast) var(--ease-spring), box-shadow var(--dur-fast) var(--ease-standard);
}
.tv-poster:hover { transform: translateY(-4px) scale(1.02); box-shadow: 0 18px 34px rgba(0,0,0,.32); }
.tv-poster.active { box-shadow: 0 0 0 2px var(--accent), 0 16px 32px rgba(0,0,0,.3); }
.tv-poster-art { position: absolute; inset: 0; }
.tv-poster::after {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(0,0,0,0) 42%, rgba(0,0,0,.62) 100%);
}
.tv-rating {
  position: absolute; top: 8px; right: 8px; z-index: 2;
  padding: 2px 6px; border-radius: 7px; font-size: 10px; font-weight: 700;
  color: #fff; background: rgba(0,0,0,.42); backdrop-filter: blur(8px);
}
.tv-poster-name {
  position: absolute; left: 10px; right: 10px; bottom: 9px; z-index: 2;
  font-size: 12.5px; font-weight: 700; color: #fff; line-height: 1.3;
  text-shadow: 0 1px 8px rgba(0,0,0,.5);
}
.tv-detail {
  width: 288px; flex: none; border-left: .5px solid var(--glass-panel-line);
  background: var(--glass-panel-soft); overflow-y: auto; padding: 16px;
  display: flex; flex-direction: column; gap: 12px;
}
.tv-detail-art {
  height: 148px; border-radius: 12px; border: .5px solid rgba(255,255,255,.22);
  position: relative; overflow: hidden; flex: none;
}
.tv-detail-art::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,.5)); }
.tv-detail-title { font-size: 18px; font-weight: 700; letter-spacing: -.2px; color: var(--text-main); }
.tv-detail-meta { font-size: 11px; color: var(--text-sec); display: flex; gap: 9px; flex-wrap: wrap; }
.tv-detail-desc { font-size: 12px; line-height: 1.65; color: var(--text-main); opacity: .86; }
.tv-detail-actions { display: flex; gap: 8px; }
.tv-play-state {
  font-size: 11px; color: var(--accent); display: flex; align-items: center; gap: 7px;
  min-height: 16px;
}
.tv-play-state .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); animation: tvDot 1.1s ease-in-out infinite; }
@keyframes tvDot { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }

/* ---------- 家庭 ---------- */
.hm-hero {
  display: flex; align-items: center; gap: 18px; padding: 15px 20px; margin-bottom: 18px;
  border-radius: 16px; background: var(--glass-panel); border: .5px solid var(--glass-panel-line);
  box-shadow: var(--glass-panel-inner); position: relative; overflow: hidden;
}
.hm-hero::after {
  content: ""; position: absolute; right: -40px; top: -60px; width: 200px; height: 200px; border-radius: 50%;
  background: radial-gradient(circle, rgba(10,132,255,.22), transparent 68%);
  z-index: 0; pointer-events: none;
}
.hm-hero > * { position: relative; z-index: 1; }
.hm-hero-ico {
  width: 54px; height: 54px; border-radius: 15px; flex: none; display: flex; align-items: center; justify-content: center;
  font-size: 26px; background: linear-gradient(135deg, rgba(255,255,255,.42), rgba(255,255,255,.16));
  border: .5px solid rgba(255,255,255,.42);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.5);
}
.hm-hero-k { font-size: 10.5px; letter-spacing: .12em; color: var(--text-sec); }
.hm-hero-t { font-size: 18px; font-weight: 700; margin-top: 3px; color: var(--text-main); }
.hm-hero-sub { font-size: 11.5px; color: var(--text-sec); margin-top: 4px; }
.hm-hero-actions { margin-left: auto; display: flex; gap: 8px; }
.hm-room { margin-bottom: 16px; }
.hm-room-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 9px; }
.hm-room-name { font-size: 13.5px; font-weight: 700; color: var(--text-main); }
.hm-room-count { font-size: 11px; color: var(--text-sec); }
.hm-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(146px, 1fr)); gap: 9px; }
.hm-dev {
  display: flex; flex-direction: column; gap: 8px; padding: 10px 12px; border-radius: 13px;
  cursor: pointer; border: .5px solid var(--glass-panel-line); background: var(--glass-panel-soft);
  transition: background-color var(--dur-fast) var(--ease-standard),
              box-shadow var(--dur-fast) var(--ease-standard),
              transform var(--dur-fast) var(--ease-standard);
}
.hm-dev:hover { transform: translateY(-1px); background: rgba(255,255,255,.24); }
html.dark-mode .hm-dev:hover { background: rgba(255,255,255,.1); }
.hm-dev:active { transform: scale(.985); }
.hm-dev.on { box-shadow: inset 0 0 0 1.5px var(--accent), 0 6px 16px rgba(10,132,255,.12); }
.hm-dev-top { display: flex; align-items: center; gap: 9px; }
.hm-dev-ico {
  width: 34px; height: 34px; border-radius: 10px; flex: none; font-size: 17px;
  display: flex; align-items: center; justify-content: center;
  background: rgba(255,255,255,.28); border: .5px solid rgba(255,255,255,.36);
  filter: grayscale(1) opacity(.75);
  transition: filter var(--dur-fast) var(--ease-standard), background-color var(--dur-fast) var(--ease-standard);
}
html.dark-mode .hm-dev-ico { background: rgba(255,255,255,.1); border-color: rgba(255,255,255,.14); }
.hm-dev.on .hm-dev-ico { filter: none; background: rgba(255,255,255,.4); }
html.dark-mode .hm-dev.on .hm-dev-ico { background: rgba(255,255,255,.18); }
.hm-dev-name { font-size: 12.5px; font-weight: 600; color: var(--text-main); }
.hm-dev-state { font-size: 10.5px; color: var(--text-sec); text-transform: none; }
.hm-dev.on .hm-dev-state { color: var(--accent); font-weight: 600; }
.hm-dev-bar { height: 3px; border-radius: 2px; background: var(--press-tint); overflow: hidden; opacity: 0; transition: opacity var(--dur-fast); }
.hm-dev.on .hm-dev-bar { opacity: 1; }
.hm-dev-bar > i { display: block; height: 100%; width: 70%; background: var(--accent); border-radius: 2px; }

/* ---------- 语音备忘录 ---------- */
.vo-wrap { display: flex; flex-direction: column; height: 100%; min-height: 0; }
.vo-head {
  flex: none; display: flex; align-items: center; gap: 12px; padding: 14px 18px 10px;
}
.vo-list { flex: 1; min-height: 0; overflow-y: auto; padding: 4px 14px 12px; }
.vo-row {
  display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 12px;
  border: .5px solid transparent;
  transition: background-color var(--dur-fast) var(--ease-standard), border-color var(--dur-fast) var(--ease-standard);
}
.vo-row:hover { background: var(--hover-tint); }
.vo-row.playing { background: var(--glass-panel); border-color: var(--glass-panel-line); box-shadow: var(--glass-panel-inner); }
.vo-play {
  width: 32px; height: 32px; border-radius: 50%; flex: none; color: #fff; font-size: 11px;
  display: flex; align-items: center; justify-content: center;
  background-color: var(--accent);
  background-image: linear-gradient(180deg, rgba(255,255,255,.26), rgba(255,255,255,0));
  box-shadow: 0 4px 12px rgba(10,132,255,.28);
  transition: transform var(--dur-instant) var(--ease-standard), filter var(--dur-fast) var(--ease-standard);
}
.vo-play:hover { filter: brightness(1.08); }
.vo-play:active { transform: scale(.92); }
.vo-body { flex: 1; min-width: 0; }
.vo-name-row { display: flex; align-items: center; gap: 8px; }
.vo-name { font-size: 12.5px; font-weight: 600; color: var(--text-main); cursor: text; }
.vo-name-input {
  font-size: 12.5px; font-weight: 600; color: var(--text-main); font-family: inherit;
  background: var(--glass-input-bg, rgba(255,255,255,.22)); border: .5px solid var(--accent);
  border-radius: 6px; padding: 1px 6px; outline: none; min-width: 120px;
}
.vo-meta { font-size: 10.5px; color: var(--text-sec); margin-top: 2px; font-variant-numeric: tabular-nums; }
.vo-wave { display: flex; align-items: center; gap: 2px; height: 22px; margin-top: 6px; }
.vo-wave i {
  width: 2px; border-radius: 1px; background: var(--text-sec); opacity: .45;
  transition: opacity var(--dur-fast), background-color var(--dur-fast);
}
.vo-row.playing .vo-wave i { background: var(--accent); opacity: .9; animation: voWave 900ms ease-in-out infinite alternate; }
@keyframes voWave { from { transform: scaleY(.55); } to { transform: scaleY(1.15); } }
.vo-progress { height: 2.5px; border-radius: 2px; background: var(--press-tint); margin-top: 7px; overflow: hidden; opacity: 0; transition: opacity var(--dur-fast); }
.vo-row.playing .vo-progress { opacity: 1; }
.vo-progress > i { display: block; height: 100%; background: var(--accent); border-radius: 2px; transition: width 220ms linear; }
.vo-acts { display: flex; gap: 4px; flex: none; opacity: 0; transition: opacity var(--dur-fast); }
.vo-row:hover .vo-acts { opacity: 1; }
.vo-act {
  width: 26px; height: 26px; border-radius: 7px; font-size: 12px; color: var(--text-sec);
  display: flex; align-items: center; justify-content: center;
  transition: background-color var(--dur-fast), color var(--dur-fast), transform var(--dur-instant);
}
.vo-act:hover { background: var(--hover-tint); color: var(--text-main); }
.vo-act.danger:hover { color: #ff453a; background: rgba(255,69,58,.14); }
.vo-act:active { transform: scale(.92); }
.vo-toolbar {
  flex: none; display: flex; flex-direction: column; align-items: center; gap: 6px;
  padding: 12px 16px 16px; border-top: .5px solid var(--glass-panel-line);
  background: var(--glass-panel-soft);
}
.vo-rec {
  width: 54px; height: 54px; border-radius: 50%; color: #fff; font-size: 20px;
  display: flex; align-items: center; justify-content: center;
  background-color: #ff3b30;
  background-image: linear-gradient(180deg, rgba(255,255,255,.28), rgba(255,255,255,0));
  box-shadow: 0 6px 18px rgba(255,59,48,.34), inset 0 1px 0 rgba(255,255,255,.34);
  transition: transform var(--dur-fast) var(--ease-standard), border-radius var(--dur-base) var(--ease-standard);
}
.vo-rec:hover { filter: brightness(1.06); }
.vo-rec:active { transform: scale(.94); }
.vo-rec.recording { border-radius: 16px; animation: voPulse 1.4s ease-in-out infinite; }
@keyframes voPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255,59,48,.36), 0 6px 18px rgba(255,59,48,.3); }
  50% { box-shadow: 0 0 0 10px rgba(255,59,48,0), 0 6px 18px rgba(255,59,48,.3); }
}
.vo-rec-hint { font-size: 10.5px; color: var(--text-sec); font-variant-numeric: tabular-nums; }
.vo-rec-hint.live { color: #ff453a; font-weight: 600; }
.vo-recbanner {
  display: flex; align-items: center; gap: 10px; padding: 8px 12px; margin: 2px 4px 8px;
  border-radius: 11px; background: rgba(255,69,58,.1); border: .5px solid rgba(255,69,58,.28);
  font-size: 11.5px; color: var(--text-main);
}
.vo-recbanner .dot { width: 7px; height: 7px; border-radius: 50%; background: #ff453a; animation: tvDot 1.1s infinite; }
.vo-recbanner-time { font-variant-numeric: tabular-nums; font-weight: 600; }
.vo-live-wave { display: flex; align-items: center; gap: 2px; height: 18px; flex: 1; }
.vo-live-wave i { flex: 1; max-width: 3px; border-radius: 1px; background: #ff453a; opacity: .6; animation: liveBar 700ms ease-in-out infinite alternate; }
@keyframes liveBar { from { height: 12%; } to { height: 100%; } }
`;
    document.head.appendChild(tag);
  }

  /* ------------------------------------------------------------------
   * AppKit 覆写层：在本应用样式之后注入，把图书/播客/TV/家庭/语音
   * 收敛到真实 macOS 的 13px 正文 / 10px 卡片 / 22px 按钮 / 实心表面。
   * ------------------------------------------------------------------ */
  if (!document.getElementById('more-appkit-style')) {
    const tag = document.createElement('style');
    tag.id = 'more-appkit-style';
    tag.textContent = `
/* ---------- 公用：实心内容 + AppKit 控件 ---------- */
.win-body .mo-app, .win-body .vo-wrap { background: var(--app-content-bg); color: var(--label-1); }
.win-body .mo-app { font-size: 13px; }
.win-body .mo-main { padding: 18px 22px 24px; }
.win-body .mo-h1 { font-size: 20px; font-weight: 700; letter-spacing: -.02em; color: var(--label-1); }
.win-body .mo-sub { font-size: 11px; color: var(--label-2); margin-top: 2px; }
.win-body .mo-btn {
  height: var(--ctl-h); padding: 0 11px; gap: 5px; border-radius: var(--ctl-radius);
  font-size: 12.5px; font-weight: 400; color: var(--label-1);
  background: linear-gradient(180deg, #ffffff 0%, #f2f2f4 100%);
  border: .5px solid var(--app-hairline-strong);
  box-shadow: 0 .5px 1px rgba(0,0,0,.09), inset 0 .5px 0 #fff;
  transition: background .12s ease, box-shadow .12s ease;
}
.win-body .mo-btn:hover { background: linear-gradient(180deg, #fff, #ececef); }
.win-body .mo-btn:active {
  background: linear-gradient(180deg, #ededf0, #e3e3e7);
  box-shadow: inset 0 .5px 2px rgba(0,0,0,.12); transform: none;
}
html.dark-mode .win-body .mo-btn {
  background: linear-gradient(180deg, #5a5a5f, #4a4a4f);
  border-color: rgba(255,255,255,.16); color: var(--label-1);
  box-shadow: 0 .5px 1px rgba(0,0,0,.4), inset 0 .5px 0 rgba(255,255,255,.16);
}
html.dark-mode .win-body .mo-btn:hover { background: linear-gradient(180deg, #636369, #535358); }
html.dark-mode .win-body .mo-btn:active { background: linear-gradient(180deg, #454549, #3d3d41); }
.win-body .mo-btn.primary {
  color: #fff; border-color: rgba(0,0,0,.18);
  background: linear-gradient(180deg, #3f9bff, var(--accent, #0a84ff));
  box-shadow: 0 .5px 1px rgba(0,0,0,.16), inset 0 .5px 0 rgba(255,255,255,.34);
}
.win-body .mo-btn.primary:hover { filter: brightness(1.05); }
.win-body .mo-btn.ghost { background: transparent; border-color: transparent; box-shadow: none; color: var(--label-2); }
.win-body .mo-btn.ghost:hover { background: var(--app-hover); color: var(--label-1); }
.win-body .mo-chip {
  height: 20px; padding: 0 10px; border-radius: 10px; font-size: 11px; font-weight: 400;
  color: var(--label-1); background: var(--app-surface); border: .5px solid var(--app-hairline);
}
.win-body .mo-chip:hover { background: var(--app-surface-alt); color: var(--label-1); }
.win-body .mo-empty {
  padding: 40px 20px; border: 1px dashed var(--app-hairline-strong); border-radius: 10px;
  color: var(--label-2); font-size: 12.5px;
}
.win-body .mo-bar { background: rgba(120,120,128,.24); height: 4px; }

/* ---------- 图书 ---------- */
.win-body .bk-continue {
  border-radius: 12px; padding: 10px 14px; margin-bottom: 16px;
  background: var(--app-surface); border: .5px solid var(--app-hairline);
  box-shadow: none;
}
.win-body .bk-continue:hover { background: var(--app-surface-alt); transform: none; }
.bk-continue-k { font-size: 10.5px; color: var(--label-2); letter-spacing: .02em; }
.bk-continue-t { font-size: 13px; font-weight: 600; color: var(--label-1); margin-top: 1px; }
.bk-continue-cover { width: 32px; height: 46px; border-radius: 4px; box-shadow: 0 2px 5px rgba(0,0,0,.2); }
.bk-grid { grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 18px 16px; }
.win-body .bk-cover {
  border-radius: 6px; border: .5px solid var(--app-hairline-strong);
  box-shadow: 0 3px 10px rgba(0,0,0,.16);
}
.win-body .bk-card:hover .bk-cover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(0,0,0,.22); }
.bk-cover-genre { font-size: 9px; }
.bk-cover-title { font-size: 15px; font-weight: 700; }
.bk-cover-author { font-size: 10px; }
.bk-card-title { margin-top: 7px; font-size: 12px; font-weight: 600; color: var(--label-1); }
.bk-card-author { font-size: 11px; color: var(--label-2); }
.bk-card-note { font-size: 10.5px; color: var(--label-2); margin-top: 4px; }
.bk-card-bar { height: 2px; margin-top: 6px; }
.win-body .bk-reader { background: var(--app-content-bg); }
.win-body .bk-toolbar {
  height: 38px; padding: 0 12px; gap: 8px;
  background: var(--app-toolbar-bg); border-bottom: .5px solid var(--app-hairline);
}
.bk-tool-ch { font-size: 11px; color: var(--label-2); }
.win-body .bk-page-wrap { padding: 28px 20px 32px; background: var(--app-content-bg); }
.win-body .bk-paper { width: min(620px, 100%); }
.bk-chapter-k { font-size: 11px; letter-spacing: .03em; color: var(--label-2); }
.bk-chapter-title { font-size: 20px; font-weight: 700; letter-spacing: -.01em; margin: 4px 0 18px; color: var(--label-1); }
.win-body .bk-para {
  font-size: var(--bk-font, 15px); line-height: 1.8; margin-bottom: 13px; color: var(--label-1);
}
.win-body .bk-footer {
  height: 24px; padding: 0 12px; gap: 10px; font-size: 11px;
  color: var(--label-2); background: var(--app-sidebar-bg);
  border-top: .5px solid var(--app-hairline);
}

/* ---------- 播客 ---------- */
.win-body .pc-ep {
  padding: 2px 10px; border-radius: 10px; gap: 10px; border: .5px solid transparent;
}
.win-body .pc-ep:hover { background: var(--app-hover); }
.win-body .pc-ep.active { background: var(--sel-bg-soft); border-color: transparent; box-shadow: none; }
.pc-art {
  width: 40px; height: 40px; border-radius: 8px; font-size: 19px;
  box-shadow: inset 0 .5px 0 rgba(255,255,255,.28), 0 1px 3px rgba(0,0,0,.16);
  border: 0;
}
.pc-ep-title { font-size: 13px; font-weight: 600; color: var(--label-1); line-height: 1.3; }
.pc-ep-desc { font-size: 10.5px; line-height: 1.35; color: var(--label-2); margin-top: 2px; }
.pc-ep-meta { font-size: 10px; color: var(--label-2); gap: 8px; margin-top: 2px; }
.pc-badge {
  font-size: 9.5px; padding: 0 5px; border-radius: 4px; font-weight: 500;
  color: var(--accent); background: var(--sel-bg-soft); border: 0;
}
.win-body .pc-player {
  height: 64px; padding: 0 14px; gap: 12px;
  background: var(--app-sidebar-bg); border-top: .5px solid var(--app-hairline);
}
.pc-player-art { width: 40px; height: 40px; border-radius: 7px; font-size: 18px; box-shadow: 0 1px 3px rgba(0,0,0,.18); }
.pc-player-title { font-size: 12px; font-weight: 600; color: var(--label-1); }
.win-body .pc-bar { height: 4px; background: rgba(120,120,128,.24); }
.pc-time { font-size: 10.5px; color: var(--label-2); width: 84px; }
.win-body .pc-play {
  width: 28px; height: 28px; font-size: 10px;
  background: var(--accent); background-image: none;
  box-shadow: 0 .5px 2px rgba(10,132,255,.3), inset 0 .5px 0 rgba(255,255,255,.3);
}

/* ---------- Apple TV（深色媒体应用） ---------- */
.win-body .tv-dark { background: #161618; color: #fff; font-size: 13px; }
.win-body .tv-dark .mo-h1 { color: #fff; }
.win-body .tv-dark .mo-sub { color: rgba(255,255,255,.58); }
.win-body .tv-dark .mo-main { padding: 18px 20px 20px; }
.win-body .tv-dark .mo-chip { background: rgba(255,255,255,.12); border-color: transparent; color: rgba(255,255,255,.85); }
.win-body .tv-dark .mo-chip.on { background: rgba(255,255,255,.92); color: #111; }
.win-body .tv-dark .mo-btn {
  background: rgba(255,255,255,.12); border-color: rgba(255,255,255,.14);
  color: #fff; box-shadow: none;
}
.win-body .tv-dark .mo-btn:hover { background: rgba(255,255,255,.20); }
.win-body .tv-dark .mo-btn.primary {
  background: linear-gradient(180deg, #3f9bff, var(--accent, #0a84ff));
  border-color: transparent; color: #fff;
  box-shadow: 0 .5px 1px rgba(0,0,0,.3), inset 0 .5px 0 rgba(255,255,255,.3);
}
.win-body .tv-dark .mo-btn.ghost { background: transparent; border-color: transparent; color: rgba(255,255,255,.65); }
.win-body .tv-dark .mo-btn.ghost:hover { background: rgba(255,255,255,.10); color: #fff; }
.win-body .tv-dark .tv-detail {
  width: 280px; padding: 14px; gap: 10px;
  background: #1c1c1e; border-left: .5px solid rgba(255,255,255,.10);
}
.tv-detail-art { height: 132px; border-radius: 10px; border: 0; }
.tv-detail-title { font-size: 17px; font-weight: 700; letter-spacing: -.01em; color: #fff; }
.tv-detail-meta { font-size: 11px; color: rgba(255,255,255,.60); gap: 7px; }
.tv-detail-desc { font-size: 12px; line-height: 1.6; color: rgba(255,255,255,.74); opacity: 1; }
.tv-play-state { font-size: 11px; color: rgba(255,255,255,.68); }
.win-body .tv-dark .mo-bar { background: rgba(255,255,255,.16); height: 4px; }
.tv-grid { gap: 14px; grid-template-columns: repeat(auto-fill, minmax(124px, 1fr)); }
.win-body .tv-poster { border-radius: 10px; border: 0; box-shadow: 0 5px 14px rgba(0,0,0,.42); }
.win-body .tv-poster:hover { transform: translateY(-2px); }
.tv-poster-name { font-size: 11.5px; font-weight: 600; }
.tv-rating { font-size: 9.5px; border-radius: 4px; padding: 1px 5px; }

/* ---------- 家庭 ---------- */
.win-body .hm-hero {
  border-radius: 12px; padding: 14px 16px; margin-bottom: 18px;
  background: var(--app-surface); border: .5px solid var(--app-hairline);
  box-shadow: none;
}
.win-body .hm-hero::after { display: none; }
.hm-hero-ico {
  width: 44px; height: 44px; border-radius: 10px; font-size: 21px;
  background: var(--app-surface-alt); border: .5px solid var(--app-hairline);
  box-shadow: none;
}
.hm-hero-k { font-size: 10.5px; letter-spacing: .02em; color: var(--label-2); }
.hm-hero-t { font-size: 17px; font-weight: 700; margin-top: 2px; color: var(--label-1); }
.hm-hero-sub { font-size: 11px; color: var(--label-2); margin-top: 2px; }
.win-body .hm-dev {
  padding: 9px 11px; border-radius: 12px; gap: 7px;
  background: var(--app-surface); border: .5px solid var(--app-hairline);
  box-shadow: none;
}
.win-body .hm-dev:hover { background: var(--app-surface-alt); transform: none; }
.win-body .hm-dev.on { background: var(--sel-bg-soft); box-shadow: inset 0 0 0 1.5px var(--accent); }
.hm-dev-ico {
  width: 30px; height: 30px; border-radius: 8px; font-size: 15px;
  background: var(--app-surface-alt); border: .5px solid var(--app-hairline);
  filter: grayscale(1) opacity(.6);
}
.win-body .hm-dev.on .hm-dev-ico { filter: none; background: var(--sel-bg-soft); }
.hm-dev-name { font-size: 12px; font-weight: 500; color: var(--label-1); }
.hm-dev-state { font-size: 10.5px; color: var(--label-2); }
.win-body .hm-dev.on .hm-dev-state { color: var(--accent); font-weight: 500; }
.hm-dev-bar { display: none; }
.hm-room { margin-bottom: 16px; }
.hm-room-name { font-size: 13px; font-weight: 600; color: var(--label-1); }
.hm-room-count { font-size: 11px; color: var(--label-2); }
.hm-grid { gap: 8px; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); }

/* ---------- 语音备忘录 ---------- */
.win-body .vo-head { padding: 12px 16px 8px; gap: 10px; }
.win-body .vo-head .mo-h1 { font-size: 20px; }
.win-body .vo-head .mo-sub { font-size: 11px; }
.win-body .vo-list { padding: 2px 12px 10px; }
.win-body .vo-row {
  padding: 6px 10px; gap: 10px; border-radius: 10px;
  border: .5px solid transparent;
}
.win-body .vo-row:hover { background: var(--app-hover); }
.win-body .vo-row.playing { background: var(--sel-bg-soft); border-color: transparent; box-shadow: none; }
.win-body .vo-play {
  width: 26px; height: 26px; font-size: 10px; color: var(--accent);
  background: transparent; background-image: none; box-shadow: none;
}
.win-body .vo-play:hover { background: var(--sel-bg-soft); }
.win-body .vo-row.playing .vo-play { background: var(--accent); color: #fff; box-shadow: none; }
.vo-name { font-size: 13px; font-weight: 500; color: var(--label-1); }
.vo-meta { font-size: 10.5px; color: var(--label-2); margin-top: 2px; }
.vo-wave { height: 18px; gap: 1.5px; margin-top: 5px; }
.vo-wave i { background: rgba(120,120,128,.5); opacity: 1; }
.win-body .vo-row.playing .vo-wave i { background: var(--accent); }
.vo-progress { height: 2px; margin-top: 5px; }
.win-body .vo-acts .vo-act { width: 22px; height: 22px; border-radius: 5px; font-size: 11px; color: var(--label-2); }
.win-body .vo-acts .vo-act:hover { background: var(--app-hover); color: var(--label-1); }
.win-body .vo-toolbar {
  padding: 10px 16px 14px; gap: 5px;
  background: var(--app-sidebar-bg); border-top: .5px solid var(--app-hairline);
}
.win-body .vo-rec {
  width: 46px; height: 46px; font-size: 17px;
  background-color: #ff3b30; background-image: none;
  box-shadow: 0 2px 6px rgba(255,59,48,.26), inset 0 .5px 0 rgba(255,255,255,.3);
}
.win-body .vo-rec.recording { border-radius: 12px; }
.vo-rec-hint { font-size: 10.5px; color: var(--label-2); }
.win-body .vo-recbanner {
  background: rgba(255,59,48,.08); border: .5px solid rgba(255,59,48,.22);
  border-radius: 8px; font-size: 11px; color: var(--label-1);
}
.win-body .vo-live-wave i { background: #ff453a; }
.win-body .vo-name-input { height: var(--ctl-h); font-size: 12.5px; }
`;
    document.head.appendChild(tag);
  }

  const FONT_STACK_SERIF = 'ui-serif, "Songti SC", "SimSun", Georgia, serif';
  const fmtClock = (sec) => {
    const s = Math.max(0, Math.round(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const ss = s % 60;
    return h > 0
      ? `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
      : `${m}:${String(ss).padStart(2, '0')}`;
  };
  const fmtDate = (ts) => new Date(ts).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
  const fmtDateFull = (ts) => new Date(ts).toLocaleDateString('zh-CN', { year: 'numeric', month: 'numeric', day: 'numeric' });
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  /** 稳定的伪随机波形（0.25 ~ 1） */
  function seededWave(n, seed) {
    const out = [];
    for (let i = 0; i < n; i++) {
      out.push(0.3 + Math.abs(Math.sin(i * 0.7 + seed * 1.7)) * 0.62 + (i % 3) * 0.02);
    }
    return out;
  }
  function waveEl(amps, className) {
    const wrap = U.el('div', { class: className || 'vo-wave' });
    amps.forEach((a) => {
      const bar = U.el('i');
      bar.style.height = Math.round(a * 100) + '%';
      wrap.appendChild(bar);
    });
    return wrap;
  }
  /** 已打开则聚焦并返回 true */
  function reuse(appId) {
    const existing = window.WM.anyWindowOf(appId);
    if (existing) { window.WM.focus(existing[0]); return true; }
    return false;
  }
  function button(text, cls, onClick, extra = {}) {
    return U.el('button', { class: cls, text, onClick, ...extra });
  }
  function setText(el, text) { if (el) el.textContent = text; }

  /* ============================================================
     3. 图书
     ============================================================ */
  const BOOKS = [
    {
      id: 'valley', title: '山谷来信', author: '林拾', genre: '散文',
      colors: ['#2b5876', '#4e4376'], tint: '#9fc4e8',
      chapters: [
        {
          title: '第一章 · 邮差', paragraphs: [
            '山里的邮差每周三来一次。他把自行车停在槐树下，从褪色的帆布包里抽出一小叠信，站在石阶上喊我的名字。',
            '我那时正在院子里晒被子，听见声音便跑出去，鞋底沾着新翻的泥土。信封上盖着海湾那边的邮戳，字迹被潮气浸得有些模糊。',
            '他说今年的雨季来得早，山道塌了半边，绕路多走了两个钟头。我请他在廊下喝茶，他摆摆手，说还有半山腰的几户人家没送。',
            '整个下午我都在想那封信里会写些什么。可直到夜里点起灯，我才发现信封的角上印着一朵极小的贝壳。',
          ],
        },
        {
          title: '第二章 · 旧相机', paragraphs: [
            '父亲留下的那台相机放在阁楼上，皮套开裂，镜头里积了薄薄一层灰。我把它擦干净，装上仅剩的一卷胶片。',
            '第一次按下快门时，山谷正起雾。声音很轻，像有人在我耳边叹了一口气。我忽然明白父亲为什么总说，拍照是把光留住。',
            '我沿着溪水往下走，拍到石桥、蜂箱、晒在竹匾里的野菊花。回程时天色暗了，路上有几只萤火虫，慢得像没睡醒。',
            '胶片洗出来那天，邮差正好上山。他看了许久，说这张石桥拍得像他小时候的桥。我于是把照片送给了他。',
          ],
        },
        {
          title: '第三章 · 回信', paragraphs: [
            '我开始一封一封地回信。写小镇最近的天气，写邻居家的猫生了一窝崽，写我尝试酿的梅子酒有点酸。',
            '写着写着，我发现自己在慢慢记起一些以为忘掉的事：院子里的桂花树，母亲晾在檐下的白衬衫，还有某年冬天特别安静的一场雪。',
            '信越写越长，邮差的帆布包却越来越轻。他说这是好事，说明山外的人也在往回走。',
            '春天的时候，我终于买了一张车票。临行前，我把最后那封信折好，放在槐树下的石阶上，压了一枚贝壳。',
          ],
        },
      ],
    },
    {
      id: 'starmap', title: '星图之外', author: '沈星河', genre: '科幻',
      colors: ['#0f2027', '#2c5364'], tint: '#8fd8e8',
      chapters: [
        {
          title: '第一章 · 信号', paragraphs: [
            '监听站在海王星轨道外安静地漂着。整艘船只有我一个人，还有一台从未说过话的射电接收机。',
            '第七百三十二天，接收机忽然醒了。屏幕上跳出一串规整的脉冲，间隔精确得像有人用尺子量过。',
            '我对照了所有已知星表，没有匹配。它来自船头方向，距离大约四十一光年，一个不该有东西的位置。',
            '我写下第一行报告，又删掉了。也许只是某种新星，也许只是我太久没和人说话，耳朵开始替我想象宇宙。',
          ],
        },
        {
          title: '第二章 · 回声', paragraphs: [
            '脉冲的第二段出现在第三周。这次它带着结构，像一段被折叠过很多次的旋律。',
            '我把接收机调到最大增益，在噪声里听见了极轻的呼吸声。那当然是我的呼吸，可它比我慢了半拍。',
            '船上的日志记录了一切，唯独没有记录我什么时候开始每天对着屏幕说话。我给它起了名字，叫做「回声」。',
            '回声不回答。它只是每隔一段时间，把我说过的话用另一种方式重新排列，像在教我另一种语言。',
          ],
        },
        {
          title: '第三章 · 归途', paragraphs: [
            '补给舱到达的那天，我收到舰队的指令：回航，停止监听。原因写得很官方，说预算，说优先级，说人类需要新的方向。',
            '我没有立刻执行。那天夜里我把所有数据整理成一个压缩包，加密，然后发向船头方向，四十一光年之外。',
            '回航的第三个月，接收机再次亮起。屏幕上只有一句话，用我自己的代码写的：收到了，路上小心。',
            '我关掉了屏幕，看着舷窗外缓慢旋转的星图。地球很小，小得像一粒尘埃，可它正朝我张开手。',
          ],
        },
      ],
    },
    {
      id: 'time', title: '时间的褶皱', author: '顾一舟', genre: '随笔',
      colors: ['#3a1c71', '#d76d77'], tint: '#e8b4c4',
      chapters: [
        {
          title: '第一章 · 慢', paragraphs: [
            '我们总以为时间是一条河，其实它更像叠起来的布，被反复折叠、压平，又留下细小的褶皱。',
            '早晨煮一杯咖啡的三分钟，可以比会议上的三个小时更长。这是时间褶皱里最朴素的一条经验。',
            '我试过在地铁上不戴耳机。车厢的轰鸣、报站声、陌生人压低的笑，忽然把二十站变成一段完整的旅途。',
            '所谓慢生活，大概不是真的慢下来，而是把注意力收回来，重新放回那只正在冒热气的杯子。',
          ],
        },
        {
          title: '第二章 · 物', paragraphs: [
            '搬家时我把所有东西摊在地板上，才发现自己真正需要的不足三分之一。',
            '那三分之二是旧书、旧信、一张过期的演唱会门票，还有一个已经不能转的八音盒。它们没有用处，却能把某一段时间重新打开。',
            '日本有句话叫「一期一会」。我想，物品也是。它和人相遇一次，之后就只剩下记忆在替它说话。',
            '整理到最后，我留下一只杯子、一支笔、一叠信纸，剩下的都送去了旧货市场。房间忽然有了回声。',
          ],
        },
        {
          title: '第三章 · 光', paragraphs: [
            '下午四点的光斜斜地穿过百叶窗，在地板上铺出一排整齐的条纹。灰尘在光里慢慢上升，像无数个微小的星球。',
            '我常常在那个时刻停下手里的事，什么也不做，只是看。看光线从地板挪到墙角，再爬上书架的第二层。',
            '有人把这种时刻叫做浪费。可是如果没有这些被浪费掉的时刻，剩下的人生又该用来衡量什么呢。',
            '太阳落下去以后，屋子暗下来，只有桌上的台灯还亮着。像一个小小的、不打算熄灭的句号。',
          ],
        },
      ],
    },
    {
      id: 'slowcity', title: '慢城食记', author: '苏晚', genre: '生活',
      colors: ['#5a3f37', '#c7905a'], tint: '#f0cf9f',
      chapters: [
        {
          title: '第一章 · 早市', paragraphs: [
            '这座城的早市从五点半开始。天还灰着，卖豆腐的摊位已经冒起热气，像一小块偷跑出来的云。',
            '我习惯先去买一根现炸的油条，再绕到最里面的铺子要一碗咸豆浆。老板娘记得我不加葱，会多给我半勺虾皮。',
            '早市里所有声音都混在一起：剁肉的闷响、油锅的爆响、讨价还价时拖长的尾音。奇怪的是，它们并不吵。',
            '七点半，摊位陆续收起来。地上留下深色的水痕，被扫帚一扫，很快也干了。',
          ],
        },
        {
          title: '第二章 · 面', paragraphs: [
            '城东有家面馆，只有六张桌子，墙上贴着褪色的菜单。老板每天只做两种面：阳春面，和雪菜肉丝面。',
            '面煮到八分熟就起锅，在筛子里抖三下，落进碗里的时候还带着水汽。汤底是提前熬的，清得能看见碗底的花纹。',
            '我问他为什么不多做几种口味。他说，做多了就记不住每个客人喜欢什么。',
            '后来我成了常客。进门不用说话，他点一下头，过七分钟，一碗面就放在我面前。',
          ],
        },
        {
          title: '第三章 · 夜糖水', paragraphs: [
            '夏天夜里，街角会支起一个小摊卖糖水。木板上写着三样：绿豆沙、番薯糖水、龟苓膏。',
            '我最喜欢番薯糖水。姜味很重，甜味反而是后到的，喝下去胃里慢慢热起来。',
            '摊主是一对老夫妻，收摊前会把桌椅擦得干干净净，再把剩下的糖水送给巷子里的猫。',
            '有一年冬天我路过街角，摊位已经不在。后来听说他们搬去和儿女住了，糖水的方子留给了邻居。',
          ],
        },
      ],
    },
    {
      id: 'lighthouse', title: '雾中灯塔', author: '陈默', genre: '推理',
      colors: ['#141e30', '#243b55'], tint: '#87a8d0',
      chapters: [
        {
          title: '第一章 · 潮汐表', paragraphs: [
            '看守灯塔的老人失踪在第七次大雾里。潮汐表停在凌晨两点四十七分，那一页被人用铅笔画了一个很轻的圈。',
            '我是镇上唯一会修无线电的人，于是被叫来检查设备。灯塔里一切正常，只有楼梯的第十三级留着半枚潮湿的鞋印。',
            '镇上的人说他一定是夜里失足。可我知道老人从来不在雾天出门，他的关节炎比天气预报还准。',
            '离开灯塔时，我听见塔顶的灯罩里传来极轻的响动，像是一张纸被风反复翻动。',
          ],
        },
        {
          title: '第二章 · 旧照片', paragraphs: [
            '老人的屋子在码头尽头，门没锁。桌上摊着一本相册，照片被按年份排好，最上面那张已经泛黄。',
            '照片里是年轻的老人和另一个人，两人站在灯塔下，身后停着一艘白色的船。照片背面写着一个日期和三个字：约定好了。',
            '我去码头打听那艘船，老船工沉默了很久，说那艘船二十三年前就没有回来过。',
            '那天夜里我翻来覆去，总觉得那半枚鞋印比它看起来要旧，旧得不像昨晚才留下。',
          ],
        },
        {
          title: '第三章 · 灯', paragraphs: [
            '雾散的那天，灯塔的灯忽然亮了，比平时早了两个小时。我爬上塔顶，发现灯罩被擦得很干净。',
            '在控制台的抽屉里，我找到一张新的潮汐表，最后一页写着：第七次雾，第七次见面，这次不必再等。',
            '老人没有失踪。他只是终于决定，去赴一场迟到了二十三年的约定。',
            '我关掉灯塔的灯，把门锁好。走下石阶时，海面上起了风，雾正一点一点退到远处去。',
          ],
        },
      ],
    },
  ];

  /** 拆书为全局偏移的段落块 */
  function buildBlocks(book) {
    const blocks = [];
    let offset = 0;
    book.chapters.forEach((ch, ci) => {
      ch.paragraphs.forEach((p) => {
        blocks.push({ chapter: ci, chapterTitle: ch.title, text: p, start: offset });
        offset += p.length;
      });
    });
    return { blocks, total: Math.max(1, offset) };
  }
  function splitLongText(text, budget) {
    const out = [];
    let rest = text;
    while (rest.length > budget) {
      let cut = -1;
      ['。', '！', '？', '；', '，'].forEach((p) => {
        const i = rest.lastIndexOf(p, budget);
        if (i > cut) cut = i;
      });
      if (cut < budget * 0.45) cut = budget - 1;
      out.push(rest.slice(0, cut + 1));
      rest = rest.slice(cut + 1);
    }
    if (rest) out.push(rest);
    return out;
  }
  /** 按字号把段落块分页 */
  function paginate(blocks, fontSize) {
    const budget = Math.max(200, Math.round(620 * (15 / fontSize)));
    const pages = [];
    let page = null;
    let used = 0;
    blocks.forEach((b) => {
      // 每章另起一页（更像实体书的章节排版）
      if (page && page.blocks.length && page.chapter !== b.chapter) {
        pages.push(page);
        page = null;
        used = 0;
      }
      const chunks = b.text.length > budget ? splitLongText(b.text, budget) : [b.text];
      let cursor = b.start;
      chunks.forEach((text) => {
        if (page && used > 0 && used + text.length > budget) {
          pages.push(page);
          page = null;
          used = 0;
        }
        if (!page) page = { chapter: b.chapter, chapterTitle: b.chapterTitle, blocks: [], start: cursor, end: cursor + text.length };
        page.blocks.push({ text, chapter: b.chapter });
        page.end = cursor + text.length;
        used += text.length;
        cursor += text.length;
        if (page && used >= budget) { pages.push(page); page = null; used = 0; }
      });
    });
    if (page) pages.push(page);
    return pages.length ? pages : [{ chapter: 0, chapterTitle: blocks[0] ? blocks[0].chapterTitle : '', blocks: [], start: 0, end: 1 }];
  }

  function openBooks() {
    if (reuse('books')) return;
    const store = window.AppData.makeStore('books', { fontSize: 15, progress: {}, lastBook: null, bookmarks: [] });
    const data = store.get();
    if (!data.progress) data.progress = {};
    if (!data.fontSize) data.fontSize = 17;

    const root = U.el('div', { class: 'mo-app bk-app' });
    const winId = window.WM.create({
      title: '图书', app: 'books', icon: 'books',
      width: 880, height: 560, minWidth: 620, minHeight: 440,
      content: root,
      onClose: () => {
        data.lastMode = view.mode;
        store.set(data);
      },
    });
    let view = { mode: 'shelf' };
    let readerKeyHandler = null;

    const totalOf = (book) => buildBlocks(book).total;
    const bookById = (id) => BOOKS.find((b) => b.id === id);

    function persist() { store.set(data); }

    function progressPercent(book) {
      const off = data.progress[book.id] || 0;
      return clamp01(off / totalOf(book));
    }

    /* ---------- 书架 ---------- */
    function renderShelf() {
      view = { mode: 'shelf' };
      if (readerKeyHandler) {
        document.removeEventListener('keydown', readerKeyHandler);
        readerKeyHandler = null;
      }
      window.WM.setTitle(winId, '图书');
      root.innerHTML = '';
      const main = U.el('div', { class: 'mo-main' });

      const last = data.lastBook && bookById(data.lastBook);
      main.appendChild(U.el('div', { class: 'mo-head' },
        U.el('div', {},
          U.el('div', { class: 'mo-h1', text: '图书' }),
          U.el('div', { class: 'mo-sub', text: `${BOOKS.length} 本藏书 · 阅读进度自动保存` }),
        ),
      ));

      if (last && progressPercent(last) > 0) {
        const pct = Math.round(progressPercent(last) * 100);
        const banner = U.el('div', {
          class: 'bk-continue',
          onClick: () => openReader(last.id),
        },
          U.el('div', {
            class: 'bk-continue-cover',
            style: { background: `linear-gradient(150deg, ${last.colors[0]}, ${last.colors[1]})` },
          }),
          U.el('div', {},
            U.el('div', { class: 'bk-continue-k', text: '继续阅读' }),
            U.el('div', { class: 'bk-continue-t', text: last.title }),
            U.el('div', { class: 'bk-progress' }, U.el('i', { style: { width: pct + '%' } })),
          ),
          U.el('div', { class: 'mo-spacer' }),
          U.el('div', { style: { fontSize: '12px', color: 'var(--text-sec)' }, text: `${pct}%` }),
        );
        main.appendChild(banner);
      }

      const grid = U.el('div', { class: 'bk-grid' });
      BOOKS.forEach((book, i) => {
        const pct = Math.round(progressPercent(book) * 100);
        const card = U.el('div', {
          class: 'bk-card',
          style: { animationDelay: (Math.min(i, 8) * 26) + 'ms' },
          onClick: () => openReader(book.id),
        },
          U.el('div', {
            class: 'bk-cover',
            style: { background: `linear-gradient(150deg, ${book.colors[0]}, ${book.colors[1]})` },
          },
            U.el('div', { class: 'bk-cover-body' },
              U.el('div', { class: 'bk-cover-genre', text: book.genre }),
              U.el('div', { class: 'bk-cover-title', text: book.title }),
              U.el('div', { class: 'bk-cover-author', text: book.author }),
            ),
          ),
          U.el('div', { class: 'bk-card-title', text: book.title }),
          U.el('div', { class: 'bk-card-author', text: book.author }),
          U.el('div', { class: 'bk-card-bar mo-bar' }, U.el('i', { style: { width: pct + '%' } })),
          U.el('div', { class: 'bk-card-note', text: pct > 0 ? `已读 ${pct}%` : '未开始' }),
        );
        grid.appendChild(card);
      });
      main.appendChild(grid);
      root.appendChild(main);
    }

    /* ---------- 阅读器 ---------- */
    function openReader(bookId) {
      const book = bookById(bookId);
      if (!book) return;
      const { blocks, total } = buildBlocks(book);
      const savedOffset = data.progress[bookId] || 0;
      let fontSize = data.fontSize;
      let pages = paginate(blocks, fontSize);
      let pageIndex = Math.max(0, pages.findIndex((p) => savedOffset >= p.start && savedOffset < p.end));
      if (pageIndex < 0) pageIndex = 0;
      view = { mode: 'reader', bookId };

      window.WM.setTitle(winId, book.title);
      root.innerHTML = '';
      const reader = U.el('div', { class: 'bk-reader' });
      const pageWrap = U.el('div', { class: 'bk-page-wrap' });
      const paperHost = U.el('div', {});
      pageWrap.appendChild(paperHost);
      const chLabel = U.el('div', { class: 'bk-tool-ch' });
      const pageInd = U.el('div', { class: 'bk-page-ind' });
      const fontLabel = U.el('div', { style: { fontSize: '11px', color: 'var(--text-sec)', minWidth: '34px', textAlign: 'center' } });

      const saveProgress = () => {
        const page = pages[pageIndex];
        if (!page) return;
        data.progress[bookId] = page.start;
        data.lastBook = bookId;
        data.lastMode = 'reader';
        data.fontSize = fontSize;
        persist();
      };

      function renderPage() {
        const page = pages[pageIndex];
        if (!page) return;
        paperHost.innerHTML = '';
        const showChapter = pageIndex === 0 || pages[pageIndex - 1].chapter !== page.chapter;
        const paper = U.el('div', { class: 'bk-paper' });
        paper.style.setProperty('--bk-font', fontSize + 'px');
        if (showChapter) {
          paper.appendChild(U.el('div', { class: 'bk-chapter-k', text: book.title }));
          paper.appendChild(U.el('div', { class: 'bk-chapter-title', text: (book.chapters[page.chapter] || {}).title || '' }));
        }
        page.blocks.forEach((b) => {
          paper.appendChild(U.el('div', { class: 'bk-para', text: b.text }));
        });
        paperHost.appendChild(paper);
        pageWrap.scrollTop = 0;
        chLabel.textContent = (book.chapters[page.chapter] || {}).title || '';
        setText(pageInd, `第 ${pageIndex + 1} / ${pages.length} 页 · ${Math.round((page.start / total) * 100)}%`);
        setText(fontLabel, fontSize + 'px');
        saveProgress();
      }

      function go(delta) {
        const next = pageIndex + delta;
        if (next < 0 || next >= pages.length) return;
        pageIndex = next;
        renderPage();
      }
      function goChapter(delta) {
        const curCh = pages[pageIndex].chapter;
        const target = curCh + delta;
        if (target < 0 || target >= book.chapters.length) return;
        const idx = pages.findIndex((p) => p.chapter === target);
        if (idx >= 0) { pageIndex = idx; renderPage(); }
      }
      function changeFont(delta) {
        const next = U.clamp(fontSize + delta, 12, 20);
        if (next === fontSize) return;
        const offset = pages[pageIndex] ? pages[pageIndex].start : 0;
        fontSize = next;
        data.fontSize = fontSize;
        pages = paginate(blocks, fontSize);
        pageIndex = Math.max(0, pages.findIndex((p) => offset >= p.start && offset < p.end));
        renderPage();
      }

      reader.appendChild(U.el('div', { class: 'bk-toolbar' },
        button('‹ 书架', 'mo-btn ghost', () => { saveProgress(); renderShelf(); }),
        chLabel,
        U.el('div', { class: 'mo-spacer' }),
        button('A−', 'mo-btn ghost', () => changeFont(-1), { title: '缩小字号' }),
        fontLabel,
        button('A+', 'mo-btn ghost', () => changeFont(1), { title: '放大字号' }),
        button('上一章', 'mo-btn ghost', () => goChapter(-1)),
        button('下一章', 'mo-btn ghost', () => goChapter(1)),
        button('完成', 'mo-btn', () => { saveProgress(); renderShelf(); window.Notifications.toast('图书', `《${book.title}》进度已保存`, 'books'); }),
      ));
      reader.appendChild(pageWrap);
      reader.appendChild(U.el('div', { class: 'bk-footer' },
        button('上一页', 'mo-btn ghost', () => go(-1)),
        pageInd,
        U.el('div', { class: 'mo-spacer' }),
        U.el('div', { style: { fontSize: '10.5px' }, text: '← / → 翻页' }),
        button('下一页', 'mo-btn', () => go(1)),
      ));
      root.appendChild(reader);
      renderPage();

      // 键盘翻页（仅本阅读器生效；回书架/关闭窗口时移除）
      if (readerKeyHandler) document.removeEventListener('keydown', readerKeyHandler);
      const onKey = (e) => {
        if (!window.WM.exists(winId)) {
          document.removeEventListener('keydown', onKey);
          if (readerKeyHandler === onKey) readerKeyHandler = null;
          return;
        }
        const w = window.WM.focused();
        if (!w || w.id !== winId) return;
        const tag = document.activeElement && document.activeElement.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(1); }
        else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
      };
      readerKeyHandler = onKey;
      document.addEventListener('keydown', onKey);
    }

    // 上次是在阅读器里关闭的 → 重新打开直接回到上次阅读位置
    const resumeBook = data.lastMode === 'reader' && data.lastBook && bookById(data.lastBook) &&
      (data.progress[data.lastBook] || 0) > 0 ? data.lastBook : null;
    renderShelf();
    if (resumeBook) {
      setTimeout(() => {
        if (window.WM.exists(winId)) openReader(resumeBook);
      }, 80);
    }
  }

  /* ============================================================
     4. 播客
     ============================================================ */
  const PODCASTS = [
    { id: 'p1', title: '在山里造一间没有墙的房子', show: '慢慢说', duration: 2280, color: '#6a5bff', icon: '🎙', desc: '和建筑师聊自然、材料，以及一个人如何与一座山相处。', date: '10月20日' },
    { id: 'p2', title: '当城市开始听得见鸟叫', show: '城市观察', duration: 1860, color: '#2f9e5c', icon: '🌿', desc: '声景研究者带我们听见城市里被忽略的清晨。', date: '10月18日' },
    { id: 'p3', title: '深夜厨房里的时间管理', show: '慢慢说', duration: 2640, color: '#e2624a', icon: '🍳', desc: '一个厨师的作息表，和关于「慢」的另一种答案。', date: '10月15日' },
    { id: 'p4', title: '我们为什么需要旧东西', show: '物的历史', duration: 3120, color: '#b8862f', icon: '📻', desc: '从一只修了三次的收音机，聊到记忆与消费。', date: '10月12日' },
    { id: 'p5', title: '写给十年后的自己', show: '深夜信箱', duration: 1500, color: '#3b8cff', icon: '✉️', desc: '听众来信：如果可以对未来的人说一句话，你会说什么？', date: '10月9日' },
    { id: 'p6', title: '一次没有目的地的徒步', show: '在路上', duration: 2400, color: '#8e44ad', icon: '🥾', desc: '沿着古道走了四天，没有路线，也没有终点。', date: '10月5日' },
  ];

  function openPodcast() {
    if (reuse('podcast')) return;
    const store = window.AppData.makeStore('podcast', { positions: {}, playedIds: [], lastId: null });
    const data = store.get();
    if (!data.positions) data.positions = {};
    if (!Array.isArray(data.playedIds)) data.playedIds = [];
    const persist = () => store.set(data);

    const root = U.el('div', { class: 'mo-app' });
    const listCol = U.el('div', { class: 'mo-main', style: { paddingBottom: '10px' } });
    const player = U.el('div', { class: 'pc-player' });
    root.appendChild(U.el('div', { style: { display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, flex: 1 } },
      listCol, player,
    ));

    let currentId = data.lastId || null;
    let playing = false;
    let timer = null;

    const find = (id) => PODCASTS.find((p) => p.id === id);
    const epListEl = U.el('div', { class: 'pc-list' });
    listCol.appendChild(U.el('div', { class: 'mo-head' },
      U.el('div', {},
        U.el('div', { class: 'mo-h1', text: '播客' }),
        U.el('div', { class: 'mo-sub', text: `${PODCASTS.length} 个单集 · 播放进度自动保存` }),
      ),
    ));
    listCol.appendChild(epListEl);

    let playerArt, playerTitle, playerBar, playerFill, playerTime, playerBtn;

    function renderList() {
      epListEl.innerHTML = '';
      PODCASTS.forEach((ep) => {
        const pos = data.positions[ep.id] || 0;
        const played = data.playedIds.includes(ep.id);
        const row = U.el('div', {
          class: 'pc-ep' + (ep.id === currentId ? ' active' : ''),
          onClick: () => selectEpisode(ep.id, true),
        },
          U.el('div', { class: 'pc-art', style: { background: `linear-gradient(145deg, ${ep.color}, ${ep.color}aa)` }, text: ep.icon }),
          U.el('div', { class: 'pc-ep-body' },
            U.el('div', { class: 'pc-ep-title', text: ep.title }),
            U.el('div', { class: 'pc-ep-desc', text: ep.desc }),
            U.el('div', { class: 'pc-ep-meta' },
              U.el('span', { text: ep.show }),
              U.el('span', { text: '·' }),
              U.el('span', { text: fmtClock(ep.duration) }),
              U.el('span', { text: '·' }),
              U.el('span', { text: ep.date }),
              played ? U.el('span', { class: 'pc-badge', text: '已听' }) : null,
              pos > 0 && !played ? U.el('span', { style: { color: 'var(--accent)' }, text: `已听 ${Math.round((pos / ep.duration) * 100)}%` }) : null,
            ),
          ),
          U.el('div', {
            style: { fontSize: '18px', color: 'var(--text-sec)', flex: 'none' },
            text: playing && ep.id === currentId ? '▮▮' : '▸',
          }),
        );
        epListEl.appendChild(row);
      });
    }

    function renderPlayer() {
      const ep = currentId ? find(currentId) : null;
      player.innerHTML = '';
      playerArt = U.el('div', {
        class: 'pc-player-art',
        style: { background: ep ? `linear-gradient(145deg, ${ep.color}, ${ep.color}aa)` : 'linear-gradient(145deg,#8a8a92,#5a5a62)' },
        text: ep ? ep.icon : '🎧',
      });
      const pos = ep ? (data.positions[ep.id] || 0) : 0;
      playerFill = U.el('i', { style: { width: (ep ? clamp01(pos / ep.duration) * 100 : 0) + '%' } });
      playerBar = U.el('div', { class: 'pc-bar', onClick: (e) => { if (!ep) return; const r = playerBar.getBoundingClientRect(); const ratio = clamp01((e.clientX - r.left) / r.width); seek(ep, ratio * ep.duration); } }, playerFill);
      playerTime = U.el('div', { class: 'pc-time', text: ep ? `${fmtClock(pos)} / ${fmtClock(ep.duration)}` : '— / —' });
      playerTitle = U.el('div', { class: 'pc-player-title', text: ep ? ep.title : '选择一个单集开始收听' });
      playerBtn = U.el('button', { class: 'pc-play', text: ep && playing ? '▮▮' : '▶', title: '播放 / 暂停', onClick: togglePlay });
      player.appendChild(playerArt);
      player.appendChild(U.el('div', { class: 'pc-player-body' },
        playerTitle,
        U.el('div', { class: 'pc-player-track' }, playerBar, playerTime),
      ));
      player.appendChild(playerBtn);
    }

    function tick() {
      const ep = currentId ? find(currentId) : null;
      if (!ep) return;
      const pos = Math.min(ep.duration, (data.positions[ep.id] || 0) + 0.25);
      data.positions[ep.id] = pos;
      if (!data.playedIds.includes(ep.id) && pos > 0) data.playedIds.push(ep.id);
      if (pos >= ep.duration) { pause(); }
      updateProgress();
      if (Math.floor(pos * 4) % 8 === 0) { persist(); renderList(); }
    }
    function updateProgress() {
      const ep = currentId ? find(currentId) : null;
      if (!ep) return;
      const pos = data.positions[ep.id] || 0;
      if (playerFill) playerFill.style.width = (clamp01(pos / ep.duration) * 100) + '%';
      setText(playerTime, `${fmtClock(pos)} / ${fmtClock(ep.duration)}`);
    }
    function seek(ep, pos) {
      data.positions[ep.id] = U.clamp(pos, 0, ep.duration);
      if (!data.playedIds.includes(ep.id)) data.playedIds.push(ep.id);
      persist(); renderList(); updateProgress();
    }
    function play() {
      if (!currentId) return;
      playing = true;
      // 立即记录「已听」并持久化，避免刷新后丢失
      if (currentId && !data.playedIds.includes(currentId)) data.playedIds.push(currentId);
      persist();
      clearInterval(timer);
      timer = setInterval(tick, 250);
      renderPlayer(); renderList();
    }
    function pause() {
      playing = false;
      clearInterval(timer); timer = null;
      renderPlayer(); renderList(); persist();
    }
    function togglePlay() { playing ? pause() : play(); }
    function selectEpisode(id, autoplay) {
      if (playing) pause();
      currentId = id;
      data.lastId = id;
      persist();
      renderList(); renderPlayer();
      if (autoplay) play();
    }

    renderList();
    renderPlayer();
    window.WM.create({
      title: '播客', app: 'podcast', icon: 'podcast',
      width: 780, height: 600, minWidth: 560, minHeight: 420,
      content: root,
      onClose: () => { clearInterval(timer); data.lastId = currentId; persist(); },
    });
  }

  /* ============================================================
     5. Apple TV
     ============================================================ */
  const SHOWS = [
    { id: 't1', title: '荒野回声', year: 2024, rating: 9.1, genre: '剧情', colors: ['#1b4332', '#40916c'], icon: '🌲', desc: '一名野外录音师在深山里发现了一段不属于任何动物的声音，他决定独自追踪它的来源。' },
    { id: 't2', title: '透明城市', year: 2023, rating: 8.7, genre: '科幻', colors: ['#0f2027', '#2c5364'], icon: '🌃', desc: '在不远的未来，每个市民的行程都可以被公开查询，一名警察却在数据里看见了不存在的自己。' },
    { id: 't3', title: '午后图书馆', year: 2022, rating: 8.9, genre: '治愈', colors: ['#8a5a2b', '#d9a05b'], icon: '📚', desc: '小镇图书馆的管理员和常客们，用一个又一个下午，把生活的褶皱慢慢熨平。' },
    { id: 't4', title: '第七次航行', year: 2024, rating: 9.3, genre: '冒险', colors: ['#143d59', '#4f8fb3'], icon: '⛵️', desc: '一位老船长第七次出海，这次他只想找到当年折返的那片海域。' },
    { id: 't5', title: '她们的厨房', year: 2023, rating: 8.8, genre: '纪录', colors: ['#7b2d26', '#d16a4a'], icon: '🍲', desc: '镜头跟随三代人的厨房，记录食物如何把一家人重新聚到一张桌子旁。' },
    { id: 't6', title: '凌晨四点的电台', year: 2021, rating: 8.5, genre: '悬疑', colors: ['#2b2d42', '#5c6b9e'], icon: '📻', desc: '深夜电台主播接到一个预约在十年前的电话，从那天起他开始等待第二个。' },
    { id: 't7', title: '纸飞机计划', year: 2024, rating: 9.0, genre: '儿童', colors: ['#1f6f8b', '#7ec8c8'], icon: '✈️', desc: '两个孩子在暑假里造了一百架纸飞机，想把一封信托付给风。' },
    { id: 't8', title: '几何花园', year: 2022, rating: 8.6, genre: '艺术', colors: ['#3d2a5d', '#a06cd5'], icon: '🌵', desc: '一位园艺师与一位几何学家，用三年时间把一座荒园修剪成一件作品。' },
  ];

  function openTV() {
    if (reuse('tv')) return;
    const root = U.el('div', { class: 'mo-app tv-dark' });
    const main = U.el('div', { class: 'mo-main' });
    const detail = U.el('div', { class: 'tv-detail' });
    root.appendChild(main);
    root.appendChild(detail);

    let selected = 0;
    let playing = false;
    let playTimer = null;
    let playPct = 0;

    main.appendChild(U.el('div', { class: 'mo-head' },
      U.el('div', {},
        U.el('div', { class: 'mo-h1', text: 'Apple TV' }),
        U.el('div', { class: 'mo-sub', text: '精选影片 · 点击海报查看详情' }),
      ),
      U.el('div', { class: 'mo-spacer' }),
      U.el('div', { class: 'mo-chip on', text: '精选' }),
    ));

    const grid = U.el('div', { class: 'tv-grid' });
    SHOWS.forEach((s, i) => {
      const card = U.el('div', {
        class: 'tv-poster' + (i === selected ? ' active' : ''),
        style: { animationDelay: (Math.min(i, 8) * 24) + 'ms' },
        onClick: () => {
          if (i === selected) return;
          // 切换影片时停止上一部的模拟播放
          clearInterval(playTimer); playTimer = null; playing = false; playPct = 0;
          selected = i;
          renderDetail();
          renderGrid();
        },
      },
        U.el('div', {
          class: 'tv-poster-art',
          style: { background: `linear-gradient(160deg, ${s.colors[0]}, ${s.colors[1]})` },
        },
          U.el('div', {
            style: {
              position: 'absolute', inset: '0', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '38px', opacity: '.55',
            }, text: s.icon,
          }),
        ),
        U.el('div', { class: 'tv-rating', text: s.rating.toFixed(1) }),
        U.el('div', { class: 'tv-poster-name', text: s.title }),
      );
      grid.appendChild(card);
    });
    main.appendChild(grid);

    function renderGrid() {
      Array.from(grid.children).forEach((el, i) => el.classList.toggle('active', i === selected));
    }

    function renderDetail() {
      const s = SHOWS[selected];
      detail.innerHTML = '';
      detail.appendChild(U.el('div', {
        class: 'tv-detail-art',
        style: { background: `linear-gradient(160deg, ${s.colors[0]}, ${s.colors[1]})` },
      },
        U.el('div', {
          style: {
            position: 'absolute', inset: '0', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '52px', opacity: '.5',
          }, text: s.icon,
        }),
      ));
      detail.appendChild(U.el('div', { class: 'tv-detail-title', text: s.title }));
      detail.appendChild(U.el('div', { class: 'tv-detail-meta' },
        U.el('span', { text: String(s.year) }),
        U.el('span', { text: '·' }),
        U.el('span', { text: s.genre }),
        U.el('span', { text: '·' }),
        U.el('span', { text: `★ ${s.rating.toFixed(1)}` }),
      ));
      detail.appendChild(U.el('div', { class: 'tv-detail-desc', text: s.desc }));

      const stateEl = U.el('div', { class: 'tv-play-state' });
      const bar = U.el('div', { class: 'mo-bar', style: { marginTop: '2px', display: (playing || playPct > 0) ? '' : 'none' } }, U.el('i', { style: { width: playPct + '%' } }));
      const playBtn = U.el('button', {
        class: 'mo-btn primary',
        text: playing ? '暂停' : '▶ 播放',
        onClick: () => {
          playing = !playing;
          if (playing) {
            if (playPct >= 100) playPct = 0;
            bar.style.display = '';
            bar.firstChild.style.width = playPct + '%';
            clearInterval(playTimer);
            playTimer = setInterval(() => {
              playPct = Math.min(100, playPct + 2);
              bar.firstChild.style.width = playPct + '%';
              if (playPct >= 100) {
                playing = false;
                clearInterval(playTimer);
                playTimer = null;
                setText(stateEl, '播放结束');
                playBtn.textContent = '▶ 重新播放';
                window.Notifications.toast('Apple TV', `《${s.title}》播放结束`, 'tv');
              }
            }, 320);
            stateEl.innerHTML = '';
            stateEl.appendChild(U.el('span', { class: 'dot' }));
            stateEl.appendChild(U.el('span', { text: `正在播放《${s.title}》…` }));
            playBtn.textContent = '暂停';
          } else {
            clearInterval(playTimer); playTimer = null;
            stateEl.innerHTML = '';
            setText(stateEl, '已暂停');
            playBtn.textContent = '继续播放';
          }
        },
      });
      if (playing) {
        stateEl.appendChild(U.el('span', { class: 'dot' }));
        stateEl.appendChild(U.el('span', { text: `正在播放《${s.title}》…` }));
      }
      detail.appendChild(U.el('div', { class: 'tv-detail-actions' }, playBtn,
        U.el('button', {
          class: 'mo-btn',
          text: '＋ 待看',
          onClick: () => window.Notifications.toast('Apple TV', `已将《${s.title}》加入待看列表`, 'tv'),
        }),
      ));
      detail.appendChild(stateEl);
      detail.appendChild(bar);
    }

    renderDetail();
    const tvWinId = window.WM.create({
      title: 'Apple TV', app: 'tv', icon: 'tv',
      width: 940, height: 620, minWidth: 640, minHeight: 440,
      content: root,
      onClose: () => clearInterval(playTimer),
    });
    const tvWinEl = document.getElementById(tvWinId);
    if (tvWinEl) tvWinEl.classList.add('app-dark-chrome');
  }

  /* ============================================================
     6. 家庭
     ============================================================ */
  const HOME_DEFAULTS = {
    devices: {
      'living-light': true, 'living-tv': false, 'living-curtain': true, 'living-ac': false,
      'bed-light': false, 'bed-curtain': false, 'bed-ac': true,
      'kitchen-light': true, 'kitchen-purifier': true,
      'study-light': false, 'study-desk': false,
    },
  };
  const HOME_ROOMS = [
    {
      name: '客厅', icon: '🛋',
      devices: [
        { id: 'living-light', name: '吸顶灯', type: 'light', icon: '💡' },
        { id: 'living-tv', name: '电视', type: 'tv', icon: '📺' },
        { id: 'living-curtain', name: '窗帘', type: 'curtain', icon: '🪟' },
        { id: 'living-ac', name: '空调', type: 'ac', icon: '❄️' },
      ],
    },
    {
      name: '卧室', icon: '🛏',
      devices: [
        { id: 'bed-light', name: '床头灯', type: 'light', icon: '💡' },
        { id: 'bed-curtain', name: '窗帘', type: 'curtain', icon: '🪟' },
        { id: 'bed-ac', name: '空调', type: 'ac', icon: '❄️' },
      ],
    },
    {
      name: '厨房', icon: '🍳',
      devices: [
        { id: 'kitchen-light', name: '吊灯', type: 'light', icon: '💡' },
        { id: 'kitchen-purifier', name: '空气净化器', type: 'purifier', icon: '🌬' },
      ],
    },
    {
      name: '书房', icon: '📚',
      devices: [
        { id: 'study-light', name: '台灯', type: 'light', icon: '💡' },
        { id: 'study-desk', name: '升降桌', type: 'desk', icon: '🪑' },
      ],
    },
  ];

  function openHome() {
    if (reuse('home')) return;
    const store = window.AppData.makeStore('home', JSON.parse(JSON.stringify(HOME_DEFAULTS)));
    const data = store.get();
    if (!data.devices) data.devices = Object.assign({}, HOME_DEFAULTS.devices);
    const persist = () => store.set(data);

    const root = U.el('div', { class: 'mo-app' });
    const main = U.el('div', { class: 'mo-main' });
    root.appendChild(main);

    const isOn = (id) => !!data.devices[id];

    function summary() {
      let lights = 0, devices = 0, total = 0;
      HOME_ROOMS.forEach((room) => room.devices.forEach((d) => {
        total++;
        if (isOn(d.id)) {
          devices++;
          if (d.type === 'light') lights++;
        }
      }));
      return { lights, devices, total };
    }

    function render() {
      main.innerHTML = '';
      const s = summary();
      main.appendChild(U.el('div', { class: 'mo-head' },
        U.el('div', {},
          U.el('div', { class: 'mo-h1', text: '家庭' }),
          U.el('div', { class: 'mo-sub', text: `${HOME_ROOMS.length} 个房间 · ${s.total} 个配件` }),
        ),
      ));

      const hero = U.el('div', { class: 'hm-hero' },
        U.el('div', { class: 'hm-hero-ico', text: '🏠' }),
        U.el('div', {},
          U.el('div', { class: 'hm-hero-k', text: '全屋摘要' }),
          U.el('div', {
            class: 'hm-hero-t',
            text: s.lights > 0 ? `${s.lights} 盏灯亮着` : '所有灯都已关闭',
          }),
          U.el('div', {
            class: 'hm-hero-sub',
            text: `${s.devices} 个设备运行中 · ${s.total - s.devices} 个待机`,
          }),
        ),
        U.el('div', { class: 'hm-hero-actions' },
          button('全部关闭', 'mo-btn', () => {
            HOME_ROOMS.forEach((room) => room.devices.forEach((d) => { data.devices[d.id] = false; }));
            persist(); render();
            window.Notifications.toast('家庭', '已关闭全部配件', 'home');
          }),
        ),
      );
      main.appendChild(hero);

      HOME_ROOMS.forEach((room) => {
        const onCount = room.devices.filter((d) => isOn(d.id)).length;
        const grid = U.el('div', { class: 'hm-grid' });
        room.devices.forEach((d) => {
          const on = isOn(d.id);
          const tile = U.el('div', {
            class: 'hm-dev' + (on ? ' on' : ''),
            onClick: () => {
              data.devices[d.id] = !isOn(d.id);
              persist();
              render();
            },
          },
            U.el('div', { class: 'hm-dev-top' },
              U.el('div', { class: 'hm-dev-ico', text: d.icon }),
              U.el('div', {},
                U.el('div', { class: 'hm-dev-name', text: d.name }),
                U.el('div', { class: 'hm-dev-state', text: on ? '已开启' : '已关闭' }),
              ),
            ),
            U.el('div', { class: 'hm-dev-bar' }, U.el('i')),
          );
          grid.appendChild(tile);
        });
        main.appendChild(U.el('div', { class: 'hm-room' },
          U.el('div', { class: 'hm-room-head' },
            U.el('div', { class: 'hm-room-name', text: `${room.icon} ${room.name}` }),
            U.el('div', { class: 'hm-room-count', text: `${onCount} / ${room.devices.length} 开启` }),
          ),
          grid,
        ));
      });
    }

    render();
    window.WM.create({
      title: '家庭', app: 'home', icon: 'home',
      width: 840, height: 680, minWidth: 600, minHeight: 440,
      content: root,
    });
  }

  /* ============================================================
     7. 语音备忘录
     ============================================================ */
  function openVoice() {
    if (reuse('voice')) return;
    const store = window.AppData.makeStore('voice', { items: [], seq: 2 });
    const data = store.get();
    if (!Array.isArray(data.items)) data.items = [];
    if (!data.seq) data.seq = data.items.length + 1;
    const persist = () => store.set(data);

    // 首次使用时放两条示例录音，方便直接体验列表/播放
    if (!data.seeded) {
      data.seeded = true;
      if (!data.items.length) {
        const now = Date.now();
        data.items = [
          { id: 'v' + now, name: '产品讨论 10月20日', duration: 184, created: now - 86400000, wave: seededWave(46, 3) },
          { id: 'v' + (now + 1), name: '灵感速记', duration: 47, created: now - 2 * 86400000, wave: seededWave(46, 9) },
        ];
        data.seq = 3;
      }
      persist();
    }

    const root = U.el('div', { class: 'vo-wrap' });
    const head = U.el('div', { class: 'vo-head' });
    const listEl = U.el('div', { class: 'vo-list' });
    const recBanner = U.el('div', { class: 'vo-recbanner' });
    const toolbar = U.el('div', { class: 'vo-toolbar' });
    const recBtn = U.el('button', { class: 'vo-rec', text: '⏺', title: '开始录音', onClick: toggleRecord });
    const recHint = U.el('div', { class: 'vo-rec-hint', text: '点击开始录音' });
    toolbar.appendChild(recBtn);
    toolbar.appendChild(recHint);
    root.appendChild(head);
    root.appendChild(recBanner);
    root.appendChild(listEl);
    root.appendChild(toolbar);

    let recording = false;
    let recStart = 0;
    let recTimer = null;
    let playingId = null;
    let playTimer = null;
    let playPos = 0;
    let liveWaveEl = null;

    function renderHead() {
      head.innerHTML = '';
      const total = data.items.length;
      const totalDur = data.items.reduce((n, it) => n + (it.duration || 0), 0);
      head.appendChild(U.el('div', { class: 'mo-h1', text: '语音备忘录' }));
      head.appendChild(U.el('div', { class: 'mo-sub', text: `${total} 条录音 · 共 ${fmtClock(totalDur)}` }));
      head.appendChild(U.el('div', { class: 'mo-spacer' }));
      head.appendChild(U.el('div', { class: 'mo-chip', text: '全部录音' }));
    }

    function renderRecBanner() {
      recBanner.innerHTML = '';
      recBanner.style.display = recording ? 'flex' : 'none';
      if (!recording) return;
      recBanner.appendChild(U.el('span', { class: 'dot' }));
      recBanner.appendChild(U.el('span', { text: '正在录音' }));
      recBanner.appendChild(U.el('span', { class: 'vo-recbanner-time', text: '0:00' }));
      liveWaveEl = U.el('div', { class: 'vo-live-wave' });
      for (let i = 0; i < 40; i++) {
        const bar = U.el('i');
        bar.style.animationDelay = (i % 12) * 70 + 'ms';
        bar.style.height = (20 + Math.random() * 60) + '%';
        liveWaveEl.appendChild(bar);
      }
      recBanner.appendChild(liveWaveEl);
      recBanner.appendChild(button('停止', 'mo-btn', toggleRecord));
    }

    function renderList() {
      listEl.innerHTML = '';
      if (!data.items.length) {
        listEl.appendChild(U.el('div', { class: 'mo-empty' },
          U.el('span', { class: 'mo-empty-ico', text: '🎙' }),
          U.el('div', { text: '还没有录音' }),
          U.el('div', { style: { marginTop: '5px', fontSize: '11px', opacity: '.7' }, text: '点击下方红色按钮开始录音，录音会自动保存' }),
        ));
        return;
      }
      data.items.forEach((item) => {
        const isPlaying = playingId === item.id;
        const row = U.el('div', { class: 'vo-row' + (isPlaying ? ' playing' : '') });
        row.appendChild(U.el('button', {
          class: 'vo-play',
          text: isPlaying ? '▮▮' : '▶',
          title: isPlaying ? '暂停' : '播放',
          onClick: (e) => { e.stopPropagation(); togglePlay(item.id); },
        }));
        const body = U.el('div', { class: 'vo-body' });
        const nameRow = U.el('div', { class: 'vo-name-row' });
        const nameEl = U.el('div', { class: 'vo-name', text: item.name, title: '双击重命名' });
        nameEl.addEventListener('dblclick', () => startRename(item, nameRow, nameEl));
        nameRow.appendChild(nameEl);
        body.appendChild(nameRow);
        body.appendChild(U.el('div', { class: 'vo-meta', text: `${fmtDateFull(item.created)} · ${fmtClock(item.duration)}` }));
        const prog = U.el('div', { class: 'vo-progress' }, U.el('i', {
          style: { width: isPlaying ? clamp01(playPos / Math.max(1, item.duration)) * 100 + '%' : '0%' },
        }));
        body.appendChild(prog);
        row.appendChild(body);
        const acts = U.el('div', { class: 'vo-acts' });
        acts.appendChild(U.el('button', {
          class: 'vo-act', text: '✎', title: '重命名',
          onClick: (e) => { e.stopPropagation(); startRename(item, nameRow, nameEl); },
        }));
        acts.appendChild(U.el('button', {
          class: 'vo-act danger', text: '🗑', title: '删除',
          onClick: (e) => {
            e.stopPropagation();
            if (playingId === item.id) stopPlay();
            data.items = data.items.filter((x) => x.id !== item.id);
            persist(); renderList(); renderHead();
            window.Notifications.toast('语音备忘录', `已删除「${item.name}」`, 'voice');
          },
        }));
        row.appendChild(acts);
        row.addEventListener('click', () => togglePlay(item.id));
        listEl.appendChild(row);
      });
    }

    function startRename(item, nameRow, nameEl) {
      if (nameRow.querySelector('.vo-name-input')) return;
      const input = U.el('input', { class: 'vo-name-input', value: item.name });
      nameEl.replaceWith(input);
      input.focus();
      input.select();
      let done = false;
      const commit = (save) => {
        if (done) return;
        done = true;
        input.removeEventListener('blur', onBlur);
        if (save) {
          const v = input.value.trim();
          if (v && v !== item.name) {
            item.name = v;
            persist();
            window.Notifications.toast('语音备忘录', '已重命名', 'voice');
          }
        }
        if (input.isConnected) {
          const span = U.el('div', { class: 'vo-name', text: item.name, title: '双击重命名' });
          span.addEventListener('dblclick', () => startRename(item, nameRow, span));
          try { input.replaceWith(span); } catch (e) { /* 输入框可能已被移除 */ }
        }
      };
      const onBlur = () => commit(true);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); commit(true); }
        else if (e.key === 'Escape') { e.preventDefault(); commit(false); }
      });
      input.addEventListener('blur', onBlur);
    }

    function stopPlay() {
      clearInterval(playTimer);
      playTimer = null;
      playingId = null;
      playPos = 0;
      renderList();
    }

    function togglePlay(id) {
      if (playingId === id) { stopPlay(); return; }
      if (recording) toggleRecord();
      clearInterval(playTimer);
      playingId = id;
      playPos = 0;
      const item = data.items.find((x) => x.id === id);
      const dur = item ? Math.max(1, item.duration) : 1;
      renderList();
      playTimer = setInterval(() => {
        playPos += 0.25;
        const row = listEl.querySelector('.vo-row.playing');
        const fill = row && row.querySelector('.vo-progress > i');
        if (fill) fill.style.width = clamp01(playPos / dur) * 100 + '%';
        if (playPos >= dur) {
          stopPlay();
          window.Notifications.toast('语音备忘录', '播放结束', 'voice');
        }
      }, 250);
    }

    function toggleRecord() {
      if (!recording) {
        if (playingId) stopPlay();
        recording = true;
        recStart = Date.now();
        recBtn.classList.add('recording');
        recBtn.textContent = '■';
        recBtn.title = '停止录音';
        recHint.classList.add('live');
        setText(recHint, '录音中 0:00');
        renderRecBanner();
        recTimer = setInterval(() => {
          const sec = (Date.now() - recStart) / 1000;
          const t = fmtClock(sec);
          setText(recHint, `录音中 ${t}`);
          const bannerTime = recBanner.querySelector('.vo-recbanner-time');
          setText(bannerTime, t);
          if (liveWaveEl) {
            const bars = liveWaveEl.children;
            for (let i = 0; i < bars.length; i += 3) {
              bars[i].style.height = (14 + Math.random() * 80) + '%';
            }
          }
        }, 220);
      } else {
        clearInterval(recTimer);
        recTimer = null;
        const duration = Math.max(1, Math.round((Date.now() - recStart) / 1000));
        recording = false;
        recBtn.classList.remove('recording');
        recBtn.textContent = '⏺';
        recBtn.title = '开始录音';
        recHint.classList.remove('live');
        setText(recHint, '点击开始录音');
        renderRecBanner();
        const name = `新录音 ${data.seq}`;
        data.seq += 1;
        data.items.unshift({
          id: 'v' + Date.now(),
          name,
          duration,
          created: Date.now(),
          wave: seededWave(46, Date.now() % 97),
        });
        persist();
        renderHead();
        renderList();
        window.Notifications.toast('语音备忘录', `已保存「${name}」（${fmtClock(duration)}）`, 'voice');
      }
    }

    renderHead();
    renderRecBanner();
    renderList();
    window.WM.create({
      title: '语音备忘录', app: 'voice', icon: 'voice',
      width: 760, height: 600, minWidth: 520, minHeight: 420,
      content: root,
      onClose: () => {
        if (recording) toggleRecord();
        clearInterval(playTimer);
        persist();
      },
    });
  }

  /* ============================================================
     8. 注册
     ============================================================ */
  window.Apps.books = { open: openBooks };
  window.Apps.podcast = { open: openPodcast };
  window.Apps.tv = { open: openTV };
  window.Apps.home = { open: openHome };
  window.Apps.voice = { open: openVoice };
})();
