import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../features/auth/auth.store'
import { Button } from '../shared/ui/Button'
import { ErrorBanner } from '../shared/ui/ErrorBanner'
import { Input } from '../shared/ui/Input'

export default function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const register = useAuthStore((s) => s.register)
  const loading = useAuthStore((s) => s.loading)
  const error = useAuthStore((s) => s.error)
  const authChecked = useAuthStore((s) => s.authChecked)
  const user = useAuthStore((s) => s.user)

  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)

  useEffect(() => {
    if (authChecked && user) {
      navigate('/', { replace: true })
    }
  }, [authChecked, user, navigate])

  const canSubmit = useMemo(() => {
    if (loading) return false
    if (!email.trim() || !password) return false
    if (mode === 'signup' && password !== confirmPassword) return false
    return true
  }, [email, password, confirmPassword, loading, mode])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLocalError(null)

    const trimmedEmail = email.trim()
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    if (!emailOk) {
      setLocalError('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.')
      return
    }

    if (mode === 'signup') {
      if (password !== confirmPassword) {
        setLocalError('Passwords do not match.')
        return
      }
      await register(trimmedEmail, password)
      return
    }

    await login(trimmedEmail, password)
  }

  return (
    <div className="centeredScreen">
      <div
        style={{
          width: 'min(520px, 100%)',
          border: '1px solid var(--border)',
          background: 'rgba(0,0,0,0.01)',
          borderRadius: 18,
          padding: 20,
          boxShadow: '0 10px 25px rgba(0,0,0,0.04)',
        }}
      >
        <div style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.6px' }}>
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </div>
          <div style={{ color: 'var(--text)' }}>
            B2B access for patient operations and analytics.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${mode === 'login' ? 'btnPrimary' : 'btnSecondary'}`}
            onClick={() => {
              setMode('login')
              setLocalError(null)
            }}
            disabled={loading}
          >
            Login
          </button>
          <button
            type="button"
            className={`btn ${mode === 'signup' ? 'btnPrimary' : 'btnSecondary'}`}
            onClick={() => {
              setMode('signup')
              setLocalError(null)
            }}
            disabled={loading}
          >
            Sign up
          </button>
        </div>

        {(localError ?? error) ? (
          <div style={{ marginBottom: 14 }}>
            {localError ? <ErrorBanner message={localError} /> : null}
            {!localError && error ? <ErrorBanner message={error} /> : null}
          </div>
        ) : null}

        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
          <Input
            label="Work email"
            value={email}
            onChange={setEmail}
            placeholder="name@hospital.com"
            type="email"
            autoComplete="email"
          />
          <Input
            label="Password"
            value={password}
            onChange={setPassword}
            placeholder="••••••••"
            type="password"
            autoComplete="current-password"
          />

          {mode === 'signup' ? (
            <Input
              label="Confirm password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="••••••••"
              type="password"
              autoComplete="new-password"
            />
          ) : null}

          <Button type="submit" disabled={!canSubmit} variant="primary">
            {loading ? (mode === 'login' ? 'Signing in...' : 'Creating account...') : mode === 'login' ? 'Login' : 'Create account'}
          </Button>

          <div style={{ color: 'var(--text)', fontSize: 14, marginTop: 4 }}>
            Demo note: set Firebase env vars in `VITE_FIREBASE_*` to enable real authentication.
          </div>
        </form>
      </div>
    </div>
  )
}

