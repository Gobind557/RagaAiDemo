import { getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth'

type FirebaseConfig = {
  apiKey: string
  authDomain: string
  projectId: string
  storageBucket: string
  messagingSenderId: string
  appId: string
}

let _app: FirebaseApp | null = null
let _auth: Auth | null = null

function getRequiredEnv(): Partial<FirebaseConfig> {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
    appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
  }
}

function buildFirebaseConfig(): FirebaseConfig {
  const env = getRequiredEnv()
  const missing = Object.entries(env)
    .filter(([, value]) => !value)
    .map(([key]) => key)

  if (missing.length > 0) {
    throw new Error(
      `Missing Firebase env vars: ${missing.join(', ')}. ` +
        `Set VITE_FIREBASE_* variables in your environment.`,
    )
  }

  return env as FirebaseConfig
}

function initAppIfNeeded(): FirebaseApp {
  if (_app) return _app

  const config = buildFirebaseConfig()
  const existing = getApps()
  _app = existing.length > 0 ? existing[0] : initializeApp(config)
  return _app
}

export function initFirebaseAuth(): Auth {
  if (_auth) return _auth
  const app = initAppIfNeeded()
  _auth = getAuth(app)
  return _auth
}

export async function loginWithEmailPassword(email: string, password: string) {
  const auth = initFirebaseAuth()
  return signInWithEmailAndPassword(auth, email, password)
}

export async function registerWithEmailPassword(email: string, password: string) {
  const auth = initFirebaseAuth()
  return createUserWithEmailAndPassword(auth, email, password)
}

export async function logout() {
  const auth = initFirebaseAuth()
  await signOut(auth)
}

export function subscribeToAuthChanges(onUser: (user: User | null) => void) {
  const auth = initFirebaseAuth()
  return onAuthStateChanged(auth, onUser)
}

