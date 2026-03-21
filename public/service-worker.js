/* eslint-disable no-restricted-globals */


self.addEventListener('message', (event) => {
  const data = event.data
  if (!data || data.type !== 'SHOW_NOTIFICATION') return

  const payload = data.payload || {}
  const title = payload.title || 'Healthcare Alert'
  const body = payload.body || 'You have a new notification.'
  const tag = payload.tag || 'healthcare-alert'
  const url = payload.url || '/patients'

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      data: { url },
      renotify: true,
      icon: '/icons.svg',
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  const url = event.notification?.data?.url || '/patients'
  event.waitUntil(
    clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(() => clients.openWindow(url)),
  )
})

