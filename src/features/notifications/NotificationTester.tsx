import { useEffect, useMemo, useState } from 'react'

type PermissionState = 'default' | 'denied' | 'granted'

export function NotificationTester() {
  const [permission, setPermission] = useState<PermissionState>('default')
  const [status, setStatus] = useState<string | null>(null)

  const isSupported = useMemo(() => {
    return 'Notification' in window && 'serviceWorker' in navigator
  }, [])

  useEffect(() => {
    if (!isSupported) return
    setPermission(Notification.permission)
  }, [isSupported])

  async function requestPermission() {
    if (!isSupported) return
    try {
      const next = await Notification.requestPermission()
      setPermission(next)
    } catch {
      setStatus('Unable to request notification permission.')
    }
  }

  async function triggerNotification() {
    setStatus(null)

    if (!isSupported) {
      setStatus('Notifications or service workers are not supported in this browser.')
      return
    }

    if (Notification.permission !== 'granted') {
      setStatus('Grant notification permission to trigger alerts.')
      return
    }

    try {
      const registration = await navigator.serviceWorker.ready

      const message = {
        type: 'SHOW_NOTIFICATION',
        payload: {
          title: 'Healthcare Alert',
          body: 'Patient care update received. Click to review details.',
          tag: 'healthcare-alert',
          url: '/patients',
        },
      }

      if (navigator.serviceWorker.controller?.postMessage) {
        // Controller exists only after SW takes control of the page.
        navigator.serviceWorker.controller.postMessage(message)
      } else if (registration.active?.postMessage) {
        registration.active.postMessage(message)
      } else {
        throw new Error('Service worker is not active yet.')
      }

      setStatus('Notification triggered.')
      window.setTimeout(() => setStatus(null), 2000)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to trigger notification.'
      setStatus(message)
    }
  }

  return (
    <div className="notifTester">
      <div style={{ display: 'grid', gap: 10 }}>
        <div style={{ color: 'var(--text)', fontSize: 13 }}>
          Permission: <b style={{ color: 'var(--text-h)' }}>{permission}</b>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btnSecondary" onClick={requestPermission} type="button">
            Request Permission
          </button>
          <button
            className="btn btnPrimary"
            onClick={triggerNotification}
            type="button"
            disabled={permission !== 'granted'}
          >
            Trigger Alert
          </button>
        </div>

        {status ? (
          <div className={status.includes('triggered') ? 'successBanner' : 'errorBannerLike'} role="status">
            {status}
          </div>
        ) : null}
      </div>
    </div>
  )
}

