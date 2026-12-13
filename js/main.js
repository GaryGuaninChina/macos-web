/* ===== main.js — 应用注册表 + 启动入口 ===== */
window.Apps = window.Apps || {};

(() => {
  // 应用注册
  window.Apps.all = () => [
    { id: 'finder', name: '访达', icon: 'finder', open: () => window.Apps.finder.open() },
    { id: 'launchpad', name: '启动台', icon: 'launchpad', open: () => window.Launchpad.toggle() },
    { id: 'safari', name: 'Safari 浏览器', icon: 'safari', open: () => window.Apps.safari.open() },
    { id: 'messages', name: '信息', icon: 'messages', open: () => window.Apps.misc.messages() },
    { id: 'mail', name: '邮件', icon: 'mail', open: () => window.Apps.misc.mail() },
    { id: 'maps', name: '地图', icon: 'maps', open: () => window.Apps.misc.maps() },
    { id: 'photos', name: '照片', icon: 'photos', open: () => window.Apps.photos.open() },
    { id: 'facetime', name: 'FaceTime 通话', icon: 'facetime', open: () => window.Apps.misc.facetime() },
    { id: 'calendar', name: '日历', icon: 'calendar', open: () => window.Apps.calendar.open() },
    { id: 'contacts', name: '通讯录', icon: 'contacts', open: () => window.Apps.misc.contacts ? window.Apps.misc.contacts() : window.Notifications.toast('通讯录', '通讯录应用（模拟）', 'contacts') },
    { id: 'notes', name: '备忘录', icon: 'notes', open: () => window.Apps.notes.open() },
    { id: 'reminders', name: '提醒事项', icon: 'reminders', open: () => window.Apps.reminders.open() },
    { id: 'music', name: '音乐', icon: 'music', open: () => window.Apps.music.open() },
    { id: 'weather', name: '天气', icon: 'weather', open: () => window.Apps.weather.open() },
    { id: 'stocks', name: '股市', icon: 'stocks', open: () => window.Apps.stocks.open() },
    { id: 'calculator', name: '计算器', icon: 'calculator', open: () => window.Apps.calculator.open() },
    { id: 'settings', name: '系统设置', icon: 'settings', open: () => window.Apps.settings.open() },
    { id: 'terminal', name: '终端', icon: 'terminal', open: () => window.Apps.terminal.open() },
    { id: 'siri', name: 'Siri', icon: 'siri', open: () => window.Siri.open() },
    { id: 'appstore', name: 'App Store', icon: 'appstore', open: () => window.Apps.appstore.open() },
    { id: 'books', name: '图书', icon: 'books', open: () => window.Apps.books && window.Apps.books.open ? window.Apps.books.open() : window.Notifications.toast('图书', '图书应用', 'books') },
    { id: 'podcast', name: '播客', icon: 'podcast', open: () => window.Apps.podcast && window.Apps.podcast.open ? window.Apps.podcast.open() : window.Notifications.toast('播客', '播客应用', 'podcast') },
    { id: 'tv', name: 'Apple TV', icon: 'tv', open: () => window.Apps.tv && window.Apps.tv.open ? window.Apps.tv.open() : window.Notifications.toast('Apple TV', 'Apple TV 应用', 'tv') },
    { id: 'home', name: '家庭', icon: 'home', open: () => window.Apps.home && window.Apps.home.open ? window.Apps.home.open() : window.Notifications.toast('家庭', '家庭应用', 'home') },
    { id: 'voice', name: '语音备忘录', icon: 'voice', open: () => window.Apps.voice && window.Apps.voice.open ? window.Apps.voice.open() : window.Notifications.toast('语音备忘录', '语音备忘录', 'voice') },
    { id: 'textedit', name: '文本编辑', icon: 'textedit', open: () => window.Apps.textedit ? window.Apps.textedit.open() : window.Notifications.toast('文本编辑', '文本编辑', 'textedit') },
    { id: 'preview', name: '预览', icon: 'preview', open: () => window.Apps.preview ? window.Apps.preview.open() : window.Notifications.toast('预览', '预览', 'preview') },
    { id: 'activity', name: '活动监视器', icon: 'activity', open: () => window.Apps.activity.open() },
    { id: 'chess', name: '国际象棋', icon: 'chess', open: () => window.Notifications.toast('国际象棋', '国际象棋（模拟）', 'chess') },
  ];

  window.Apps.displayName = (id) => {
    const app = window.Apps.all().find(a => a.id === id);
    return app ? app.name : '访达';
  };

  window.Apps.openById = (id) => {
    const app = window.Apps.all().find(a => a.id === id);
    if (app) app.open();
    else window.Notifications.toast('应用程序', `未找到应用 "${id}"`, 'settings');
  };

  // 键盘快捷键
  function initKeyboard() {
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable;

      // Cmd/Ctrl + 空格 → 聚焦搜索
      if ((e.metaKey || e.ctrlKey) && e.code === 'Space' && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        window.Spotlight.toggle();
        return;
      }

      // Cmd/Ctrl + Shift + 空格 或 长按 Cmd 空格 → Siri（Cmd + Shift + S 代替）
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.code === 'KeyS') {
        e.preventDefault();
        window.Siri.toggle();
        return;
      }

      // Ctrl + ↑ 或 F3 → 调度中心
      if ((e.ctrlKey && e.key === 'ArrowUp') || e.key === 'F3') {
        e.preventDefault();
        window.Desktop.missionControl();
        return;
      }

      // F4 → 启动台（真实 Mac 布局）
      if (e.key === 'F4') {
        e.preventDefault();
        window.Launchpad.toggle();
        return;
      }

      // F1 / F2 → 亮度减 / 增；F10 → 静音；F11 / F12 → 音量减 / 增（带 macOS HUD）
      const S = window.Store;
      if (e.key === 'F1') {
        e.preventDefault();
        S.set('brightness', U.clamp(S.get('brightness') - 6, 15, 100));
        window.Desktop.applyBrightness();
        if (window.HUD) window.HUD.show('brightness', S.get('brightness'));
        return;
      }
      if (e.key === 'F2') {
        e.preventDefault();
        S.set('brightness', U.clamp(S.get('brightness') + 6, 15, 100));
        window.Desktop.applyBrightness();
        if (window.HUD) window.HUD.show('brightness', S.get('brightness'));
        return;
      }
      if (e.key === 'F10') {
        e.preventDefault();
        S.set('volume', S.get('volume') === 0 ? 50 : 0);
        if (window.HUD) window.HUD.show('volume', S.get('volume'));
        return;
      }
      if (e.key === 'F11' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        S.set('volume', U.clamp(S.get('volume') - 6, 0, 100));
        if (window.HUD) window.HUD.show('volume', S.get('volume'));
        return;
      }
      if (e.key === 'F12') {
        e.preventDefault();
        S.set('volume', U.clamp(S.get('volume') + 6, 0, 100));
        if (window.HUD) window.HUD.show('volume', S.get('volume'));
        return;
      }

      // ⌘ + F3 → 显示桌面（全部最小化）
      if ((e.metaKey || e.ctrlKey) && e.key === 'F3') {
        e.preventDefault();
        window.Desktop.showDesktop();
        return;
      }

      // Cmd + Ctrl + Q → 锁屏
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'q') {
        e.preventDefault();
        window.Desktop.lock();
        return;
      }

      // Alt + Cmd + Esc → 强制退出
      if (e.altKey && (e.metaKey || e.ctrlKey) && e.key === 'Escape') {
        e.preventDefault();
        window.Notifications.forceQuit();
        return;
      }

      // Cmd + , → 系统设置
      if ((e.metaKey || e.ctrlKey) && e.key === ',') {
        e.preventDefault();
        window.Apps.settings.open();
        return;
      }

      if (inInput) return;

      // ⌃ ← / ⌃ → 切换桌面空间（macOS 同款）
      if (e.ctrlKey && !e.metaKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        const s = window.Desktop.spaceStats();
        const next = e.key === 'ArrowLeft' ? s.currentSpace - 1 : s.currentSpace + 1;
        if (next >= 0 && next < s.spaceCount) window.Desktop.switchSpace(next);
        return;
      }

      // Cmd/Ctrl + ` → 在当前应用的窗口之间循环切换
      if ((e.metaKey || e.ctrlKey) && (e.code === 'Backquote' || e.key === '`')) {
        e.preventDefault();
        const list = window.WM.list().filter(w => !w.minimized);
        if (list.length > 1) {
          const idx = list.findIndex(w => w.focused);
          window.WM.focus(list[(idx + 1) % list.length].id);
        }
        return;
      }

      // Cmd/Ctrl + W → 关闭当前窗口
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'w') {
        e.preventDefault();
        const w = window.WM.focused();
        if (w) window.WM.close(w.id);
        return;
      }

      // Cmd/Ctrl + M → 最小化
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        const w = window.WM.focused();
        if (w) window.WM.minimize(w.id);
        return;
      }

      // Cmd/Ctrl + Q → 退出应用（关闭当前窗口）
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'q') {
        e.preventDefault();
        const w = window.WM.focused();
        if (w) window.WM.close(w.id);
        return;
      }

      // Cmd/Ctrl + N → 新建（访达）
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        window.Apps.finder.open();
        return;
      }

      // Cmd/Ctrl + Shift + 5 / 4 → 截屏（闪光 + 缩略图）
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === '5' || e.key === '4')) {
        e.preventDefault();
        window.Desktop.screenshot();
        return;
      }

      // Escape → 关闭弹出层
      if (e.key === 'Escape') {
        if (!document.getElementById('spotlight').classList.contains('hidden')) {
          window.Spotlight.hide();
          return;
        }
        if (!document.getElementById('siri-overlay').classList.contains('hidden')) {
          window.Siri.close();
          return;
        }
        if (!document.getElementById('launchpad').classList.contains('hidden')) {
          window.Launchpad.hide();
          return;
        }
        if (!document.getElementById('mission-control').classList.contains('hidden')) {
          window.Desktop.missionControl();
          return;
        }
        window.Menubar.close();
      }
    });
  }

  // 开关点击时播放「旋钮放大→透明→缩小→恢复」的动效
  function initSwitchAnim() {
    const DURATION = 620;
    document.addEventListener('click', (e) => {
      const sw = e.target && e.target.closest ? e.target.closest('.mac-switch') : null;
      if (!sw || sw.classList.contains('disabled')) return;
      const turningOn = !sw.classList.contains('on');
      requestAnimationFrame(() => {
        sw.classList.remove('sw-anim-on', 'sw-anim-off');
        void sw.offsetWidth;
        sw.classList.add(turningOn ? 'sw-anim-on' : 'sw-anim-off');
        clearTimeout(sw.__swAnimTimer);
        sw.__swAnimTimer = setTimeout(() => {
          sw.classList.remove('sw-anim-on', 'sw-anim-off');
        }, DURATION);
      });
    }, true);
  }

  // 初始化
  function init() {
    window.Menubar.init();
    window.CC.init();
    window.Spotlight.init();
    window.Launchpad.init();
    window.Dock.init();
    window.Siri.init();
    initSwitchAnim();
    initKeyboard();
    window.Desktop.init();

    // 欢迎通知（解锁后）
    setTimeout(() => {
      window.Notifications.add('欢迎使用 macOS Web', '这是一个纯前端实现的 macOS 模拟器。试试按 ⌘ + 空格 打开聚焦搜索！', 'settings', { toast: true });
    }, 3200);
  }

  // 页面加载
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
