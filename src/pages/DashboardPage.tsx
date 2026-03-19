import { useMemo } from 'react'
import { NotificationTester } from '../features/notifications/NotificationTester'

const mockKpis = [
  { label: 'Active Patients', value: '312', sub: '+4.1% WoW' },
  { label: 'Open Care Plans', value: '68', sub: 'On track' },
  { label: 'Avg Response Time', value: '2h 14m', sub: '-18m' },
  { label: 'Critical Alerts', value: '3', sub: '24h' },
]

export default function DashboardPage() {
  const cards = useMemo(() => mockKpis, [])

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'grid', gap: 6 }}>
        <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-0.8px' }}>
          Healthcare Operations
        </div>
        <div style={{ color: 'var(--text)', fontSize: 14 }}>
          B2B dashboard view: patient workflow, alerts, and analytics in one place.
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 12,
        }}
        className="responsiveKpiGrid"
      >
        {cards.map((c) => (
          <div key={c.label} className="kpiCard">
            <div className="kpiLabel">{c.label}</div>
            <div className="kpiValue">{c.value}</div>
            <div className="kpiSub">{c.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        <div style={{ fontWeight: 850, color: 'var(--text-h)' }}>
          Live Alerts (Local Notification Demo)
        </div>
        <div style={{ color: 'var(--text)', fontSize: 13 }}>
          Click the trigger below to simulate real-time healthcare alerts using a service worker.
        </div>
        <NotificationTester />
      </div>
    </div>
  )
}

