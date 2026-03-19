import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { subscribeToAuthChanges } from './services/firebase'
import { useAuthStore } from './features/auth/auth.store'

// Register service worker for local notifications.
// Note: Service workers require a secure context (HTTPS or localhost).
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('/service-worker.js').catch(() => {
    // Registration failures are handled in the NotificationTester UI.
  })
}

// Firebase session persistence:
// - initialize auth listener once
// - keep Zustand auth store in sync across refreshes
try {
  subscribeToAuthChanges((user) => {
    const state = useAuthStore.getState()
    if (state.user !== user) {
      state.setUser(user)
    }
    if (!state.authChecked) {
      state.setAuthChecked()
    }
  })
} catch (err) {
  const message = err instanceof Error ? err.message : 'Failed to initialize Firebase auth'
  const state = useAuthStore.getState()
  state.setError(message)
  if (!state.authChecked) {
    state.setAuthChecked()
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
