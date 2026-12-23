// 按 5-5 的最短列规则定位，保留 DOM 的时间顺序。
function layoutBookWaterfall(list) {
  const items = [...list.querySelectorAll('.article-item')]
  const cs = getComputedStyle(list)
  const padX = parseFloat(cs.paddingLeft)
  const padTop = parseFloat(cs.paddingTop)
  const width = list.clientWidth - padX * 2
  const phone = width < 600
  list.classList.toggle('is-narrow', phone)
  const gap = phone ? 12 : 20
  const n = phone ? 2 : width < 900 ? 3 : 4
  const w = (width - gap * (n - 1)) / n
  const heights = Array(n).fill(padTop) // 每列现在排到哪
  const cols = Array.from({ length: n }, () => [])

  // 1. 按时间顺序，每张放进当前最矮的一列（一样矮取左边）
  for (const el of items) {
    const isGradient = !!el.querySelector('.no-cover')
    const ratio = parseFloat(el.style.getPropertyValue('--r'))
    const h = Math.max(w * ratio, isGradient ? (phone ? 128 : 150) : 0)
    const c = heights.indexOf(Math.min(...heights))
    el.style.width = w + 'px'
    el.style.left = padX + c * (w + gap) + 'px'
    el.style.top = heights[c] + 'px'
    el.style.height = h + 'px'
    cols[c].push(el)
    heights[c] += h + gap
  }

  // 2. 底部对齐：每列在最底下三张里，拉长最靠下的渐变卡；没有渐变卡就拉最底下那张
  const bottom = Math.max(...heights)
  cols.forEach((col, c) => {
    const d = bottom - heights[c]
    if (d < 1 || !col.length) return
    const pick = [...col.slice(-3)].reverse().find(e => e.querySelector('.no-cover')) || col[col.length - 1]
    const i = col.indexOf(pick)
    pick.style.height = parseFloat(pick.style.height) + d + 'px'
    for (let k = i + 1; k < col.length; k++) col[k].style.top = parseFloat(col[k].style.top) + d + 'px'
  })
  list.style.height = bottom + 'px'
}

const list = document.querySelector('.book-waterfall')
layoutBookWaterfall(list)
let previousWidth
new ResizeObserver(([entry]) => {
  const width = entry.contentRect.width
  if (previousWidth === width) return
  previousWidth = width
  layoutBookWaterfall(list)
}).observe(list)
