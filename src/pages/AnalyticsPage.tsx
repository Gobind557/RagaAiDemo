import { useEffect, useMemo, useState } from 'react'
import { Skeleton } from '../shared/ui/Skeleton'
import { ErrorBanner } from '../shared/ui/ErrorBanner'
import { KpiCard } from '../shared/ui/KpiCard'
import { Card } from '../shared/ui/Card'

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

function LineChart({ values }: { values: number[] }) {
  const W = 420
  const H = 180
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1

  const points = values.map((v, i) => {
    const x = (i / (values.length - 1 || 1)) * W
    const y = H - ((v - min) / span) * H
    return { x, y, v }
  })

  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ')

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="180" aria-label="Patient inflow line chart" role="img">
      {[0.25, 0.5, 0.75].map((t) => (
        <line key={t} x1={0} x2={W} y1={H * t} y2={H * t} stroke="rgba(0,0,0,0.08)" strokeWidth={1} />
      ))}
      <path d={d} fill="none" stroke="rgba(170,59,255,0.95)" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={5} fill="#fff" stroke="rgba(170,59,255,0.95)" strokeWidth={2} />
      ))}
    </svg>
  )
}

function BarChart({ values }: { values: number[] }) {
  const W = 420
  const H = 180
  const min = 0
  const max = Math.max(...values, 1)
  const barCount = values.length
  const gap = 8
  const barW = (W - gap * (barCount - 1)) / barCount

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="180" aria-label="Readmission rate bar chart" role="img">
      {[0.25, 0.5, 0.75].map((t) => (
        <line key={t} x1={0} x2={W} y1={H * t} y2={H * t} stroke="rgba(0,0,0,0.08)" strokeWidth={1} />
      ))}
      {values.map((v, i) => {
        const pct = (v - min) / (max - min || 1)
        const h = pct * H
        const x = i * (barW + gap)
        const y = H - h
        const tone = pct >= 0.7 ? 'rgba(220,38,38,0.85)' : pct >= 0.45 ? 'rgba(234,179,8,0.85)' : 'rgba(34,197,94,0.85)'
        return <rect key={i} x={x} y={y} width={barW} height={h} rx={10} fill={tone} />
      })}
    </svg>
  )
}

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [range, setRange] = useState<'7d' | '30d'>('30d')
  const [chartLoading, setChartLoading] = useState(false)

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

  const kpis = useMemo(() => {
    const is7 = range === '7d'
    const inflow = is7
      ? { value: '312', trend: '+3.4%', direction: 'up' as const, tone: 'good' as const }
      : { value: '1,248', trend: '+4.1%', direction: 'up' as const, tone: 'good' as const }
    const occupancy = is7
      ? { value: '79%', trend: '-1.2%', direction: 'down' as const, tone: 'good' as const }
      : { value: '82%', trend: '+0.9%', direction: 'up' as const, tone: 'good' as const }
    const treatment = is7
      ? { value: '4.3 days', trend: '-0.4d', direction: 'down' as const, tone: 'good' as const }
      : { value: '4.6 days', trend: '-0.6d', direction: 'down' as const, tone: 'good' as const }
    const readmission = is7
      ? { value: '6.1%', trend: '-0.7%', direction: 'down' as const, tone: 'good' as const }
      : { value: '6.8%', trend: '+0.3%', direction: 'up' as const, tone: 'bad' as const }

    return [
      {
        label: 'Patient Inflow',
        value: inflow.value,
        sub: is7 ? 'Last 7 days' : 'Last 30 days',
        trend: { label: inflow.trend, direction: inflow.direction, tone: inflow.tone },
      },
      {
        label: 'Bed Occupancy Rate',
        value: occupancy.value,
        sub: is7 ? 'Avg occupancy' : 'Avg occupancy',
        trend: { label: occupancy.trend, direction: occupancy.direction, tone: occupancy.tone },
      },
      {
        label: 'Avg Treatment Time',
        value: treatment.value,
        sub: 'Median SLA',
        trend: { label: treatment.trend, direction: treatment.direction, tone: treatment.tone },
      },
      {
        label: 'Readmission Rate',
        value: readmission.value,
        sub: 'Cohort risk',
        trend: { label: readmission.trend, direction: readmission.direction, tone: readmission.tone },
      },
    ]
  }, [range])

  const inflowSeries = useMemo(() => {
    return range === '7d' ? [92, 105, 98, 110, 120, 115, 128] : [860, 880, 910, 930, 980, 1010, 1025, 1060, 1100, 1160]
  }, [range])

  const readmissionSeries = useMemo(() => {
    return range === '7d' ? [6.9, 6.5, 6.2, 6.4, 6.1, 5.8, 5.6] : [7.4, 7.1, 6.9, 6.7, 6.8, 6.4, 6.2, 6.0, 5.8, 5.7]
  }, [range])

  useEffect(() => {
    setChartLoading(true)
    const t = window.setTimeout(() => setChartLoading(false), 420)
    return () => window.clearTimeout(t)
  }, [range])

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

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div className="segmented" role="tablist" aria-label="Time range filter">
          <button
            type="button"
            className={`segBtn ${range === '7d' ? 'active' : ''}`}
            onClick={() => setRange('7d')}
            aria-pressed={range === '7d'}
          >
            Last 7 days
          </button>
          <button
            type="button"
            className={`segBtn ${range === '30d' ? 'active' : ''}`}
            onClick={() => setRange('30d')}
            aria-pressed={range === '30d'}
          >
            Last 30 days
          </button>
        </div>

        <div style={{ color: 'var(--text)', fontWeight: 700, fontSize: 13 }}>
          Showing KPI trends for <b style={{ color: 'var(--text-h)' }}>{range === '7d' ? '7d' : '30d'}</b>
        </div>
      </div>

      <div className="responsiveKpiGrid" style={{ gap: 12, gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
        {kpis.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} sub={k.sub} trend={k.trend} />
        ))}
      </div>

      <div className="twoColGrid">
        <div className="chartWrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'baseline', marginBottom: 8 }}>
            <div style={{ fontWeight: 950, color: 'var(--text-h)' }}>Patient Inflow Trend</div>
            <div style={{ color: 'var(--text)', fontWeight: 750, fontSize: 13 }}>{range === '7d' ? 'Daily' : 'Aggregated'}</div>
          </div>
          {chartLoading ? <Skeleton height={180} /> : <LineChart values={inflowSeries} />}
        </div>

        <div className="chartWrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'baseline', marginBottom: 8 }}>
            <div style={{ fontWeight: 950, color: 'var(--text-h)' }}>Readmission Trend</div>
            <div style={{ color: 'var(--text)', fontWeight: 750, fontSize: 13 }}>Rate (%)</div>
          </div>
          {chartLoading ? <Skeleton height={180} /> : <BarChart values={readmissionSeries} />}
        </div>
      </div>

      <div className="twoColGrid">
        <Card className="panel">
          <div className="panelTitle">Care Quality Signals</div>
          <div style={{ display: 'grid', gap: 14 }}>
            <Progress value={78} label="Follow-up completion" />
            <Progress value={64} label="Medication adherence" />
          </div>
        </Card>

        <Card className="panel">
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
        </Card>
      </div>
    </div>
  )
}

