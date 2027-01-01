// 图片比例通过宽高计算。id 决定永久链接，不随标题改变。
const photos = [
  { id: 'dawn', name: '拂晓', file: '/dawn.svg', width: 1600, height: 1000 },
]
export const images = photos.map(({ id, name, file, width, height }) => ({
  id, name, file, src: '/photos/' + id, title: name + ' · 摄影集', height: height * 1920 / width,
}))
