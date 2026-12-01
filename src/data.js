// Demo data for the dashboard. Everything is generated from a seeded random
// generator, so the numbers look realistic and stay the same on every reload.

function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const DAY = 86_400_000
const TOTAL_DAYS = 730

export const CHANNELS = [
  { key: 'online', label: 'Online store' },
  { key: 'marketplace', label: 'Marketplace' },
  { key: 'retail', label: 'Retail POS' },
]

export const RANGES = [
  { key: '7d', label: '7D', days: 7, bucket: 'day' },
  { key: '30d', label: '30D', days: 30, bucket: 'day' },
  { key: '90d', label: '90D', days: 91, bucket: 'week' },
  { key: '12m', label: '12M', days: 365, bucket: 'month' },
]

// ---- one row per day, oldest first ---------------------------------------
const today = new Date()
today.setHours(0, 0, 0, 0)
const rand = mulberry32(20261130)

const days = []
for (let i = TOTAL_DAYS - 1; i >= 0; i--) {
  const date = new Date(today.getTime() - i * DAY)
  const t = (TOTAL_DAYS - i) / TOTAL_DAYS // 0 → 1 across two years
  const weekday = date.getDay()
  const weekend = weekday === 0 || weekday === 6 ? 1.18 : 1
  const season = 1 + 0.16 * Math.sin(((date.getMonth() + 1) / 12) * Math.PI * 2 - 1.2)
  const holiday = date.getMonth() === 10 && date.getDate() > 20 ? 1.35 : 1 // late-November peak
  const noise = 0.85 + rand() * 0.3

  const revenue = 3600 * (0.78 + 0.5 * t) * weekend * season * holiday * noise
  const aov = 54 + rand() * 14
  const orders = Math.round(revenue / aov)
  const visitors = Math.round(orders / (0.026 + rand() * 0.012))
  const onlineShare = 0.5 + t * 0.1 + (rand() - 0.5) * 0.06
  const marketShare = 0.32 - t * 0.05 + (rand() - 0.5) * 0.05

  days.push({
    date,
    revenue,
    orders,
    visitors,
    online: revenue * onlineShare,
    marketplace: revenue * marketShare,
    retail: revenue * (1 - onlineShare - marketShare),
  })
}

// ---- helpers -------------------------------------------------------------
const sum = (rows, key) => rows.reduce((a, r) => a + r[key], 0)
const fmtDay = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
const fmtMonth = (d) => `${d.toLocaleDateString('en-US', { month: 'short' })} '${String(d.getFullYear()).slice(-2)}`

function bucketize(rows, bucket) {
  const size = bucket === 'week' ? 7 : 1
  if (bucket === 'month') {
    const groups = new Map()
    for (const r of rows) {
      const k = `${r.date.getFullYear()}-${r.date.getMonth()}`
      if (!groups.has(k)) groups.set(k, [])
      groups.get(k).push(r)
    }
    return [...groups.values()].map((g) => ({ label: fmtMonth(g[0].date), rows: g }))
  }
  const out = []
  for (let i = 0; i < rows.length; i += size) {
    const g = rows.slice(i, i + size)
    out.push({ label: fmtDay(g[0].date), rows: g })
  }
  return out
}

const pct = (now, before) => (before ? ((now - before) / before) * 100 : 0)

