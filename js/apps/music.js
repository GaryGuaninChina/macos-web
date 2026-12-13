/* ===== apps/music.js — 音乐（真实播放状态机 + 持久化） ===== */
window.Apps = window.Apps || {};

(() => {
  const songs = [
    {
      title: "Doin' Like Smoke", artist: 'Gary', album: 'Now In My Hands',
      dur: '4:04', color: '#8b5cf6', src: 'assets/audio/doin-like-smoke.mp3', local: true,
      cover: 'assets/covers/doin-like-smoke.jpg',
    },
    { title: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours', dur: '3:22', color: '#e11d48', cover: 'assets/covers/blinding-lights.jpg' },
    { title: 'Midnight City', artist: 'M83', album: 'Hurry Up, We’re Dreaming', dur: '4:03', color: '#7c3aed', cover: 'assets/covers/midnight-city.jpg' },
    { title: 'Weightless', artist: 'Marconi Union', album: 'Weightless', dur: '8:08', color: '#0891b2', cover: 'assets/covers/weightless.jpg' },
    { title: 'Sunset Lover', artist: 'Petit Biscuit', album: 'Presence', dur: '3:58', color: '#f59e0b', cover: 'assets/covers/sunset-lover.jpg' },
    { title: 'Intro', artist: 'The xx', album: 'xx', dur: '2:07', color: '#374151', cover: 'assets/covers/intro.jpg' },
    { title: 'Nightcall', artist: 'Kavinsky', album: 'OutRun', dur: '4:18', color: '#9333ea', cover: 'assets/covers/nightcall.jpg' },
    { title: 'Runaway', artist: 'AURORA', album: 'All My Demons Greeting Me', dur: '4:13', color: '#2563eb', cover: 'assets/covers/runaway.jpg' },
    { title: 'Holocene', artist: 'Bon Iver', album: 'Bon Iver', dur: '5:37', color: '#059669', cover: 'assets/covers/holocene.jpg' },
    { title: 'Electric Feel', artist: 'MGMT', album: 'Oracular Spectacular', dur: '3:49', color: '#db2777', cover: 'assets/covers/electric-feel.jpg' },
    { title: 'Space Song', artist: 'Beach House', album: 'Depression Cherry', dur: '5:21', color: '#4f46e5', cover: 'assets/covers/space-song.jpg' },
    { title: 'The Night We Met', artist: 'Lord Huron', album: 'Strange Trails', dur: '3:28', color: '#0d9488', cover: 'assets/covers/the-night-we-met.jpg' },
    { title: 'Dreams', artist: 'Fleetwood Mac', album: 'Rumours', dur: '4:14', color: '#ea580c', cover: 'assets/covers/dreams.jpg' },
  ];

  /* ---------- 持久化 ---------- */
  const DEFAULTS = { version: 2, current: 0, pos: 0, volume: 65, repeatMode: 'off', shuffle: false };
  const STORE = window.AppData
    ? window.AppData.makeStore('music', DEFAULTS)
    : { get: () => ({ ...DEFAULTS }), set() {} };

  const savedRaw = STORE.get() || {};
  const needsReset = savedRaw.version !== 2;   // 换新曲库：第一次打开优先显示本地新歌

  let audioDur = 0;              // 真实音频的时长（metadata 加载后写入）
  let audioDurSrc = '';          // 上面这个时长对应的音频地址
  const durOf = (i) => {
    if (audioDur > 0 && songs[i] && songs[i].src && songs[i].src === audioDurSrc) return audioDur;
    const [m, s] = songs[i].dur.split(':').map(Number);
    return m * 60 + s;
  };

  const saved = needsReset
    ? { ...savedRaw, current: 0, pos: 0 }
    : savedRaw;
  const state = {
    winId: null,
    current: U.clamp(Number.isInteger(saved.current) ? saved.current : 0, 0, songs.length - 1),
    playing: false,                       // 刷新后始终为暂停态
    pos: Math.min(Math.max(Number(saved.pos) || 0, 0), durOf(U.clamp(saved.current || 0, 0, songs.length - 1))),
    volume: U.clamp(Number.isFinite(+saved.volume) ? +saved.volume : 65, 0, 100),
    repeatMode: ['off', 'all', 'one'].includes(saved.repeatMode) ? saved.repeatMode : 'off',
    shuffle: !!saved.shuffle,
    view: '专辑',
    search: '',
  };

  /* ---------- 真实音频引擎 ----------
     带 src 的曲目用 <audio> 实打实地播放；其余曲目继续用 rAF 模拟时间轴。 */
  const audio = new Audio();
  audio.preload = 'metadata';
  audio.volume = state.volume / 100;
  audio.style.display = 'none';
  audio.setAttribute('aria-hidden', 'true');
  const mountAudio = () => { if (audio.parentNode !== document.body) document.body.appendChild(audio); };
  if (document.body) mountAudio(); else window.addEventListener('DOMContentLoaded', mountAudio);

  let audioLoadedSrc = '';
  let pendingSeek = null;
  const isReal = (i = state.current) => !!(songs[i] && songs[i].src);

  function audioLoad(i) {
    const src = songs[i] && songs[i].src;
    if (!src) {
      if (audioLoadedSrc) { try { audio.pause(); } catch (e) { /* ignore */ } audioLoadedSrc = ''; }
      return;
    }
    if (audioLoadedSrc === src) return;
    audioLoadedSrc = src;
    audio.src = src;
    try { audio.load(); } catch (e) { /* ignore */ }
  }

  function applyAudioSeek(sec) {
    const s = Math.max(0, sec || 0);
    if (audio.readyState >= 1) {
      try { audio.currentTime = s; } catch (e) { /* ignore */ }
      pendingSeek = null;
    } else {
      pendingSeek = s;
    }
  }

  function audioPlay() {
    try {
      const p = audio.play();
      if (p && p.catch) {
        p.catch(() => {
          // 浏览器自动播放策略拦截 / 解码失败：回到暂停态，不影响模拟曲目
          if (state.playing) {
            state.playing = false;
            state.pos = Number.isFinite(audio.currentTime) ? audio.currentTime : state.pos;
            render();
          }
        });
      }
    } catch (e) { /* ignore */ }
  }

  audio.addEventListener('loadedmetadata', () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    audioDur = audio.duration;
    audioDurSrc = audioLoadedSrc;
    if (pendingSeek != null) {
      applyAudioSeek(pendingSeek);
      pendingSeek = null;
    } else if (isReal() && !state.playing && state.pos > 0) {
      applyAudioSeek(Math.min(state.pos, Math.max(0, audioDur - .05)));
    }
    if (state.winId) render();
  });
  audio.addEventListener('ended', () => { if (isReal() && state.playing) onEnded(); });
  audio.addEventListener('error', () => { audioDur = 0; audioDurSrc = ''; });

  /* ---------- 图标 ---------- */
  const ICON = {
    play: '<svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.6 2.5v11L13.4 8z"/></svg>',
    pause: '<svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3.9" y="2.5" width="2.9" height="11" rx=".9"/><rect x="9.2" y="2.5" width="2.9" height="11" rx=".9"/></svg>',
    prev: '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="2.6" y="2.8" width="1.8" height="10.4" rx=".7"/><path d="M13.4 3v10L5.8 8z"/></svg>',
    next: '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="11.6" y="2.8" width="1.8" height="10.4" rx=".7"/><path d="M2.6 3v10L10.2 8z"/></svg>',
    shuffle: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4h2.3l7.1 8H14M2 12h2.3l2.1-2.3M9.7 6.3 11.4 4H14"/><path d="M12.3 2.2 14 4l-1.7 1.8M12.3 10.2 14 12l-1.7 1.8"/></svg>',
    repeat: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7V5.6A2.6 2.6 0 0 1 5.6 3H12M10.4 1.4 12 3l-1.6 1.6M13 9v1.4A2.6 2.6 0 0 1 10.4 13H4M5.6 14.6 4 13l1.6-1.6"/></svg>',
    repeatOne: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7V5.6A2.6 2.6 0 0 1 5.6 3H12M10.4 1.4 12 3l-1.6 1.6M13 9v1.4A2.6 2.6 0 0 1 10.4 13H4M5.6 14.6 4 13l1.6-1.6"/><text x="8" y="10.6" font-size="8" fill="currentColor" stroke="none" text-anchor="middle" font-weight="700">1</text></svg>',
    volume: '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2.8 6h2.3L8.5 3v10L5.1 10H2.8a.8.8 0 0 1-.8-.8V6.8a.8.8 0 0 1 .8-.8z"/><path d="M10.5 5.4a3.7 3.7 0 0 1 0 5.2M12.2 3.5a6.2 6.2 0 0 1 0 9" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
    volumeOff: '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2.8 6h2.3L8.5 3v10L5.1 10H2.8a.8.8 0 0 1-.8-.8V6.8a.8.8 0 0 1 .8-.8z"/><path d="M10.8 6.2l4 3.6M14.8 6.2l-4 3.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    search: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>',
  };

  const REPEAT_LABEL = { off: '循环关闭', all: '列表循环', one: '单曲循环' };

  function fmtSecs(t) {
    const m = Math.floor(t / 60), s = Math.floor(t % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function totalMinutes() {
    return Math.round(songs.reduce((a, s) => a + durOf(songs.indexOf(s)), 0) / 60) || 53;
  }

  function nowPlayingText() {
    const s = songs[state.current];
    return state.playing ? `${s.title} — ${s.artist}` : '未播放';
  }

  function isPlaying() { return state.playing; }

  /* 音量真正生效：所有提示音按当前音量缩放（0 时静音） */
  function uiBeep(freq, dur, type = 'sine') {
    if (!state.volume) return;
    U.beep(freq, dur, type, (state.volume / 100) * 0.06);
  }

  /* ---------- 持久化（节流，避免每帧写 localStorage） ---------- */
  let lastPersist = 0;
  function persist(force) {
    const now = Date.now();
    if (!force && now - lastPersist < 800) return;
    lastPersist = now;
    syncPos();
    STORE.set({
      version: 2,
      current: state.current,
      pos: Math.round(state.pos * 10) / 10,
      volume: state.volume,
      repeatMode: state.repeatMode,
      shuffle: state.shuffle,
    });
  }

  /* ---------- rAF 播放时间轴 ----------
     位置以 performance.now() 为基准计算，rAF 负责刷新 UI：
     即使 rAF 被节流（后台标签页 / headless），进度也不会走慢。 */
  let rafId = 0;
  let lastShownSec = -1;
  let posBase = state.pos;   // 播放起点位置
  let wallBase = 0;          // 起点对应的 performance.now()

  function currentPos() {
    if (!state.playing) return state.pos;
    const dur = durOf(state.current);
    return Math.min(dur, posBase + (performance.now() - wallBase) / 1000);
  }

  function syncPos() {
    if (isReal() && Number.isFinite(audio.currentTime) && (state.playing || audio.currentTime > 0)) {
      state.pos = audio.currentTime;
    } else if (state.playing) {
      state.pos = currentPos();
    }
    return state.pos;
  }

  function stopLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function startLoop() {
    if (rafId) return;
    rafId = requestAnimationFrame(frame);
  }

  function frame() {
    rafId = 0;
    if (!state.playing) return;

    if (isReal()) {
      if (Number.isFinite(audio.currentTime)) state.pos = audio.currentTime;
      if (audio.ended) { onEnded(); return; }
    } else {
      state.pos = currentPos();
      const dur = durOf(state.current);
      if (state.pos >= dur) {
        state.pos = dur;
        onEnded();
        return;
      }
    }

    updateProgressUI();
    if (Math.floor(state.pos) !== lastShownSec) {
      lastShownSec = Math.floor(state.pos);
      persist(false);
    }
    rafId = requestAnimationFrame(frame);
  }

  /* 播完一首：单曲循环 / 列表循环 / 顺序 + 随机真正生效 */
  function onEnded() {
    if (state.repeatMode === 'one') {
      state.pos = 0;
      if (isReal()) { applyAudioSeek(0); audioPlay(); }
      else { posBase = 0; wallBase = performance.now(); }
      lastShownSec = -1;
      persist(true);
      updateProgressUI();
      startLoop();
      return;
    }
    const isLast = state.current === songs.length - 1;
    if (!state.shuffle && isLast && state.repeatMode === 'off') {
      // 列表播完且未开启循环：停在末尾并暂停
      state.playing = false;
      state.pos = durOf(state.current);
      if (isReal()) { try { audio.pause(); } catch (e) { /* ignore */ } }
      stopLoop();
      persist(true);
      render();
      return;
    }
    advance(1, true);
  }

  function randomIndex() {
    if (songs.length < 2) return 0;
    let i = state.current;
    while (i === state.current) i = Math.floor(Math.random() * songs.length);
    return i;
  }

  function advance(dir, auto = false) {
    const wasPlaying = state.playing;
    if (state.shuffle) state.current = randomIndex();
    else state.current = (state.current + dir + songs.length) % songs.length;
    state.pos = 0;
    posBase = 0;
    wallBase = performance.now();
    lastShownSec = -1;
    if (isReal()) {
      audioLoad(state.current);
      applyAudioSeek(0);
      if (wasPlaying) audioPlay();
    } else {
      try { audio.pause(); } catch (e) { /* ignore */ }
    }
    persist(true);
    render();
    if (wasPlaying) startLoop();
    if (!auto && !isReal()) uiBeep(dir > 0 ? 620 : 520, 0.05, 'sine');
  }

  function playIndex(i) {
    if (i < 0 || i >= songs.length) return;
    if (i === state.current) { // 再点当前曲目：从头播放
      state.pos = 0;
      posBase = 0;
      wallBase = performance.now();
      lastShownSec = -1;
      if (isReal()) {
        audioLoad(i);
        applyAudioSeek(0);
        if (!state.playing) setPlaying(true);
        else audioPlay();
      } else if (!state.playing) {
        setPlaying(true);
      } else {
        persist(true);
        updateProgressUI();
      }
      return;
    }
    state.current = i;
    state.pos = 0;
    posBase = 0;
    wallBase = performance.now();
    lastShownSec = -1;
    if (isReal()) { audioLoad(i); applyAudioSeek(0); }
    setPlaying(true);
  }

  function setPlaying(on) {
    if (on) {
      state.playing = true;
      if (state.pos >= durOf(state.current)) state.pos = 0;
      posBase = state.pos;
      wallBase = performance.now();
      if (isReal()) {
        audioLoad(state.current);
        audio.volume = state.volume / 100;
        applyAudioSeek(state.pos);
        audioPlay();
      } else {
        uiBeep(520, 0.07, 'triangle');
      }
      startLoop();
    } else {
      syncPos();               // 先按真实时钟结算当前位置
      state.playing = false;
      if (isReal()) { try { audio.pause(); } catch (e) { /* ignore */ } }
      stopLoop();
      if (!isReal()) uiBeep(380, 0.07, 'triangle');
      persist(true);
    }
    render();
  }

  function toggle() { setPlaying(!state.playing); }

  function next() { advance(1); }
  function prev() {
    // 播放超过 3 秒则回到开头（与真实音乐一致）
    syncPos();
    if (state.pos > 3) {
      state.pos = 0;
      if (isReal()) applyAudioSeek(0);
      posBase = 0;
      wallBase = performance.now();
      lastShownSec = -1;
      persist(true);
      updateProgressUI();
      return;
    }
    advance(-1);
  }

  function seek(pct) {
    const dur = durOf(state.current);
    state.pos = U.clamp((pct / 100) * dur, 0, dur);
    if (isReal()) applyAudioSeek(state.pos);
    posBase = state.pos;
    wallBase = performance.now();
    lastShownSec = Math.floor(state.pos);
    persist(true);
    updateProgressUI();
  }

  function cycleRepeat() {
    state.repeatMode = state.repeatMode === 'off' ? 'all' : state.repeatMode === 'all' ? 'one' : 'off';
    persist(true);
    render();
    window.Notifications.toast('音乐', `循环模式：${REPEAT_LABEL[state.repeatMode]}`, 'music');
  }

  function toggleShuffle() {
    state.shuffle = !state.shuffle;
    persist(true);
    render();
    window.Notifications.toast('音乐', state.shuffle ? '随机播放已开启' : '随机播放已关闭', 'music');
  }

  function setVolume(v) {
    state.volume = U.clamp(Math.round(v), 0, 100);
    audio.volume = state.volume / 100;
    persist(true);
    updateVolumeUI();
  }

  /* ---------- 局部更新（不整树重绘） ---------- */
  function updateProgressUI() {
    const dur = durOf(state.current);
    const pct = dur ? state.pos / dur : 0;
    const fill = document.querySelector('.mu-bar-fill');
    if (fill) fill.style.transform = `scaleX(${pct.toFixed(4)})`;
    const cur = document.querySelector('.mu-cur-time');
    if (cur) cur.textContent = fmtSecs(state.pos);
    if (isReal() && audioDur > 0) {
      const d = document.querySelector('.mu-dur-time');
      if (d) d.textContent = fmtSecs(Math.ceil(audioDur));
    }
  }

  function updateVolumeUI() {
    const icon = document.querySelector('.mu-vol-icon');
    if (icon) icon.innerHTML = state.volume > 0 ? ICON.volume : ICON.volumeOff;
    const range = document.querySelector('.mu-vol .mac-range');
    if (range) {
      range.value = String(state.volume);
      range.title = state.volume > 0 ? `音量 ${state.volume}%` : '静音';
    }
  }

  /* ---------- 渲染 ---------- */
  function heroBackground(color, cover) {
    // 有专辑封面时，用封面做一层极淡的模糊背景，再压渐变，观感更接近 Apple Music
    const base = `radial-gradient(130% 150% at 0% 0%, ${color}2e, transparent 62%), linear-gradient(180deg, rgba(255,255,255,.035), transparent)`;
    if (!cover) return base;
    return `linear-gradient(180deg, rgba(255,255,255,.04), rgba(255,255,255,0) 60%), url('${cover}') center / cover no-repeat`;
  }

  function coverStyle(song, radius) {
    if (song && song.cover) {
      return {
        backgroundImage: `url('${song.cover}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        borderRadius: radius ? `${radius}px` : undefined,
      };
    }
    return rowCover(song ? song.color : '#8e8e93');
  }

  function rowCover(color) {
    return { background: `linear-gradient(135deg, ${color}, ${color}aa)` };
  }

  function songRow(song, i) {
    const isCurrent = i === state.current;
    const num = isCurrent && state.playing
      ? U.el('div', { class: 'num' },
          U.el('div', { class: 'mu-eq' },
            U.el('span'), U.el('span'), U.el('span')))
      : U.el('div', { class: 'num', text: String(i + 1) });

    return U.el('div', {
      class: `mu-song-row ${isCurrent ? 'current' : ''}`,
      title: `${song.title} — ${song.artist}`,
      onClick: () => playIndex(i),
    },
      num,
      U.el('div', { class: 'mu-row-cover', style: coverStyle(song, 4) }),
      U.el('div', { class: 'mu-song-info' },
        U.el('div', { class: 'mu-song-title', text: song.title }),
        U.el('div', { class: 'mu-song-artist', text: song.artist }),
      ),
      U.el('div', { class: 'dur', text: song.dur }),
    );
  }

  function render() {
    const body = window.WM.getBody(state.winId);
    if (!body) return;
    const prevScroll = body.querySelector('.mu-main')?.scrollTop || 0;
    body.innerHTML = '';

    const s = songs[state.current];
    const q = state.search.trim().toLowerCase();
    const matches = q
      ? songs.map((song, i) => ({ song, i })).filter(({ song }) =>
          song.title.toLowerCase().includes(q) ||
          song.artist.toLowerCase().includes(q) ||
          song.album.toLowerCase().includes(q))
      : songs.map((song, i) => ({ song, i }));

    /* ---------- 工具栏 ---------- */
    const seg = U.el('div', { class: 'mac-seg' },
      ...['专辑', '歌曲'].map(v => U.el('button', {
        text: v,
        class: state.view === v ? 'on' : '',
        onClick: () => {
          if (state.view === v) return;
          state.view = v;
          render();
        },
      })),
    );

    const metaText = q
      ? `${matches.length} 个结果`
      : state.view === '专辑'
        ? `${songs.length} 首歌曲 · ${totalMinutes()} 分钟`
        : `全部歌曲 · ${songs.length} 首 · ${totalMinutes()} 分钟`;

    const searchInput = U.el('input', {
      type: 'text',
      placeholder: '搜索歌曲、歌手或专辑',
      value: state.search,
      onInput: (e) => {
        state.search = e.target.value;
        render();
        const again = window.WM.getBody(state.winId)?.querySelector('.mu-search input');
        if (again) {
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      },
    });

    const toolbar = U.el('div', { class: 'mu-toolbar' },
      seg,
      U.el('div', { class: 'mu-meta', text: metaText }),
      U.el('div', { class: 'mu-search' }, U.el('span', { html: ICON.search }), searchInput),
    );

    /* ---------- 主内容 ---------- */
    const main = U.el('div', { class: 'mu-main' });

    if (state.view === '专辑' && !q) {
      main.appendChild(U.el('div', { class: 'mu-hero', style: { background: heroBackground(s.color, s.cover) } },
        U.el('div', {
          class: 'mu-cover',
          style: coverStyle(s, 10),
        }),
        U.el('div', { class: 'mu-hero-info' },
          U.el('div', { class: 'mu-eyebrow', text: '专辑' }),
          U.el('div', { class: 'mu-album', text: s.album, title: s.album }),
          U.el('div', { class: 'mu-artist', text: s.artist }),
          U.el('div', { class: 'mu-meta-line', text: `2024 · ${songs.length} 首歌曲 · ${totalMinutes()} 分钟` }),
          U.el('div', { class: 'mu-actions' },
            U.el('button', {
              class: 'mac-btn',
              html: `${state.playing ? ICON.pause : ICON.play}<span>${state.playing ? '暂停' : '播放'}</span>`,
              onClick: () => toggle(),
            }),
            U.el('button', {
              class: `mac-btn secondary ${state.shuffle ? 'is-on' : ''}`,
              html: `${ICON.shuffle}<span>${state.shuffle ? '随机播放 · 开' : '随机播放'}</span>`,
              onClick: toggleShuffle,
            }),
            U.el('button', {
              class: `mac-btn secondary ${state.repeatMode !== 'off' ? 'is-on' : ''}`,
              html: `${state.repeatMode === 'one' ? ICON.repeatOne : ICON.repeat}<span>${REPEAT_LABEL[state.repeatMode]}</span>`,
              onClick: cycleRepeat,
            }),
          ),
        ),
      ));
    }

    if (!matches.length) {
      main.appendChild(U.el('div', { class: 'mu-empty' },
        U.el('div', { class: 'big', text: '🔍' }),
        U.el('div', { text: `没有找到与“${state.search.trim()}”相关的歌曲` }),
      ));
    } else {
      main.appendChild(U.el('div', { class: 'mu-list-head' },
        U.el('div', { text: '#' }),
        U.el('div'),
        U.el('div', { text: q ? '搜索结果' : state.view === '歌曲' ? '全部歌曲' : '歌曲' }),
        U.el('div', { class: 'dur', text: '时长' }),
      ));
      matches.forEach(({ song, i }) => main.appendChild(songRow(song, i)));
    }

    /* ---------- 底部播放器 ---------- */
    const dur = durOf(state.current);
    const seekBar = U.el('div', {
      class: 'mu-bar', title: '点击跳转',
      onClick: (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        seek(((e.clientX - r.left) / r.width) * 100);
      },
    }, U.el('div', {
      class: 'mu-bar-fill',
      style: { transform: `scaleX(${state.pos / dur})` },
    }));

    const ctrl = (icon, title, on, action, cls = '') => U.el('button', {
      class: `mu-ctrl ${on ? 'on' : ''} ${cls}`.trim(), title, html: icon,
      onClick: action,
    });

    const player = U.el('div', { class: 'mu-player' },
      U.el('div', { class: 'mu-mini-cover', style: coverStyle(s, 6) }),
      U.el('div', { class: 'mu-mini-info' },
        U.el('div', { class: 'mu-mini-title', text: s.title, title: s.title }),
        U.el('div', { class: 'mu-mini-artist', text: s.artist }),
      ),
      U.el('div', { class: 'mu-transport' },
        ctrl(ICON.shuffle, state.shuffle ? '随机播放（开）' : '随机播放（关）', state.shuffle, toggleShuffle),
        ctrl(ICON.prev, '上一首', false, prev),
        U.el('div', {
          class: `mu-play-btn ${state.playing ? 'playing' : ''}`,
          title: state.playing ? '暂停' : '播放',
          html: state.playing ? ICON.pause : ICON.play,
          onClick: toggle,
        }),
        ctrl(ICON.next, '下一首', false, next),
        ctrl(state.repeatMode === 'one' ? ICON.repeatOne : ICON.repeat,
          REPEAT_LABEL[state.repeatMode], state.repeatMode !== 'off', cycleRepeat),
      ),
      U.el('div', { class: 'mu-progress' },
        seekBar,
        U.el('div', { class: 'mu-time' },
          U.el('span', { class: 'mu-cur-time', text: fmtSecs(state.pos) }),
          U.el('span', { class: 'mu-dur-time', text: s.dur }),
        ),
      ),
      U.el('div', { class: 'mu-vol' },
        U.el('span', { class: 'mu-vol-icon', html: state.volume > 0 ? ICON.volume : ICON.volumeOff }),
        U.el('input', {
          type: 'range', class: 'mac-range', min: 0, max: 100,
          value: state.volume,
          title: state.volume > 0 ? `音量 ${state.volume}%` : '静音',
          onInput: (e) => setVolume(+e.target.value),
          onChange: () => uiBeep(660, .05, 'sine'),
        }),
      ),
    );

    body.appendChild(U.el('div', { class: 'mu-wrap' }, toolbar, main, player));
    main.scrollTop = prevScroll;
    updateProgressUI();
    updateVolumeUI();
  }

  function open() {
    if (state.winId && window.WM.exists(state.winId)) {
      window.WM.focus(state.winId);
      render();
      if (isReal()) { audioLoad(state.current); if (state.pos > 0) applyAudioSeek(state.pos); }
      return;
    }
    state.winId = window.WM.create({
      title: '音乐',
      app: 'music',
      width: 920, height: 620,
      minWidth: 620, minHeight: 420,
      icon: 'music',
      onClose: () => {
        persist(true);
        state.playing = false;
        stopLoop();
        try { audio.pause(); } catch (e) { /* ignore */ }
        audioLoadedSrc = '';
        state.winId = null;
      },
    });
    render();
    // 预载当前曲目（真实音频在此时读取 metadata；不自动播放，等用户点播放）
    if (isReal()) {
      audioLoad(state.current);
      audio.volume = state.volume / 100;
      if (state.pos > 0) applyAudioSeek(state.pos);
    }
  }

  /* 刷新/关闭页面前保住播放位置 */
  window.addEventListener('beforeunload', () => persist(true));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') persist(true);
  });

  window.Apps.music = {
    open, toggle, next, prev, nowPlayingText, isPlaying,
    seek: (sec) => seek((sec / durOf(state.current)) * 100),
    // 供控制中心 / 通知中心读取封面与配色
    currentCover: () => (songs[state.current] && songs[state.current].cover) || null,
    currentColor: () => (songs[state.current] && songs[state.current].color) || '#8e8e93',
    // 供控制中心 / 自动化测试读取真实播放状态
    _audio: audio,
    _state: state,
  };
})();
