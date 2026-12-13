/* ===== appdata.js — 应用数据持久化层 =====
   所有应用共用同一套 localStorage 命名空间，刷新/重启后数据保留。
   用法：
     const store = AppData.makeStore('mail', defaultValue);   // 自动读写
     store.get() / store.set(obj) / store.update(fn) / store.reset()
   或轻量：
     AppData.load('key', fallback) / AppData.save('key', value)
*/
window.AppData = (() => {
  const PREFIX = 'macos-web:data:';
  const listeners = {};

  function read(key) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw == null ? undefined : JSON.parse(raw);
    } catch (e) { return undefined; }
  }

  function write(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) { /* quota / private mode */ }
    (listeners[key] || []).forEach(fn => { try { fn(value); } catch (e) {} });
  }

  function load(key, fallback) {
    const v = read(key);
    return v === undefined ? fallback : v;
  }

  function save(key, value) { write(key, value); return value; }

  function remove(key) {
    try { localStorage.removeItem(PREFIX + key); } catch (e) {}
  }

  /** 订阅某个 key 的变化（同一页面内） */
  function on(key, fn) {
    (listeners[key] = listeners[key] || []).push(fn);
    return () => { listeners[key] = (listeners[key] || []).filter(f => f !== fn); };
  }

  function makeStore(key, initial) {
    let data = load(key, initial);
    const persist = () => write(key, data);
    return {
      key,
      get: () => data,
      set(v) { data = v; persist(); return data; },
      update(fn) { const next = fn(data); if (next !== undefined) data = next; persist(); return data; },
      reset() { data = JSON.parse(JSON.stringify(initial)); persist(); return data; },
      save: persist,
    };
  }

  function clearAll() {
    try {
      Object.keys(localStorage)
        .filter(k => k.startsWith(PREFIX))
        .forEach(k => localStorage.removeItem(k));
    } catch (e) { /* ignore */ }
  }

  return { load, save, remove, on, makeStore, clearAll, PREFIX };
})();
