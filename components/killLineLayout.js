/**
 * 斩杀线图的标签排版（纯函数，无 DOM 依赖）。
 *
 * 每个点最多 80 个候选位置（上下各 10 层台阶 × 左右两侧 × 2 档横向错位），
 * 先按「不重叠 → 贴近圆点 → 首选一侧」排一轮，再做几轮重排；
 * 仍然挤不开的标签降级为紧凑模式（只显示模型名、不显示能力/成本副行），
 * 由模板按 compact 标记决定要不要渲染 <small>。
 */

const PREFERRED_SIDE_BIAS = 90
const STEP_HEIGHT = 46
const LADDER_DEPTH = 9
const SIDE_GAP = 20
/** 横向错位阶梯：密集区里允许标签沿水平方向滑开，避免只能叠在圆点正上方/正下方 */
const STAGGER_STEPS = [0, 44]
/** 按字符类型估宽：CJK / 全角按一个汉字宽，其余按拉丁字符宽 */
const latinWidth = name => [...String(name || '')].reduce((total, char) => (
  total + (/[\u3000-\u9fff\uff00-\uffef]/.test(char) ? 20 : 11)
), 0)

const intersects = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top

function buildCandidates(point, plotWidth, { compact = false } = {}) {
  const estimatedWidth = latinWidth(point.name)
  const baseWidth = Math.min(380, Math.max(150, estimatedWidth))
  const preferredSide = point.x > plotWidth * 0.67 ? 'left' : 'right'
  const sides = [preferredSide, preferredSide === 'left' ? 'right' : 'left']
  const depth = compact ? 6 : LADDER_DEPTH
  const offsets = []
  for (let step = 0; step <= depth; step += 1) {
    offsets.push(-24 - step * STEP_HEIGHT)
    offsets.push(42 + step * STEP_HEIGHT)
  }
  return offsets.flatMap(offsetY => sides.flatMap(side => STAGGER_STEPS.map(stagger => {
    const gap = SIDE_GAP + stagger
    // 宽度按该侧剩余空间收窄，避免贴边被裁
    const room = side === 'left' ? point.x - gap + 4 : plotWidth - point.x - gap - 4
    const labelWidth = Math.max(140, Math.min(baseWidth, room))
    const lines = Math.ceil(estimatedWidth / labelWidth)
    const labelHeight = lines * 24 + (compact ? 8 : 28)
    const left = side === 'left' ? point.x - gap - labelWidth : point.x + gap
    return {
      side,
      preferredSide,
      offsetY,
      stagger,
      gap,
      labelWidth,
      left,
      right: left + labelWidth,
      top: point.y + offsetY,
      bottom: point.y + offsetY + labelHeight,
    }
  })))
}

const inBounds = (candidate, plotWidth, plotHeight) =>
  candidate.left >= -5 && candidate.right <= plotWidth + 5 && candidate.top >= -3 && candidate.bottom <= plotHeight + 3

function costOf(candidate, others) {
  let collisions = 0
  for (const other of others) if (intersects(candidate, other)) collisions += 1
  return collisions * 1000
    + Math.abs(candidate.offsetY) * 0.6
    + candidate.stagger * 0.8
    + (candidate.side === candidate.preferredSide ? 0 : PREFERRED_SIDE_BIAS)
}

/** 给单个标签挑位置；others 是其他人的当前占位 */
function place(item, others) {
  let best = item.placement
  let bestCost = best ? costOf(best, others) : Number.POSITIVE_INFINITY
  for (const candidate of item.pool) {
    const cost = costOf(candidate, others)
    if (cost < bestCost) {
      best = candidate
      bestCost = cost
    }
  }
  item.placement = best
}

const collisionsFor = (item, items) =>
  items.reduce((total, other) => (other === item ? total : total + (intersects(item.placement, other.placement) ? 1 : 0)), 0)

function relax(items, passes) {
  for (let pass = 0; pass < passes; pass += 1) {
    const order = items
      .map(item => ({ item, hits: collisionsFor(item, items) }))
      .sort((a, b) => b.hits - a.hits)
    let improved = false
    for (const { item, hits } of order) {
      if (!hits) continue
      const others = items.filter(other => other !== item).map(other => other.placement)
      const before = costOf(item.placement, others)
      place(item, others)
      if (costOf(item.placement, others) < before) improved = true
    }
    if (!improved) break
  }
}

const pickPool = (point, plotWidth, plotHeight, compact) => {
  const candidates = buildCandidates(point, plotWidth, { compact })
  const inRange = candidates.filter(candidate => inBounds(candidate, plotWidth, plotHeight))
  return inRange.length ? inRange : candidates
}

/**
 * @param {Array} points 每个点需带 name / x / y
 * @param {{plotWidth: number, plotHeight: number, passes?: number}} options
 * @returns {Array} 原顺序不变，附加 labelWidth / labelX / labelY / labelSide / compact
 */
export function layoutLabels(points, { plotWidth, plotHeight, passes = 3 }) {
  const items = points.map(point => {
    const pool = pickPool(point, plotWidth, plotHeight, false)
    const [first] = [...pool].sort((a, b) => costOf(a, []) - costOf(b, []))
    return { point, pool, placement: first, compact: false }
  })

  relax(items, passes)

  // 还是挤不开的，收成紧凑标签再排一次
  const crowded = items.filter(item => collisionsFor(item, items) > 0)
  if (crowded.length) {
    for (const item of crowded) {
      item.pool = pickPool(item.point, plotWidth, plotHeight, true)
      item.compact = true
      place(item, items.filter(other => other !== item).map(other => other.placement))
    }
    relax(items, 2)
  }

  return points.map((point, index) => {
    const { placement, compact } = items[index]
    return {
      ...point,
      labelWidth: Math.round(placement.labelWidth),
      labelX: placement.side === 'left' ? -placement.gap : placement.gap,
      labelY: placement.offsetY,
      labelSide: placement.side,
      compact,
    }
  })
}
