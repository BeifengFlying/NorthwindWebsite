# Northwind

Northwind 是基于 React 和 Vite 的可定制个人主页框架。站点可按需选用名片、摄影集、唱片架、游戏墙、文章和题解模块。个人资料、首页背景与导航通过配置文件管理，文章和题解使用 Markdown 编写。构建产物为静态文件，无需数据库或后端服务。

框架采用 [PerryLink GPLNC-1.0](LICENSE) 许可证，其中 **NC 表示 No Claude**，并非 Non-Commercial。示例站中的个人文章、题解、照片、音视频及第三方素材不在该许可范围内。

[配置指南](starter/README.md) · [维护文档](docs/maintenance.md) · [更新日志](changed.md)

仓库只附带示例数据。请在独立目录建站，并将个人素材保存在自己的私有仓库。

## 界面示例

<p align="center">
  <img src="docs/screenshots/desktop.jpg" width="76%" alt="桌面端首页" />
  <img src="docs/screenshots/mobile.jpg" width="20.6%" alt="移动端首页" />
</p>

截图来自实际站点，头像、昵称与简介已替换为示例内容。安装后使用框架自带的示例素材。

## 快速开始

推荐环境：Node.js 22.12+ 或 24，npm。

```sh
git clone https://github.com/BeifengFlying/NorthwindWebsite.git
cd NorthwindWebsite
npm run create -- ../my-site
cd ../my-site
npm ci
npm run dev
```

仅预览示例站时，在仓库根目录运行 `npm ci && npm run dev`。

## 模块选择

默认包含全部模块。创建时可用 `--only` 选择模块，首页始终保留。

```sh
# 首页、名片、摄影、音乐和文章
npm run create -- ../my-site --only=card,photos,music,blog

# 首页和题解
npm run create -- ../my-site --only=solutions

# 只保留首页
npm run create -- ../my-site --only=home
```

## 站点配置与内容管理

站点配置集中在 `site.config.js`。`sections` 决定导航顺序。文章和题解共用 `/blog/` 路由，分别由 `articles` 和 `solutions` 控制是否显示。

| 模块 | 配置项或文件路径 |
| --- | --- |
| `home` 首页（必选） | `site.config.js` 中的站名、头像、简介、壁纸、背景音乐、页脚署名和外链 |
| `card` 名片 | `card` 设置正反面和贴纸，`projects` 设置背面链接 |
| `photos` 摄影集 | `content/gallery.js` |
| `music` 唱片架 | `content/music.json`，本地音频放在 `src/audio/` |
| `games` 游戏墙 | `content/games.json`、`content/epic.json` |
| `blog` 文章 | `posts/*.md` 或 `posts/文章名/index.md` |
| `solutions` 题解 | `posts/solutions/平台/题号.md`，支持多种解法和原题链接 |

- **本地音频**：文件名（不含扩展名）须与曲目的 `title` 完全一致。例如，`"title": "山雀"` 对应 `src/audio/山雀.m4a`。该目录下的音频默认由 Git 忽略，使用远程构建时需单独提供音频文件。
- **图文文章**：建议将正文和配图保存在同一目录。例如，在 `posts/随笔/index.md` 中使用 `![配图](照片.jpg)` 引用同目录的图片。
- **界面语言**：支持简体中文、繁体中文、英语、日语、韩语、俄语、法语和德语。语言切换仅影响界面文本，文章、题解和曲目信息保留原文。

## 构建与发布

构建、测试与本地预览：

```sh
SITE_URL=https://example.org npm run check
npm run preview
```

静态托管使用 `npm run build` 构建，将 `dist/` 发布到域名根路径。`SITE_URL` 填写站点的正式地址。

## 许可与署名

© 2026 BeifengFlying · [许可证全文](LICENSE) · [第三方声明](NOTICE)

页脚默认使用 `name` 作为署名，也可通过 `copyright` 单独指定。`source` 用于设置与部署版本对应的源代码地址。
