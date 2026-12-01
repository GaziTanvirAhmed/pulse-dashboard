import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { DEFAULT_GOAL } from '../useGoal.js'
import { money } from '../format.js'

export default function Settings({ theme, setTheme, goal, setGoal }) {
  const [draft, setDraft] = useState(String(goal))
  const [message, setMessage] = useState({ text: '', error: false })

  const save = (e) => {
    e.preventDefault()
    const value = Number(draft)
    if (!Number.isFinite(value) || value < 1000 || value > 100_000_000) {
      setMessage({ text: 'Enter an amount between 1,000 and 100,000,000.', error: true })
      return
    }
    setGoal(Math.round(value))
    setDraft(String(Math.round(value)))
    setMessage({ text: `Monthly goal set to ${money(value)}.`, error: false })
  }

  const reset = () => {
    setGoal(DEFAULT_GOAL)
    setDraft(String(DEFAULT_GOAL))
    setMessage({ text: `Monthly goal reset to ${money(DEFAULT_GOAL)}.`, error: false })
  }

  return (
    <div className="stack settings">
      <section className="card">
        <header className="card-head"><div><h2>Appearance</h2><p className="card-sub">Choose how the dashboard looks</p></div></header>
        <div className="segmented theme-pick" role="group" aria-label="Theme">
          {[['light', 'Light', Sun], ['dark', 'Dark', Moon]].map(([key, label, Icon]) => (
            <button key={key} aria-pressed={theme === key} className={theme === key ? 'on' : ''} onClick={() => setTheme(key)}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>
      </section>

      <form className="card" onSubmit={save} noValidate>
        <header className="card-head"><div><h2>Monthly sales goal</h2><p className="card-sub">Shown in the progress bar in the side menu</p></div></header>
        <label className="field">
          <span>Goal in US dollars</span>
          <input type="number" min="1000" step="1000" inputMode="numeric" value={draft} onChange={(e) => { setDraft(e.target.value); setMessage({ text: '', error: false }) }} aria-invalid={message.error} />
        </label>
        <div className="form-actions">
          <button type="submit" className="btn primary">Save goal</button>
          <button type="button" className="btn" onClick={reset}>Reset</button>
        </div>
        <p className={`form-message${message.error ? ' error' : ''}`} role="status">{message.text}</p>
      </form>

      <p className="card-sub">These settings are saved in this browser only.</p>
    </div>
  )
}
