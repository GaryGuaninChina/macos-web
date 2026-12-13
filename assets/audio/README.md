# 本地音频（assets/audio）

- `doin-like-smoke.mp3` —— 用户提供的音频（标题 *Doin' Like Smoke*，ID3 里 artist=Gary、album=Now In My Hands）。
  时长 243.65s（4:04），MP3，5.47MB，来自项目根目录的 `Doin' like smoke.mp3`，此处为副本。
- 音乐 App（`js/apps/music.js`）会优先显示这一首：它排在曲库第 1 位，打开音乐默认选中它。
- 带 `src` 的曲目用真实 `<audio>` 播放（进度、暂停/继续、拖拽、音量、上下曲、循环/随机都走真实媒体状态）；
  其它示例曲目仍是模拟时间轴。
- 替换/新增本地歌曲：把文件放进本目录，在 `music.js` 的 `songs` 数组里加
  `{ title, artist, album, dur: 'm:ss', color: '#8b5cf6', src: 'assets/audio/文件名.mp3' }` 即可。
- 注意：音频版权归原权利人所有，本项目只是本地演示，不随站点对外分发音乐文件时请自行移除。
