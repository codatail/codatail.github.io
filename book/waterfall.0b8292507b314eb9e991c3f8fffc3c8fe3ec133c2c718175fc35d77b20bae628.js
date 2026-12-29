// 第 6 批瀑布流参考实现：影评页、书评页共用。
// 两条规矩同时成立：1. 每列底边对齐；2. 不把某一张图拉长。
// 做法：最后几张挑最齐的放法；这一列有渐变卡，差多少都由最靠下的渐变卡补；
//       没有渐变卡，就把很小的差距平摊到整列每张卡上（看不出来）。
// 只有排满的页要求对齐。最后一页没排满时图片一律不动；不到 3 行就完全按原样排，色块也不拉。
const PAGE_SIZE = 28 // 和模板里每页的篇数一致
function layoutWaterfall(list) {
  const items = [...list.querySelectorAll('.article-item')]
  if (!items.length) return
  const cs = getComputedStyle(list)
  const padX = parseFloat(cs.paddingLeft)
  const padTop = parseFloat(cs.paddingTop)
  const width = list.clientWidth - padX * 2
  const phone = width < 600
  list.classList.toggle('is-narrow', phone)
  const gap = phone ? 12 : 20
  const n = phone ? 2 : width < 900 ? 3 : 4
  const w = (width - gap * (n - 1)) / n
  const minFlat = phone ? 128 : 150
  const cards = items.map(el => {
    const flat = !!el.querySelector('.no-cover')
    return { el, flat, h: Math.max(w * parseFloat(el.style.getPropertyValue('--r')), flat ? minFlat : 0) }
  })

  // 1. 按时间顺序，每张放进当前最矮的一列（一样矮取左边）。at[k] = 第 k 张在第几列
  const at = []
  const H0 = Array(n).fill(0)
  for (const c of cards) {
    let k = 0
    for (let i = 1; i < n; i++) if (H0[i] < H0[k] - 0.01) k = i
    at.push(k); H0[k] += c.h + gap
  }

  // 一种放法的页底位置和代价：没有渐变卡的列要平摊多少，占大头；渐变卡拉多长，占小头
  const measure = at => {
    const S = Array(n).fill(0), N = Array(n).fill(0), last = Array.from({ length: n }, () => [])
    cards.forEach((c, k) => { const i = at[k]; S[i] += c.h; N[i]++; last[i].push(c) })
    // 这一列最靠下的渐变卡；优先用最底下三张里的，更靠上的也能用，但代价高
    const flat = last.map(l => l.findLast(c => c.flat))
    const high = last.map((l, i) => !!flat[i] && l.indexOf(flat[i]) < l.length - 3)
    const full = S.map((v, i) => v + (N[i] - 1) * gap)
    const solid = full.filter((_, i) => !flat[i])
    // 页底：没有渐变卡的列取中间值，各让一点；有渐变卡的列不够长就往下推
    let bottom = solid.length ? (Math.max(...solid) + Math.min(...solid)) / 2 : 0
    full.forEach((v, i) => { if (flat[i]) bottom = Math.max(bottom, v - (solid.length ? flat[i].h - Math.max(minFlat, w * 0.6) : 0)) })
    let cost = 0
    for (let i = 0; i < n; i++) {
      const d = bottom - full[i]
      if (flat[i]) cost += (high[i] ? 0.004 + (d / w) ** 2 * 0.01 : 0) + (d / w) ** 2 * 0.0002 + Math.max(0, (flat[i].h + d) / w - 3) ** 2 * 0.002
      else cost += (d / S[i]) ** 2 * 10
    }
    return { S, full, flat, bottom, cost }
  }

  // 2. 最后几张（第一行除外）试遍所有放法，挑代价最小的
  const few = cards.length < n * 3
  const TAIL = few ? 0 : Math.max(0, Math.min(phone ? 10 : n === 3 ? 8 : 6, cards.length - n))
  const from = cards.length - TAIL
  let best = measure(at), pick = at
  for (let code = 0; code < n ** TAIL; code++) {
    const a = at.slice(0, from)
    for (let t = 0, x = code; t < TAIL; t++, x = Math.floor(x / n)) a.push(x % n)
    const m = measure(a)
    if (m.cost < best.cost) { best = m; pick = a }
  }
  // 还差得多，就在整页里交换时间相近的两张（第一行不动），直到不能更齐
  for (let round = 0; round < 6 && !few; round++) {
    let better = null
    for (let i = n; i < cards.length; i++) for (let j = i + 1; j < Math.min(cards.length, i + 8); j++) {
      if (pick[i] === pick[j]) continue
      const a = pick.slice(); a[i] = pick[j]; a[j] = pick[i]
      const m = measure(a)
      if (m.cost < (better || best).cost * 0.9) better = Object.assign(m, { a })
    }
    if (!better) break
    best = better; pick = better.a
  }

  // 3. 定位：排满的页，每列都补到同一条底边
  const tops = Array(n).fill(padTop)
  cards.forEach((c, k) => {
    const i = pick[k], flat = best.flat[i], d = best.bottom - best.full[i]
    const h = few ? c.h
      : flat ? (c === flat ? c.h + d : c.h)
      : cards.length < PAGE_SIZE ? c.h : c.h * (1 + d / best.S[i])
    Object.assign(c.el.style, { width: w + 'px', left: padX + i * (w + gap) + 'px', top: tops[i] + 'px', height: h + 'px' })
    tops[i] += h + gap
  })
  list.style.height = Math.max(...tops) + 'px'
}

const list = document.querySelector('.book-waterfall')
layoutWaterfall(list)
let previousWidth
new ResizeObserver(([entry]) => {
  const width = entry.contentRect.width
  if (previousWidth === width) return
  previousWidth = width
  layoutWaterfall(list)
}).observe(list)
