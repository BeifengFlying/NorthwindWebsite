# 本地部署

使用 Node.js 22.12+ 或 24。在新站根目录运行：

```sh
npm ci
npm run dev
```

## 站点配置

以下内容按实际安装的模块填写。未安装的模块需从原仓库重新生成或补齐文件。语言菜单只切换界面文案，文章、题解和个人资料不变。

1. 修改 `site.config.js` 中的 `name`、`brand`、`bio` 和 `avatar`。头像、壁纸等文件放入 `public/`，在配置中写成 `/avatar.jpg` 等根路径。无须注册账号或申请 API。
2. `github`、`steam`、`source` 分别为个人主页和**当前站点对应源码**，为空时隐藏。页脚默认取当前年份和 `name`，可单独设置 `copyright`。填写你的站点源码地址，发布时保留框架的版权、许可与声明。
3. `sections` 控制已安装栏目的顺序和静态入口。关闭文章或题解，将 `articles` 或 `solutions` 设为 `false`；两项都不需要时从 `sections` 移除 `blog`。`card: false` 关闭名片。`projects` 配置名片链接，最多四个，每项为 [标题, 地址, 图标]，图标选 calendar、book、code、award。可省略自定义名片图，默认由姓名、头像和简介生成。停用栏目不等于保密，别把私有文件放进项目。
4. 在 `content/gallery.js` 写照片 id、标题、本地图片地址和实际宽高；在 `content/music.json` 写歌曲标题、歌手、封面，可加 `album`、`audio`、`webUrl`、`label`。没有音频时只展示黑胶动画。游戏放在 `content/games.json`，Steam 的 id 是商店编号，cover 为空字符串则显示文字封面，minutes 为分钟数，last 为自 Unix 纪元以来的天数。上述列表均可留空。
5. 静态背景只需 `wallpaper.poster`。需要视频时，安装 FFmpeg，运行 `npm run wallpaper -- /path/to/video.mp4`，再设置 `wallpaper: { title: '天空', poster: '/wallpaper/poster.jpg', video: '/wallpaper/sky.mp4', mobile: '/wallpaper/mobile.mp4' }`。背景音乐独立配置 `soundtrack: { title: '曲名', src: '/bg.m4a' }`，默认不播放。同一标签页离站再返回时恢复进度和音量，手动关闭后保持暂停。

## 文章与题解

行内和独立公式分别使用 `$…# 本地部署

先安装 Node.js 22 或 24。在新站根目录运行：

```sh
npm ci
npm run dev
```

## 站点配置

1. 修改 `site.config.js` 中的 `name`、`brand`、`bio` 和 `avatar`。头像、壁纸等文件放入 `public/`，在配置中写成 `/avatar.jpg` 等根路径。无须注册账号或申请 API。
2. `github`、`steam`、`source` 分别为个人主页和**当前站点对应源码**，为空时隐藏。页脚默认取当前年份和 `name`，可单独设置 `copyright`。填写你的站点源码地址，发布时保留框架的版权、许可与声明。
3. `sections` 控制已安装栏目的顺序和静态入口。关闭文章或题解，将 `articles` 或 `solutions` 设为 `false`；两项都不需要时从 `sections` 移除 `blog`。`card: false` 关闭名片。`projects` 配置名片链接，最多四个，每项为 [标题, 地址, 图标]，图标选 calendar、book、code、award。可省略自定义名片图，默认由姓名、头像和简介生成。停用栏目不等于保密，别把私有文件放进项目。
4. 在 `content/gallery.js` 写照片 id、标题、本地图片地址和实际宽高；在 `content/music.json` 写歌曲标题、歌手、封面，可加 `album`、`audio`、`webUrl`、`label`。没有音频时只展示黑胶动画。游戏放在 `content/games.json`，Steam 的 id 是商店编号，cover 为空字符串则显示文字封面，minutes 为分钟数，last 为自 Unix 纪元以来的天数。上述列表均可留空。
5. 静态背景只需 `wallpaper.poster`。需要视频时，安装 FFmpeg，运行 `npm run wallpaper -- /path/to/video.mp4`，再设置 `wallpaper: { title: '天空', poster: '/wallpaper/poster.jpg', video: '/wallpaper/sky.mp4', mobile: '/wallpaper/mobile.mp4' }`。背景音乐独立配置 `soundtrack: { title: '曲名', src: '/bg.m4a' }`，默认不播放。同一标签页离站再返回时恢复进度和音量，手动关闭后保持暂停。

## 文章与题解

 和 `$…$`。代码块使用 VS Code Dark+ 语法高亮、彩色括号和行号。请在围栏上标明语言，如 `cpp`、`c++`、`js`、`python`。行号不会复制到剪贴板。

名片背面可在 `site.config.js` 设置 `card: { sticker: '/sticker.svg' }`，使用透明背景的横向贴纸，推荐宽高比 600:220，背板上不要重复印字。

- 普通文章：`posts/2026-01-01-标题.md`，或 `posts/标题/index.md` 与图片放一起，使用相对文件名引用。删除示例 `hello.md` 即可。
- 题解：`posts/solutions/<平台>/<文件名>.md`。首行 `# 题号 题名`，紧接着可写 `分类：算法`、`原题：https://…`，之后空一行再写正文。文件名用于站内路径，首行题号用于站外原题。不同解法使用不同文件名和相同题号。
- 自动识别 dluoj（P1007）、luogu（P1001）、codeforces（CF4A）、leetcode（two-sum）。LeetCode 用数字题号时填写完整原题网址。显式网址优先。改动后重新构建。

## 检查与发布

```sh
SITE_URL=https://example.org npm run check
npm run preview
# 另可运行浏览器测试
npx playwright install chromium
npm run test:browser
```

部署到域名根目录，构建命令 `npm run build`，发布目录 `dist`。设置 `SITE_URL` 为站点源地址，`share` 可指定分享封面。请保留目录索引和真正的 404 响应。修改前端框架后，更新对应源码和变更记录。

## 许可

Northwind 框架 © 2026 BeifengFlying。采用 [PerryLink GPLNC-1.0](https://github.com/PerryLink/gplnc/blob/main/LICENSE)（2026-12-21 版，`LicenseRef-PerryLink-GPLNC-1.0`），NC 指 No Claude。见 [LICENSE](LICENSE) 和 [NOTICE](NOTICE)。不向 Anthropic, PBC 或其他 Excluded Parties 授予许可；无担保。第三方依赖遵循各自许可。
