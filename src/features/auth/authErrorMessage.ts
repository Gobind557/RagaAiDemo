import type { FirebaseError } from 'firebase/app'

function isFirebaseError(err: unknown): err is FirebaseError {
  return typeof err === 'object' && err !== null && 'code' in err && typeof (err as FirebaseError).code === 'string'
}

/** User-facing copy — no "Firebase:" prefix */
export function getAuthErrorMessage(err: unknown): string {
  if (isFirebaseError(err)) {
    switch (err.code) {
      case 'auth/email-already-in-use':
        return 'Email already in use.'
      case 'auth/invalid-credential':
        return 'Invalid email or password.'
      case 'auth/wrong-password':
        return 'Incorrect password.'
      case 'auth/user-not-found':
        return 'No account found for this email.'
      case 'auth/invalid-email':
        return 'Please enter a valid email address.'
      case 'auth/weak-password':
        return 'Password should be at least 6 characters.'
      case 'auth/too-many-requests':
        return 'Too many attempts. Please try again later.'
      case 'auth/network-request-failed':
        return 'Network error. Check your connection and try again.'
      case 'auth/user-disabled':
        return 'This account has been disabled.'
      case 'auth/operation-not-allowed':
        return 'This sign-in method is not enabled.'
      case 'auth/requires-recent-login':
        return 'Please sign in again to continue.'
      default:
        break
    }
  }

  if (err instanceof Error) {
    const stripped = err.message.replace(/^Firebase:\s*(Error\s*)?(\([^)]+\))\.?\s*/i, '').trim()
    if (stripped && !/^firebase/i.test(stripped)) {
      return stripped
    }
  }

  return 'Something went wrong. Please try again.'
}
