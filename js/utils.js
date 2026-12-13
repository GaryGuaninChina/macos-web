/* ===== utils.js — 工具函数 ===== */
window.U = {
  $: (sel, root) => (root || document).querySelector(sel),
  $$: (sel, root) => Array.from((root || document).querySelectorAll(sel)),

  el(tag, attrs = {}, ...children) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
      else if (v !== null && v !== undefined) e.setAttribute(k, v);
    }
    children.flat().forEach(c => {
      if (c === null || c === undefined) return;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return e;
  },

  debounce(fn, ms = 120) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  },

  clamp(v, min, max) { return Math.min(max, Math.max(min, v)); },

  fmtTime(d = new Date(), sec = false) {
    const h = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
    const pad = n => String(n).padStart(2, '0');
    return sec ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}`;
  },

  fmtDate(d = new Date()) {
    const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
    return `${d.getMonth() + 1}月${d.getDate()}日 ${week}`;
  },

  fmtDateLong(d = new Date()) {
    const week = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][d.getDay()];
    return `${week} ${d.getMonth() + 1}月${d.getDate()}日`;
  },

  // 音频提示音（WebAudio 生成，无需外部文件）
  audioCtx: null,
  beep(freq = 620, dur = 0.09, type = 'sine', gain = 0.05) {
    if (!window.Store.get('soundEffects')) return;
    try {
      if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = this.audioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(gain, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      o.connect(g).connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + dur);
    } catch (e) { /* audio unavailable */ }
  },

  // 开机音（经典 "bong" 近似）
  startupChime() {
    try {
      if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = this.audioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      [130.81, 164.81, 196, 261.63].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.06, now + 0.05 + i * 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
        o.connect(g).connect(ctx.destination);
        o.start(now); o.stop(now + 1.7);
      });
    } catch (e) { /* ignore */ }
  },

  // 朗读文字（SpeechSynthesis — Siri/TTS）
  speak(text, { rate = 1, pitch = 1, lang = 'zh-CN', onEnd } = {}) {
    try {
      if (!('speechSynthesis' in window)) { if (onEnd) onEnd(); return; }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang; u.rate = rate; u.pitch = pitch;
      const voices = window.speechSynthesis.getVoices();
      const zh = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith('zh'));
      if (zh.length) u.voice = zh[0];
      if (onEnd) u.onend = onEnd;
      window.speechSynthesis.speak(u);
    } catch (e) { if (onEnd) onEnd(); }
  },

  randomId() { return Math.random().toString(36).slice(2, 10); },

  // 简单数学表达式求值（供计算器 / 聚焦 / Siri）
  safeCalc(expr) {
    if (!/^[\d\s+\-*/().,%^]+$/.test(expr)) return null;
    try {
      const clean = expr.replace(/,/g, '').replace(/%/g, '/100').replace(/\^/g, '**');
      // eslint-disable-next-line no-new-func
      const val = Function(`"use strict";return (${clean})`)();
      return (typeof val === 'number' && isFinite(val)) ? val : null;
    } catch (e) { return null; }
  },

  // 生成柔和渐变背景
  gradient(a, b, angle = 135) {
    return `linear-gradient(${angle}deg, ${a}, ${b})`;
  },
};
