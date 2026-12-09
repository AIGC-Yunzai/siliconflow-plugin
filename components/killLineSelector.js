/**
 * 斩杀线图的选点逻辑（纯函数，不依赖 Yunzai 运行时，便于单独验证）。
 *
 * 步骤（与正文 1)~7) 及各 6.x 子步骤对应）：
 * 1) 候选范围：排除 (Non-reasoning)，排除能力低于 MIN_INTELLIGENCE 的模型（锚点例外）；
 * 2) 线内档位：按模型线分组，两个计数档（最强档 + 能力次高那个版本的最强档）+ 一个免费的最划算档；
 * 3) 厂商内支配：同厂商「更贵且更弱」的型号不参与补位（四大家与家族视图除外）；
 * 4) 角点：全局能力最高、优选区能力最高、归一化最靠左上，三者必入图；
 * 5) 厂商保底：能力达标的厂商按「最靠左上」排序取前 BRAND_GUARANTEE 家；
 * 6) 基础名额：左上/右上交替补位，只数非优选区的点，单厂商不超过 VENDOR_CAP；
 * 6.3) 优选区追加：能力 ≥ 锚点且成本 ≤ 锚点的点全部入图，不占基础名额、不受线内两档与厂商上限约束；
 * 6.5) 覆盖率补位：四大家每条允许露面的模型线至少一个点；
 * 7) 斩杀区与空网格：右下角每格取最弱（至少 1 个），其余空格各补 1 个，都不占基础名额。
 */

export const KILLLINE_SETTINGS = {
  MAX_BASE: 48,
  GRID_COLS: 6,
  GRID_ROWS: 5,
  /** 展示下限：低于该能力的整组不进图，补位/斩杀补位同样不得低于它 */
  MIN_INTELLIGENCE: 25,
  CORE_RATIO: 0.9,
  VENDOR_CAP: 10,
  BRAND_GUARANTEE: 8,
  /** 绝对上限：只防数据暴涨把画布撑爆，正常配额到不了这里 */
  SAFETY_CEILING: 84,
  /** 单个变体组最多入图的档位数 */
  GROUP_TIERS: 2,
  /** 要求「每个模型至少出现一个点」的厂商 */
  COVERAGE_VENDORS: ['gpt', 'anthropic', 'gemini', 'deepseek'],
  /** 覆盖率补位的放宽下限：这几个厂商的弱模型也要露面，但不至于把 Y 轴拉到 10 分以下 */
  COVERAGE_MIN_INTELLIGENCE: 20,
  /** 厂商配额：这四家最多展示几条「模型线」（6.2 Astra 与 6 Astra 算同一条线） */
  VENDOR_MODEL_CAP: 5,
}

const EFFORT_SUFFIX_RE = /\s*\((?:max|xhigh|high|medium|low|reasoning|minimal)[^)]*\)/gi
const DEFAULT_FALLBACK_RE = /\s*,\s*default fallback/gi

/** 变体组键：去掉思考等级后缀与 Default Fallback，但保留版本号（模型线内的一个版本） */
function variantGroupKey(model) {
  return String(model.name || '')
    .replace(DEFAULT_FALLBACK_RE, '')
    .replace(EFFORT_SUFFIX_RE, '')
    .trim()
}

