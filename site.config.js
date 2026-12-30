export default {
  name: '北风',
  copyright: '北风（BeifengFlying）',
  source: 'https://github.com/BeifengFlying/NorthwindWebsite',
  brand: 'Northwind',
  bio: '写写代码，拍拍照片，偶尔发呆',
  avatar: '/avatar.jpg',
  frame: { animated: '/frame.png', still: '/frame-still.png' },
  github: 'https://github.com/BeifengFlying',
  steam: 'https://steamcommunity.com/profiles/76561199517821069',
  steamName: '北风flying',
  gameNote: 'Steam 本机游玩记录 · 2026.12.29 快照',
  wallpaper: {
    title: 'Lost Cat 3', poster: '/wallpaper/poster.jpg',
    video: '/wallpaper/sky.mp4', mobile: '/wallpaper/mobile.mp4',
  },
  soundtrack: { title: 'Ridgeline', src: '/Ridgeline.m4a' },
  card: {
    sticker: '/card/flying-wordmark-sticker.svg',
    front: '/card/flying-card-front.svg', back: '/card/flying-card-back.svg', qr: '/card/github.webp',
    alt: '北风 · 计算机科学与技术。算法、摄影、视频剪辑与网页开发，使用 C++、Python、HTML/CSS 和 JavaScript。',
  },
  projects: [
    ['CourseWatch', '/coursewatch/', 'calendar'],
    ['DLU Wiki', '/dluwiki/', 'book'],
    ['题解合集', '/blog/solutions/', 'code'],
    ['算法社', 'https://oj.mcsog.top', 'award'],
  ],
  sections: ['photos', 'music', 'games', 'blog'],
  share: '/share/home.jpg',
  solutions: true,
  extraPages: {
    dluwiki: {
      component: 'DluWiki', className: 'wiki-site', ownHeader: true,
      title: 'DLU Wiki · 大理大学校园百科', description: '大理大学校园百科 DLU Wiki 的开发版界面及词条示例。',
    },
  },
}
