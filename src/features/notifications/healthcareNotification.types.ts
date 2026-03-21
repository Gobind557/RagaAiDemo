export type HealthcareNotificationKind = 'PATIENT_ALERT' | 'DISCHARGE' | 'CARE_UPDATE'

export type HealthcareNotificationPayload = {
  kind: HealthcareNotificationKind
  patientId: string
  patientName?: string
  title?: string
  body?: string
  /** Deep link path (e.g. `/patients?patientId=p-1001`). Built automatically if omitted. */
  path?: string
}

export function buildHealthcareNotificationCopy(payload: HealthcareNotificationPayload): {
  title: string
  body: string
  path: string
} {
  const path =
    payload.path ??
    `/patients?patientId=${encodeURIComponent(payload.patientId)}`
  const name = payload.patientName ?? 'Patient'

  const defaults: Record<HealthcareNotificationKind, { title: string; body: string }> = {
    PATIENT_ALERT: {
      title: `Critical alert • ${name}`,
      body: 'Vitals or risk threshold exceeded. Review immediately.',
    },
    DISCHARGE: {
      title: `Discharge ready • ${name}`,
      body: 'Discharge paperwork and follow-ups are pending sign-off.',
    },
    CARE_UPDATE: {
      title: `Care team update • ${name}`,
      body: 'New notes, orders, or tasks require your attention.',
    },
  }

  const d = defaults[payload.kind]
  return {
    title: payload.title ?? d.title,
    body: payload.body ?? d.body,
    path,
  }
}
