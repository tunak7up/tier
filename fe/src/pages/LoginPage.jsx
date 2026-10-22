import { useState } from 'react'
import { ArrowLeft, KeyRound, ShieldCheck, Sparkles } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth-context'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(userName.trim(), password)
      navigate(location.state?.from || '/admin/ratings', { replace: true })
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="login-page">
      <div className="login-backdrop" aria-hidden="true">
        <div className="backdrop-orb orb-one" />
        <div className="backdrop-orb orb-two" />
        <div className="backdrop-grid" />
      </div>
      <div className="login-card">
        <Link to="/" className="back-link"><ArrowLeft size={15} /> Back to tier list</Link>
        <div className="login-icon"><ShieldCheck size={24} /></div>
        <p className="eyebrow">ADMINISTRATION</p>
        <h1>Welcome back</h1>
        <p className="login-intro">Sign in with your administrator account to manage the rankings.</p>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Username</span>
            <input
              autoComplete="username"
              value={userName}
              onChange={(event) => setUserName(event.target.value)}
              placeholder="Your admin username"
              required
            />
          </label>
          <label className="form-field">
            <span>Password</span>
            <div className="input-with-icon">
              <KeyRound size={16} />
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>
          </label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary button-full" type="submit" disabled={submitting}>
            {submitting ? <span className="spinner spinner-small" /> : <Sparkles size={16} />}
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="login-footnote">Admin access only · Registration is disabled</p>
      </div>
    </section>
  )
}