/** 模型线键：去掉思考等级后缀、Default Fallback 与版本号，`GPT-6.2 Astra` 与 `GPT-6 Astra` 同属一条线 */
function modelLineKey(model) {
  return String(model.name || '')
    .replace(DEFAULT_FALLBACK_RE, '')
    .replace(EFFORT_SUFFIX_RE, '')
    .trim()
    .toLowerCase()
    .replace(/[._-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter(token => !/^v?\d+$/.test(token))
    .join(' ')
}

/** 展示名：去掉 "(…, Default Fallback)" 这个测量通道标注，只留思考强度 */
export function stripDefaultFallback(name) {
  return String(name || '').replace(DEFAULT_FALLBACK_RE, '')
}

const isNonReasoning = model => /non-reasoning/i.test(String(model.name || ''))

/** 取最优项；列表为空返回 null（调用方按「没点到」处理） */
const pickBest = (list, isBetter) => list.reduce((best, item) => (best === null || isBetter(item, best) ? item : best), null)

/** 把「a 优于 b」的比较器变成 Array#sort 的比较函数 */
const sortBy = isBetter => (a, b) => (isBetter(a, b) ? -1 : isBetter(b, a) ? 1 : 0)

/**
 * @param {object} input
 * @param {Array} input.models 可绘图模型（intelligence / costPerTask 均有效且成本 > 0）
 * @param {object} input.baseline 斩杀锚点模型
 * @param {(model: object) => string} input.brandOf 取模型所属厂商键
 * @param {boolean} [input.familyMode] 家族筛选视图：不套厂商保底、不剔除厂商内被支配型号
 * @returns {{ models: Array, stats: { brandCount: number } }}
 */
export function selectDisplayModels({ models, baseline, brandOf, familyMode = false }) {
  // 1) 候选范围
  const usable = models.filter(model => !isNonReasoning(model) && model.intelligence >= KILLLINE_SETTINGS.MIN_INTELLIGENCE)
  const baselineOut = models.find(model => model.id === baseline.id) || baseline
  // 锚点可能本身是 Non-reasoning 档或低于下限，坐标刻度仍要把它算进去
  const plotted = usable.some(model => model.id === baselineOut.id) ? usable : [...usable, baselineOut]
  const anchorInt = baselineOut.intelligence

  // 归一化坐标：x 为对数成本，y 为能力，tl = y - x（越靠左上方越大）
  const logCosts = plotted.map(model => Math.log10(model.costPerTask))
  const minLogCost = Math.min(...logCosts)
  const maxLogCost = Math.max(...logCosts)
  const minScore = Math.min(...plotted.map(model => model.intelligence))
  const maxScore = Math.max(...plotted.map(model => model.intelligence))
  const nx = model => (Math.log10(model.costPerTask) - minLogCost) / (maxLogCost - minLogCost)
  const ny = model => (model.intelligence - minScore) / (maxScore - minScore)
  const tl = model => ny(model) - nx(model)

  const strongerFirst = (a, b) => a.intelligence > b.intelligence || (a.intelligence === b.intelligence && a.costPerTask > b.costPerTask)
  const cheapestFirst = (a, b) => a.costPerTask < b.costPerTask || (a.costPerTask === b.costPerTask && a.intelligence > b.intelligence)
  const higherValueFirst = (a, b) => tl(a) > tl(b)
  const weakestFirst = (a, b) => a.intelligence < b.intelligence || (a.intelligence === b.intelligence && a.costPerTask > b.costPerTask)

  // 2) 变体组两档
  const groups = new Map()
  for (const model of usable) {
    const key = modelLineKey(model)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(model)
  }
  const pool = new Map()
  // 「最划算档」不占名额：它由 90% 能力线内最便宜的那个决定，单独标记，入图时跳过档位计数
  const freeTierIds = new Set()
  for (const list of groups.values()) {
    const top = pickBest(list, strongerFirst)
    const solid = list.filter(model => model.intelligence >= top.intelligence * KILLLINE_SETTINGS.CORE_RATIO)
    const value = solid.reduce((a, b) => (cheapestFirst(a, b) ? a : b))

    // 上一代最强档：按版本分组，取能力第二高的那个版本的最强档
    const byVersion = new Map()
    for (const model of list) {
      const key = variantGroupKey(model)
      const current = byVersion.get(key)
      if (!current || strongerFirst(model, current)) byVersion.set(key, model)
    }
    const versions = [...byVersion.values()].sort(sortBy(strongerFirst))
    const previousTop = versions[1] || null

    pool.set(top.id, top)
    if (previousTop && previousTop.id !== top.id) pool.set(previousTop.id, previousTop)
    if (!pool.has(value.id)) {
      pool.set(value.id, value)
      freeTierIds.add(value.id)
    }
  }
  const poolList = [...pool.values()]

  // 3) 厂商内支配（家族筛选视图不剔除，省掉这一趟）
  const dominated = new Set()
  if (!familyMode) {
    const brands = new Map()
    // 支配关系在全量数据上算：池外模型也要参与，否则它会被误判为「未被支配」
    for (const model of models) {
      if (isNonReasoning(model)) continue
      const key = brandOf(model)
      if (!brands.has(key)) brands.set(key, [])
      brands.get(key).push(model)
    }
    for (const [key, list] of brands.entries()) {
      for (const model of list) {
        // 四大家已经由「线配额 + 每线两版本」约束，不再按厂商内支配裁剪，
        // 否则同一模型的相邻版本会被同族更便宜的点顶掉（6 Astra 被 Sol Max 顶掉）
        if (KILLLINE_SETTINGS.COVERAGE_VENDORS.includes(key)) continue
        const beaten = list.some(other => other.id !== model.id
          && other.costPerTask <= model.costPerTask
          && other.intelligence >= model.intelligence
          && (other.costPerTask < model.costPerTask || other.intelligence > model.intelligence))
        if (beaten) dominated.add(`${key}\u0000${model.id}`)
      }
    }
  }
  const eligible = model => !dominated.has(`${brandOf(model)}\u0000${model.id}`)
  const candidates = poolList.filter(eligible)

  // 4) 角点：左上一对从候选池取（保证与「每组两档」不打架），右上取全量最强
  const cornerPreferredBest = pickBest(
    poolList.filter(model => model.costPerTask <= baselineOut.costPerTask && model.intelligence >= anchorInt),
    strongerFirst,
  )
  const cornerValueLeader = pickBest(poolList, higherValueFirst)
  const cornerTopRight = pickBest(usable, strongerFirst)

  // 优选区（能力 ≥ 锚点、成本 ≤ 锚点）的点不占基础名额：它们是「比锚点又便宜又强」的真选择，
  // 只占额外配额；名额由其余点填充。
  const isPreferredZone = model => model.id !== baselineOut.id
    && model.intelligence >= anchorInt && model.costPerTask <= baselineOut.costPerTask
  let baseCount = 0
  const picked = new Map()
  const vendorCount = new Map()
  const groupCount = new Map()
  // 四大家的「模型线」配额：先按能力挑出每家允许露面的前 N 条线，再按名单放行
  const allowedLines = new Map()
  for (const vendor of KILLLINE_SETTINGS.COVERAGE_VENDORS) {
    const bestByLine = new Map()
    // 用全量数据算配额（不能只用达标池），否则「低分但存在」的线会被误判为不存在
    for (const model of models) {
      if (isNonReasoning(model) || brandOf(model) !== vendor) continue
      const key = modelLineKey(model)
      const current = bestByLine.get(key)
      if (!current || strongerFirst(model, current)) bestByLine.set(key, model)
    }
    const top = [...bestByLine.entries()]
      .sort((a, b) => (strongerFirst(a[1], b[1]) ? -1 : 1))
      .slice(0, KILLLINE_SETTINGS.VENDOR_MODEL_CAP)
      .map(([key]) => key)
    allowedLines.set(vendor, new Set(top))
  }
  const nameCapBlocked = (vendor, model) =>
    allowedLines.has(vendor) && !allowedLines.get(vendor).has(modelLineKey(model))
  const add = (model, { bypassVendorCap = false, bypassGroupCap = false, bypassNameCap = false } = {}) => {
    if (!model || picked.has(model.id) || picked.size >= KILLLINE_SETTINGS.SAFETY_CEILING) return false
    const freeTier = freeTierIds.has(model.id)
    const vendor = brandOf(model)
    if (!bypassVendorCap && (vendorCount.get(vendor) || 0) >= KILLLINE_SETTINGS.VENDOR_CAP) return false
    const groupKey = modelLineKey(model)
    if (!freeTier && !bypassGroupCap && (groupCount.get(groupKey) || 0) >= KILLLINE_SETTINGS.GROUP_TIERS) return false
    if (!bypassNameCap && nameCapBlocked(vendor, model)) return false
    picked.set(model.id, model)
    if (!isPreferredZone(model)) baseCount += 1
    vendorCount.set(vendor, (vendorCount.get(vendor) || 0) + 1)
    // bypassGroupCap 由锚点与角点使用：这里不计档位；角点由 addPinned 回填，锚点永不回填。
    // 最划算档同样不占档位预算，否则「最强 + 上一代最强」会把常用的 Medium 档挤掉。
    if (!freeTier && !bypassGroupCap) groupCount.set(groupKey, (groupCount.get(groupKey) || 0) + 1)
    return true
  }
  // 锚点不占档位预算（否则设成中间档时，该组最强的档会被两档规则挤掉）；
  // 角点来自候选池，本身就在预算内
  const addPinned = model => {
    if (!model || picked.has(model.id)) return false
    const groupKey = modelLineKey(model)
    const added = add(model, { bypassVendorCap: true, bypassGroupCap: true, bypassNameCap: true })
    if (added) groupCount.set(groupKey, (groupCount.get(groupKey) || 0) + 1)
    return added
  }


  add(baselineOut, { bypassVendorCap: true, bypassGroupCap: true, bypassNameCap: true })
  addPinned(cornerPreferredBest)
  addPinned(cornerValueLeader)
  addPinned(cornerTopRight)

  // 5) 厂商保底：只从候选池里挑（池内每项都是某组的「最强档」或「90% 线内最便宜档」），
  //    避免保底把一个中间档塞进名额、把该组的最强档挤出去
  if (!familyMode) {
    const poolByVendor = new Map()
    for (const model of candidates) {
      const vendor = brandOf(model)
      if (!poolByVendor.has(vendor)) poolByVendor.set(vendor, [])
      poolByVendor.get(vendor).push(model)
    }
    const qualified = [...poolByVendor.entries()]
      .map(([vendor, list]) => {
        const ok = list.filter(model => model.intelligence >= anchorInt)
        return ok.length ? { vendor, best: pickBest(ok, higherValueFirst) } : null
      })
      .filter(Boolean)
      .sort(sortBy((a, b) => higherValueFirst(a.best, b.best)))
    for (const { best } of qualified.slice(0, KILLLINE_SETTINGS.BRAND_GUARANTEE)) add(best)
  }

  // 6) 基础名额：左上（优选区性价比）与右上（能力）交替补位
  const leftQueue = candidates
    .filter(model => model.costPerTask <= baselineOut.costPerTask && model.intelligence >= anchorInt)
    .sort(sortBy(higherValueFirst))
  const rightQueue = candidates
    .filter(model => model.intelligence >= anchorInt)
    .sort(sortBy(strongerFirst))
  const cursor = { left: 0, right: 0 }
  let leftCount = 0
  let rightCount = 0
  const take = side => {
    const queue = side === 'left' ? leftQueue : rightQueue
    while (cursor[side] < queue.length) {
      const model = queue[cursor[side]]
      cursor[side] += 1
      if (add(model)) return true
    }
    return false
  }
  while (baseCount < KILLLINE_SETTINGS.MAX_BASE) {
    const preferLeft = leftCount <= rightCount
    if (take(preferLeft ? 'left' : 'right')) {
      if (preferLeft) leftCount += 1
      else rightCount += 1
    } else if (take(preferLeft ? 'right' : 'left')) {
      if (preferLeft) rightCount += 1
      else leftCount += 1
    } else break
  }
  // 高能力候选不足时，用锚点以下的点按 tl 补满基础名额（同样受展示下限与厂商内去重约束）
  for (const model of candidates
    .filter(model => model.intelligence < anchorInt)
    .sort(sortBy(higherValueFirst))) {
    if (baseCount >= KILLLINE_SETTINGS.MAX_BASE) break
    add(model)
  }

  // 6.3) 优选区追加：基础名额排完之后，把「能力 ≥ 锚点 且 成本 ≤ 锚点」的点全部补上。
  //      这些点本来就比锚点又便宜又强，是被名额挤掉的，追加时不再受线内两档 / 厂商上限约束，
  //      也不占基础名额。
  for (const model of plotted) {
    if (isNonReasoning(model)) continue
    if (model.intelligence < anchorInt || model.costPerTask > baselineOut.costPerTask) continue
    add(model, { bypassVendorCap: true, bypassGroupCap: true, bypassNameCap: true })
  }

  // 6.5) 四大厂商全覆盖：每个模型（变体组）至少一个点，取该组能力最高的可选档。
  //      不占基础名额，也不受单厂商上限约束（GPT 的模型本来就多）。
  if (KILLLINE_SETTINGS.COVERAGE_VENDORS.length) {
    const coveredGroups = new Set([...picked.values()].map(model => modelLineKey(model)))
    const bestByGroup = new Map()
    const coveragePool = models.filter(model => !isNonReasoning(model)
      && model.intelligence >= KILLLINE_SETTINGS.COVERAGE_MIN_INTELLIGENCE)
    for (const model of coveragePool) {
      if (!KILLLINE_SETTINGS.COVERAGE_VENDORS.includes(brandOf(model))) continue
      const key = modelLineKey(model)
      if (coveredGroups.has(key)) continue
      const current = bestByGroup.get(key)
      // 优先未支配的档位；同组内取能力最高（同分取便宜）
      if (!current) bestByGroup.set(key, model)
      else if (eligible(model) !== eligible(current)) { if (eligible(model)) bestByGroup.set(key, model) }
      else if (strongerFirst(model, current)) bestByGroup.set(key, model)
    }
    for (const model of [...bestByGroup.values()].sort(sortBy(strongerFirst))) {
      add(model, { bypassVendorCap: true })
    }
  }

  // 7) 网格：斩杀区逐格取最弱，其余空格各补 1 个，都不占基础名额
  const gridLo = Math.min(...poolList.map(model => Math.log10(model.costPerTask)))
  const gridHi = Math.max(...poolList.map(model => Math.log10(model.costPerTask)))
  const gridLow = KILLLINE_SETTINGS.MIN_INTELLIGENCE
  const gridHigh = Math.max(...plotted.map(model => model.intelligence))
  const cellOf = model => {
    const col = Math.max(0, Math.min(KILLLINE_SETTINGS.GRID_COLS - 1, Math.floor(((Math.log10(model.costPerTask) - gridLo) / (gridHi - gridLo)) * KILLLINE_SETTINGS.GRID_COLS)))
    const row = Math.max(0, Math.min(KILLLINE_SETTINGS.GRID_ROWS - 1, Math.floor(((model.intelligence - gridLow) / (gridHigh - gridLow)) * KILLLINE_SETTINGS.GRID_ROWS)))
    return `${col}-${row}`
  }
  const occupied = new Set([...picked.values()].map(cellOf))

  // 斩杀区的候选只按「右下象限 + 厂商内去重 + 展示下限」挑，不要求属于两组两档；
  // 但入图时仍受 GROUP_TIERS 约束（同一个模型最多两档）
  const killedCandidates = usable
    .filter(model => eligible(model) && !picked.has(model.id)
      && model.intelligence <= anchorInt && model.costPerTask >= baselineOut.costPerTask)
    .sort(sortBy(weakestFirst))
  const killedCells = new Set()
  for (const model of killedCandidates) {
    const cell = cellOf(model)
    if (killedCells.has(cell) || occupied.has(cell)) continue
    if (add(model)) {
      killedCells.add(cell)
      occupied.add(cell)
    }
  }
  if (!killedCells.size && killedCandidates.length) {
    // 兜底：至少要有一个红点；同样占格，免得后面的空网格补位再往这格塞一个
    const fallback = killedCandidates.find(model => !occupied.has(cellOf(model))) || killedCandidates[0]
    if (add(fallback)) {
      occupied.add(cellOf(fallback))
    }
  }

  for (let row = KILLLINE_SETTINGS.GRID_ROWS - 1; row >= 0; row--) {
    for (let col = 0; col < KILLLINE_SETTINGS.GRID_COLS; col++) {
      const cell = `${col}-${row}`
      if (occupied.has(cell)) continue
      const inCell = candidates.filter(model => cellOf(model) === cell && !picked.has(model.id))
      const chosen = pickBest(inCell, strongerFirst)
      if (chosen && add(chosen)) {
        occupied.add(cell)
      }
    }
  }

  const pickedModels = [...picked.values()]
  return {
    models: pickedModels,
    stats: {
      brandCount: vendorCount.size,
    },
  }
}
