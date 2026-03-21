import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * Listens for navigate commands from the service worker (notification clicks)
 * so we can update the SPA route without a full page reload.
 */
export function ServiceWorkerNavigateBridge() {
  const navigate = useNavigate()

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const d = event.data
      if (d?.type === 'SW_NAVIGATE' && typeof d.path === 'string') {
        navigate(d.path)
      }
    }

    navigator.serviceWorker?.addEventListener('message', handler)
    return () => navigator.serviceWorker?.removeEventListener('message', handler)
  }, [navigate])

  return null
}
