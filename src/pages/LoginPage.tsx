import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../features/auth/auth.store'
import { Button } from '../shared/ui/Button'
import { Input } from '../shared/ui/Input'

const TOAST_MS = 5200

export default function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const register = useAuthStore((s) => s.register)
  const loading = useAuthStore((s) => s.loading)
  const error = useAuthStore((s) => s.error)
  const authChecked = useAuthStore((s) => s.authChecked)
  const user = useAuthStore((s) => s.user)
  const setStoreError = useAuthStore((s) => s.setError)

  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current != null) {
      window.clearTimeout(toastTimerRef.current)
    }
    setToastMessage(message)
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null)
      toastTimerRef.current = null
    }, TOAST_MS)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current != null) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (authChecked && user) {
      navigate('/', { replace: true })
    }
  }, [authChecked, user, navigate])

  useEffect(() => {
    if (error) {
      showToast(error)
    }
  }, [error, showToast])

  const canSubmit = useMemo(() => {
    if (loading) return false
    if (!email.trim() || !password) return false
    if (mode === 'signup' && password !== confirmPassword) return false
    return true
  }, [email, password, confirmPassword, loading, mode])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()

    const trimmedEmail = email.trim()
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    if (!emailOk) {
      showToast('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      showToast('Password must be at least 6 characters.')
      return
    }

    if (mode === 'signup') {
      if (password !== confirmPassword) {
        showToast('Passwords do not match.')
        return
      }
      await register(trimmedEmail, password)
      return
    }

    await login(trimmedEmail, password)
  }

  return (
    <div className="centeredScreen">
      {toastMessage ? (
        <div className="toast toast--auth toast--error" role="alert" aria-live="assertive">
          {toastMessage}
        </div>
      ) : null}

      <div
        style={{
          width: 'min(520px, 100%)',
          border: '1px solid var(--border)',
          background: '#fff',
          borderRadius: 18,
          padding: 20,
          boxShadow: '0 10px 25px rgba(0,0,0,0.06)',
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
              setStoreError(null)
              setToastMessage(null)
              if (toastTimerRef.current != null) {
                window.clearTimeout(toastTimerRef.current)
                toastTimerRef.current = null
              }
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
              setStoreError(null)
              setToastMessage(null)
              if (toastTimerRef.current != null) {
                window.clearTimeout(toastTimerRef.current)
                toastTimerRef.current = null
              }
            }}
            disabled={loading}
          >
            Sign up
          </button>
        </div>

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
        </form>
      </div>
    </div>
  )
}
