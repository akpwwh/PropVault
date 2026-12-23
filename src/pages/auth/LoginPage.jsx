import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react'
import Logo from '../../components/common/Logo'
import SimulatedBadge from '../../components/common/SimulatedBadge'
import { useAuth } from '../../context/AuthContext'
import { authService } from '../../services/authService'

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

export default function LoginPage() {
  const { user, login, register } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState('user')
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', remember: false })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [forgot, setForgot] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/app'} replace />

  const validate = () => {
    const e = {}
    if (!form.email) e.email = 'Email is required.'
    else if (!emailOk(form.email)) e.email = 'Enter a valid email address.'
    if (!forgot) {
      if (!form.password) e.password = 'Password is required.'
      else if (form.password.length < 6) e.password = 'Password must be at least 6 characters.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev) => {
    ev.preventDefault()
    setServerError('')
    if (!validate()) return
    setLoading(true)
    try {
      if (forgot) { await authService.requestReset(form.email); setResetSent(true) }
      else if (mode === 'register') { const s = await register({ ...form, role }); navigate(s.role === 'admin' ? '/admin' : '/app') }
      else { const s = await login({ ...form, role }); navigate(s.role === 'admin' ? '/admin' : '/app') }
    } catch (err) { setServerError(err.message) }
    finally { setLoading(false) }
  }

  const fillDemo = () => setForm((f) => ({
    ...f,
    email: role === 'admin' ? 'admin@propvault.demo' : 'user@propvault.demo',
    password: role === 'admin' ? 'Admin@1234' : 'User@1234',
  }))
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <div className="card p-8">
          <h1 className="text-3xl font-semibold">{forgot ? 'Reset password' : mode === 'register' ? 'Create account' : 'Sign in'}</h1>
          <p className="mt-1 text-sm text-espresso">{forgot ? 'Enter your email to receive a reset link.' : mode === 'register' ? 'Register a new PropVault account.' : 'Access your property records.'}</p>

          {!forgot && (
            <div className="mt-6 grid grid-cols-2 border border-beige">
              {['user', 'admin'].map((r) => (
                <button key={r} type="button" onClick={() => { setRole(r); setErrors({}); setServerError('') }}
                  className={`py-2 text-sm font-medium capitalize transition-colors ${role === r ? 'bg-espresso text-ivory' : 'text-espresso hover:bg-cream'}`}>
                  {r === 'admin' ? 'Administrator' : 'User'}
                </button>
              ))}
            </div>
          )}

          {resetSent ? (
            <div className="mt-6 flex items-start gap-3 border border-sage/50 bg-sage-soft p-4 text-sm">
              <CheckCircle2 size={18} className="mt-0.5 text-sage" />
              <div><p>If an account exists for {form.email}, a reset link would be sent.</p><div className="mt-2"><SimulatedBadge label="No email actually sent" /></div></div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-6 space-y-4">
              {serverError && (
                <div className="flex items-start gap-2 border border-clay/40 bg-clay-soft p-3 text-sm text-clay"><AlertCircle size={16} className="mt-0.5" />{serverError}</div>
              )}
              {mode === 'register' && !forgot && (
                <div>
                  <label className="label" htmlFor="name">Full Name</label>
                  <input id="name" type="text" className="input" value={form.name} onChange={set('name')} placeholder="e.g. Ananya Rao" />
                </div>
              )}
              <div>
                <label className="label" htmlFor="email">Email</label>
                <input id="email" type="email" className="input" value={form.email} onChange={set('email')} autoComplete="email" />
                {errors.email && <p className="mt-1 text-xs text-clay">{errors.email}</p>}
              </div>
              {!forgot && (
                <div>
                  <label className="label" htmlFor="password">Password</label>
                  <div className="relative">
                    <input id="password" type={show ? 'text' : 'password'} className="input pr-10" value={form.password} onChange={set('password')} autoComplete="current-password" />
                    <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-taupe hover:text-espresso">
                      {show ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.password && <p className="mt-1 text-xs text-clay">{errors.password}</p>}
                </div>
              )}
              {!forgot && (
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-espresso"><input type="checkbox" checked={form.remember} onChange={set('remember')} className="accent-espresso" /> Remember me</label>
                  <button type="button" onClick={() => { setForgot(true); setErrors({}); setServerError('') }} className="text-espresso underline underline-offset-2 hover:text-chocolate">Forgot password?</button>
                </div>
              )}
              <button className="btn-primary w-full" disabled={loading}>{loading ? 'Please wait…' : forgot ? 'Send reset link' : mode === 'register' ? 'Create account' : 'Sign in'}</button>
            </form>
          )}

          {!forgot && (
            <p className="mt-4 text-center text-sm text-espresso">
              {mode === 'register' ? 'Already have an account? ' : "Don't have an account? "}
              <button type="button" onClick={() => { setMode(mode === 'register' ? 'login' : 'register'); setErrors({}); setServerError('') }} className="font-medium underline underline-offset-2">
                {mode === 'register' ? 'Sign in' : 'Create account'}
              </button>
            </p>
          )}

          {forgot && (
            <button onClick={() => { setForgot(false); setResetSent(false) }} className="mt-4 text-sm text-espresso underline underline-offset-2">Back to sign in</button>
          )}
        </div>

        {!forgot && (
          <div className="mt-4 border border-dashed border-taupe p-4 text-sm text-espresso">
            <div className="mb-1 flex items-center justify-between"><SimulatedBadge label="Demo login" />
              <button onClick={fillDemo} className="text-xs underline underline-offset-2">Fill {role} credentials</button></div>
            <p className="text-xs">Authenticated against the FastAPI + SQLite backend.</p>
          </div>
        )}
      </div>
    </div>
  )
}
