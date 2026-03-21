import { useEffect, useMemo, useState } from 'react'
import { ResponsiveContainer, CartesianGrid, Tooltip, XAxis, YAxis, LineChart, Line, BarChart, Bar, Cell } from 'recharts'
import { Skeleton } from '../shared/ui/Skeleton'
import { ErrorBanner } from '../shared/ui/ErrorBanner'
import { KpiCard } from './analytics/components/KpiCard'
import { ChartCard } from './analytics/components/ChartCard'
import { ProgressBar } from './analytics/components/ProgressBar'
import { CohortItem } from './analytics/components/CohortItem'
import './analytics/analytics.css'

type Range = '7d' | '30d'

function getChipTone(trend: { direction: 'up' | 'down'; tone: 'good' | 'bad' }): 'positive' | 'negative' {
  return trend.tone === 'bad' ? 'negative' : 'positive'
}

function getAccentTone(trend: { direction: 'up' | 'down'; tone: 'good' | 'bad' }): 'positive' | 'negative' | 'neutral' {
  if (trend.tone === 'bad') return 'negative'
  return trend.direction === 'down' ? 'neutral' : 'positive'
}

type ChartPoint = { day: string; value: number }

function AnalyticsTooltip({
  active,
  payload,
  label,
  metric,
  suffix,
}: {
  active?: boolean
  payload?: Array<{ value: number }>
  label?: string
  metric: string
  suffix?: string
}) {
  if (!active || !payload || payload.length === 0) return null
  const v = payload[0]?.value
  return (
    <div className="analyticsChartTooltip">
      <div className="analyticsTooltipTitle">{label}</div>
      <div className="analyticsTooltipRow">
        <div>{metric}</div>
        <div>
          {v}
          {suffix ?? ''}
        </div>
      </div>
    </div>
  )
}

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [range, setRange] = useState<Range>('30d')
  const [chartLoading, setChartLoading] = useState(false)
  const [activeBarIndex, setActiveBarIndex] = useState<number | null>(null)

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 650)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const simulate = params.get('error')
    if (simulate === 'analytics') {
      window.setTimeout(() => {
        setError('Simulated analytics module error (demo).')
        setLoading(false)
      }, 0)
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

    const subtext = is7 ? 'Last 7 days' : 'Last 30 days'

    return [
      {
        label: 'Patient Inflow',
        value: inflow.value,
        subtext,
        trend: { label: inflow.trend, direction: inflow.direction, tone: inflow.tone },
      },
      {
        label: 'Bed Occupancy Rate',
        value: occupancy.value,
        subtext,
        trend: { label: occupancy.trend, direction: occupancy.direction, tone: occupancy.tone },
      },
      {
        label: 'Avg Treatment Time',
        value: treatment.value,
        subtext,
        trend: { label: treatment.trend, direction: treatment.direction, tone: treatment.tone },
      },
      {
        label: 'Readmission Rate',
        value: readmission.value,
        subtext,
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
    const t1 = window.setTimeout(() => setChartLoading(true), 0)
    const t = window.setTimeout(() => setChartLoading(false), 420)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t)
    }
  }, [range])

  if (loading) {
    return (
      <div className="analyticsPage">
        <div className="analyticsHero">
          <div className="analyticsTitle">Analytics (B2B KPIs)</div>
        </div>
        <div className="analyticsAnalyticsGridKpis">
          {Array.from({ length: 4 }).map((_, idx) => <Skeleton key={idx} height={140} />)}
        </div>
        <Skeleton height={220} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="analyticsPage">
        <div className="analyticsHero">
          <div className="analyticsTitle">Analytics (B2B KPIs)</div>
        </div>
        <ErrorBanner message={error} />
      </div>
    )
  }

  const rangeContext = range === '7d' ? 'Daily' : 'Aggregated'
  const rangeSubtext = range === '7d' ? 'Last 7 days' : 'Last 30 days'

  const inflowData = inflowSeries.map((value, idx): ChartPoint => ({
    day: range === '7d' ? `Day ${idx + 1}` : `Day ${idx + 1}`,
    value,
  }))

  const readmissionData = readmissionSeries.map((value, idx): ChartPoint => ({
    day: range === '7d' ? `Day ${idx + 1}` : `Day ${idx + 1}`,
    value,
  }))

  return (
    <div className="analyticsPage">
      <div className="analyticsHero">
        <div className="analyticsTitle">Analytics (B2B Healthcare)</div>
        <div className="analyticsSubtitle">Meaningful operational KPIs with responsive layout, charts, and cohort insights.</div>
      </div>

      <div className="analyticsControls">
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

        <div className="analyticsControlsRight">
          Showing <b className="analyticsEmphasis">{range === '7d' ? '7d' : '30d'}</b> trends
        </div>
      </div>

      <div className="analyticsAnalyticsGridKpis" aria-label="Analytics KPIs">
        {kpis.map((k) => {
          const chipTone = getChipTone(k.trend)
          const accentTone = getAccentTone(k.trend)
          return (
            <KpiCard
              key={k.label}
              title={k.label}
              value={k.value}
              trendDirection={k.trend.direction}
              trendTone={chipTone}
              accentTone={accentTone}
              trendValue={k.trend.label}
              subtext={rangeSubtext}
            />
          )
        })}
      </div>

      <div className="twoColGrid">
        <ChartCard title="Patient Inflow Trend" context={rangeContext}>
          {chartLoading ? (
            <Skeleton height={180} />
          ) : (
            <div className="analyticsChartArea">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={inflowData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip content={<AnalyticsTooltip metric="Inflow" suffix="" />} />
                  <Line type="monotone" dataKey="value" stroke="var(--accent)" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Readmission Trend" context="Rate (%)">
          {chartLoading ? (
            <Skeleton height={180} />
          ) : (
            <div className="analyticsChartArea">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={readmissionData}
                  margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                  barCategoryGap="20%"
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip content={<AnalyticsTooltip metric="Readmissions" suffix="%" />} />
                  <Bar
                    dataKey="value"
                    radius={[10, 10, 0, 0]}
                    onMouseLeave={() => setActiveBarIndex(null)}
                  >
                    {readmissionData.map((d, idx) => (
                      <Cell
                        key={d.day}
                        fill="var(--accent)"
                        opacity={activeBarIndex === null || activeBarIndex === idx ? 1 : 0.5}
                        onMouseEnter={() => setActiveBarIndex(idx)}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>

      <div className="twoColGrid">
        <div className="analyticsCard">
          <div className="analyticsSectionHeader">
            <div className="analyticsSectionTitle">Care Quality Signals</div>
            <div className="analyticsSectionContext">{rangeSubtext}</div>
          </div>
          <div className="analyticsProgressList">
            <ProgressBar
              label="Follow-up completion"
              value={78}
              trend={<span className="analyticsTrendTextPositive">+2%</span>}
            />
            <ProgressBar
              label="Medication adherence"
              value={64}
              trend={<span className="analyticsTrendTextPositive">+1%</span>}
            />
          </div>
        </div>

        <div className="analyticsCard">
          <div className="analyticsSectionHeader">
            <div className="analyticsSectionTitle">Cohort Snapshot</div>
            <div className="analyticsSectionContext">{rangeSubtext}</div>
          </div>
          <div className="analyticsProgressList">
            <CohortItem level="high" percent={27} description="High readmission probability." />
            <CohortItem level="moderate" percent={46} description="Care plan in progress." />
            <CohortItem level="low" percent={27} description="Stable condition." />
          </div>
        </div>
      </div>
    </div>
  )
}

