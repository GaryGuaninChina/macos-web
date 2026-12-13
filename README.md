# macOS Web

> 用原生 HTML / CSS / JavaScript 写的网页版 macOS 桌面 —— 零依赖、零构建，打开即用。

![macOS Web 桌面](docs/screenshots/desktop.jpg)

一个跑在浏览器里的 macOS 桌面复刻：启动动画、锁屏、菜单栏、Dock、窗口管理、调度中心、聚焦搜索、Siri、控制中心、通知中心，以及近 30 个可以真的点进去操作的系统应用。所有改动写入 `localStorage`，刷新页面不会丢。

**在线体验**：[https://GaryGuaninChina.github.io/macos-web/](https://GaryGuaninChina.github.io/macos-web/)

---

## 亮点

- **Liquid Glass 材质层** —— 毛玻璃、镜面高光、多层折射与边缘描边都由 CSS 合成，配合壁纸亮度自动调整文字对比度，明暗主题下都不糊。
- **真能用的窗口管理** —— 拖拽、八向缩放、最小化到 Dock、全屏、贴边吸附、多桌面空间、调度中心缩略图、`⌘\`` 在同一应用的窗口间切换。
- **应用不是摆设** —— 访达和终端共用一套虚拟文件系统（`pwd / cd / ls / cat / mkdir / rm / open`）；备忘录、提醒事项、日历、邮件、信息、通讯录、股市、App Store 的数据都会落盘。
- **真实媒体** —— 音乐 App 用 `<audio>` 播放本地音轨，带真实进度、拖拽、音量、上下曲；照片 App 渲染完整图库并支持缩放、旋转、缩略图侧栏。
- **系统级联动** —— 菜单栏「文件」菜单随前台应用变化；聚焦搜索直接命中备忘录、提醒事项、日历事件和文稿；控制中心、通知中心、强制退出、截屏、亮度/音量 HUD 一应俱全。
- **零构建** —— 没有 bundler、没有 `npm install`、没有后端。改完文件刷新即可见。

## 截图

| | |
|---|---|
| ![多窗口](docs/screenshots/windows.jpg) | ![启动台](docs/screenshots/launchpad.jpg) |
| 多窗口叠放、菜单栏随应用切换 | 启动台 |
| ![音乐](docs/screenshots/music.jpg) | ![系统设置](docs/screenshots/settings.jpg) |
| 音乐 App 的真实播放 | 系统设置 |

## 快速开始

```bash
git clone https://github.com/GaryGuaninChina/macos-web.git
cd macos-web

# 任选一种方式起一个静态服务器
python -m http.server 8080
# 或 npx serve .
```

然后打开 <http://localhost:8080>。

也可以直接双击 `index.html` 用 `file://` 打开，功能基本完整；起一个 HTTP 服务只是为了让路径和媒体加载更接近真实部署环境。

## 项目结构

```
macos-web/
├─ index.html          桌面骨架：启动屏 / 锁屏 / 菜单栏 / Dock / 各浮层
├─ css/
│  ├─ base.css         设计变量与重置
│  ├─ desktop.css      桌面、图标、菜单栏、Dock
│  ├─ windows.css      窗口外壳与红绿灯按钮
│  ├─ liquid-glass.css Liquid Glass 材质
│  ├─ app-solid.css    应用内容区的实心材质
│  ├─ macos-apps.css   AppKit 风格的控件尺寸与列表行
│  ├─ siri.css / hud.css / motion.css
│  └─ apps/            各应用内部样式
├─ js/
│  ├─ store.js         全局状态 + localStorage 持久化
│  ├─ window-manager.js 窗口生命周期、层级、吸附、调度中心
│  ├─ desktop.js       桌面空间、锁屏、截屏、亮度
│  ├─ dock.js / menubar.js / launchpad.js
│  ├─ spotlight.js / siri.js / control-center.js / notifications.js
│  ├─ liquid-glass.js / wall-lum.js / auto-contrast.js
│  └─ apps/            各应用逻辑（访达、终端、音乐、照片……）
├─ assets/
│  ├─ icons/           应用图标
│  ├─ wallpapers/      壁纸
│  ├─ photos/          照片 App 图库
│  ├─ covers/          专辑封面
│  └─ audio/           本地音频
└─ docs/screenshots/   README 用的截图
```

约 1.8 万行 JavaScript 与 8 千行 CSS。

## 键盘快捷键

| 快捷键 | 功能 |
|---|---|
| `⌘ / Ctrl` + `空格` | 聚焦搜索 |
| `⌘ / Ctrl` + `⇧` + `S` | 唤起 Siri |
| `F3` 或 `⌃` + `↑` | 调度中心 |
| `F4` | 启动台 |
| `⌘ / Ctrl` + `F3` | 显示桌面（全部最小化） |
| `⌃` + `←` / `→` | 切换桌面空间 |
| `⌘ / Ctrl` + `` ` `` | 在同一应用的窗口间循环 |
| `⌘ / Ctrl` + `W` | 关闭窗口 |
| `⌘ / Ctrl` + `M` | 最小化窗口 |
| `⌘ / Ctrl` + `Q` | 退出应用 |
| `⌘ / Ctrl` + `N` | 新建访达窗口 |
| `⌘ / Ctrl` + `,` | 打开系统设置 |
| `⌘ / Ctrl` + `⇧` + `Q` | 锁屏 |
| `⌥` + `⌘` + `Esc` | 强制退出 |
| `⌘ / Ctrl` + `⇧` + `4` / `5` | 截屏 |
| `F1` / `F2` | 降低 / 提高亮度 |
| `F10` / `F11` / `F12` | 静音 / 音量 - / 音量 + |
| `Esc` | 关闭聚焦、Siri、启动台等浮层 |

## 内置应用

访达、启动台、Safari 浏览器、信息、邮件、地图、照片、FaceTime 通话、日历、通讯录、备忘录、提醒事项、音乐、天气、股市、计算器、系统设置、终端、Siri、App Store、图书、播客、Apple TV、家庭、语音备忘录、文本编辑、预览、活动监视器、国际象棋（占位）。另有「关于本机」「系统信息」「键盘快捷键」等由菜单栏唤起的窗口。

## 浏览器支持

在 Chromium 内核（Chrome / Edge，1512×982 与 1280×800 两档视口）上完成了明暗双主题的界面回归与功能验收。Firefox / Safari 大体可用，但毛玻璃与 `backdrop-filter` 的表现会有差异；Siri 的语音识别与合成依赖 Web Speech API，仅部分浏览器支持。

## 已知限制

- 纯前端演示，没有后端：数据只存在当前浏览器的 `localStorage` 里，清缓存即清空。
- 壁纸是 4K PNG，首次加载偏大；换成 WebP 会小很多。
- 这是一个致敬性质的个人项目，与 Apple Inc. 没有任何关系，也不代表任何 Apple 产品。

## 素材与版权

**代码以 MIT 协议开源；`assets/` 下的部分素材来自第三方，不适用 MIT 协议。** 详见 [NOTICE.md](NOTICE.md)，主要涉及壁纸、专辑封面与示例音频。若非自用，请先替换或移除这些素材。

## 贡献

欢迎提 Issue 和 PR。改动前请保持「零依赖、零构建」的约束：不引入框架、不引入打包器，新增样式尽量写进 `css/` 对应文件而不是行内 style。

## License

[MIT](LICENSE) © 2026 GaryGuaninChina

---

<details>
<summary><b>English</b></summary>

**macOS Web** is a browser-based recreation of the macOS desktop, written in plain HTML, CSS and JavaScript — no framework, no build step, no backend. It ships a boot animation, lock screen, menu bar, Dock, full window management (drag, resize, minimize, fullscreen, edge snapping, multiple spaces, Mission Control), Spotlight, Siri, Control Center, Notification Center, and 30+ interactive apps backed by `localStorage`.

```bash
git clone https://github.com/GaryGuaninChina/macos-web.git
cd macos-web && python -m http.server 8080
```

Open <http://localhost:8080> and you are on the desktop.

Code is MIT licensed. Some files under `assets/` are third-party material and are **not** covered by the MIT license — see [NOTICE.md](NOTICE.md). This is a fan project and is not affiliated with Apple Inc.

</details>
