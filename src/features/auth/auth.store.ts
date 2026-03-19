import { create } from 'zustand'
import type { User } from 'firebase/auth'
import { loginWithEmailPassword, logout, registerWithEmailPassword } from '../../services/firebase'

type AuthState = {
  user: User | null
  authChecked: boolean
  loading: boolean
  error: string | null

  setUser: (user: User | null) => void
  setAuthChecked: () => void
  setError: (message: string | null) => void

  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  authChecked: false,
  loading: false,
  error: null,

  setUser: (user) => set({ user }),
  setAuthChecked: () => set({ authChecked: true }),
  setError: (message) => set({ error: message }),

  login: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const result = await loginWithEmailPassword(email, password)
      set({ user: result.user, authChecked: true })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed'
      set({ error: message })
    } finally {
      set({ loading: false })
    }
  },

  register: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const result = await registerWithEmailPassword(email, password)
      set({ user: result.user, authChecked: true })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Registration failed'
      set({ error: message })
    } finally {
      set({ loading: false })
    }
  },

  logout: async () => {
    set({ loading: true, error: null })
    try {
      await logout()
      set({ user: null, authChecked: true })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Logout failed'
      set({ error: message })
    } finally {
      set({ loading: false })
    }
  },
}))

