import type { LucideIcon } from 'lucide-react'

export type DashboardKpiTrend = {
  value: string
  direction: 'up' | 'down'
  tone: 'good' | 'bad'
}

export function DashboardKpiCard({
  icon: Icon,
  label,
  value,
  trend,
  vsText,
}: {
  icon: LucideIcon
  label: string
  value: string
  trend: DashboardKpiTrend
  vsText: string
}) {
  const TrendIcon = trend.direction === 'up' ? '↑' : '↓'
  const toneClass = trend.tone === 'good' ? 'trend_good' : 'trend_bad'
  const tintClass =
    trend.tone === 'bad' ? 'kpiTint_alert' : trend.direction === 'down' ? 'kpiTint_neutral' : 'kpiTint_positive'

  return (
    <div className={`kpiCard dashboardKpiCard ${tintClass}`} aria-label={`${label} KPI. ${vsText}`}>
      <div className="dashboardKpiTop">
        <div className="dashboardKpiLabelWrap">
          <div className="kpiLabel">{label}</div>
        </div>
        <div className="dashboardKpiIcon" aria-hidden="true">
          <Icon size={18} />
        </div>
      </div>

      <div className="dashboardKpiValue">{value}</div>

      <div className="dashboardKpiBottom">
        <div className={`kpiTrend ${toneClass}`}>
          <span className="kpiTrendArrow" aria-hidden="true">
            {TrendIcon}
          </span>
          <span className="kpiTrendValue">{trend.value}</span>
        </div>
      </div>
    </div>
  )
}

