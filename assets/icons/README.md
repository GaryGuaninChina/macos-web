# 应用图标（assets/icons/*.png）

这里的 PNG 来自开源整理仓库 **[zagnut531/macOS-27-Icons](https://github.com/zagnut531/macOS-27-Icons)**
（作者从 macOS 27 系统中导出的应用图标，含 Beta 4 与 Utilities 目录）。

- 原始尺寸 1024×1024，本目录统一缩放到 **256×256**（足够 50–90px 的 Dock/启动台/窗口渲染，体积从 12.7MB 降到 0.9MB）。
- `js/icons.js` 里 `window.Icons.png` 负责「图标键 → 文件」映射；`Icons.get()` 命中时返回
  `<img class="app-icon-img">`，未收录的键（Launchpad、废纸篓、文件夹、文件、音频等）继续使用
  手绘 SVG 兜底。
- 日历图标仍使用手绘 SVG，因为 macOS 的日历图标会显示当天日期（`Icons.get('calendar')` 动态替换）。

> 说明：这些图标是 Apple 的应用美术资源，此处仅用于本项目的 macOS 复刻演示（个人学习用途）。
> 若要对外分发，请替换为自己的图标或遵守相应授权。原始 SVG 版本仍保留在 `js/icons.js` 中，
> 删除 `window.Icons.png` 映射即可完全回退到手绘图标。
