import { buildHealthcareNotificationCopy, type HealthcareNotificationPayload } from './healthcareNotification.types'
import { useNotificationHistoryStore } from './notificationHistory.store'

export type { HealthcareNotificationPayload, HealthcareNotificationKind } from './healthcareNotification.types'

function newHistoryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `hc-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

/**
 * Records the alert in dashboard history and asks the service worker to show a system notification.
 * No FCM / push — uses existing SW + postMessage only.
 */
export async function sendNotification(payload: HealthcareNotificationPayload): Promise<void> {
  const { title, body, path } = buildHealthcareNotificationCopy(payload)

  useNotificationHistoryStore.getState().push({
    id: newHistoryId(),
    kind: payload.kind,
    patientId: payload.patientId,
    patientName: payload.patientName,
    title,
    body,
    path,
    at: new Date().toISOString(),
  })

  if (!('serviceWorker' in navigator)) {
    return
  }

  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return
  }

  const message = {
    type: 'SHOW_HEALTHCARE_NOTIFICATION',
    payload: {
      kind: payload.kind,
      patientId: payload.patientId,
      patientName: payload.patientName,
      title,
      body,
      path,
      tag: `hc-${payload.kind}-${payload.patientId}`,
    },
  }

  const registration = await navigator.serviceWorker.ready

  if (navigator.serviceWorker.controller?.postMessage) {
    navigator.serviceWorker.controller.postMessage(message)
  } else if (registration.active?.postMessage) {
    registration.active.postMessage(message)
  } else {
    throw new Error('Service worker is not active yet.')
  }
}
