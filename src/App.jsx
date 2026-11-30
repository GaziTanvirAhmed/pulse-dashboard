import { useEffect, useMemo, useState } from 'react'
import {
  Activity, BarChart3, CheckCircle2, Clock3, DollarSign, Download, LayoutDashboard, Menu, Moon,
  Package, Percent, Settings, ShoppingBag, ShoppingCart, Sun, Undo2, Users, X,
} from 'lucide-react'
import { getDashboard, RANGES, recentOrders } from './data.js'
import { money, money2, number } from './format.js'
import KpiCard from './components/KpiCard.jsx'
import { CategoryChart, ChannelChart, HeatmapChart, RevenueChart, TrafficChart } from './components/Charts.jsx'

const KPI_ICONS = { revenue: DollarSign, orders: ShoppingCart, aov: ShoppingBag, conversion: Percent }
const RANGE_WORDS = { '7d': '7 days', '30d': '30 days', '90d': '90 days', '12m': '12 months' }

const NAV = [
  { icon: LayoutDashboard, label: 'Overview', active: true },
  { icon: BarChart3, label: 'Reports' },
  { icon: ShoppingCart, label: 'Orders' },
  { icon: Package, label: 'Products' },
  { icon: Users, label: 'Customers' },
  { icon: Settings, label: 'Settings' },
]

function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('pulse-theme')
      if (saved) return saved
    } catch { /* storage unavailable */ }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('pulse-theme', theme) } catch { /* ignore */ }
  }, [theme])
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))]
}

function downloadCsv(data) {
  const header = ['Period', 'Revenue', 'Last year', 'Orders', 'Online store', 'Marketplace', 'Retail POS']
  const rows = data.series.map((d) => [d.label, d.revenue, d.lastYear, d.orders, d.online, d.marketplace, d.retail])
  const csv = [header, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `pulse-sales-${data.range.key}.csv` })
  a.click()
  URL.revokeObjectURL(url)
}

export default function App() {
  const [range, setRange] = useState('30d')
  const [theme, toggleTheme] = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const data = useMemo(() => getDashboard(range), [range])

  return (
    <div className="shell">
      <aside className={`sidebar${menuOpen ? ' open' : ''}`}>
        <div className="brand">
          <span className="brand-mark"><Activity size={18} strokeWidth={2.6} /></span>
          <span>Pulse</span>
          <button className="icon-btn close-menu" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav>
          {NAV.map(({ icon: Icon, label, active }) => (
            <a key={label} href="#" className={active ? 'active' : ''} onClick={(e) => e.preventDefault()}>
              <Icon size={18} /> {label}
            </a>
          ))}
        </nav>
        <div className="sidebar-card">
          <strong>Monthly goal</strong>
          <span>{money(data.totals.revenue * (30 / data.range.days))} of $150,000</span>
          <div className="goal-bar"><span style={{ width: `${Math.min(100, (data.totals.revenue * (30 / data.range.days)) / 1500)}%` }} /></div>
        </div>
      </aside>
      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div>
            <h1>Sales overview</h1>
            <p className="muted">Store performance for the last {RANGE_WORDS[range]}</p>
          </div>
          <div className="top-actions">
            <button className="icon-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="avatar" aria-hidden="true">TA</div>
          </div>
        </header>

        {/* One filter row scopes every chart below. */}
        <div className="filters">
          <div className="segmented" role="tablist" aria-label="Date range">
            {RANGES.map((r) => (
              <button key={r.key} role="tab" aria-selected={range === r.key} className={range === r.key ? 'on' : ''} onClick={() => setRange(r.key)}>
                {r.label}
              </button>
            ))}
          </div>
          <button className="btn" onClick={() => downloadCsv(data)}><Download size={16} /> Export CSV</button>
        </div>

        <section className="kpis">
          {data.kpis.map((k) => (
            <KpiCard key={k.key} kpi={k} trend={data.series} icon={KPI_ICONS[k.key]} />
          ))}
        </section>

        <section className="grid">
          <RevenueChart data={data.series} totals={data.totals} rangeLabel={RANGE_WORDS[range]} />
          <TrafficChart traffic={data.traffic} total={data.trafficTotal} />
          <ChannelChart data={data.series} />
          <CategoryChart categories={data.categories} />
          <HeatmapChart heatmap={data.heatmap} />
          <RecentOrders />
          <TopProducts products={data.products} />
        </section>

        <footer className="foot muted">Pulse demo dashboard · sample data · built with React and Recharts</footer>
      </div>
    </div>
  )
}

const STATUS = {
  paid: { label: 'Paid', icon: CheckCircle2 },
  pending: { label: 'Pending', icon: Clock3 },
  refunded: { label: 'Refunded', icon: Undo2 },
}

function RecentOrders() {
  return (
    <section className="card">
      <header className="card-head"><div><h2>Recent orders</h2><p className="card-sub">Live from your store</p></div></header>
      <ul className="orders">
        {recentOrders.map((o) => {
          const s = STATUS[o.status]
          const Icon = s.icon
          return (
            <li key={o.id}>
              <span className="order-avatar">{o.customer.split(' ').map((p) => p[0]).join('')}</span>
              <div className="order-main">
                <strong>{o.customer}</strong>
                <span className="muted small">{o.id} · {o.minutes < 60 ? `${o.minutes} min ago` : `${Math.floor(o.minutes / 60)} h ago`}</span>
              </div>
              <div className="order-side">
                <strong className="num">{money2(o.amount)}</strong>
                <span className={`status ${o.status}`}><Icon size={13} /> {s.label}</span>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function TopProducts({ products }) {
  const max = Math.max(...products.map((p) => p.revenue))
  return (
    <section className="card span-3">
      <header className="card-head"><div><h2>Best-selling products</h2><p className="card-sub">Ranked by revenue in the selected period</p></div></header>
      <div className="table-wrap">
        <table className="data-table products">
          <thead>
            <tr><th>Product</th><th className="hide-sm">Category</th><th className="num">Price</th><th className="num">Units sold</th><th className="num">Revenue</th><th className="hide-sm share-col">Share of top 5</th></tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={p.name}>
                <td><span className="rank">{i + 1}</span>{p.name}</td>
                <td className="hide-sm muted">{p.category}</td>
                <td className="num">{money(p.price)}</td>
                <td className="num">{number(p.sold)}</td>
                <td className="num strong">{money(p.revenue)}</td>
                <td className="hide-sm share-col"><div className="share"><span style={{ width: `${(p.revenue / max) * 100}%` }} /></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
