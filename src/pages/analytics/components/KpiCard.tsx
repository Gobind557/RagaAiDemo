import type { ReactNode } from 'react'

export type KpiChipTone = 'positive' | 'negative'
export type KpiAccentTone = 'positive' | 'negative' | 'neutral'

export function KpiCard({
  title,
  value,
  trendDirection,
  trendTone,
  accentTone,
  trendValue,
  subtext,
}: {
  title: ReactNode
  value: string
  trendDirection: 'up' | 'down'
  trendTone: KpiChipTone
  accentTone: KpiAccentTone
  trendValue: ReactNode
  subtext: ReactNode
}) {
  const arrow = trendDirection === 'up' ? '↑' : '↓'

  const accentClass =
    accentTone === 'positive' ? 'analyticsKpiAccent--positive' : accentTone === 'negative' ? 'analyticsKpiAccent--negative' : 'analyticsKpiAccent--neutral'

  return (
    <div className={`analyticsKpiCard ${accentClass}`}>
      <div className="analyticsKpiInner">
        <div className="analyticsKpiTitleRow">
          <div className="analyticsKpiTitle">{title}</div>
          <div className={`analyticsKpiTrendChip analyticsKpiTrendChip--${trendTone}`}>
            <span className="analyticsTrendArrow" aria-hidden="true">
              {arrow}
            </span>
            <span>{trendValue}</span>
          </div>
        </div>

        <div className="analyticsKpiValue">{value}</div>
        <div className="analyticsKpiSub">{subtext}</div>
      </div>
    </div>
  )
}

