import { useEffect, useState } from 'react'
import {
  Activity, BarChart3, DollarSign, Download, LayoutDashboard, LogOut, Menu, Moon,
  Package, Percent, Settings, ShoppingBag, ShoppingCart, Sun, Users, X,
} from 'lucide-react'
import { RANGES } from './data.js'
import { fetchDashboard, fetchOrders, usingSampleData } from './api.js'
import useApi from './useApi.js'
import useRoute from './useRoute.js'
import { saveCsv } from './csv.js'
import { money, money2, number, timeAgo } from './format.js'
import ApiState from './components/ApiState.jsx'
import StatusBadge from './components/StatusBadge.jsx'
import Orders from './pages/Orders.jsx'
import Login from './pages/Login.jsx'
import KpiCard from './components/KpiCard.jsx'
import { CategoryChart, ChannelChart, HeatmapChart, RevenueChart, TrafficChart } from './components/Charts.jsx'

const KPI_ICONS = { revenue: DollarSign, orders: ShoppingCart, aov: ShoppingBag, conversion: Percent }
const RANGE_WORDS = { '7d': '7 days', '30d': '30 days', '90d': '90 days', '12m': '12 months' }

const NAV = [
  { icon: LayoutDashboard, label: 'Overview', route: 'overview' },
  { icon: BarChart3, label: 'Reports' },
  { icon: ShoppingCart, label: 'Orders', route: 'orders' },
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

function downloadSales(data) {
  const header = ['Period', 'Revenue', 'Last year', 'Orders', 'Online store', 'Marketplace', 'Retail POS']
  const rows = data.series.map((d) => [d.label, d.revenue, d.lastYear, d.orders, d.online, d.marketplace, d.retail])
  saveCsv(`pulse-sales-${data.range.key}.csv`, header, rows)
}

export default function App() {
  const [range, setRange] = useState('30d')
  const [theme, toggleTheme] = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const route = useRoute()
  const dashboard = useApi(fetchDashboard, range)
  const orders = useApi(fetchOrders)
  const data = dashboard.data
  const monthly = data ? data.totals.revenue * (30 / data.range.days) : 0
  // While a new range is loading, labels keep describing the data on screen.
  const shownRange = data?.range.key ?? range

  if (route === 'login') return <Login />
  const onOrders = route === 'orders'

  return (
    <div className="shell">
      <aside className={`sidebar${menuOpen ? ' open' : ''}`}>
        <div className="brand">
          <span className="brand-mark"><Activity size={18} strokeWidth={2.6} /></span>
          <span>Pulse</span>
          <button className="icon-btn close-menu" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav>
          {NAV.map(({ icon: Icon, label, route: target }) => (
            <a
              key={label} href={target ? `#/${target}` : '#'}
              className={target === route ? 'active' : ''}
              aria-current={target === route ? 'page' : undefined}
              onClick={(e) => (target ? setMenuOpen(false) : e.preventDefault())}
            >
              <Icon size={18} /> {label}
            </a>
          ))}
          <a href="#/login"><LogOut size={18} /> Sign out</a>
        </nav>
        {data && (
          <div className="sidebar-card">
            <strong>Monthly goal</strong>
            <span>{money(monthly)} of $150,000</span>
            <div className="goal-bar"><span style={{ width: `${Math.min(100, monthly / 1500)}%` }} /></div>
          </div>
        )}
      </aside>
      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div>
            <h1>{onOrders ? 'Orders' : 'Sales overview'}</h1>
            <p className="muted">{onOrders ? 'Search, filter and export your orders' : `Store performance for the last ${RANGE_WORDS[shownRange]}`}</p>
          </div>
          <div className="top-actions">
            <button className="icon-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="avatar" aria-hidden="true">TA</div>
          </div>
        </header>

        {onOrders ? (
          <>
            <ApiState {...orders} />
            {orders.data && <Orders orders={orders.data} />}
          </>
        ) : (
          <>
            {/* One filter row scopes every chart below. */}
            <div className="filters">
              <div className="segmented" role="tablist" aria-label="Date range">
                {RANGES.map((r) => (
                  <button key={r.key} role="tab" aria-selected={range === r.key} className={range === r.key ? 'on' : ''} onClick={() => setRange(r.key)}>
                    {r.label}
                  </button>
                ))}
              </div>
              <button className="btn" disabled={!data} onClick={() => downloadSales(data)}><Download size={16} /> Export CSV</button>
            </div>

            <ApiState {...dashboard} />

            {data && (
              <>
                <section className="kpis">
                  {data.kpis.map((k) => (
                    <KpiCard key={k.key} kpi={k} trend={data.series} icon={KPI_ICONS[k.key]} />
                  ))}
                </section>

                <section className="grid">
                  <RevenueChart data={data.series} totals={data.totals} rangeLabel={RANGE_WORDS[shownRange]} />
                  <TrafficChart traffic={data.traffic} total={data.trafficTotal} />
                  <ChannelChart data={data.series} />
                  <CategoryChart categories={data.categories} />
                  <HeatmapChart heatmap={data.heatmap} />
                  <RecentOrders {...orders} />
                  <TopProducts products={data.products} />
                </section>
              </>
            )}
          </>
        )}

        <footer className="foot muted">Pulse demo dashboard · {usingSampleData ? 'sample data' : 'live API data'} · built with React and Recharts</footer>
      </div>
    </div>
  )
}

function RecentOrders(state) {
  return (
    <section className="card">
      <header className="card-head">
        <div><h2>Recent orders</h2><p className="card-sub">Latest from your store</p></div>
        <a className="card-link" href="#/orders">View all</a>
      </header>
      <ApiState {...state} />
      <ul className="orders">
        {(state.data ?? []).slice(0, 6).map((o) => (
          <li key={o.id}>
            <span className="order-avatar">{o.customer.split(' ').map((p) => p[0]).join('')}</span>
            <div className="order-main">
              <strong>{o.customer}</strong>
              <span className="muted small">{o.id} · {timeAgo(o.createdAt)}</span>
            </div>
            <div className="order-side">
              <strong className="num">{money2(o.amount)}</strong>
              <StatusBadge status={o.status} />
            </div>
          </li>
        ))}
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
