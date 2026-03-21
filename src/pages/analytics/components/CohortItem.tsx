import type { ReactNode } from 'react'

export type CohortLevel = 'high' | 'moderate' | 'low'

export function CohortItem({
  level,
  percent,
  description,
}: {
  level: CohortLevel
  percent: number
  description: ReactNode
}) {
  const pct = Math.max(0, Math.min(100, percent))

  const labelClass =
    level === 'high'
      ? 'analyticsCohortLabel--high'
      : level === 'moderate'
        ? 'analyticsCohortLabel--moderate'
        : 'analyticsCohortLabel--low'

  const labelText = level === 'high' ? 'High risk' : level === 'moderate' ? 'Moderate risk' : 'Low risk'

  const fill =
    level === 'high' ? 'rgba(220, 38, 38, 0.85)' : level === 'moderate' ? 'rgba(245, 158, 11, 0.85)' : 'rgba(22, 163, 74, 0.85)'

  return (
    <div className="analyticsCohortItem">
      <div className="analyticsCohortTopRow">
        <div className={`analyticsCohortLabel ${labelClass}`}>{labelText}</div>
        <div className="analyticsCohortPercent">{pct.toFixed(0)}%</div>
      </div>

      <div className="analyticsCohortDescription">{description}</div>

      <div className="analyticsProgressTrack">
        <svg viewBox="0 0 100 8" preserveAspectRatio="none" width="100%" height="8" aria-hidden="true">
          <rect x="0" y="0" width={pct} height="8" rx="4" fill={fill} />
        </svg>
      </div>
    </div>
  )
}

