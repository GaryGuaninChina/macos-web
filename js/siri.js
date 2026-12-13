/* ===== siri.js — Siri 智能助手 ===== */
window.Siri = (() => {
  const state = {
    open: false,
    listening: false,
    processing: false,
    history: [],
    lastIntent: null,
    recognition: null,
    inputHistory: [],
    inputHistIdx: -1,
  };

  /* ---------- 意图处理 ---------- */

  // 计算
  function tryCalc(q) {
    const m = q.match(/(-?\d+(?:\.\d+)?)\s*[+\-×xX*/÷^]\s*(-?\d+(?:\.\d+)?)/);
    if (m && /[+\-*/×xX÷^]/.test(q)) {
      const expr = q.replace(/[×xX]/g, '*').replace(/÷/g, '/').replace(/[？?。]/g, '');
      const val = U.safeCalc(expr.match(/-?[\d\s+\-*/().,%^]+/)?.[0] || expr);
      if (val !== null && isFinite(val)) {
        return {
          text: `计算结果：${val.toLocaleString()}`,
          card: { title: '计算器', rows: [{ emoji: '🔢', label: expr.trim(), right: val.toLocaleString() }] },
          speak: `结果是 ${val.toLocaleString()}`,
        };
      }
    }
    // "X 乘 Y" 文字表达式
    const m2 = q.match(/([\d.]+)\s*[个x×*]\s*([\d.]+)/);
    if (m2 && (q.includes('乘') || q.includes('x') || q.includes('×') || q.includes('*'))) {
      const a = parseFloat(m2[1]), b = parseFloat(m2[2]);
      return {
        text: `${a} × ${b} = ${a * b}`,
        card: { title: '计算', rows: [{ emoji: '🧮', label: `${a} × ${b}`, right: String(a * b) }] },
        speak: `${a} 乘以 ${b} 等于 ${a * b}`,
      };
    }
    // 百分比
    const m3 = q.match(/(\d+)\s*[%％]\s*of\s*(\d+)/i) || q.match(/(\d+)的(\d+)[%％]/);
    if (m3) {
      const p = parseFloat(m3[1]), t = parseFloat(m3[2]);
      return {
        text: `${p}% 的 ${t} = ${(p / 100 * t).toLocaleString()}`,
        speak: `等于 ${(p / 100 * t).toLocaleString()}`,
      };
    }
    return null;
  }

  // 系统控制
  function tryControl(q) {
    const S = window.Store;
    const openRe = /(打开|开启|启动|open)\s*(系统设置|设置|preferences|settings|访达|finder|备忘录|notes|计算器|calculator|终端|terminal|日历|calendar|照片|photos|音乐|music|safari|浏览器|提醒事项|reminders|地图|maps|信息|messages|邮件|mail|关于本机|天气|weather|股市|stocks|app\s?store|应用商店|活动监视器|activity)/i;
    const mOpen = q.match(openRe);
    if (mOpen) {
      const name = mOpen[2].toLowerCase();
      const map = {
        '系统设置': () => window.Apps.settings.open(),
        '设置': () => window.Apps.settings.open(),
        'settings': () => window.Apps.settings.open(),
        'preferences': () => window.Apps.settings.open(),
        '访达': () => window.Apps.finder.open(),
        'finder': () => window.Apps.finder.open(),
        '备忘录': () => window.Apps.notes.open(),
        'notes': () => window.Apps.notes.open(),
        '计算器': () => window.Apps.calculator.open(),
        'calculator': () => window.Apps.calculator.open(),
        '终端': () => window.Apps.terminal.open(),
        'terminal': () => window.Apps.terminal.open(),
        '日历': () => window.Apps.calendar.open(),
        'calendar': () => window.Apps.calendar.open(),
        '照片': () => window.Apps.photos.open(),
        'photos': () => window.Apps.photos.open(),
        '音乐': () => window.Apps.music.open(),
        'music': () => window.Apps.music.open(),
        'safari': () => window.Apps.safari.open(),
        '浏览器': () => window.Apps.safari.open(),
        '提醒事项': () => window.Apps.reminders.open(),
        'reminders': () => window.Apps.reminders.open(),
        '地图': () => window.Apps.maps.open(),
        'maps': () => window.Apps.maps.open(),
        '天气': () => window.Apps.weather.open(),
        'weather': () => window.Apps.weather.open(),
        '股市': () => window.Apps.stocks.open(),
        'stocks': () => window.Apps.stocks.open(),
        'app store': () => window.Apps.appstore.open(),
        'appstore': () => window.Apps.appstore.open(),
        '应用商店': () => window.Apps.appstore.open(),
        '活动监视器': () => window.Apps.activity.open(),
        'activity': () => window.Apps.activity.open(),
        '信息': () => window.Apps.misc.messages(),
        'messages': () => window.Apps.misc.messages(),
        '邮件': () => window.Apps.misc.mail(),
        'mail': () => window.Apps.misc.mail(),
        '关于本机': () => window.Apps.about.open(),
      };
      const action = map[name];
      if (action) {
        setTimeout(() => { close(); action(); }, 900);
        return { text: `好的，正在打开${mOpen[2]}。`, speak: `好的，正在打开${mOpen[2]}` };
      }
    }

    // 暗色/浅色模式
    if (/(打开|开启|切换|启用|切到|换到|enable|turn on|switch to).*(暗色|深色|夜间|dark mode|night)/i.test(q)) {
      S.set('theme', 'dark');
      window.Desktop.applyTheme();
      return {
        text: '已切换到深色模式。',
        card: { title: '系统设置 · 外观', rows: [{ emoji: '🌙', label: '外观', right: '深色' }] },
        speak: '已切换到深色模式',
      };
    }
    if (/(打开|开启|切换|启用|切到|换到|恢复|enable|switch to).*(浅色|明亮|light mode|light)/i.test(q)) {
      S.set('theme', 'light');
      window.Desktop.applyTheme();
      return {
        text: '已切换到浅色模式。',
        card: { title: '系统设置 · 外观', rows: [{ emoji: '☀️', label: '外观', right: '浅色' }] },
        speak: '已切换到浅色模式',
      };
    }

    // 音量
    const mVol = q.match(/(?:把|将)?\s*音量\s*(?:调到|设为|调成|设置为|到)?\s*(\d{1,3})\s*[%％]?/i) ||
                 q.match(/(?:set|turn)?\s*volume\s*(?:to)?\s*(\d{1,3})/i);
    if (mVol) {
      const v = U.clamp(parseInt(mVol[1], 10), 0, 100);
      S.set('volume', v);
      return {
        text: `已将音量调至 ${v}%。`,
        card: { title: '系统设置 · 声音', rows: [{ emoji: '🔊', label: '输出音量', right: `${v}%` }] },
        speak: `已将音量调至 ${v}%`,
      };
    }
    if (/(调高|增大|加大|提高|increase|up).*(音量|声音|volume)/i.test(q)) {
      S.set('volume', U.clamp(S.get('volume') + 15, 0, 100));
      return { text: `已将音量调高至 ${S.get('volume')}%。`, speak: `音量已调高到 ${S.get('volume')}%` };
    }
    if (/(调低|减小|降低|减小|decrease|down).*(音量|声音|volume)/i.test(q)) {
      S.set('volume', U.clamp(S.get('volume') - 15, 0, 100));
      return { text: `已将音量调低至 ${S.get('volume')}%。`, speak: `音量已调低到 ${S.get('volume')}%` };
    }
    if (/静音|mute/i.test(q)) {
      S.set('volume', 0);
      return { text: '已静音。', speak: '已静音' };
    }

    // 亮度
    const mBri = q.match(/亮度\s*(?:调到|设为|调成|到)?\s*(\d{1,3})\s*[%％]?/i);
    if (mBri) {
      const v = U.clamp(parseInt(mBri[1], 10), 15, 100);
      S.set('brightness', v);
      window.Desktop.applyBrightness();
      return {
        text: `已将屏幕亮度调至 ${v}%。`,
        card: { title: '系统设置 · 显示器', rows: [{ emoji: '☀️', label: '亮度', right: `${v}%` }] },
        speak: `亮度已调至 ${v}%`,
      };
    }
    if (/(调高|增大|提高|加亮|亮一点|increase|brighter|up).*(亮度|brightness|屏幕)/i.test(q)) {
      S.set('brightness', U.clamp(S.get('brightness') + 15, 15, 100));
      window.Desktop.applyBrightness();
      return { text: `屏幕亮度已调至 ${S.get('brightness')}%。`, speak: '亮度已调高' };
    }
    if (/(调低|减小|降低|暗一点|darker|down).*(亮度|brightness|屏幕)/i.test(q)) {
      S.set('brightness', U.clamp(S.get('brightness') - 15, 15, 100));
      window.Desktop.applyBrightness();
      return { text: `屏幕亮度已调至 ${S.get('brightness')}%。`, speak: '亮度已调低' };
    }

    // Wi-Fi / 蓝牙
    if (/(打开|开启|关闭|关掉|enable|disable|turn on|turn off).*(wi-?fi|wifi|无线|网络)/i.test(q)) {
      const turnOn = /(打开|开启|enable|turn on|on)/i.test(q) && !/(关闭|关掉|disable|turn off|off)/i.test(q);
      S.set('wifi', turnOn);
      return { text: turnOn ? '已打开 Wi-Fi。' : '已关闭 Wi-Fi。', speak: turnOn ? '已打开 Wi-Fi' : '已关闭 Wi-Fi' };
    }
    if (/(打开|开启|关闭|关掉|enable|disable|turn on|turn off).*(蓝牙|bluetooth)/i.test(q)) {
      const turnOn = /(打开|开启|enable|turn on|on)/i.test(q) && !/(关闭|关掉|disable|turn off|off)/i.test(q);
      S.set('bluetooth', turnOn);
      return { text: turnOn ? '已打开蓝牙。' : '已关闭蓝牙。', speak: turnOn ? '已打开蓝牙' : '已关闭蓝牙' };
    }

    // 壁纸
    if (/(换|更换|设置|change|set).*(壁纸|背景|wallpaper|background)/i.test(q)) {
      const walls = ['sonoma', 'ventura', 'monterey', 'sequoia', 'big-sur', 'catalina', 'gradient-teal', 'gradient-pink', 'sunset', 'forest'];
      const pick = walls[Math.floor(Math.random() * walls.length)];
      S.set('wallpaper', pick);
      window.Desktop.applyWallpaper();
      return {
        text: '已为你更换桌面壁纸。',
        card: { title: '系统设置 · 桌面', rows: [{ emoji: '🖼', label: '壁纸', right: pick }] },
        speak: '已更换壁纸',
      };
    }

    // 专注模式
    if (/(打开|开启|启用|关闭|enable|disable).*(专注|勿扰|do not disturb|focus)/i.test(q)) {
      const turnOn = /(打开|开启|启用|enable|on)/i.test(q) && !/(关闭|disable|off)/i.test(q);
      S.set('focus', turnOn);
      return {
        text: turnOn ? '勿扰模式已开启，通知将被静音。' : '勿扰模式已关闭。',
        speak: turnOn ? '勿扰模式已开启' : '勿扰模式已关闭',
      };
    }

    // 夜览
    if (/(打开|开启|启用|关闭|enable|disable).*(夜览|night shift|暖色|护眼)/i.test(q)) {
      const turnOn = /(打开|开启|启用|enable|on)/i.test(q) && !/(关闭|disable|off)/i.test(q);
      S.set('nightShift', turnOn);
      window.Desktop.applyNightShift();
      return { text: turnOn ? '夜览已开启。' : '夜览已关闭。', speak: turnOn ? '夜览已开启' : '夜览已关闭' };
    }

    // 全屏 / 最小化 / 关闭
    if (/(全屏|最大化|full screen|maximize)/i.test(q)) {
      const w = window.WM.focused();
      if (w) {
        const id = Array.from(window.WM.windows.keys()).find(k => window.WM.windows.get(k) === w);
        window.WM.toggleFullScreen(id);
        return { text: '已切换全屏模式。', speak: '已切换全屏' };
      }
      return { text: '没有打开的窗口。', speak: '没有打开的窗口' };
    }
    if (/(最小化|minimize)/i.test(q)) {
      const w = window.WM.focused();
      if (w) {
        const id = Array.from(window.WM.windows.keys()).find(k => window.WM.windows.get(k) === w);
        window.WM.minimize(id);
        return { text: '已最小化当前窗口。', speak: '已最小化' };
      }
      return { text: '没有打开的窗口。', speak: '没有打开的窗口' };
    }
    if (/(关闭当前|关闭窗口|close window|close)/i.test(q)) {
      const w = window.WM.focused();
      if (w) {
        window.WM.close(w.id);
        return { text: '已关闭当前窗口。', speak: '已关闭' };
      }
      return { text: '没有打开的窗口。', speak: '没有打开的窗口' };
    }

    // 锁屏 / 关机 / 重启 / 睡眠
    if (/(锁定|锁屏|lock screen|lock)/i.test(q)) {
      setTimeout(() => { close(); window.Desktop.lock(); }, 800);
      return { text: '好的，正在锁定屏幕。', speak: '正在锁定屏幕' };
    }
    if (/(关机|shutdown|shut down|power off)/i.test(q)) {
      setTimeout(() => { close(); window.Desktop.shutdown(); }, 800);
      return { text: '好的，正在关机。', speak: '正在关机' };
    }
    if (/(重启|重新启动|restart|reboot)/i.test(q)) {
      setTimeout(() => { close(); window.Desktop.restart(); }, 800);
      return { text: '好的，正在重新启动。', speak: '正在重新启动' };
    }
    if (/(睡眠|sleep)/i.test(q)) {
      setTimeout(() => { close(); window.Desktop.sleep(); }, 800);
      return { text: '好的，正在进入睡眠。', speak: '正在睡眠' };
    }

    // 闹钟 / 计时器
    const mTimer = q.match(/(\d+)\s*(秒|分钟|分|小时|second|minute|hour)/i);
    if (mTimer && /(计时|定时|timer|提醒我|remind)/i.test(q)) {
      const n = parseInt(mTimer[1], 10);
      const unit = mTimer[2];
      const seconds = unit.startsWith('秒') || unit.toLowerCase().startsWith('second') ? n
        : unit.startsWith('分') || unit.toLowerCase().startsWith('minute') ? n * 60
        : n * 3600;
      setTimeout(() => {
        window.Notifications.add('计时器', `您设置的 ${n} ${unit} 计时器已到时间！`, 'settings');
        U.beep(880, .4, 'sine', .08);
      }, Math.min(seconds * 1000, 10 * 60 * 1000));  // 最长 10 分钟（避免太久）
      return {
        text: `好的，我已设置 ${n} ${unit}的计时器。`,
        card: { title: '计时器', rows: [{ emoji: '⏱', label: `${n} ${unit}`, right: '已启动' }] },
        speak: `已设置 ${n} ${unit}计时器`,
        intent: 'timer',
      };
    }

    return null;
  }

  // 信息查询
  function tryQuery(q) {
    const now = new Date();

    // 时间 / 日期
    if (/(几点|时间|time|what time)/i.test(q)) {
      return {
        text: `现在是 ${U.fmtTime(now)}。`,
        card: { title: '时间', rows: [{ emoji: '🕐', label: U.fmtDateLong(now), right: U.fmtTime(now, true) }] },
        speak: `现在是 ${now.getHours()} 点 ${now.getMinutes()} 分`,
      };
    }
    if (/(今天|日期|几号|date|what day)/i.test(q) && !/天气|weather/i.test(q)) {
      return {
        text: `今天是 ${U.fmtDateLong(now)}。`,
        card: {
          title: '日历',
          rows: [
            { emoji: '📅', label: U.fmtDateLong(now), right: `${now.getFullYear()}` },
            { emoji: '🗓', label: `第 ${Math.ceil((now - new Date(now.getFullYear(), 0, 1)) / 86400000)} 天`, right: '共 365 天' },
          ],
        },
        speak: `今天是 ${now.getMonth() + 1} 月 ${now.getDate()} 日，${U.fmtDateLong(now).split(' ')[0]}`,
      };
    }

    // 天气
    if (/(天气|weather|气温|temperature|下雨|冷不冷|热不热)/i.test(q)) {
      return {
        text: '上海今天天气：晴，气温 17° 到 25°，降水概率 0%，东南风 3 级。适合户外活动！',
        card: {
          title: '天气 · 上海市',
          rows: [
            { emoji: '☀️', label: '白天：晴', right: '25° / 17°' },
            { emoji: '💨', label: '东南风 3 级', right: '湿度 45%' },
            { emoji: '🌅', label: '日出 06:12', right: '日落 17:23' },
            { emoji: '📊', label: '未来 3 天', right: '多云 / 小雨 / 晴' },
          ],
        },
        speak: '今天晴，气温 17 到 25 度，适合户外活动',
        intent: 'weather',
      };
    }

    // 日历 / 事件
    if (/(日程|安排|事件|meeting|event|calendar|schedule)/i.test(q)) {
      return {
        text: '你今天有 2 个安排：14:00 产品评审，19:30 晚餐。',
        card: {
          title: '日历 · 今天',
          rows: [
            { emoji: '💼', label: '产品评审', right: '14:00 - 15:30' },
            { emoji: '🍽', label: '晚餐', right: '19:30 - 21:00' },
          ],
        },
        speak: '你今天有两个安排，下午两点产品评审，晚上七点半晚餐',
      };
    }

    // 提醒
    if (/(提醒|reminder|todo|待办|任务)/i.test(q)) {
      return {
        text: '你有 3 个未完成的提醒：提交项目回复、买牛奶和面包、预约牙医。',
        card: {
          title: '提醒事项',
          rows: [
            { emoji: '📝', label: '提交项目提案', right: '今天' },
            { emoji: '🛒', label: '买牛奶和面包', right: '今天' },
            { emoji: '🦷', label: '预约牙医', right: '明天' },
          ],
        },
        speak: '你有三个未完成的提醒',
      };
    }

    // 谁是 Siri / 自我介绍
    if (/(你是谁|who are you|你叫什么|自我介绍|what can you do|能做什么|会做什么)/i.test(q)) {
      return {
        text: '我是 Siri，你的智能助手。我可以帮你：\n\n• 调整系统设置（暗色模式、音量、亮度、壁纸、Wi-Fi、蓝牙等）\n• 打开应用（系统设置、访达、备忘录、计算器、Safari、音乐等）\n• 回答问题（时间、日期、天气、日程）\n• 进行计算（比如"12 乘 34 等于多少"）\n• 设置定时器\n• 控制窗口（最小化、全屏、关闭）\n\n试试对我说"打开暗色模式"或"现在几点了"！',
        speak: '我是 Siri，你的智能助手。我可以帮你控制 Mac，回答问题，还能进行计算',
      };
    }

    // 你好
    if (/(^你好|^hi$|^hello$|^嗨|早上好|晚上好|下午好|hello|hi|hey)/i.test(q)) {
      const hour = now.getHours();
      const greet = hour < 6 ? '夜深了' : hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好';
      return {
        text: `${greet}！👋 我是 Siri，很高兴为你服务。今天想让我帮你做点什么？`,
        speak: `${greet}，我是 Siri`,
      };
    }

    // 感谢
    if (/(谢谢|thank|thanks|多谢)/i.test(q)) {
      return {
        text: '不客气！随时为你服务。😊',
        speak: '不客气',
      };
    }

    // 名字
    if (/(我叫什么|my name|我是谁)/i.test(q)) {
      return {
        text: `你叫${window.Store.get('userName')}，正在使用一台 ${window.Store.get('deviceName')}。`,
        speak: `你叫${window.Store.get('userName')}`,
      };
    }

    // 笑话
    if (/(笑话|joke|搞笑|讲个|说个)/i.test(q)) {
      const jokes = [
        '为什么程序员喜欢暗色模式？\n\n因为光会吸引 bug！🐛',
        '有 10 种人能理解二进制：\n\n会二进制的，和不会二进制的。🙃',
        'CSS 和 HTML 吵架了。\n\nCSS 说："你没有层次！"\nHTML 说："你太情绪化了，动不动就 transition！"',
        '为什么 JavaScript 开发者需要眼镜？\n\n因为他们看不见 #（C#）！👓',
        'Siri，帮我写一首关于 bug 的诗：\n\n"程序跑得快如风，\n一个 bug 全成空。\n定位三日不见影，\n原来是少个分号；）"',
      ];
      return {
        text: jokes[Math.floor(Math.random() * jokes.length)],
        speak: '为什么程序员喜欢暗色模式？因为光会吸引 bug',
      };
    }

    // 翻译（简单）
    const mTrans = q.match(/(?:翻译|translate)\s*[：:"]?\s*(.+)/i);
    if (mTrans) {
      return {
        text: `翻译结果（模拟）：\n\n"${mTrans[1]}" → "Translation of: ${mTrans[1]}"\n\n（这是一个演示回复，实际 Siri 会调用系统翻译服务。）`,
        speak: '这是翻译结果',
      };
    }

    // 搜索 / 默认回复
    if (/(搜索|search|查一下|找一下|什么是|what is|who is)/i.test(q)) {
      return {
        text: `我找到了一些关于"${q.replace(/搜索|search|查一下|找一下|什么是|what is|who is/i, '').trim()}"的信息。这是一个模拟结果。\n\n在真实的 macOS 中，Siri 会使用网络搜索并展示相关结果卡片，包括网页摘要、知识图谱、维基百科条目等。`,
        card: {
          title: '搜索结果',
          rows: [
            { emoji: '🌐', label: '来自网络的摘要', right: '网页结果' },
            { emoji: '📖', label: '维基百科条目', right: '知识卡片' },
          ],
        },
        speak: '我找到了一些相关信息',
      };
    }

    return null;
  }

  /* ---------- 创建内容（提醒 / 备忘录 / 日程） ---------- */
  function tryCreate(q) {
    // 提醒事项
    const mRem = q.match(/(?:提醒我|帮我记住|帮我记着|记得提醒我|添加提醒[:：]?)\s*(.+)/i);
    if (mRem) {
      let text = mRem[1].trim();
      let date = '今天';
      if (/明天/.test(text)) { date = '明天'; text = text.replace(/明天\s*/, ''); }
      else if (/后天/.test(text)) { date = '后天'; text = text.replace(/后天\s*/, ''); }
      text = text.replace(/^(今天|上午|下午|晚上)\s*/, '').trim() || mRem[1].trim();
      window.Apps.reminders.add(text, date);
      window.Notifications.add('提醒事项', `已添加提醒："${text}"（${date}）`, 'reminders', { silent: true, toast: false });
      return {
        text: `好的，我记下了：${text}（${date}）。到时间会提醒你。`,
        card: { title: '提醒事项 · 新增', rows: [{ emoji: '📝', label: text, right: date }] },
        speak: `好的，已添加提醒，${text}`,
        intent: 'reminder',
      };
    }

    // 备忘录
    const mNote = q.match(/(?:记一下|记个备忘|创建备忘录?|写[个条]备忘|note)[:：]?\s*(.+)/i);
    if (mNote) {
      const text = mNote[1].trim();
      window.Apps.notes.addNote('Siri 备忘', text);
      return {
        text: `已写入备忘录："${text}"。`,
        card: { title: '备忘录 · 新增', rows: [{ emoji: '🗒', label: text.slice(0, 22), right: '刚刚' }] },
        speak: '已写入备忘录',
        intent: 'note',
      };
    }

    // 日程：明天下午3点开会
    const mEvt = q.match(/(?:(明天|今天|后天))?\s*(上午|下午|晚上)?\s*(\d{1,2})\s*[:：点]\s*(\d{1,2})?\s*(?:有|的)?\s*(.*)?/);
    if (mEvt && /日程|会议|开会|安排|约会|约|活动/.test(q)) {
      const dayOffset = mEvt[1] === '明天' ? 1 : mEvt[1] === '后天' ? 2 : 0;
      let hour = parseInt(mEvt[3], 10);
      const minute = mEvt[4] ? parseInt(mEvt[4], 10) : 0;
      if ((mEvt[2] === '下午' || mEvt[2] === '晚上') && hour < 12) hour += 12;
      const when = new Date();
      when.setDate(when.getDate() + dayOffset);
      when.setHours(hour, minute, 0, 0);
      const title = (mEvt[5] || '日程').trim() || '日程';
      window.Apps.calendar.addEvent(title, when);
      const dateStr = `${when.getMonth() + 1}月${when.getDate()}日 ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
      return {
        text: `已创建日程：${title}，${dateStr}。`,
        card: { title: '日历 · 新增', rows: [{ emoji: '📅', label: title, right: dateStr }] },
        speak: `已创建日程，${title}，${dateStr}`,
        intent: 'event',
      };
    }

    return null;
  }

  /* ---------- 音乐控制 ---------- */
  function tryMusic(q) {
    const M = window.Apps && window.Apps.music;
    if (!M) return null;
    if (/(下一首|下一曲|换[一首歌]+|next)/i.test(q) && !/会议|日程/.test(q)) {
      M.next();
      return {
        text: `已切换到：${M.nowPlayingText()}`,
        card: { title: '音乐', rows: [{ emoji: '🎵', label: M.nowPlayingText(), right: '正在播放' }] },
        speak: '已切换到下一首',
        intent: 'music',
      };
    }
    if (/(上一首|上一曲|previous|前一首)/i.test(q)) {
      M.prev();
      return { text: `已切换到：${M.nowPlayingText()}`, speak: '上一首', intent: 'music' };
    }
    if (/(暂停|停止播放|别放了|pause|stop)/i.test(q) && /音乐|歌|播放/.test(q + '音乐')) {
      if (M.isPlaying()) M.toggle();
      return { text: '已暂停播放。', speak: '已暂停播放', intent: 'music' };
    }
    if (/(播放|放首歌|放点音乐|来[一几]首|play)/i.test(q) && !M.isPlaying()) {
      M.toggle();
      return {
        text: `正在播放：${M.nowPlayingText()}`,
        card: { title: '音乐', rows: [{ emoji: '🎵', label: M.nowPlayingText(), right: '正在播放' }] },
        speak: '开始播放音乐',
        intent: 'music',
      };
    }
    return null;
  }
  /* ---------- 回复组装（含上下文记忆） ---------- */
  function generateReply(q) {
    // 上下文追问：仅在"像追问天气"时生效，避免把「提醒我明天买牛奶」误判成天气追问
    const isWeatherFollowUp = state.lastIntent === 'weather' &&
      /明天|后天|周末|这周|那\s*.*呢|之后/.test(q) &&
      !/提醒|记一下|记下|笔记|创建|日程|开会|会议|闹钟|计时|播放|暂停|打开|关闭|设置|换|调|多少|计算/.test(q);
    if (isWeatherFollowUp) {
      const which = /后天/.test(q) ? '后天' : /周末/.test(q) ? '周末' : /这周/.test(q) ? '这周' : '明天';
      return {
        text: `${which}上海天气：多云转晴，气温 16° 到 24°，降水概率 10%。早晚偏凉，记得加件外套。`,
        card: {
          title: `天气 · ${which}`,
          rows: [
            { emoji: '⛅️', label: '白天：多云转晴', right: '24° / 16°' },
            { emoji: '💨', label: '东北风 2-3 级', right: '湿度 52%' },
            { emoji: '☂️', label: '降水概率', right: '10%' },
          ],
        },
        speak: `${which}多云转晴，气温 16 到 24 度`,
        intent: 'weather',
      };
    }
    if (state.lastIntent === 'timer' && /取消|关掉|不要|别/.test(q)) {
      return {
        text: '好的，已取消刚才的计时器。',
        speak: '已取消计时器',
        intent: 'timer',
      };
    }

    const reply = tryCalc(q) || tryControl(q) || tryCreate(q) || tryMusic(q) || tryQuery(q) || {
      text: `我理解你说的是"${q}"。\n\n这是模拟 Siri 的回复。你可以试试这些能力：\n\n• "打开暗色模式" / "调高音量" / "换壁纸"\n• "提醒我明天买牛奶" / "记一下：周五交报告"\n• "明天下午3点开会"（创建日程）\n• "下一首" / "暂停音乐"\n• "今天天气怎么样"（再问"那明天呢？"）\n• "12 乘 34 等于多少" / "设置 5 秒计时器"`,
      speak: '你可以试试让我打开暗色模式，或者创建一个提醒',
      intent: 'chat',
    };
    state.lastIntent = reply.intent || null;
    return reply;
  }

  /* ---------- UI ---------- */

  function setStatus(text) {
    const el = document.getElementById('siri-status');
    if (el) el.textContent = text;
  }

  function buildCard(card) {
    const cardEl = U.el('div', { class: 'card' },
      U.el('div', { class: 'card-head', text: card.title }),
    );
    (card.rows || []).forEach(r => {
      cardEl.appendChild(U.el('div', { class: 'siri-card-row' },
        U.el('div', { class: 'cr-emoji', text: r.emoji || '📌' }),
        U.el('div', {},
          U.el('div', { text: r.label }),
          r.sub ? U.el('div', { class: 'cr-sub', text: r.sub }) : null,
        ),
        r.right ? U.el('div', { class: 'cr-right', text: r.right }) : null,
      ));
    });
    return cardEl;
  }

  function addBubble(role, text, card) {
    const t = document.getElementById('siri-transcript');
    if (!t) return;
    const bubble = U.el('div', { class: `siri-bubble ${role}` });
    if (role === 'ai') {
      const parts = String(text).split('\n');
      parts.forEach((p, i) => {
        if (i > 0) bubble.appendChild(U.el('br'));
        bubble.appendChild(document.createTextNode(p));
      });
    } else {
      bubble.textContent = text;
    }
    if (card) bubble.appendChild(buildCard(card));
    t.appendChild(bubble);
    t.scrollTop = t.scrollHeight;
    return bubble;
  }

  // 流式打字机效果
  function typeText(bubble, text, done) {
    const t = document.getElementById('siri-transcript');
    const chars = String(text).split('');
    let i = 0;
    // 长文本加速
    const step = chars.length > 120 ? 3 : chars.length > 60 ? 2 : 1;
    const iv = setInterval(() => {
      for (let k = 0; k < step && i < chars.length; k++, i++) {
        if (chars[i] === '\n') bubble.appendChild(U.el('br'));
        else bubble.appendChild(document.createTextNode(chars[i]));
      }
      if (t) t.scrollTop = t.scrollHeight;
      if (i >= chars.length) {
        clearInterval(iv);
        if (done) done();
      }
    }, 14);
  }

  function addTyping() {
    const t = document.getElementById('siri-transcript');
    const b = U.el('div', { class: 'siri-bubble ai' },
      U.el('div', { class: 'siri-typing' }, U.el('i'), U.el('i'), U.el('i')),
    );
    t.appendChild(b);
    t.scrollTop = t.scrollHeight;
    return b;
  }

  function ask(q) {
    if (!q || !q.trim()) return;
    const overlay = document.getElementById('siri-overlay');
    overlay.classList.remove('listening');
    overlay.classList.add('thinking');
    setStatus('正在思考…');

    // 输入历史（↑↓ 翻阅）
    state.inputHistory.push(q.trim());
    if (state.inputHistory.length > 30) state.inputHistory.shift();
    state.inputHistIdx = state.inputHistory.length;

    addBubble('user', q);
    const typing = addTyping();

    // 模拟思考延迟
    const delay = 520 + Math.random() * 420;
    setTimeout(() => {
      const reply = generateReply(q);
      typing.remove();

      // 流式输出
      const t = document.getElementById('siri-transcript');
      const bubble = U.el('div', { class: 'siri-bubble ai' });
      if (t) { t.appendChild(bubble); t.scrollTop = t.scrollHeight; }

      typeText(bubble, reply.text, () => {
        if (reply.card) {
          bubble.appendChild(buildCard(reply.card));
          if (t) t.scrollTop = t.scrollHeight;
        }
        state.history.push({ role: 'user', text: q });
        state.history.push({ role: 'ai', text: reply.text });

        overlay.classList.remove('thinking');
        setStatus(reply.speak ? reply.speak.slice(0, 45) + (reply.speak.length > 45 ? '…' : '') : '你好，我是 Siri');

        // 朗读（可在面板中静音）
        if (window.Store.get('siriEnabled') && window.Store.get('siriSpeak')) {
          U.speak(reply.speak || reply.text.slice(0, 80), {
            rate: window.Store.get('voiceRate') || 1,
          });
        }
      });
    }, delay);
  }

  function open() {
    if (state.open) return;
    state.open = true;
    const overlay = document.getElementById('siri-overlay');
    overlay.classList.remove('hidden');
    overlay.classList.add('listening');
    setStatus('有什么可以帮你的？');

    // 使用 Web Speech API（如果浏览器支持）进行语音识别
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      try {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        const rec = new SR();
        rec.lang = 'zh-CN';
        rec.continuous = false;
        rec.interimResults = false;
        rec.onresult = (e) => {
          const text = e.results[0][0].transcript;
          ask(text);
        };
        rec.onerror = () => setStatus('请在下方输入框中输入问题');
        rec.onend = () => {
          if (state.open && state.listening) {
            // 静默结束，保留状态
          }
        };        rec.start();
        state.recognition = rec;
      } catch (e) {
        // 静默失败
      }
    }

    // 焦点到输入框
    setTimeout(() => {
      const input = document.getElementById('siri-text-input');
      if (input) input.focus();
    }, 100);

    // 欢迎语（简洁版：建议放在 chips 里，不再堆一张嵌套卡片）
    const t = document.getElementById('siri-transcript');
    if (t && !t.children.length) {
      setTimeout(() => {
        addBubble('ai', '你好，我是 Siri。\n\n可以帮你控制系统、创建提醒与日程、控制音乐、查天气、做计算和计时。下面的建议可以直接点，也可以自己输入。');
        if (t) t.scrollTop = 0;
      }, 420);
    }
  }

  function close() {
    state.open = false;
    if (state.recognition) {
      try { state.recognition.stop(); } catch (e) {}
      state.recognition = null;
    }
    const overlay = document.getElementById('siri-overlay');
    overlay.classList.add('hidden');
    overlay.classList.remove('listening', 'thinking');
  }

  function clearHistory() {
    state.history = [];
    const t = document.getElementById('siri-transcript');
    if (t) t.innerHTML = '';
  }

  function toggle() { state.open ? close() : open(); }

  function init() {
    document.getElementById('siri-close').addEventListener('click', close);
    document.getElementById('siri-send').addEventListener('click', () => {
      const input = document.getElementById('siri-text-input');
      if (input && input.value.trim()) {
        ask(input.value);
        input.value = '';
      }
    });
    document.getElementById('siri-text-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.value.trim()) {
        ask(e.target.value);
        e.target.value = '';
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (state.inputHistory.length && state.inputHistIdx > 0) {
          state.inputHistIdx -= 1;
          e.target.value = state.inputHistory[state.inputHistIdx] || '';
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (state.inputHistIdx < state.inputHistory.length - 1) {
          state.inputHistIdx += 1;
          e.target.value = state.inputHistory[state.inputHistIdx] || '';
        } else {
          state.inputHistIdx = state.inputHistory.length;
          e.target.value = '';
        }
      }
      if (e.key === 'Escape') close();
    });

    // 建议 chips
    const panel = document.getElementById('siri-panel');
    const inputRow = panel.querySelector('.siri-input-row');
    const chips = U.el('div', { class: 'siri-chips' });
    ['打开暗色模式', '今天天气怎么样', '提醒我明天买牛奶', '明天下午3点开会', '12 乘 34 等于多少', '下一首', '讲个笑话', '现在几点了'].forEach(label => {
      chips.appendChild(U.el('button', {
        class: 'siri-chip',
        text: label,
        onClick: () => ask(label),
      }));
    });
    panel.insertBefore(chips, inputRow);

    // 麦克风按钮（语音输入）
    const micBtn = U.el('button', {
      id: 'siri-mic',
      class: 'siri-mic-btn',
      title: '语音输入（需要浏览器支持）',
      html: `<svg viewBox="0 0 24 24" width="18" height="18" fill="#fff"><rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M12 17.5V21M8.5 21h7" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`,
      onClick: () => startVoiceInput(micBtn),
    });
    inputRow.insertBefore(micBtn, document.getElementById('siri-send'));

    // 语音播报开关（面板头部右侧）
    const speakBtn = U.el('button', {
      id: 'siri-speak-toggle',
      class: 'siri-speak-toggle',
      title: '语音播报开关',
      text: window.Store.get('siriSpeak') ? '播报' : '静音',
      onClick: (e) => {
        const next = !window.Store.get('siriSpeak');
        window.Store.set('siriSpeak', next);
        e.currentTarget.textContent = next ? '播报' : '静音';
        if (!next && 'speechSynthesis' in window) window.speechSynthesis.cancel();
      },
    });
    // 头部工具区：播报开关 + 关闭按钮
    const tools = document.getElementById('siri-tools');
    if (tools) {
      tools.appendChild(speakBtn);
      const closeBtn = document.getElementById('siri-close');
      if (closeBtn) tools.appendChild(closeBtn);
    }

    document.getElementById('mb-siri').addEventListener('click', (e) => {
      e.stopPropagation();
      toggle();
    });

    // 点击背景关闭
    document.getElementById('siri-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'siri-overlay') close();
    });
  }

  // 语音输入
  function startVoiceInput(btn) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      addBubble('ai', '你的浏览器不支持语音识别，请改用文字输入。（推荐 Chrome / Edge）');
      return;
    }
    try {
      if (state.recognition) { state.recognition.stop(); state.recognition = null; }
      const rec = new SR();
      rec.lang = 'zh-CN';
      rec.continuous = false;
      rec.interimResults = false;
      btn.classList.add('recording');
      setStatus('我在听…');
      rec.onresult = (e) => {
        const text = e.results[0][0].transcript;
        btn.classList.remove('recording');
        ask(text);
      };
      rec.onerror = () => {
        btn.classList.remove('recording');
        setStatus('没有听到声音，请再试一次或使用文字输入');
      };
      rec.onend = () => { btn.classList.remove('recording'); };
      rec.start();
      state.recognition = rec;
    } catch (e) {
      btn.classList.remove('recording');
    }
  }

  return { init, open, close, toggle, ask, clearHistory };
})();
