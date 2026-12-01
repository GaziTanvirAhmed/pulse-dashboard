import { useState } from 'react'
import { Download, Search } from 'lucide-react'
import DataTable from '../components/DataTable.jsx'
import { saveCsv } from '../csv.js'
import { money, number } from '../format.js'

const LOW_STOCK = 20

function stockLevel(stock) {
  if (stock === 0) return { label: 'Out of stock', className: 'refunded' }
  if (stock <= LOW_STOCK) return { label: `Low: ${stock}`, className: 'pending' }
  return { label: `${number(stock)} in stock`, className: 'paid' }
}

const COLUMNS = [
  { key: 'name', label: 'Product', render: (p) => <strong>{p.name}</strong> },
  { key: 'category', label: 'Category', className: 'hide-sm' },
  { key: 'price', label: 'Price', className: 'num hide-sm', render: (p) => money(p.price) },
  { key: 'stock', label: 'Stock', render: (p) => { const s = stockLevel(p.stock); return <span className={`status ${s.className}`}>{s.label}</span> } },
  { key: 'sold', label: 'Sold', className: 'num', render: (p) => number(p.sold) },
  { key: 'revenue', label: 'Revenue', className: 'num', render: (p) => <strong>{money(p.revenue)}</strong> },
]

export default function Products({ products }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [lowOnly, setLowOnly] = useState(false)

  const categories = [...new Set(products.map((p) => p.category))].sort()
  const q = search.trim().toLowerCase()
  const withRevenue = products.map((p) => ({ ...p, revenue: p.price * p.sold }))
  const rows = withRevenue.filter((p) => (category === 'all' || p.category === category)
    && (!lowOnly || p.stock <= LOW_STOCK)
    && (!q || p.name.toLowerCase().includes(q)))

  const exportRows = () => saveCsv(
    'pulse-products.csv',
    ['Product', 'Category', 'Price', 'Stock', 'Sold (30 days)', 'Revenue (30 days)'],
    rows.map((p) => [p.name, p.category, p.price, p.stock, p.sold, p.revenue]),
  )

  return (
    <section className="card">
      <div className="table-tools">
        <label className="search">
          <Search size={16} />
          <span className="sr-only">Search products</span>
          <input type="search" placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <select className="select" aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <label className="check">
          <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} /> Low or no stock
        </label>
        <button className="btn push" disabled={!rows.length} onClick={exportRows}><Download size={16} /> Export CSV</button>
      </div>

      <p className="card-sub table-count" role="status">
        {number(rows.length)} {rows.length === 1 ? 'product' : 'products'} · sales from the last 30 days
      </p>

      <DataTable
        columns={COLUMNS} rows={rows} rowKey="name" initialSort={{ key: 'revenue', dir: 'desc' }}
        resetKey={`${q}|${category}|${lowOnly}`} emptyText="No products match these filters."
      />
    </section>
  )
}