// ---- the shape the dashboard renders --------------------------------------
export function getDashboard(rangeKey) {
  const range = RANGES.find((r) => r.key === rangeKey)
  const n = range.days
  const current = days.slice(-n)
  const previous = days.slice(-2 * n, -n)
  const lastYear = days.slice(-365 - n, -365)

  const buckets = bucketize(current, range.bucket)
  const prevBuckets = bucketize(lastYear, range.bucket)

  const series = buckets.map((b, i) => {
    const prev = prevBuckets[i]?.rows ?? []
    return {
      label: b.label,
      revenue: Math.round(sum(b.rows, 'revenue')),
      lastYear: Math.round(sum(prev, 'revenue')),
      orders: sum(b.rows, 'orders'),
      online: Math.round(sum(b.rows, 'online')),
      marketplace: Math.round(sum(b.rows, 'marketplace')),
      retail: Math.round(sum(b.rows, 'retail')),
      aov: sum(b.rows, 'revenue') / Math.max(1, sum(b.rows, 'orders')),
      conversion: (sum(b.rows, 'orders') / Math.max(1, sum(b.rows, 'visitors'))) * 100,
    }
  })

  const revenue = sum(current, 'revenue')
  const orders = sum(current, 'orders')
  const visitors = sum(current, 'visitors')
  const pRevenue = sum(previous, 'revenue')
  const pOrders = sum(previous, 'orders')
  const pVisitors = sum(previous, 'visitors')

  const kpis = [
    { key: 'revenue', label: 'Revenue', value: revenue, format: 'money', delta: pct(revenue, pRevenue) },
    { key: 'orders', label: 'Orders', value: orders, format: 'number', delta: pct(orders, pOrders) },
    { key: 'aov', label: 'Avg. order value', value: revenue / orders, format: 'money2', delta: pct(revenue / orders, pRevenue / pOrders) },
    { key: 'conversion', label: 'Conversion rate', value: (orders / visitors) * 100, format: 'percent', delta: pct(orders / visitors, pOrders / pVisitors) },
  ]

  // Deterministic per-range variation for the breakdowns.
  const r2 = mulberry32(n * 97)
  const jitter = () => 0.9 + r2() * 0.2

  const categories = [
    ['Electronics', 0.31], ['Home & Kitchen', 0.22], ['Fashion', 0.18],
    ['Beauty', 0.12], ['Sports', 0.1], ['Books', 0.07],
  ].map(([name, share]) => ({ name, revenue: Math.round(revenue * share * jitter()) }))
    .sort((a, b) => b.revenue - a.revenue)

  const trafficRaw = [
    ['Organic search', 0.41], ['Social media', 0.27], ['Direct', 0.19], ['Email', 0.13],
  ].map(([name, share]) => ({ name, visitors: Math.round(visitors * share * jitter()) }))
  const trafficTotal = trafficRaw.reduce((a, t) => a + t.visitors, 0)
  const traffic = trafficRaw.map((t) => ({ ...t, share: (t.visitors / trafficTotal) * 100 }))

  // Orders by weekday × 2-hour block.
  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const hourShape = [0.15, 0.08, 0.1, 0.35, 0.7, 0.9, 0.85, 0.8, 0.95, 1, 0.75, 0.4]
  const perCell = orders / (7 * hourShape.reduce((a, b) => a + b, 0))
  const heatmap = weekdays.map((day, d) => ({
    day,
    cells: hourShape.map((h, i) => ({
      hour: i * 2,
      orders: Math.round(perCell * h * (d >= 5 ? 1.25 : 1) * (0.8 + r2() * 0.4)),
    })),
  }))

  const products = [
    ['Wireless Earbuds Pro', 'Electronics', 79],
    ['Smart Fitness Watch', 'Electronics', 129],
    ['Ceramic Pour-Over Set', 'Home & Kitchen', 42],
    ['Linen Overshirt', 'Fashion', 58],
    ['Vitamin C Serum', 'Beauty', 24],
  ].map(([name, category, price], i) => {
    const sold = Math.round((orders * (0.09 - i * 0.012)) * jitter())
    return { name, category, price, sold, revenue: sold * price }
  })

  return {
    range,
    kpis,
    series,
    categories,
    traffic,
    trafficTotal,
    heatmap,
    products,
    totals: { revenue, orders, visitors },
  }
}

// ---- orders --------------------------------------------------------------
const STARTED = Date.now()
const ago = (minutes) => new Date(STARTED - minutes * 60_000).toISOString()

