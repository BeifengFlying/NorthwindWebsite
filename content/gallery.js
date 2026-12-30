// Stable IDs are used by the wall, shared links and the static build.
export const images = [
  ['1285', 1440, '雪山'], ['1105', 2560, '静谧时分'], ['1480', 1440, '余晖'],
  ['1244', 703, '远山'], ['1324', 2511, '暮色'], ['1385', 1079, '辽阔'], ['1174', 2570, '光影之间'],
].map(([suffix, height, name]) => {
  const id = '178526147' + suffix
  return { id, name, title: name + ' · 摄影集', height, src: '/photos/' + id }
})
