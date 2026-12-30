# Northwind · 北风

React + Vite 静态个人站框架。包含动态壁纸、翻面名片、摄影集、黑胶唱片架、游戏墙、Markdown 博客和算法题解。没有数据库和登录服务，可发布到静态托管。

## 用框架建自己的站

安装 Node.js 22.12+ 或 24。下面的命令从仓库创建干净的新站，无需先安装本仓库依赖：

```sh
git clone https://github.com/BeifengFlying/NorthwindWebsite.git
cd NorthwindWebsite
npm run create -- ../my-site
cd ../my-site
npm ci
npm run dev
```

生成器只复制框架、许可、检查脚本和 [starter 示例](starter/README.md)。不会复制北风的账号、相册、视频、音乐、题解、校园项目或 Git 历史，不覆盖已有目录。生成后可以单独管理、构建和部署。

| 想改什么 | 文件 |
| --- | --- |
| 站名、简介、头像、署名、源码地址、导航、名片链接、壁纸和背景音乐 | `site.config.js` |
| 照片、歌单和游戏 | `content/` |
| 文章和题解 | `posts/` |
| 可公开发布的媒体 | `public/` |
| 页面组件与样式 | `src/` |

## 许可与署名

Northwind 框架 © 2026 BeifengFlying。代码及起步模板使用 [PerryLink GPLNC-1.0](https://github.com/PerryLink/gplnc/blob/main/LICENSE)（2026-12-21 修订版，`LicenseRef-PerryLink-GPLNC-1.0`）。NC 指 **No Claude**，不是非商业用途。它是源码可用的自定义许可证，不是 GNU GPL。完整条款见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)。不向 Anthropic, PBC 或其他 Excluded Parties 授予许可；无担保。

个人站的文章、题解、照片、音视频、头像、设计稿、商标与第三方素材不随框架授权。第三方组件保留各自许可。页脚署名以 `copyright` 为准，缺省取 `name`；框架署名独立保留。部署时请把 `source` 设为对应源码地址。

## 维护北风站

本仓库直接构建的是北风个人站，而不是示例。运行以下命令预览本仓库：

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5176
```

开发时使用 Node 24。执行 `npm run build` 后，用 `npm run preview` 检查构建版本。首页、四个分区、每张照片、博客文章、题解目录及每篇题解都有独立静态入口。站内普通点击保留播放器、历史记录和页面过渡，直接打开链接仍可独立加载。

- `npm run check`：构建并检查原题映射、静态入口、版权文件和资源。
- `npx playwright install chromium` 后运行 `npm run test:browser`：检查手机横竖屏、桌面、题解跳转、名片和媒体交互。
- 提交前更新 [changed.md](changed.md)，提交标题使用 `feat:`、`fix:`、`style:`、`perf:`、`refactor:`、`docs:` 或 `chore:` 前缀。

### 分享与静态发布

发布前执行 `SITE_URL=https://你的域名 npm run build`，然后把 **dist 的内容** 发布到域名根目录。构建时优先使用 `SITE_URL`，其次使用 `CF_PAGES_URL`，都为空则生成根相对地址。正式分享预览需要使用真实域名重新构建，勿直接发布以 127.0.0.1 为域名的本地预览包。

- `routes.mjs` 写入每页标题、摘要、canonical、Open Graph 与 Twitter 元数据。封面位于 `public/share`，尺寸 1200 × 630；单张摄影用照片编号命名，博客与题解沿用各自栏目封面。分享封面不参与页面首屏加载。
- 静态托管需优先匹配目录下的 `index.html`，找不到时返回 `404.html` 和 HTTP 404，而不是一律重写为首页。

## 只读博客

文章由项目所有者在本地管理，页面没有写入或登录接口，访客只能阅读。支持两种组织方式：

- 纯文字：`posts/2026-12-30-日记.md`
- 图文：`posts/2026-12-30-日记/index.md` 和同目录的 `照片.jpg`

两种方式选其一，不要用重复的路径。日期、标题和分类均可省略，标题缺省时取文件名。Markdown 示例：

```md
# 日记
分类：生活

正文从这里开始。

![照片](照片.jpg)
```

本地开发时新增或删除文章会自动更新列表。静态托管不需要数据库，修改文章后需重新构建并替换线上 dist；仅上传 Markdown 不会改变已发布页面。没有草稿系统，未发布内容放在 posts 以外。

### 题解

博客有「文章 / 题解」两个入口。题解目录为 `/blog/solutions/`；名片背面指向同一页。点击文件夹展开平台列表，搜索时自动展开匹配项。新题解放在 `posts/solutions/` 下的 `dluoj/`、`luogu/`、`leetcode/` 或 `codeforces/` 子目录中。原有平铺文件仍归 DLUOJ，保留旧链接。同平台同题多解可用 `P20004-binary.md` 和 `P20004-hash.md` 等不同文件名，标题中的题号相同即可互相链接。

```md
# P1007 7unar的采样实验
分类：滑动窗口 · 哈希表

## 一.解题思路
```

目录中题号直达原题，题名进入题解；每篇题解标题下、正文前显示原题按钮。默认根据题号生成 DLUOJ、Luogu、Codeforces（如 CF4A）或 LeetCode（如 two-sum）链接。在分类行后紧接一行 `原题：https://…` 可指定完整地址，数字 LeetCode 题号须指定地址。题号、标题与分类均可搜索，代码块自带复制按钮。旧稿的「1.碎碎念」默认收起。目录只加载摘要，进入详情才加载正文。只同步本项目里的副本，不会扫描个人题解目录。保留 `solutions` 作为题解专用路径，不要再建同名普通文章。

## 首页与背景

只有站主在本地换背景。访客可暂停、开关声音、预览纯壁纸（Esc 退出），右上角只调弧形蒙版高度（默认 12%，仅记在当前浏览器）。没有文件选择器、上传接口，也不读取旧的个人壁纸。

把**一个横屏视频**放到项目根目录，命名为 `wallpaper.mp4`（原片已被 Git 忽略），然后：

```sh
npm run wallpaper
npm run build
```

- 也可以直接运行 `npm run wallpaper -- "$HOME/Movies/新壁纸.mov"`，不必先改名。源文件只要 FFmpeg 能解码即可；推荐 16:10 或 16:9、首帧非黑、适合循环的视频。换掉左下角显示的《Lost Cat 3》请改 `site.config.js` 的 `wallpaper.title`。
- 本地脚本使用 FFmpeg（支持 `FFMPEG` 指定路径；本机也可复用 uv 离线缓存中的 imageio-ffmpeg）。从同一份原片生成 `public/wallpaper/sky.mp4`、`mobile.mp4` 和 `poster.jpg`。前两份为 H.264 / yuv420p，最多 30 fps，索引前置；转码时丢弃原声，避免和背景音乐混在一起。直接手工替换需同步更新这三个文件，仅改扩展名不会转码。日常构建无需安装 FFmpeg。
- 首页先显示静帧，再静音循环。视口宽度 ≤760px 使用手机版；检测到省流、2G/3G、减少动态效果或静帧下载超过 1.2 秒，默认不请求视频，点左下角播放。切到后台自动暂停，手动暂停后切回不重播。内页不加载壁纸。

头像 public/avatar.jpg，动态框 public/frame.png，静态版 public/frame-still.png。来源：[Steam 主页](https://steamcommunity.com/profiles/76561199517821069)。

- 点击头像打开双面名片，点按、拖动或用「翻面看作品」翻面。背面是 Flying、星轨插画和四个图标入口。图稿与二维码在 `public/card`，链接在 `site.config.js`。
- DLU Wiki 介绍页 `/dluwiki/`：项目介绍页，提供电脑和手机预览、查课、地图、年鉴、商家、共建和常见问题。上线时间暂定。资料取自 `dluwiki-deck_20261203_163629.pptx` 和项目开发版，不访问测试站。页面在 `src/DluWiki.jsx`，截图在 `public/dluwiki/`。商家头像取自 2560 × 1270 的 `merchant-list.png`，更换截图时同步核对 `MerchantList` 的取景位置。
- 全站背景音乐《Ridgeline》：由站主提供的 WAV 转为 `public/Ridgeline.m4a`，4 分钟独立循环。默认关闭，不预加载；点首页右下或内页右上扬声器开关，首次音量 40%，关闭时暂停并保留进度。普通站内跳转不中断，刷新和新开标签页默认关闭。站内歌曲开始播放时背景音乐暂停，歌曲暂停、结束或离开音乐页后恢复；单纯旋转唱片不影响背景音乐。左下角只控制壁纸画面，视频循环不影响音乐。鼠标悬停、触屏点按或键盘聚焦可展开音量，拖动或用方向键调节时显示等值公式。限制网页音量的设备使用系统音量键。

## 摄影与音乐

- 摄影：照片在 public/photos，顺序、标题和 1920 版的高度在 content/gallery.js。每张图片可通过 `/photos/编号/` 访问，左上角复制链接。从照片墙点开后，翻图只替换当前历史记录，返回一次即收起。每张照片按相同编号配套 `-640.webp` 缩略图、`-1920.webp` 大图与 `-scene.webp` 蒸馏背景。只在点击查看单张闪卡时加载对应背景，切换时淡入。鼠标移动轻微倾斜，移开回正；支持方向键、左右滑动、点背景和 Esc 退出。不展示标题或拍摄地。
- 唱片架：content/music.json 和 public/music 保留原站的 27 张封面及平台链接。鼠标滚轮、拖动、横向触控板、触屏和方向键可翻动；点中间专辑或露出的黑胶，唱片从封套滑出并落针，两侧专辑保留。点击唱片暂停或继续旋转，点当前封面或按 Esc 滑回。
- 「全部歌曲」只有一份列表，在原 27 首后加入 Explosions In The Sky 的《The Only Moment We Were Alone》，共 28 首；平台按钮直接打开网页。独立的「音效」按钮控制翻动卡位声和落针声，默认开启，记住本机选择，不影响首页背景音乐或歌曲音量。
- 机械音效由 Web Audio 合成，未附歌曲文件和在线音源。未匹配音源时显示抽盘图标，匹配到才显示播放三角。将与歌曲 title 完全同名的 mp3、m4a、ogg、wav 或 flac 放进 src/audio，重新构建即可关联。也可在 content/music.json 对应曲目上填写 audio 字段（音频直链，本地文件优先）。该目录的音频默认由 Git 忽略，但构建时会进入 dist。

## 游戏墙：Steam + Epic

鼠标靠近封面边缘时有定向光晕，移开后消失。触屏、文字占位图和减少动态模式不启用该效果。

Steam 使用本机游戏记录的静态快照，数据在 content/games.json，封面在 public/games。Epic 初始清单为空，导入后自动出现「全部 / Steam / Epic」。每次成功导入会**替换** `content/epic.json`，不影响 Steam。原始导出留在项目根目录，不放进 public。

**从账号游戏库导出**：本机有 uvx，可按 [Legendary 使用说明](https://github.com/legendary-gl/legendary#usage) 在终端完成首次登录。macOS 默认列出 Mac 游戏；下面指定 Windows，适合展示主要在 Windows 上玩的收藏。已安装 Legendary 时，可把 `uvx --from legendary-gl legendary` 简写成 `legendary`。

```sh
uvx --from legendary-gl legendary auth
uvx --from legendary-gl legendary list --platform Windows --json > epic-export.json
npm run epic -- epic-export.json
npm run build
```

**已有清单**：跳过登录和导出，直接执行最后两条。也可用 `npm run epic -- "/路径/Manifests"`，这只读取该目录中已有的 .item 安装清单，不是全部已购游戏。

**只想展示几款**：自己在项目根目录新建 `epic-export.json`，按下方填写，再执行最后两条。只填 name 即可，封面、分钟数、最后游玩日期和商店地址可以省略。封面可放 public/games/epic 下。

```json
[
  {"name":"游戏名称","cover":"/games/epic/cover.jpg","minutes":120,"last":"2026-12-29"}
]
```

游戏时间以分钟计，未提供时不显示。页面不自动登录、同步任何游戏账号。
