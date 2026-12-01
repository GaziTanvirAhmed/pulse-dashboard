import { useMemo, useState } from 'react'
import { Download, Search } from 'lucide-react'
import DataTable from '../components/DataTable.jsx'
import { saveCsv } from '../csv.js'
import { dateTime, money2, number } from '../format.js'

// The customer list is worked out from the orders. Only paid orders count as spent.
function summarize(orders) {
  const byName = new Map()
  for (const o of orders) {
    const c = byName.get(o.customer) ?? { name: o.customer, orders: 0, spent: 0, lastOrder: 0 }
    c.orders += 1
    if (o.status === 'paid') c.spent += o.amount
    c.lastOrder = Math.max(c.lastOrder, new Date(o.createdAt).getTime())
    byName.set(o.customer, c)
  }
  return [...byName.values()]
}

const COLUMNS = [
  {
    key: 'name', label: 'Customer', render: (c) => (
      <span className="person">
        <span className="order-avatar hide-sm">{c.name.split(' ').map((p) => p[0]).join('')}</span>
        <strong>{c.name}</strong>
      </span>
    ),
  },
  { key: 'orders', label: 'Orders', className: 'num', render: (c) => number(c.orders) },
  { key: 'spent', label: 'Paid total', className: 'num', render: (c) => <strong>{money2(c.spent)}</strong> },
  { key: 'lastOrder', label: 'Last order', className: 'num hide-sm', render: (c) => dateTime(c.lastOrder) },
]

export default function Customers({ orders }) {
  const [search, setSearch] = useState('')
  const customers = useMemo(() => summarize(orders), [orders])
  const q = search.trim().toLowerCase()
  const rows = customers.filter((c) => !q || c.name.toLowerCase().includes(q))

  const exportRows = () => saveCsv(
    'pulse-customers.csv',
    ['Customer', 'Orders', 'Paid total', 'Last order'],
    rows.map((c) => [c.name, c.orders, Number(c.spent.toFixed(2)), new Date(c.lastOrder).toISOString()]),
  )

  return (
    <section className="card">
      <div className="table-tools">
        <label className="search">
          <Search size={16} />
          <span className="sr-only">Search customers</span>
          <input type="search" placeholder="Search customers" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <button className="btn push" disabled={!rows.length} onClick={exportRows}><Download size={16} /> Export CSV</button>
      </div>

      <p className="card-sub table-count" role="status">
        {number(rows.length)} {rows.length === 1 ? 'customer' : 'customers'} · based on {number(orders.length)} loaded orders
      </p>

      <DataTable
        columns={COLUMNS} rows={rows} rowKey="name" initialSort={{ key: 'spent', dir: 'desc' }}
        resetKey={q} emptyText={q ? 'No customers match this search.' : 'There are no customers yet.'}
      />
    </section>
  )
}
