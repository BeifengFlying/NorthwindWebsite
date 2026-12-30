# Northwind

[北风的个人站](https://beifengflying.pages.dev/) · [配置说明](starter/README.md) · [维护记录](docs/maintenance.md) · [更新日志](changed.md)

用 React 和 Vite 写的静态个人主页。点击头像可以翻名片，背面的贴纸可以撕下来。照片、歌单、游戏、文章和题解各自独立，按需安装。

![北风个人站首页](docs/screenshots/home.jpg)

## 本地部署

使用 Node.js 22.12+ 或 24。生成目录必须是新目录。

```sh
git clone https://github.com/BeifengFlying/NorthwindWebsite.git
cd NorthwindWebsite
npm run create -- ../my-site
cd ../my-site
npm ci
npm run dev
```

`my-site` 使用示例内容，不包含北风的个人资料、DLU Wiki 和 CourseWatch。要在本地预览上图中的个人站，直接在 `NorthwindWebsite` 目录运行 `npm ci` 和 `npm run dev`。

## 模块选择

默认安装全部通用模块。只需要其中几项时，将上面的 `npm run create` 换成下面一条：

```sh
# 首页、名片、摄影、音乐和文章，不安装游戏墙和题解
npm run create -- ../my-site --only=card,photos,music,blog

# 首页和题解
npm run create -- ../my-site --only=solutions

# 只保留首页
npm run create -- ../my-site --only=home
```

| 模块 | 配置与内容 |
| --- | --- |
| `home` 首页（必选） | `site.config.js` 中的站名、头像、简介、壁纸、背景音乐、页脚署名和外链 |
| `card` 名片 | `card` 设置正反面和贴纸，`projects` 设置背面链接 |
| `photos` 摄影集 | `content/gallery.js` |
| `music` 唱片架 | `content/music.json`，本地音频放在 `src/audio/` |
| `games` 游戏墙 | `content/games.json`、`content/epic.json` |
| `blog` 文章 | `posts/*.md` 或 `posts/文章名/index.md` |
| `solutions` 题解 | `posts/solutions/平台/题号.md`，支持多种解法和原题链接 |

导航顺序由 `sections` 决定。文章和题解共用 `blog` 路由，可分别通过 `articles`、`solutions` 关闭。背景音乐与唱片架互相独立。

界面支持简体中文、繁體中文、English、日本語、한국어、Русский、Français 和 Deutsch。文章、题解、歌名等内容按原文显示。

## 页面截图

以下截图来自北风个人站的本地构建。

| 手机导航 | 题解目录 | 代码高亮 |
| :---: | :---: | :---: |
| ![手机导航](docs/screenshots/mobile.jpg) | ![题解目录](docs/screenshots/solutions.jpg) | ![代码高亮](docs/screenshots/code.jpg) |

<details>
<summary>名片背面与贴纸</summary>

![名片背面与贴纸](docs/screenshots/card.jpg)

</details>

## 构建与发布

```sh
SITE_URL=https://example.org npm run check
npm run preview
```

将 `SITE_URL` 改为实际站点地址。静态托管的构建命令为 `npm run build`，发布目录为 `dist/`，部署到域名根目录。

## 许可与署名

© 2026 BeifengFlying · [PerryLink GPLNC-1.0](LICENSE)（NC 指 No Claude）· [NOTICE](NOTICE)

框架许可不包含个人文章、题解、照片、音视频及第三方素材。页脚默认使用 `name`，也可用 `copyright` 单独指定署名。`source` 填写部署版本的源码地址。
