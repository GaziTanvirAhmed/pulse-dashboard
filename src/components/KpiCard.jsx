import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { Area, AreaChart, ResponsiveContainer } from 'recharts'
import { formatValue } from '../format.js'

export default function KpiCard({ kpi, trend, icon: Icon }) {
  const up = kpi.delta >= 0
  const gradientId = `spark-${kpi.key}`

  return (
    <article className="kpi">
      <div className="kpi-top">
        <span className="kpi-icon"><Icon size={18} /></span>
        <span className="kpi-label">{kpi.label}</span>
      </div>

      <div className="kpi-value">{formatValue(kpi.value, kpi.format)}</div>

      <div className={`delta ${up ? 'up' : 'down'}`}>
        {up ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
        <span>{up ? '+' : ''}{kpi.delta.toFixed(1)}%</span>
        <span className="delta-note">vs previous period</span>
      </div>

      {/* Decorative trend line; exact values are in the charts and their tables. */}
      <div className="spark" aria-hidden="true">
        <ResponsiveContainer width="100%" height={44}>
          <AreaChart data={trend} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--series-1)" stopOpacity={0.28} />
                <stop offset="100%" stopColor="var(--series-1)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey={kpi.key}
              stroke="var(--series-1)"
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              isAnimationActive={false}
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </article>
  )
}
