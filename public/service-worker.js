/* eslint-disable no-restricted-globals */

/**
 * Healthcare-style notifications: structured payload, actions, deep links.
 * Navigation: focus an existing app tab and postMessage SPA path (no Workbox).
 */

self.addEventListener('message', (event) => {
  const data = event.data
  if (!data || data.type !== 'SHOW_HEALTHCARE_NOTIFICATION') return

  const payload = data.payload || {}
  const title = payload.title || 'Healthcare Alert'
  const body = payload.body || 'You have a new notification.'
  const path = typeof payload.path === 'string' ? payload.path : '/patients'
  const tag = payload.tag || 'healthcare-alert'

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      renotify: true,
      icon: '/icons.svg',
      data: {
        path,
        patientId: payload.patientId,
        kind: payload.kind,
      },
      actions: [
        { action: 'view', title: 'View Patient' },
        { action: 'dismiss', title: 'Dismiss' },
      ],
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  if (event.action === 'dismiss') {
    return
  }

  const data = event.notification.data || {}
  const path = typeof data.path === 'string' ? data.path : '/patients'
  const origin = self.location.origin
  const absoluteUrl = path.startsWith('http') ? path : `${origin}${path.startsWith('/') ? path : `/${path}`}`

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      const appClients = windowClients.filter((c) => c.url.startsWith(origin))

      const preferred =
        appClients.find((c) => 'focused' in c && c.focused) || appClients[0]

      if (preferred && 'focus' in preferred) {
        preferred.postMessage({ type: 'SW_NAVIGATE', path })
        return preferred.focus()
      }

      if (clients.openWindow) {
        return clients.openWindow(absoluteUrl)
      }
    }),
  )
})
