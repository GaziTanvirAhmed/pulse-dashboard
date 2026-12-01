import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Download, Search } from 'lucide-react'
import { CHANNELS } from '../data.js'
import { saveCsv } from '../csv.js'
import { dateTime, money2, number } from '../format.js'
import StatusBadge, { STATUS } from '../components/StatusBadge.jsx'

const PAGE_SIZE = 10
const CHANNEL_NAMES = Object.fromEntries(CHANNELS.map((c) => [c.key, c.label]))
const NO_FILTERS = { search: '', status: 'all', channel: 'all' }

const COLUMNS = [
  { key: 'id', label: 'Order' },
  { key: 'customer', label: 'Customer' },
  { key: 'createdAt', label: 'Date', className: 'hide-sm' },
  { key: 'channel', label: 'Channel', className: 'hide-sm' },
  { key: 'status', label: 'Status' },
  { key: 'amount', label: 'Amount', className: 'num' },
]

function compare(a, b, key) {
  if (key === 'amount') return a.amount - b.amount
  if (key === 'createdAt') return new Date(a.createdAt) - new Date(b.createdAt)
  return String(a[key]).localeCompare(String(b[key]), 'en', { numeric: true })
}

export default function Orders({ orders }) {
  const [filters, setFilters] = useState(NO_FILTERS)
  const [sort, setSort] = useState({ key: 'createdAt', dir: 'desc' })
  const [page, setPage] = useState(1)

  const rows = useMemo(() => {
    const q = filters.search.trim().toLowerCase()
    const sign = sort.dir === 'asc' ? 1 : -1
    return orders
      .filter((o) => (filters.status === 'all' || o.status === filters.status)
        && (filters.channel === 'all' || o.channel === filters.channel)
        && (!q || o.customer.toLowerCase().includes(q) || String(o.id).toLowerCase().includes(q)))
      .sort((a, b) => sign * compare(a, b, sort.key))
  }, [orders, filters, sort])

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const visible = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const total = rows.reduce((a, o) => a + o.amount, 0)
  const filtered = filters.search !== '' || filters.status !== 'all' || filters.channel !== 'all'

  // Changing a filter or the sort order goes back to the first page.
  const update = (patch) => { setFilters((f) => ({ ...f, ...patch })); setPage(1) }
  const sortBy = (key) => {
    setSort((s) => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }))
    setPage(1)
  }

  const exportRows = () => saveCsv(
    'pulse-orders.csv',
    ['Order', 'Customer', 'Date', 'Channel', 'Status', 'Amount'],
    rows.map((o) => [o.id, o.customer, o.createdAt, CHANNEL_NAMES[o.channel] ?? o.channel, o.status, o.amount]),
  )

  return (
    <section className="card">
      <div className="table-tools">
        <label className="search">
          <Search size={16} />
          <span className="sr-only">Search orders</span>
          <input type="search" placeholder="Search customer or order number" value={filters.search} onChange={(e) => update({ search: e.target.value })} />
        </label>
        <select className="select" aria-label="Filter by status" value={filters.status} onChange={(e) => update({ status: e.target.value })}>
          <option value="all">All statuses</option>
          {Object.entries(STATUS).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
        </select>
        <select className="select" aria-label="Filter by channel" value={filters.channel} onChange={(e) => update({ channel: e.target.value })}>
          <option value="all">All channels</option>
          {CHANNELS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
        </select>
        {filtered && <button className="btn" onClick={() => update(NO_FILTERS)}>Clear filters</button>}
        <button className="btn push" disabled={!rows.length} onClick={exportRows}><Download size={16} /> Export CSV</button>
      </div>

      <p className="card-sub table-count" role="status">
        {number(rows.length)} {rows.length === 1 ? 'order' : 'orders'} · {money2(total)} total value
      </p>

      <div className="table-wrap">
        <table className="data-table orders-table">
          <thead>
            <tr>
              {COLUMNS.map((c) => {
                const active = sort.key === c.key
                const Arrow = sort.dir === 'asc' ? ArrowUp : ArrowDown
                return (
                  <th key={c.key} className={c.className} aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                    <button className="sort-btn" onClick={() => sortBy(c.key)}>
                      {c.label}{active && <Arrow size={12} />}
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map((o) => (
              <tr key={o.id}>
                <td className="strong">{o.id}</td>
                <td>{o.customer}</td>
                <td className="hide-sm muted">{dateTime(o.createdAt)}</td>
                <td className="hide-sm muted">{CHANNEL_NAMES[o.channel] ?? o.channel}</td>
                <td><StatusBadge status={o.status} /></td>
                <td className="num strong">{money2(o.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!rows.length && <div className="empty">{filtered ? 'No orders match these filters.' : 'There are no orders yet.'}</div>}

      {pages > 1 && (
        <div className="pager">
          <span className="card-sub">Page {current} of {pages}</span>
          <button className="icon-btn" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}><ChevronLeft size={18} /></button>
          <button className="icon-btn" aria-label="Next page" disabled={current === pages} onClick={() => setPage(current + 1)}><ChevronRight size={18} /></button>
        </div>
      )}
    </section>
  )
}
