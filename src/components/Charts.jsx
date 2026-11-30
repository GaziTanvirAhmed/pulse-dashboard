import { useState } from 'react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList, Line, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import ChartCard, { ChartTooltip, LegendItem } from './ChartCard.jsx'
import { CHANNELS } from '../data.js'
import { compactMoney, compactNumber, money, number } from '../format.js'

// ?static in the URL turns off chart animations (used for screenshots).
const animate = !new URLSearchParams(window.location.search).has('static')

const axisProps = {
  stroke: 'var(--axis)',
  tick: { fill: 'var(--text-muted)', fontSize: 12 },
  tickLine: false,
}
const grid = <CartesianGrid vertical={false} stroke="var(--grid)" />

// ---- Revenue over time: this period (area) vs same period last year (line) ----
export function RevenueChart({ data, totals, rangeLabel }) {
  const lastYearTotal = data.reduce((a, d) => a + d.lastYear, 0)
  const growth = ((totals.revenue - lastYearTotal) / lastYearTotal) * 100

  return (
    <ChartCard
      className="span-2"
      title="Revenue"
      subtitle={`${money(totals.revenue)} in the last ${rangeLabel} · ${growth >= 0 ? '+' : ''}${growth.toFixed(1)}% vs last year`}
      legend={<>
        <LegendItem color="var(--series-1)" label="This year" />
        <LegendItem color="var(--neutral-series)" label="Last year" line />
      </>}
      table={{
        columns: [
          { key: 'label', label: 'Period' },
          { key: 'revenue', label: 'This year', align: 'right', format: money },
          { key: 'lastYear', label: 'Last year', align: 'right', format: money },
        ],
        rows: data,
      }}
    >
      <div className="chart-box tall">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--series-1)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--series-1)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            {grid}
            <XAxis dataKey="label" {...axisProps} minTickGap={24} />
            <YAxis {...axisProps} axisLine={false} tickFormatter={compactMoney} width={56} />
            <Tooltip
              cursor={{ stroke: 'var(--axis)', strokeWidth: 1 }}
              content={<ChartTooltip formatter={money} />}
            />
            <Line
              name="Last year" isAnimationActive={animate} type="monotone" dataKey="lastYear"
              stroke="var(--neutral-series)" strokeWidth={2} dot={false}
              activeDot={{ r: 4, stroke: 'var(--surface)', strokeWidth: 2 }}
            />
            <Area
              name="This year" isAnimationActive={animate} type="monotone" dataKey="revenue"
              stroke="var(--series-1)" strokeWidth={2.5} fill="url(#revFill)"
              activeDot={{ r: 5, stroke: 'var(--surface)', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

// ---- Traffic sources: part-to-whole donut, 4 segments -----------------------
const TRAFFIC_COLORS = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)', 'var(--series-4)']

export function TrafficChart({ traffic, total }) {
  const [active, setActive] = useState(null)
  const shown = active == null ? null : traffic[active]

  return (
    <ChartCard
      title="Traffic sources"
      subtitle="Where your visitors came from"
      table={{
        columns: [
          { key: 'name', label: 'Source' },
          { key: 'visitors', label: 'Visitors', align: 'right', format: number },
          { key: 'share', label: 'Share', align: 'right', format: (v) => `${v.toFixed(1)}%` },
        ],
        rows: traffic,
      }}
    >
      <div className="donut-wrap">
        <div className="chart-box donut">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={traffic} dataKey="visitors" nameKey="name"
                innerRadius="64%" outerRadius="94%" paddingAngle={2} cornerRadius={4}
                stroke="var(--surface)" strokeWidth={2}
                onMouseEnter={(_, i) => setActive(i)} onMouseLeave={() => setActive(null)}
                isAnimationActive={false}
              >
                {traffic.map((t, i) => (
                  <Cell key={t.name} fill={TRAFFIC_COLORS[i]} opacity={active == null || active === i ? 1 : 0.35} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="donut-center">
            <span className="donut-value">{compactNumber(shown ? shown.visitors : total)}</span>
            <span className="donut-label">{shown ? shown.name : 'Visitors'}</span>
          </div>
        </div>
        <ul className="donut-legend">
          {traffic.map((t, i) => (
            <li key={t.name} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}>
              <span className="swatch" style={{ background: TRAFFIC_COLORS[i] }} />
              <span className="donut-name">{t.name}</span>
              <span className="donut-pct">{t.share.toFixed(1)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  )
}

// ---- Sales by channel: stacked bars, 3 series -------------------------------
const CHANNEL_COLORS = { online: 'var(--series-1)', marketplace: 'var(--series-2)', retail: 'var(--series-3)' }

export function ChannelChart({ data }) {
  const totals = CHANNELS.map((c) => ({ ...c, value: data.reduce((a, d) => a + d[c.key], 0) }))
  const all = totals.reduce((a, t) => a + t.value, 0)

  return (
    <ChartCard
      className="span-2"
      title="Sales by channel"
      subtitle="Revenue split across where customers bought"
      legend={totals.map((t) => (
        <LegendItem key={t.key} color={CHANNEL_COLORS[t.key]} label={t.label} value={`${((t.value / all) * 100).toFixed(0)}%`} />
      ))}
      table={{
        columns: [
          { key: 'label', label: 'Period' },
          ...CHANNELS.map((c) => ({ key: c.key, label: c.label, align: 'right', format: money })),
        ],
        rows: data,
      }}
    >
      <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap="22%">
            {grid}
            <XAxis dataKey="label" {...axisProps} minTickGap={16} />
            <YAxis {...axisProps} axisLine={false} tickFormatter={compactMoney} width={56} />
            <Tooltip cursor={{ fill: 'var(--hover)' }} content={<ChartTooltip formatter={money} />} />
            {CHANNELS.map((c, i) => (
              <Bar
                key={c.key} dataKey={c.key} name={c.label} stackId="s"
                fill={CHANNEL_COLORS[c.key]} stroke="var(--surface)" strokeWidth={1}
                radius={i === CHANNELS.length - 1 ? [4, 4, 0, 0] : 0}
                maxBarSize={36} isAnimationActive={animate}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

// ---- Revenue by category: ranked horizontal bars, one color -----------------
export function CategoryChart({ categories }) {
  return (
    <ChartCard
      title="Top categories"
      subtitle="Revenue by product category"
      table={{
        columns: [
          { key: 'name', label: 'Category' },
          { key: 'revenue', label: 'Revenue', align: 'right', format: money },
        ],
        rows: categories,
      }}
    >
      <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={categories} layout="vertical" margin={{ top: 4, right: 64, bottom: 0, left: 0 }} barCategoryGap="28%">
            <XAxis type="number" hide />
            <YAxis
              type="category" dataKey="name" width={112}
              axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)', fontSize: 13 }}
            />
            <Tooltip cursor={{ fill: 'var(--hover)' }} content={<ChartTooltip formatter={money} />} />
            <Bar dataKey="revenue" name="Revenue" fill="var(--series-1)" radius={[0, 4, 4, 0]} maxBarSize={22} isAnimationActive={animate}>
              <LabelList dataKey="revenue" position="right" formatter={compactMoney} className="bar-label" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

// ---- Orders heatmap: weekday × time of day, one-hue sequential scale --------
export function HeatmapChart({ heatmap }) {
  const max = Math.max(...heatmap.flatMap((r) => r.cells.map((c) => c.orders)))
  const [hover, setHover] = useState(null)
  const step = (v) => Math.min(6, Math.floor((v / max) * 7)) // 0..6
  const hourLabel = (h) => `${String(h).padStart(2, '0')}:00`

  return (
    <ChartCard
      className="span-2"
      title="Busiest hours"
      subtitle={hover
        ? `${hover.day} ${hourLabel(hover.hour)}–${hourLabel(hover.hour + 2)} · ${number(hover.orders)} orders`
        : 'Orders by day of week and time of day'}
      table={{
        columns: [
          { key: 'day', label: 'Day' },
          ...heatmap[0].cells.map((c, i) => ({ key: `h${i}`, label: hourLabel(c.hour), align: 'right' })),
        ],
        rows: heatmap.map((r) => Object.fromEntries([['day', r.day], ...r.cells.map((c, i) => [`h${i}`, number(c.orders)])])),
      }}
    >
      <div className="heatmap" onMouseLeave={() => setHover(null)}>
        <div />
        {heatmap[0].cells.map((c) => (
          <div key={c.hour} className="hm-hour">{c.hour % 4 === 0 ? hourLabel(c.hour) : ''}</div>
        ))}
        {heatmap.map((row) => (
          <Row key={row.day} row={row} step={step} setHover={setHover} hover={hover} />
        ))}
      </div>
      <div className="hm-scale">
        <span>Fewer</span>
        {Array.from({ length: 7 }, (_, i) => <span key={i} className="hm-swatch" style={{ background: `var(--seq-${i + 1})` }} />)}
        <span>More orders</span>
      </div>
    </ChartCard>
  )
}

function Row({ row, step, setHover, hover }) {
  return (
    <>
      <div className="hm-day">{row.day}</div>
      {row.cells.map((c) => {
        const isHover = hover && hover.day === row.day && hover.hour === c.hour
        return (
          <button
            key={c.hour}
            className={`hm-cell${isHover ? ' active' : ''}`}
            style={{ background: `var(--seq-${step(c.orders) + 1})` }}
            onMouseEnter={() => setHover({ day: row.day, ...c })}
            onFocus={() => setHover({ day: row.day, ...c })}
            aria-label={`${row.day} ${c.hour}:00, ${c.orders} orders`}
          />
        )
      })}
    </>
  )
}
