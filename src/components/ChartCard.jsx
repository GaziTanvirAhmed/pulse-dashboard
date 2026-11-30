import { useId, useState } from 'react'
import { BarChart3, Table2 } from 'lucide-react'

// A card that holds one chart, with a toggle to show the same data as a table.
export default function ChartCard({ title, subtitle, legend, table, className = '', children }) {
  const [asTable, setAsTable] = useState(false)
  const id = useId()

  return (
    <section className={`card ${className}`} aria-labelledby={id}>
      <header className="card-head">
        <div>
          <h2 id={id}>{title}</h2>
          {subtitle && <p className="card-sub">{subtitle}</p>}
        </div>
        {table && (
          <button
            className="icon-btn"
            onClick={() => setAsTable((v) => !v)}
            aria-pressed={asTable}
            title={asTable ? 'Show chart' : 'Show as table'}
          >
            {asTable ? <BarChart3 size={16} /> : <Table2 size={16} />}
            <span className="sr-only">{asTable ? 'Show chart' : 'Show as table'}</span>
          </button>
        )}
      </header>

      {legend && !asTable && <div className="legend">{legend}</div>}

      {asTable ? (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>{table.columns.map((c) => <th key={c.key} className={c.align === 'right' ? 'num' : ''}>{c.label}</th>)}</tr>
            </thead>
            <tbody>
              {table.rows.map((row, i) => (
                <tr key={i}>
                  {table.columns.map((c) => (
                    <td key={c.key} className={c.align === 'right' ? 'num' : ''}>
                      {c.format ? c.format(row[c.key]) : row[c.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        children
      )}
    </section>
  )
}

export function LegendItem({ color, label, value, line = false }) {
  return (
    <span className="legend-item">
      <span className={line ? 'swatch line' : 'swatch'} style={{ background: color }} />
      <span>{label}</span>
      {value != null && <strong>{value}</strong>}
    </span>
  )
}

// Shared tooltip body for Recharts charts.
export function ChartTooltip({ active, payload, label, formatter, labelFormatter }) {
  if (!active || !payload?.length) return null
  return (
    <div className="tooltip">
      {label != null && <div className="tooltip-label">{labelFormatter ? labelFormatter(label) : label}</div>}
      {payload.map((p) => (
        <div key={p.dataKey ?? p.name} className="tooltip-row">
          <span className="swatch" style={{ background: p.color ?? p.payload?.fill }} />
          <span className="tooltip-name">{p.name}</span>
          <span className="tooltip-value">{formatter ? formatter(p.value) : p.value}</span>
        </div>
      ))}
    </div>
  )
}
