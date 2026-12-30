export const platforms = [
  { id: 'dluoj', name: 'DLUOJ', sub: 'DLUOJ 题集', color: '#ff8a3d', back: '#d76123' },
  { id: 'luogu', name: 'Luogu', sub: 'Luogu 题集', color: '#7c9dff', back: '#5575d3' },
  { id: 'leetcode', name: 'LeetCode', sub: '面试与数据结构', color: '#c9ef54', back: '#91b83b' },
  { id: 'codeforces', name: 'Codeforces', sub: '竞赛编程', color: '#ec77b7', back: '#b34f85' },
]

export function problemLink(platform, problem, explicit) {
  if (explicit) {
    const url = new URL(explicit)
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href
  } else {
    const id = encodeURIComponent(problem)
    if (platform === 'dluoj') return 'https://oj.mcsog.top/p/' + id
    if (platform === 'luogu') return 'https://www.luogu.com.cn/problem/' + id
    if (platform === 'codeforces') {
      const match = /^(?:CF)?(\d+)[-_.]?([a-z]\d*)$/i.exec(problem)
      if (match) return 'https://codeforces.com/problemset/problem/' + match[1] + '/' + match[2].toUpperCase()
    }
    if (platform === 'leetcode' && /^[a-z][a-z0-9-]*$/.test(problem))
      return 'https://leetcode.cn/problems/' + id + '/'
  }
  throw Error(platform + ' ' + problem + '：请在标题或分类下一行填写「原题：https://…」')
}
