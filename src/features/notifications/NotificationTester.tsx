import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { mockPatients } from '../../entities/patient/patient.data'
import { useNotificationHistoryStore } from './notificationHistory.store'
import type { HealthcareNotificationKind } from './healthcareNotification.types'
import { sendNotification } from './sendNotification'

type PermissionState = 'default' | 'denied' | 'granted'

const KINDS: HealthcareNotificationKind[] = ['PATIENT_ALERT', 'DISCHARGE', 'CARE_UPDATE']

const KIND_LABELS: Record<HealthcareNotificationKind, string> = {
  PATIENT_ALERT: 'Patient alert',
  DISCHARGE: 'Discharge',
  CARE_UPDATE: 'Care update',
}

const TOAST_MS = 4000

export function NotificationTester() {
  const navigate = useNavigate()
  const [permission, setPermission] = useState<PermissionState>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? (Notification.permission as PermissionState)
      : 'default',
  )
  const [demoPatientId, setDemoPatientId] = useState(() => mockPatients[0]?.id ?? 'p-1001')
  const toastTimerRef = useRef<number | null>(null)
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' } | null>(null)

  const history = useNotificationHistoryStore((s) => s.items)
  const clearHistory = useNotificationHistoryStore((s) => s.clear)

  const isSupported = useMemo(() => {
    return 'Notification' in window && 'serviceWorker' in navigator
  }, [])

  const showToast = useCallback((message: string, tone: 'success' | 'error') => {
    if (toastTimerRef.current != null) {
      window.clearTimeout(toastTimerRef.current)
      toastTimerRef.current = null
    }
    setToast({ message, tone })
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null)
      toastTimerRef.current = null
    }, TOAST_MS)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current != null) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  async function requestPermission() {
    if (!isSupported) return
    try {
      const next = await Notification.requestPermission()
      setPermission(next as PermissionState)
    } catch {
      showToast('Unable to request notification permission.', 'error')
    }
  }

  const triggerDemo = async (kind: HealthcareNotificationKind) => {
    const p = mockPatients.find((x) => x.id === demoPatientId) ?? mockPatients[0]
    if (!p) {
      showToast('No demo patients loaded.', 'error')
      return
    }
    try {
      await sendNotification({
        kind,
        patientId: p.id,
        patientName: p.name,
      })
      showToast('Alert queued — check history and system notification (if permitted).', 'success')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to send notification.'
      showToast(message, 'error')
    }
  }

  const formatAt = (iso: string) => {
    try {
      return new Date(iso).toLocaleString(undefined, {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return iso
    }
  }

  const toastEl =
    toast != null
      ? createPortal(
          <div
            className={`toast toast--auth ${toast.tone === 'error' ? 'toast--error' : 'toast--success'}`}
            role="status"
            aria-live="polite"
          >
            {toast.message}
          </div>,
          document.body,
        )
      : null

  return (
    <div className="notifTester">
      {toastEl}

      <div className="notifTesterLayout">
        <div className="notifSection notifPermissionSection">
          <div className="notifControlsTop">
            <div className="notifPermissionRow">
              <span className="notifPermissionLine">
                Permission: <b className="notifPermissionValue">{permission}</b>
              </span>
              {permission !== 'granted' ? (
                <button className="btn btnSecondary notifPermBtn" onClick={requestPermission} type="button">
                  Request
                </button>
              ) : null}
            </div>

            <div className="notifToolbar">
              <select
                className="select notifPatientSelect"
                value={demoPatientId}
                onChange={(e) => setDemoPatientId(e.target.value)}
                aria-label="Patient for demo alerts"
                title="Demo patient"
              >
                {mockPatients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <div className="notifKindButtons" role="group" aria-label="Send demo alert types">
                {KINDS.map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    className="btn btnPrimary notifKindBtn"
                    onClick={() => void triggerDemo(kind)}
                  >
                    {KIND_LABELS[kind]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="notifSection notifHistorySection">
          <div className="notifHistory">
            <div className="notifHistoryHeaderRow">
              <div className="notifHistoryTitle">Alert history</div>
              {history.length > 0 ? (
                <button type="button" className="btn btnSecondary notifHistoryClear" onClick={() => clearHistory()}>
                  Clear
                </button>
              ) : null}
            </div>
            {history.length === 0 ? (
              <div className="notifHistoryEmpty">
                No alerts yet. Send a demo alert above — history stays on the dashboard even if OS notifications are
                off.
              </div>
            ) : (
              <div className="notifHistoryGrid">
                {history.map((item) => (
                  <div key={item.id} className="notifHistoryItem">
                    <div className="notifHistoryTop">
                      <div>
                        <span className={`notifKindPill notifKind_${item.kind}`}>{KIND_LABELS[item.kind]}</span>
                        <div className="notifHistoryItemTitle">{item.title}</div>
                      </div>
                      <div className="notifHistoryItemAt">{formatAt(item.at)}</div>
                    </div>
                    <div className="notifHistoryItemMeta">
                      {item.patientName ?? item.patientId} · {item.patientId}
                    </div>
                    <div className="notifHistoryItemBody">{item.body}</div>
                    <button
                      type="button"
                      className="btn btnSecondary notifHistoryOpenBtn"
                      onClick={() => navigate(item.path)}
                    >
                      Open in app
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
