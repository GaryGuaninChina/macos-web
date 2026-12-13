# 专辑封面（assets/covers）

音乐 App 的 13 张专辑封面，来源：**iTunes Search API** 公开返回的专辑封面图
（`artworkUrl100` 换成 `600x600bb` 下载，600×600 JPEG），仅用于本地 macOS 模拟器的个人演示。
版权归各唱片公司/艺人所有；对外分发请自行替换或移除。

| 文件 | 歌曲 | 专辑 |
|---|---|---|
| doin-like-smoke.jpg | Doin' Like Smoke — Gary | Now In My Hands（本地歌曲，自制封面） |
| blinding-lights.jpg | Blinding Lights — The Weeknd | After Hours (Deluxe) |
| midnight-city.jpg | Midnight City — M83 | Hurry Up, We're Dreaming |
| weightless.jpg | Weightless — Marconi Union | Weightless (Ambient Transmission, Vol. 2) |
| sunset-lover.jpg | Sunset Lover — Petit Biscuit | Presence |
| intro.jpg | Intro — The xx | xx |
| nightcall.jpg | Nightcall — Kavinsky | Outrun |
| runaway.jpg | Runaway — AURORA | All My Demons Greeting Me as a Friend |
| holocene.jpg | Holocene — Bon Iver | Bon Iver, Bon Iver |
| electric-feel.jpg | Electric Feel — MGMT | Oracular Spectacular |
| space-song.jpg | Space Song — Beach House | Depression Cherry |
| the-night-we-met.jpg | The Night We Met — Lord Huron | Strange Trails |
| dreams.jpg | Dreams — Fleetwood Mac | Rumours |

使用位置：`js/apps/music.js` 里每首歌的 `cover` 字段；渲染在专辑 Hero、歌曲行、底部播放条，
控制中心/通知中心的「正在播放」封面也读取 `Apps.music.currentCover()`。
