import type { ReactNode } from 'react'

export function ProgressBar({
  label,
  value,
  trend,
}: {
  label: ReactNode
  value: number
  trend?: ReactNode
}) {
  const pct = Math.max(0, Math.min(100, value))

  return (
    <div>
      <div className="analyticsProgressRow">
        <div className="analyticsProgressLabel">{label}</div>
        <div className="analyticsProgressValue">
          {pct.toFixed(0)}% {trend ? <span className="analyticsProgressTrend">{trend}</span> : null}
        </div>
      </div>
      <div className="analyticsProgressTrack">
        <svg viewBox="0 0 100 8" preserveAspectRatio="none" width="100%" height="8" aria-hidden="true">
          <rect x="0" y="0" width="100" height="8" rx="4" fill="rgba(124, 58, 237, 0.10)" />
          <rect x="0" y="0" width={pct} height="8" rx="4" fill="rgba(124, 58, 237, 0.85)" />
        </svg>
      </div>
    </div>
  )
}

