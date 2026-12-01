import { useEffect, useState } from 'react'
import {
  Activity, BarChart3, DollarSign, Download, LayoutDashboard, LogOut, Menu, Moon,
  Package, Percent, Settings as SettingsIcon, ShoppingBag, ShoppingCart, Sun, Users, X,
} from 'lucide-react'
import { RANGES } from './data.js'
import { fetchDashboard, fetchOrders, fetchProducts, usingSampleData } from './api.js'
import useGoal from './useGoal.js'
import useApi from './useApi.js'
import useRoute from './useRoute.js'
import { saveCsv } from './csv.js'
import { money, money2, number, timeAgo } from './format.js'
import ApiState from './components/ApiState.jsx'
import StatusBadge from './components/StatusBadge.jsx'
import Orders from './pages/Orders.jsx'
import Reports from './pages/Reports.jsx'
import Products from './pages/Products.jsx'
import Customers from './pages/Customers.jsx'
import Settings from './pages/Settings.jsx'
import Login from './pages/Login.jsx'
import KpiCard from './components/KpiCard.jsx'
import { CategoryChart, ChannelChart, HeatmapChart, RevenueChart, TrafficChart } from './components/Charts.jsx'

const KPI_ICONS = { revenue: DollarSign, orders: ShoppingCart, aov: ShoppingBag, conversion: Percent }
const RANGE_WORDS = { '7d': '7 days', '30d': '30 days', '90d': '90 days', '12m': '12 months' }

const NAV = [
  { icon: LayoutDashboard, label: 'Overview', route: 'overview' },
  { icon: BarChart3, label: 'Reports', route: 'reports' },
  { icon: ShoppingCart, label: 'Orders', route: 'orders' },
  { icon: Package, label: 'Products', route: 'products' },
  { icon: Users, label: 'Customers', route: 'customers' },
  { icon: SettingsIcon, label: 'Settings', route: 'settings' },
]

const TITLES = {
  overview: ['Sales overview'],
  reports: ['Reports'],
  orders: ['Orders', 'Search, filter and export your orders'],
  products: ['Products', 'Stock and sales for every product'],
  customers: ['Customers', 'Who buys from your store'],
  settings: ['Settings', 'Make the dashboard yours'],
}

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
  return [theme, setTheme]
}

function downloadSales(data) {
  const header = ['Period', 'Revenue', 'Last year', 'Orders', 'Online store', 'Marketplace', 'Retail POS']
  const rows = data.series.map((d) => [d.label, d.revenue, d.lastYear, d.orders, d.online, d.marketplace, d.retail])
  saveCsv(`pulse-sales-${data.range.key}.csv`, header, rows)
}

export default function App() {
  const [range, setRange] = useState('30d')
  const [theme, setTheme] = useTheme()
  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  const [goal, setGoal] = useGoal()
  const [menuOpen, setMenuOpen] = useState(false)
  const route = useRoute()
  const dashboard = useApi(fetchDashboard, range)
  const orders = useApi(fetchOrders)
  const products = useApi(fetchProducts)
  const data = dashboard.data
  const monthly = data ? data.totals.revenue * (30 / data.range.days) : 0
  // While a new range is loading, labels keep describing the data on screen.
  const shownRange = data?.range.key ?? range

  if (route === 'login') return <Login />
  const [title, subtitle = `Store performance for the last ${RANGE_WORDS[shownRange]}`] = TITLES[route]
  const usesRange = route === 'overview' || route === 'reports'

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
              key={label} href={`#/${target}`}
              className={target === route ? 'active' : ''}
              aria-current={target === route ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={18} /> {label}
            </a>
          ))}
          <a href="#/login"><LogOut size={18} /> Sign out</a>
        </nav>
        {data && (
          <div className="sidebar-card">
            <strong>Monthly goal</strong>
            <span>{money(monthly)} of {money(goal)}</span>
            <div className="goal-bar"><span style={{ width: `${Math.min(100, (monthly / goal) * 100)}%` }} /></div>
          </div>
        )}
      </aside>
      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div>
            <h1>{title}</h1>
            <p className="muted">{subtitle}</p>
          </div>
          <div className="top-actions">
            <button className="icon-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="avatar" aria-hidden="true">TA</div>
          </div>
        </header>

        {/* One filter row scopes every chart below. */}
        {usesRange && (
          <>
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
          </>
        )}

        {route === 'overview' && data && (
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
        {route === 'reports' && data && <Reports data={data} />}
        {route === 'orders' && <ListPage state={orders}>{(list) => <Orders orders={list} />}</ListPage>}
        {route === 'products' && <ListPage state={products}>{(list) => <Products products={list} />}</ListPage>}
        {route === 'customers' && <ListPage state={orders}>{(list) => <Customers orders={list} />}</ListPage>}
        {route === 'settings' && <Settings theme={theme} setTheme={setTheme} goal={goal} setGoal={setGoal} />}

        <footer className="foot muted">Pulse demo dashboard · {usingSampleData ? 'sample data' : 'live API data'} · built with React and Recharts</footer>
      </div>
    </div>
  )
}

// Loading and error messages, then the page once its list has arrived.
function ListPage({ state, children }) {
  return (
    <>
      <ApiState {...state} />
      {state.data && children(state.data)}
    </>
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
