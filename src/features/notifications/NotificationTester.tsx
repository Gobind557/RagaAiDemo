import { useEffect, useMemo, useState } from 'react'

type PermissionState = 'default' | 'denied' | 'granted'

export function NotificationTester() {
  const [permission, setPermission] = useState<PermissionState>('default')
  const [status, setStatus] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [history, setHistory] = useState<Array<{ id: string; title: string; body: string; at: string }>>([])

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
    setToast(null)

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

      const payload = {
        title: 'Healthcare Alert',
        body: 'Patient care update received. Click to review details.',
        tag: 'healthcare-alert',
        url: '/patients',
      }

      const message = {
        type: 'SHOW_NOTIFICATION',
        payload: {
          ...payload,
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
      setToast('Notification sent. Click it to open patient details.')
      setHistory((h) => [
        {
          id: `${Date.now()}`,
          title: payload.title,
          body: payload.body,
          at: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
        },
        ...h,
      ].slice(0, 6))
      window.setTimeout(() => {
        setStatus(null)
        setToast(null)
      }, 2200)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to trigger notification.'
      setStatus(message)
    }
  }

  return (
    <div className="notifTester">
      <div className="notifTesterLayout">
        <div className="notifPermissionLine">
          Permission: <b className="notifPermissionValue">{permission}</b>
        </div>

        <div className="notifActions">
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

        <div className="notifHistory">
          <div className="notifHistoryTitle">Notification History</div>
          {history.length === 0 ? (
            <div className="notifHistoryEmpty">
              No notifications yet. Trigger one to populate this list.
            </div>
          ) : (
            <div className="notifHistoryGrid">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="notifHistoryItem"
                >
                  <div className="notifHistoryTop">
                    <div className="notifHistoryItemTitle">{item.title}</div>
                    <div className="notifHistoryItemAt">{item.at}</div>
                  </div>
                  <div className="notifHistoryItemBody">{item.body}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {toast ? (
        <div className="toast" role="status">
          {toast}
        </div>
      ) : null}
    </div>
  )
}

