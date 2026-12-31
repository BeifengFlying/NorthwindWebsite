# Northwind

Northwind 是基于 React 和 Vite 的可定制个人主页框架。站点可按需选用名片、摄影集、唱片架、游戏墙、文章和题解模块。个人资料、首页背景与导航通过配置文件管理，文章和题解使用 Markdown 编写。构建产物为静态文件，无需数据库或后端服务。

框架采用 [PerryLink GPLNC-1.0](LICENSE) 许可证，其中 **NC 表示 No Claude**，并非 Non-Commercial。示例站中的个人文章、题解、照片、音视频及第三方素材不在该许可范围内。

[在线示例](https://beifengflying.pages.dev/) · [配置指南](starter/README.md) · [维护文档](docs/maintenance.md) · [更新日志](changed.md)

![北风个人站首页](docs/screenshots/home.jpg)

## 快速开始

推荐使用 Node.js 22.12+ 或 24，包管理器为 npm。

### 创建独立站点

以下命令在仓库的同级目录创建 `my-site`。目标目录必须尚未存在。

```sh
git clone https://github.com/BeifengFlying/NorthwindWebsite.git
cd NorthwindWebsite
npm run create -- ../my-site
cd ../my-site
npm ci
npm run dev
```

启动后，访问终端输出的本地地址。后续配置、开发和构建均在 `my-site` 目录中进行。

### 预览仓库中的个人站

如需预览上图所示的站点，克隆仓库后直接在 `NorthwindWebsite` 根目录执行以下命令，无需运行 `npm run create`。

```sh
npm ci
npm run dev
```

## 模块选择

默认创建包含全部模块的站点。首页始终保留，其余模块可通过 `--only` 指定，多个模块名以英文逗号分隔。以下命令任选其一，替换创建步骤中的 `npm run create` 命令。

```sh
# 首页、名片、摄影、音乐和文章，不安装游戏墙和题解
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

## 页面截图

| 手机导航 | 题解目录 | 代码高亮 |
| :---: | :---: | :---: |
| ![手机导航](docs/screenshots/mobile.jpg) | ![题解目录](docs/screenshots/solutions.jpg) | ![代码高亮](docs/screenshots/code.jpg) |

<details>
<summary>名片背面与贴纸</summary>

![名片背面与贴纸](docs/screenshots/card.jpg)

</details>

## 构建与发布

将 `SITE_URL` 设为站点的正式访问地址。以下命令依次执行生产构建、自动化测试和本地预览：

```sh
SITE_URL=https://example.org npm run check
npm run preview
```

使用静态托管平台时，将构建命令设为 `npm run build`，发布目录设为 `dist/`，并在构建环境中配置 `SITE_URL`。站点应部署在域名根路径下。

## 许可与署名

© 2026 BeifengFlying · [许可证全文](LICENSE) · [第三方声明](NOTICE)

页脚默认使用 `name` 作为署名，也可通过 `copyright` 单独指定。`source` 用于设置与部署版本对应的源代码地址。
