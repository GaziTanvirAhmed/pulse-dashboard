import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import ChartCard, { ChartTooltip } from '../components/ChartCard.jsx'
import { compactNumber, money, money2, number, percent } from '../format.js'

const PERIOD = { day: 'day', week: 'week', month: 'month' }
const axis = { stroke: 'var(--axis)', tick: { fill: 'var(--text-muted)', fontSize: 12 }, tickLine: false }
const animate = !new URLSearchParams(window.location.search).has('static')

const change = (now, before) => (before ? ((now - before) / before) * 100 : null)
const signed = (v) => (v == null ? '–' : `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`)

export default function Reports({ data }) {
  const { series, totals, range } = data
  const period = PERIOD[range.bucket]
  const lastYear = series.reduce((a, d) => a + d.lastYear, 0)
  const growth = change(totals.revenue, lastYear)
  const best = series.reduce((a, d) => (d.revenue > a.revenue ? d : a), series[0])

  if (!series.length) return <section className="card empty">There is no data for this period.</section>

  const tiles = [
    { label: 'Total revenue', value: money(totals.revenue), note: `${number(totals.orders)} orders` },
    { label: 'Compared with last year', value: signed(growth), note: `${money(lastYear)} last year` },
    { label: `Best ${period}`, value: money(best.revenue), note: best.label },
    { label: `Average per ${period}`, value: money(totals.revenue / series.length), note: `${series.length} periods` },
  ]

  return (
    <>
      <section className="kpis">
        {tiles.map((t) => (
          <article key={t.label} className="card stat">
            <span className="kpi-label">{t.label}</span>
            <span className="kpi-value">{t.value}</span>
            <span className="card-sub">{t.note}</span>
          </article>
        ))}
      </section>

      <div className="stack">
        <ChartCard title="Orders over time" subtitle={`Number of orders per ${period}`}>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--grid)" />
                <XAxis dataKey="label" {...axis} minTickGap={16} />
                <YAxis {...axis} axisLine={false} tickFormatter={compactNumber} width={44} />
                <Tooltip cursor={{ fill: 'var(--hover)' }} content={<ChartTooltip formatter={number} />} />
                <Bar dataKey="orders" name="Orders" fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={animate} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <section className="card">
          <header className="card-head">
            <div><h2>Sales summary</h2><p className="card-sub">One row per {period}, compared with the same period last year</p></div>
          </header>
          <div className="table-wrap">
            <table className="data-table list-table">
              <thead>
                <tr>
                  <th>Period</th><th className="num">Revenue</th><th className="num hide-sm">Last year</th>
                  <th className="num">Change</th><th className="num">Orders</th>
                  <th className="num hide-sm">Avg. order</th><th className="num hide-sm">Conversion</th>
                </tr>
              </thead>
              <tbody>
                {series.map((d, i) => {
                  const diff = change(d.revenue, d.lastYear)
                  return (
                    <tr key={`${d.label}-${i}`}>
                      <td>{d.label}</td>
                      <td className="num strong">{money(d.revenue)}</td>
                      <td className="num hide-sm">{money(d.lastYear)}</td>
                      <td className={`num delta-cell ${diff == null ? '' : diff >= 0 ? 'up' : 'down'}`}>{signed(diff)}</td>
                      <td className="num">{number(d.orders)}</td>
                      <td className="num hide-sm">{money2(d.aov)}</td>
                      <td className="num hide-sm">{percent(d.conversion)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  )
}
