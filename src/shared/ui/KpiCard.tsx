import type { ReactNode } from 'react'

export type KpiTrend = {
  label: ReactNode
  direction: 'up' | 'down'
  tone: 'good' | 'bad'
}

export function KpiCard({
  label,
  value,
  sub,
  trend,
  className = '',
}: {
  label: string
  value: string
  sub: string
  trend: KpiTrend
  className?: string
}) {
  return (
    <div className={`kpiCard ${className}`.trim()}>
      <div className="kpiTop">
        <div className="kpiLabel">{label}</div>
        <div className={`trend ${trend.direction}_${trend.tone}`}>
          <span className="trendArrow" aria-hidden="true">
            {trend.direction === 'up' ? '↑' : '↓'}
          </span>
          <span className="trendText">{trend.label}</span>
        </div>
      </div>
      <div className="kpiValue">{value}</div>
      <div className="kpiSub">{sub}</div>
    </div>
  )
}

