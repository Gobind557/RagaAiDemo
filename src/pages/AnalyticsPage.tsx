import { useEffect, useMemo, useState } from 'react'
import { Skeleton } from '../shared/ui/Skeleton'
import { ErrorBanner } from '../shared/ui/ErrorBanner'

function KpiCard({
  label,
  value,
  sub,
}: {
  label: string
  value: string
  sub: string
}) {
  return (
    <div className="kpiCard">
      <div className="kpiLabel">{label}</div>
      <div className="kpiValue">{value}</div>
      <div className="kpiSub">{sub}</div>
    </div>
  )
}

function Progress({ value, label }: { value: number; label: string }) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ fontWeight: 750, color: 'var(--text-h)' }}>{label}</div>
        <div style={{ fontWeight: 750 }}>{pct.toFixed(0)}%</div>
      </div>
      <div style={{ height: 12, borderRadius: 999, background: 'rgba(0,0,0,0.05)', border: '1px solid var(--border)' }}>
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            borderRadius: 999,
            background: 'linear-gradient(90deg, rgba(170,59,255,0.3), rgba(170,59,255,0.85))',
          }}
        />
      </div>
    </div>
  )
}

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 650)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const simulate = params.get('error')
    if (simulate === 'analytics') {
      setError('Simulated analytics module error (demo).')
      setLoading(false)
    }
  }, [])

  const kpis = useMemo(
    () => [
      { label: 'Patient Inflow', value: '1,248', sub: 'Last 30 days' },
      { label: 'Bed Occupancy Rate', value: '82%', sub: 'Avg occupancy' },
      { label: 'Avg Treatment Time', value: '4.6 days', sub: 'Median' },
      { label: 'Readmission Rate', value: '6.8%', sub: '30-day' },
    ],
    [],
  )

  if (loading) {
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-0.8px' }}>
          Analytics (B2B KPIs)
        </div>
        <div className="responsiveKpiGrid">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} height={140} />
          ))}
        </div>
        <Skeleton height={220} />
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-0.8px' }}>
          Analytics (B2B KPIs)
        </div>
        <ErrorBanner message={error} />
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'grid', gap: 6 }}>
        <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-0.8px' }}>
          Analytics (B2B Healthcare)
        </div>
        <div style={{ color: 'var(--text)', fontSize: 14 }}>
          Meaningful operational KPIs with responsive layout and loading states.
        </div>
      </div>

      <div
        className="responsiveKpiGrid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 12,
        }}
      >
        {kpis.map((k) => (
          <KpiCard key={k.label} {...k} />
        ))}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 0.8fr',
          gap: 12,
        }}
        className="analyticsGrid"
      >
        <div className="panel">
          <div className="panelTitle">Care Quality Signals</div>
          <div style={{ display: 'grid', gap: 14 }}>
            <Progress value={78} label="Follow-up completion" />
            <Progress value={64} label="Medication adherence" />
          </div>
        </div>

        <div className="panel">
          <div className="panelTitle">Cohort Snapshot</div>
          <div style={{ display: 'grid', gap: 10 }}>
            <div className="cohortRow">
              <div className="cohortLeft">
                <div className="cohortKey">High risk</div>
                <div className="cohortSub">High readmission probability</div>
              </div>
              <div className="cohortValue">27%</div>
            </div>
            <div className="cohortRow">
              <div className="cohortLeft">
                <div className="cohortKey">Moderate risk</div>
                <div className="cohortSub">Care plan in progress</div>
              </div>
              <div className="cohortValue">46%</div>
            </div>
            <div className="cohortRow">
              <div className="cohortLeft">
                <div className="cohortKey">Low risk</div>
                <div className="cohortSub">Stable condition</div>
              </div>
              <div className="cohortValue">27%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