// [id, customer, amount, status, channel, minutes ago]
const latest = [
  [10482, 'Ava Thompson', 248.0, 'paid', 'online', 4],
  [10481, 'Liam Carter', 79.0, 'paid', 'marketplace', 12],
  [10480, 'Sofia Rossi', 132.5, 'pending', 'online', 26],
  [10479, 'Noah Kim', 58.0, 'paid', 'retail', 41],
  [10478, 'Mia Hern\u00e1ndez', 24.0, 'refunded', 'online', 63],
  [10477, 'Ethan Brooks', 315.9, 'paid', 'marketplace', 88],
]

function olderOrders(count) {
  const r = mulberry32(10476)
  const pick = (list) => list[Math.floor(r() * list.length)]
  const first = ['Olivia', 'Lucas', 'Emma', 'Mateo', 'Aisha', 'James', 'Yuki', 'Nora', 'Omar', 'Chloe', 'Ravi', 'Hannah']
  const last = ['Nguyen', 'Silva', 'Walker', 'Haddad', 'Novak', 'Mensah', 'Tanaka', 'Fischer', 'Costa', 'Ahmed']
  // A fixed group of shoppers, so that some customers order more than once.
  const shoppers = [
    ...latest.map((row) => row[1]),
    ...Array.from({ length: 22 }, (_, i) => `${first[i % first.length]} ${last[(i * 3) % last.length]}`),
  ]
  let minutes = latest[latest.length - 1][5]
  return Array.from({ length: count }, (_, i) => {
    minutes += 20 + Math.floor(r() * 160)
    const roll = r()
    const status = roll < 0.8 ? 'paid' : roll < 0.92 ? 'pending' : 'refunded'
    const amount = Math.round((20 + r() * 320) * 100) / 100
    return [10476 - i, pick(shoppers), amount, status, pick(CHANNELS).key, minutes]
  })
}

export const orders = [...latest, ...olderOrders(58)].map(([id, customer, amount, status, channel, minutes]) => ({
  id: `#${id}`, customer, amount, status, channel, createdAt: ago(minutes),
}))

// ---- product catalog (sales are for the last 30 days) ---------------------
function buildCatalog() {
  // The five best sellers are the same ones the overview shows.
  const top = getDashboard('30d').products
  const topStock = [142, 87, 16, 64, 203]
  const floor = Math.min(...top.map((p) => p.sold))
  const r = mulberry32(5150)
  const others = [
    ['USB-C Charging Hub', 'Electronics', 34, 58],
    ['Bluetooth Mini Speaker', 'Electronics', 45, 0],
    ['Cast Iron Skillet', 'Home & Kitchen', 38, 41],
    ['Bamboo Cutting Board', 'Home & Kitchen', 22, 120],
    ['Scented Soy Candle', 'Home & Kitchen', 18, 9],
    ['Everyday Canvas Tote', 'Fashion', 26, 175],
    ['Merino Wool Socks', 'Fashion', 16, 12],
    ['Classic Denim Jacket', 'Fashion', 74, 33],
    ['Daily SPF 50 Lotion', 'Beauty', 21, 96],
    ['Rosewater Face Mist', 'Beauty', 14, 52],
    ['Non-Slip Yoga Mat', 'Sports', 32, 71],
    ['Insulated Water Bottle', 'Sports', 25, 18],
    ['Adjustable Jump Rope', 'Sports', 12, 140],
    ['The Habit Journal', 'Books', 19, 88],
    ['Weeknight Cookbook', 'Books', 29, 0],
  ].map(([name, category, price, stock]) => ({ name, category, price, stock, sold: Math.round(floor * (0.15 + r() * 0.7)) }))
  return [
    ...top.map(({ name, category, price, sold }, i) => ({ name, category, price, sold, stock: topStock[i] })),
    ...others,
  ]
}

export const catalog = buildCatalog()
