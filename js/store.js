/* ===== store.js — 全局状态与持久化 ===== */
window.Store = (() => {
  const KEY = 'macos-web-state-v1';
  const listeners = {};

  const defaults = {
    theme: 'light',            // light | dark | auto
    accent: '#0a84ff',
    wallpaper: 'coast',
    reduceTransparency: false,
    glassClarity: 'ultra',       // ultra | standard | tinted（iOS 27 风格透明度）
    dockSize: 52,
    dockMagnify: true,
    dockAutohide: false,
    dockPosition: 'bottom',    // bottom | left | right
    showBatteryPct: true,
    bluetooth: true,
    wifi: true,
    wifiName: 'Home Wi-Fi',
    airdrop: true,
    focus: false,
    nightShift: false,
    nightShiftIntensity: 50,
    trueTone: true,
    brightness: 80,
    volume: 65,
    soundEffects: true,
    keyboardClicks: false,
    voice: '婷婷',
    voiceRate: 1.0,
    siriEnabled: true,
    siriSpeak: true,
    siriVoice: 'voice2',
    siriListen: '嘿 Siri',
    spotlightApps: true,
    spotlightCalc: true,
    spotlightWeb: true,
    appearanceSize: 'medium',
    animateWindows: true,
    hotTL: 'none',
    hotTR: 'none',
    hotBL: 'none',
    hotBR: 'none',
    userName: '用户',
    deviceName: 'MacBook Pro',
    autoNight: false,
  };

  let state = { ...defaults };

  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    state = { ...defaults, ...saved };
    // 一次性迁移：旧默认壁纸 Sonoma → 新默认照片壁纸（用户主动选过别的则不覆盖）
    if (!localStorage.getItem('macos-web-wp-migrated-v1')) {
      if (state.wallpaper === 'sonoma') state.wallpaper = 'coast';
      localStorage.setItem('macos-web-wp-migrated-v1', '1');
    }
  } catch (e) { /* ignore */ }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function get(key) { return state[key]; }
  function set(key, value) {
    const old = state[key];
    if (old === value) return;
    state[key] = value;
    save();
    (listeners[key] || []).forEach(fn => fn(value, old));
    (listeners['*'] || []).forEach(fn => fn(key, value, old));
  }
  function on(key, fn) {
    (listeners[key] = listeners[key] || []).push(fn);
    return () => { listeners[key] = listeners[key].filter(f => f !== fn); };
  }
  function all() { return { ...state }; }
  function reset() {
    state = { ...defaults };
    save();
    (listeners['*'] || []).forEach(fn => fn('*', null, null));
  }

  return { get, set, on, all, reset };
})();
