import { useState } from 'react'
import { Activity, Eye, EyeOff } from 'lucide-react'

// Interface only: nothing is checked against a server and nothing is stored.
// To make it real, send the form to your auth API in `submit` and protect the
// data on the server. Hiding screens in the browser is not security.
export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState({})

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email address.'
    if (password.length < 8) next.password = 'Password must be at least 8 characters.'
    setErrors(next)
    if (!Object.keys(next).length) window.location.hash = '#/overview'
  }

  return (
    <main className="login">
      <form className="card login-card" onSubmit={submit} noValidate>
        <div className="brand">
          <span className="brand-mark"><Activity size={18} strokeWidth={2.6} /></span>
          <span>Pulse</span>
        </div>
        <div>
          <h1>Welcome back</h1>
          <p className="muted">Sign in to see your store.</p>
        </div>

        <label className="field">
          <span>Email</span>
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} aria-describedby="email-error" />
          <small id="email-error" className="field-error">{errors.email}</small>
        </label>

        <div className="field">
          <label htmlFor="password">Password</label>
          <div className="password">
            <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errors.password} aria-describedby="password-error" />
            <button type="button" className="icon-btn" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <small id="password-error" className="field-error">{errors.password}</small>
        </div>

        <button type="submit" className="btn primary">Sign in</button>
        <p className="card-sub login-note">Demo screen. There is no real authentication, so do not enter a real password.</p>
      </form>
    </main>
  )
}
