import type { ReactNode } from 'react'

export function ChartCard({
  title,
  context,
  children,
}: {
  title: ReactNode
  context: ReactNode
  children: ReactNode
}) {
  return (
    <div className="analyticsCard">
      <div className="analyticsChartHeader">
        <div className="analyticsChartTitle">{title}</div>
        <div className="analyticsChartRange">{context}</div>
      </div>
      {children}
    </div>
  )
}

