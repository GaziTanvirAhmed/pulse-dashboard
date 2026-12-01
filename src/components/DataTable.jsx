import { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight } from 'lucide-react'

const PAGE_SIZE = 10

function compare(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), 'en', { numeric: true })
}

// Table with sortable columns and pages.
// columns: [{ key, label, className, render(row) }]. `resetKey` changes when the
// filters change, which sends the table back to its first page.
export default function DataTable({ columns, rows, rowKey, initialSort, resetKey = '', emptyText }) {
  const [sort, setSort] = useState(initialSort)
  const [paging, setPaging] = useState({ resetKey, page: 1 })

  const sign = sort.dir === 'asc' ? 1 : -1
  const sorted = [...rows].sort((a, b) => sign * compare(a[sort.key], b[sort.key]))
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const page = paging.resetKey === resetKey ? Math.min(paging.page, pages) : 1
  const goTo = (n) => setPaging({ resetKey, page: n })

  const sortBy = (key) => {
    setSort((s) => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }))
    goTo(1)
  }

  return (
    <>
      <div className="table-wrap">
        <table className="data-table list-table">
          <thead>
            <tr>
              {columns.map((c) => {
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
            {sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((row) => (
              <tr key={row[rowKey]}>
                {columns.map((c) => <td key={c.key} className={c.className}>{c.render ? c.render(row) : row[c.key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!rows.length && <div className="empty">{emptyText}</div>}

      {pages > 1 && (
        <div className="pager">
          <span className="card-sub">Page {page} of {pages}</span>
          <button className="icon-btn" aria-label="Previous page" disabled={page === 1} onClick={() => goTo(page - 1)}><ChevronLeft size={18} /></button>
          <button className="icon-btn" aria-label="Next page" disabled={page === pages} onClick={() => goTo(page + 1)}><ChevronRight size={18} /></button>
        </div>
      )}
    </>
  )
}
