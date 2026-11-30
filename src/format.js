const usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const usd2 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 })
const num = new Intl.NumberFormat('en-US')
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

export const money = (v) => usd0.format(v)
export const money2 = (v) => usd2.format(v)
export const number = (v) => num.format(Math.round(v))
export const percent = (v) => `${v.toFixed(2)}%`
export const compactMoney = (v) => `$${compact.format(v)}`
export const compactNumber = (v) => compact.format(v)

export function formatValue(value, kind) {
  switch (kind) {
    case 'money': return money(value)
    case 'money2': return money2(value)
    case 'percent': return percent(value)
    default: return number(value)
  }
}
